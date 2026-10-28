// ─────────────────────────────────────────────────────────────
// Main website Admissions Enquiry form → Google Sheets (server-side only)
//
// Used by api/enquiry.js (Vercel) and by the dev middleware in
// vite.config.js (local `npm run dev`).
// • Credentials only in server environment variables (never in the page).
// • Every field re-validated here.
// • Origin allow-list, body-size cap, honeypot, per-IP rate limit.
// • Duplicate-safe: the page sends a random submissionId; the Reference is
//   derived from it and checked against the sheet before writing.
// • valueInputOption=RAW + formula-escaping of text cells.
// • Success is returned ONLY after Google confirms the row was written.
// • Visitor details are never logged.
// No npm dependencies (node:crypto + built-in fetch, Node 18+).
// ─────────────────────────────────────────────────────────────

import { createHash, createSign, randomBytes } from 'node:crypto'

export const MAX_BODY_BYTES = 12288

// Must match the <select> in src/components/AdmissionsModal.jsx
export const GRADES = ['K1', 'K2', ...Array.from({ length: 10 }, (_, i) => `Grade ${i + 1}`)]

export const SHEET_HEADERS = [
  'Timestamp (IST)',
  'Reference',
  "Parent's Name",
  'Email',
  'Contact Number',
  'Grade',
  'Message',
  'Page URL',
  'Referrer',
  'User Agent',
]

const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const SHEETS_URL = 'https://sheets.googleapis.com/v4/spreadsheets'
const SCOPE = 'https://www.googleapis.com/auth/spreadsheets'
const GOOGLE_TIMEOUT_MS = 10000
const RATE_WINDOW_MS = 10 * 60 * 1000
const IDEMPOTENCY_TTL_MS = 30 * 60 * 1000
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const REF_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'

const hits = new Map()
const recent = new Map()
let tokenCache = null

// ── validation ───────────────────────────────────────────────

// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u2028-\u202E\u2060-\u206F\uFEFF]/g
const clean = (v, max) =>
  String(v ?? '')
    .normalize('NFC')
    .replace(CONTROL, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .trim()
    .slice(0, max)
const oneLine = (v, max) => clean(v, max).replace(/\s+/g, ' ')

const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateEnquiry(input) {
  const d = input && typeof input === 'object' ? input : {}
  const errors = {}
  const str = (k) => (typeof d[k] === 'string' ? d[k] : '')

  const name = oneLine(str('name'), 120)
  if (name.length < 2) errors.name = 'Please enter your name.'
  else if (name.length > 80 || !NAME_RE.test(name)) errors.name = 'Please enter your name using letters only.'

  const email = oneLine(str('email'), 200).toLowerCase()
  if (!EMAIL_RE.test(email) || email.length > 120) errors.email = 'Please enter a valid email address.'

  // Indian mobile (10 digits, optional +91 / 0) or an international number with +.
  const rawPhone = oneLine(str('phone'), 30)
  const digits = rawPhone.replace(/\D/g, '')
  let phone = ''
  const national = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits.length === 11 && digits.startsWith('0') ? digits.slice(1) : digits
  if (/^[6-9]\d{9}$/.test(national)) phone = `+91 ${national.slice(0, 5)} ${national.slice(5)}`
  else if (rawPhone.startsWith('+') && digits.length >= 8 && digits.length <= 15) phone = `+${digits}`
  else errors.phone = 'Please enter a valid contact number.'

  const grade = oneLine(str('grade'), 20)
  if (!GRADES.includes(grade)) errors.grade = 'Please choose a grade.'

  const message = clean(str('message'), 1000)
  if (!message) errors.message = 'Please enter a message.'

  return {
    ok: Object.keys(errors).length === 0,
    errors,
    value: { name, email, phone, grade, message, page_url: oneLine(str('page_url'), 500), referrer: oneLine(str('referrer'), 500) },
  }
}

/** Formula / CSV-injection guard: text starting with = + - @ is stored as text. */
export function sanitizeForSheet(value) {
  const v = String(value ?? '')
  return /^[=+\-@\t\r]/.test(v) ? `'${v}` : v
}

// ── time + reference ─────────────────────────────────────────

const IST_PARTS = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})
const istParts = (d) => Object.fromEntries(IST_PARTS.formatToParts(d).map((x) => [x.type, x.value]))

