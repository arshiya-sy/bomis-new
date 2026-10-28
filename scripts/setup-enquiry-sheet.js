// ─────────────────────────────────────────────────────────────
// npm run setup:enquiry            → create the "Website Enquiries" tab + header row (safe to re-run)
// npm run setup:enquiry -- --test  → also save one test enquiry through the real API code
//
// Reads the Google credentials from .env.local (or .env). Never deletes or
// overwrites data: an existing tab is left alone and headers are only written
// into an empty first row.
// ─────────────────────────────────────────────────────────────

import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

for (const file of ['.env.local', '.env']) {
  const path = resolve(process.cwd(), file)
  if (!existsSync(path)) continue
  for (const raw of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#') || !line.includes('=')) continue
    const i = line.indexOf('=')
    const key = line.slice(0, i).trim()
    let value = line.slice(i + 1).trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1)
    if (!(key in process.env)) process.env[key] = value
  }
  console.log(`Loaded settings from ${file}`)
}

const { readConfig, sheetsRequest, tabRange, SHEET_HEADERS, handleEnquiry } = await import('../server/enquiry.js')

const ok = (m) => console.log(`  ✔ ${m}`)
const bad = (m) => console.log(`  ✘ ${m}`)
const stop = (m) => {
  console.log(`\n→ ${m}\n`)
  process.exit(1)
}

console.log('\nChecking settings…')
const cfg = readConfig()
const keyOk = cfg.key.includes('PRIVATE KEY') && !cfg.key.includes('REPLACE_ME')
if (!cfg.email) bad('GOOGLE_SERVICE_ACCOUNT_EMAIL is empty')
if (!keyOk) bad('GOOGLE_PRIVATE_KEY is empty or still the example value')
if (!cfg.sheetId) bad('ENQUIRY_SHEET_ID is empty')
if (!cfg.email || !keyOk || !cfg.sheetId) stop('Fill in the items marked ✘ in .env.local, then run this again.')
ok(`Service account: ${cfg.email}`)
ok(`Spreadsheet: ${cfg.sheetId.slice(0, 8)}…  ·  tab "${cfg.tab}"`)
if ((process.env.ENQUIRY_MODE || '').startsWith('mock')) bad('ENQUIRY_MODE is set to mock: the form will only pretend to save. Clear it (ENQUIRY_MODE=) when ready.')

const explain = (e, status) => {
  if (e && e.message === 'google_auth_failed') {
    return e.status === 'key'
      ? 'The private key is not in a valid format. Paste the whole "private_key" value from the JSON key file, including the BEGIN/END lines.'
      : 'Google rejected the service-account login. Re-copy "client_email" and "private_key" from the same JSON key file.'
  }
  if (e && /fetch failed|timeout|aborted/i.test(e.message)) {
    const code = (e.cause && (e.cause.code || e.cause.message)) || e.name
    return `Could not reach Google [${code}]. Check the internet connection (some school/office Wi-Fi networks block Google APIs; try a phone hotspot).`
  }
  if (status === 403) return `Permission denied. Share the spreadsheet with ${cfg.email} as Editor, and check the Google Sheets API is enabled.`
  if (status === 404) return 'Spreadsheet not found. ENQUIRY_SHEET_ID should be the part of the sheet URL between /d/ and /edit.'
  return `Google returned an error${status ? ` (HTTP ${status})` : ''}.`
}

async function call(path, init) {
  let r
  try {
    r = await sheetsRequest(cfg, path, init)
  } catch (e) {
    stop(explain(e))
  }
  if (!r.ok) stop(explain(null, r.status))
  return r.json()
}

console.log('\nConnecting to the spreadsheet…')
const meta = await call('?fields=properties.title,sheets.properties(sheetId,title)')
ok(`Opened "${meta.properties.title}"`)
let sheetId = meta.sheets.map((s) => s.properties).find((p) => p.title === cfg.tab)?.sheetId

if (sheetId === undefined) {
  const created = await call(':batchUpdate', {
    method: 'POST',
    body: JSON.stringify({ requests: [{ addSheet: { properties: { title: cfg.tab, gridProperties: { frozenRowCount: 1 } } } }] }),
  })
  sheetId = created.replies[0].addSheet.properties.sheetId
  ok(`Created tab "${cfg.tab}"`)
}

const first = await call(`/values/${tabRange(cfg.tab, '1:1')}`)
const row = (first.values && first.values[0]) || []
if (row.length === 0) {
  await call(`/values/${tabRange(cfg.tab, 'A1')}?valueInputOption=RAW`, { method: 'PUT', body: JSON.stringify({ values: [SHEET_HEADERS] }) })
  await call(':batchUpdate', {
    method: 'POST',
    body: JSON.stringify({
      requests: [
        {
          repeatCell: {
            range: { sheetId, startRowIndex: 0, endRowIndex: 1 },
            cell: { userEnteredFormat: { textFormat: { bold: true }, backgroundColor: { red: 0.96, green: 0.76, blue: 0.26 } } },
            fields: 'userEnteredFormat(textFormat,backgroundColor)',
          },
        },
        { updateSheetProperties: { properties: { sheetId, gridProperties: { frozenRowCount: 1 } }, fields: 'gridProperties.frozenRowCount' } },
      ],
    }),
  })
  ok(`Header row written (${SHEET_HEADERS.length} columns)`)
} else if (SHEET_HEADERS.every((h, i) => row[i] === h)) {
  ok('Headers already in place')
} else {
  bad(`Row 1 has different headers. New enquiries will still be added in this order:\n      ${SHEET_HEADERS.join(' | ')}`)
}

if (process.argv.includes('--test')) {
  console.log('\nSaving one test enquiry through the website code…')
  process.env.ENQUIRY_MODE = ''
  const body = JSON.stringify({
    name: 'Test Parent',
    email: 'test@example.com',
    phone: '9876543210',
    grade: 'Grade 1',
    message: 'SETUP TEST - please delete this row',
  })
  let lastLog = ''
  const origError = console.error
  console.error = (...a) => (lastLog = a.join(' '))
  const result = await new Promise((done) =>
    handleEnquiry(
      { method: 'POST', headers: { origin: 'http://localhost:5173', 'content-type': 'application/json', 'content-length': String(body.length), 'x-forwarded-for': '127.0.0.1', 'user-agent': 'setup-enquiry-sheet' }, body },
      { statusCode: 200, setHeader() {}, end(p) { done({ status: this.statusCode, body: JSON.parse(p) }) } },
    ),
  )
  console.error = origError
  if (result.body.ok) ok(`Saved as ${result.body.reference}. Delete the "Test Parent" row when you're done.`)
  else stop(`Test failed (${result.body.code}). ${lastLog}`)
}

console.log('\nAll set. New enquiries from the website’s Admissions Enquiry form will appear in this tab.\n')