export function istTimestamp(date = new Date()) {
  const p = istParts(date)
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second} IST`
}

export function makeReference(date, submissionId) {
  const p = istParts(date)
  const bytes = submissionId ? createHash('sha256').update(submissionId).digest() : randomBytes(8)
  let code = ''
  for (let i = 0; i < 6; i += 1) code += REF_ALPHABET[bytes[i] % 32]
  return `BOMIS-${p.year.slice(2)}${p.month}${p.day}-${code}`
}

// ── Google auth + Sheets ─────────────────────────────────────

export function readConfig(env = process.env) {
  let email = env.GOOGLE_SERVICE_ACCOUNT_EMAIL || ''
  let key = env.GOOGLE_PRIVATE_KEY || ''
  if (env.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64) {
    try {
      const json = JSON.parse(Buffer.from(env.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64, 'base64').toString('utf8'))
      email = email || json.client_email || ''
      key = key || json.private_key || ''
    } catch {
      /* treated as not configured */
    }
  }
  key = key.replace(/\\n/g, '\n').trim()
  if (key.startsWith('"') && key.endsWith('"')) key = key.slice(1, -1).replace(/\\n/g, '\n')
  return {
    email: email.trim(),
    key,
    sheetId: (env.ENQUIRY_SHEET_ID || '').trim(),
    tab: (env.ENQUIRY_SHEET_TAB || 'Website Enquiries').trim(),
  }
}

const b64url = (s) => Buffer.from(s).toString('base64url')

async function getAccessToken(cfg) {
  const now = Math.floor(Date.now() / 1000)
  if (tokenCache && tokenCache.email === cfg.email && tokenCache.exp - 60 > now) return tokenCache.token
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claims = b64url(JSON.stringify({ iss: cfg.email, scope: SCOPE, aud: TOKEN_URL, iat: now, exp: now + 3600 }))
  let signature
  try {
    const signer = createSign('RSA-SHA256')
    signer.update(`${header}.${claims}`)
    signature = signer.sign(cfg.key).toString('base64url')
  } catch {
    throw Object.assign(new Error('google_auth_failed'), { status: 'key' })
  }
  const r = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${header}.${claims}.${signature}` }),
    signal: AbortSignal.timeout(GOOGLE_TIMEOUT_MS),
  })
  if (!r.ok) throw Object.assign(new Error('google_auth_failed'), { status: r.status })
  const data = await r.json()
  tokenCache = { email: cfg.email, token: data.access_token, exp: now + Number(data.expires_in || 3600) }
  return tokenCache.token
}

export async function sheetsRequest(cfg, path, init = {}, retried = false) {
  const token = await getAccessToken(cfg)
  const r = await fetch(`${SHEETS_URL}/${encodeURIComponent(cfg.sheetId)}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
    signal: AbortSignal.timeout(GOOGLE_TIMEOUT_MS),
  })
  if (r.status === 401 && !retried) {
    tokenCache = null
    return sheetsRequest(cfg, path, init, true)
  }
  return r
}

export const tabRange = (tab, cols) => encodeURIComponent(`'${tab.replace(/'/g, "''")}'!${cols}`)

async function referenceExists(cfg, reference) {
  const r = await sheetsRequest(cfg, `/values/${tabRange(cfg.tab, 'B:B')}?majorDimension=COLUMNS`)
  if (!r.ok) throw Object.assign(new Error('sheets_read_failed'), { status: r.status })
  const data = await r.json().catch(() => ({}))
  return ((data.values && data.values[0]) || []).includes(reference)
}

async function appendRow(cfg, row) {
  const r = await sheetsRequest(cfg, `/values/${tabRange(cfg.tab, 'A1')}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
    method: 'POST',
    body: JSON.stringify({ majorDimension: 'ROWS', values: [row] }),
  })
  if (!r.ok) throw Object.assign(new Error('sheets_append_failed'), { status: r.status })
  const data = await r.json().catch(() => ({}))
  if (!data.updates || !data.updates.updatedRows) throw Object.assign(new Error('sheets_no_rows'), { status: r.status })
}

// ── request handling ─────────────────────────────────────────

function send(res, status, body, headers = {}) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Robots-Tag', 'noindex')
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v)
  res.end(JSON.stringify(body))
}
const fail = (res, status, code, extra = {}, headers) => send(res, status, { ok: false, code, ...extra }, headers)

function clientIp(req) {
  const xff = String(req.headers['x-forwarded-for'] || '')
  return (xff.split(',')[0] || req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown').trim()
}

function rateLimited(ip) {
  const max = Number(process.env.ENQUIRY_RATE_LIMIT || 10)
  const now = Date.now()
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v.start > RATE_WINDOW_MS) hits.delete(k)
  const e = hits.get(ip)
  if (!e || now - e.start > RATE_WINDOW_MS) {
    hits.set(ip, { start: now, count: 1 })
    return 0
  }
  e.count += 1
  return e.count > max ? Math.ceil((e.start + RATE_WINDOW_MS - now) / 1000) : 0
}

async function readBody(req) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') return req.body
    if (Buffer.isBuffer(req.body)) return req.body.toString('utf8')
    return JSON.stringify(req.body)
  }
  let size = 0
  const chunks = []
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) throw Object.assign(new Error('too_large'), { code: 'too_large' })
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString('utf8')
}

const DEFAULT_ORIGINS = ['https://bomiskrpuram.com', 'https://www.bomiskrpuram.com']

// The page and this API are served from the same address, so a request whose
// Origin matches the address it was sent to is accepted (live domain + Vercel
// preview links). Anything else is refused unless listed in ENQUIRY_ALLOWED_ORIGINS.
function sameOrigin(req, origin) {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim()
  return Boolean(host) && (origin === `https://${host}` || (!process.env.VERCEL && origin === `http://${host}`))
}

export async function handleEnquiry(req, res) {
  if (req.method !== 'POST') return fail(res, 405, 'method_not_allowed', {}, { Allow: 'POST' })

  const origin = String(req.headers.origin || '')
  const configured = (process.env.ENQUIRY_ALLOWED_ORIGINS || '').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean)
  const allowed = [...DEFAULT_ORIGINS, ...configured]
  const isLocalDev = !process.env.VERCEL && /^http:\/\/(localhost|127\.0\.0\.1|\d{1,3}(\.\d{1,3}){3})(:\d+)?$/.test(origin)
  if (!origin || !(allowed.includes(origin) || sameOrigin(req, origin) || isLocalDev)) {
    console.warn(`[enquiry] rejected: origin "${origin}" is not allowed`)
    return fail(res, 403, 'forbidden_origin')
  }
  if (!String(req.headers['content-type'] || '').toLowerCase().includes('application/json')) return fail(res, 415, 'unsupported_media_type')
  if (Number(req.headers['content-length'] || 0) > MAX_BODY_BYTES) return fail(res, 413, 'too_large')

  const retryAfter = rateLimited(clientIp(req))
  if (retryAfter) return fail(res, 429, 'rate_limited', {}, { 'Retry-After': String(retryAfter) })

  let body
  try {
    const raw = await readBody(req)
    if (Buffer.byteLength(raw || '', 'utf8') > MAX_BODY_BYTES) return fail(res, 413, 'too_large')
    body = JSON.parse(raw || '{}')
  } catch (e) {
    return fail(res, e && e.code === 'too_large' ? 413 : 400, e && e.code === 'too_large' ? 'too_large' : 'bad_json')
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail(res, 400, 'bad_json')
  if (typeof body.website === 'string' && body.website.trim()) return fail(res, 400, 'rejected') // honeypot

  const { ok, errors, value } = validateEnquiry(body)
  if (!ok) return fail(res, 422, 'validation', { errors })

  const submissionId = typeof body.submissionId === 'string' && UUID_RE.test(body.submissionId) ? body.submissionId.toLowerCase() : null
  if (submissionId && recent.has(submissionId)) return send(res, 200, { ...recent.get(submissionId).payload, duplicate: true })

  const now = new Date()
  const success = { ok: true, reference: makeReference(now, submissionId), timestamp: istTimestamp(now) }
  const remember = () => {
    if (!submissionId) return
    const t = Date.now()
    for (const [k, v] of recent) if (t - v.at > IDEMPOTENCY_TTL_MS) recent.delete(k)
    recent.set(submissionId, { at: t, payload: success })
  }

  // Local testing only; ignored on Vercel production.
  const mode = (process.env.ENQUIRY_MODE || '').toLowerCase()
  if ((mode === 'mock' || mode === 'mock-fail') && process.env.VERCEL_ENV !== 'production') {
    await new Promise((r) => setTimeout(r, 600))
    if (mode === 'mock-fail') return fail(res, 502, 'upstream_failed')
    remember()
    return send(res, 200, { ...success, mock: true })
  }

  const cfg = readConfig()
  if (!cfg.email || !cfg.key || !cfg.sheetId) {
    console.error('[enquiry] Google Sheets is not configured (missing env vars).')
    return fail(res, 503, 'not_configured')
  }

  const row = [
    success.timestamp,
    success.reference,
    sanitizeForSheet(value.name),
    sanitizeForSheet(value.email),
    value.phone,
    value.grade,
    sanitizeForSheet(value.message),
    sanitizeForSheet(value.page_url),
    sanitizeForSheet(value.referrer),
    sanitizeForSheet(oneLine(req.headers['user-agent'], 300)),
  ]

  try {
    if (submissionId && (await referenceExists(cfg, success.reference))) {
      remember()
      return send(res, 200, { ...success, duplicate: true })
    }
    await appendRow(cfg, row)
  } catch (e) {
    const cause = e && e.cause && (e.cause.code || e.cause.message)
    console.error('[enquiry] save failed:', e && e.message, e && e.status ? `(HTTP ${e.status})` : '', cause ? `[${cause}]` : '')
    return fail(res, 502, 'upstream_failed')
  }

  remember()
  return send(res, 200, success)
}
