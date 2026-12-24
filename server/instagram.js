// ─────────────────────────────────────────────────────────────
// Latest Instagram posts for the homepage (server-side only)
//
// Uses Meta's official "Instagram API with Instagram Login".
// • The access token is read from server settings and is never sent to the
//   browser or written to the logs.
// • Only posts from EXPECTED_USERNAME are ever returned.
// • Responses are cached, so visitors do not each trigger a call to Meta.
// • With a Redis store connected, the 60-day token renews itself and the last
//   good set of posts is kept for when Instagram is unavailable.
// Setup: INSTAGRAM-SETUP.md. No npm dependencies (built-in fetch, Node 18+).
// ─────────────────────────────────────────────────────────────

import { createHash } from 'node:crypto'

const EXPECTED_USERNAME = 'bomisbangalore'
const GRAPH = 'https://graph.instagram.com'
const VERSION = 'v27.0'
const POSTS = 6
const TIMEOUT_MS = 6000
const FRESH_MS = 15 * 60 * 1000
const RETRY_MS = 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000
const RENEW_AFTER_MS = 7 * DAY_MS
// Instagram's image links stop working after a while, so old copies are dropped.
const LAST_GOOD_MS = 2 * DAY_MS

const TOKEN_KEY = 'bomis:instagram:token'
const POSTS_KEY = 'bomis:instagram:posts'

const BASIC_FIELDS = 'id,media_type,media_url,thumbnail_url,permalink,timestamp'
const ALL_FIELDS = `${BASIC_FIELDS},caption,alt_text,children{media_type,media_url,thumbnail_url}`

let good = null // { posts, at }
let failedAt = 0
let pending = null

class FeedError extends Error {
  constructor(code, meta) {
    super(code)
    this.code = code
    this.meta = meta
  }
}

// ── Meta ─────────────────────────────────────────────────────

async function graph(path, params, token) {
  const url = new URL(`${GRAPH}/${path}`)
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
  url.searchParams.set('access_token', token)

  let body
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) })
    body = await res.json()
  } catch {
    // The original error can contain the request address, and so the token.
    throw new FeedError('unreachable')
  }
  if (!body || body.error) throw new FeedError('meta_error', body?.error?.code)
  return body
}

async function readMedia(accountId, token) {
  const path = `${VERSION}/${accountId}/media`
  try {
    return await graph(path, { fields: ALL_FIELDS, limit: '12' }, token)
  } catch (err) {
    // 100 = a field this account cannot read. The basics are enough.
    if (err.meta !== 100) throw err
    return graph(path, { fields: BASIC_FIELDS, limit: '12' }, token)
  }
}

const isHttps = (v) => typeof v === 'string' && v.startsWith('https://')
const pictureOf = (m) => {
  const url = m?.media_type === 'VIDEO' ? m.thumbnail_url : m?.media_url
  return isHttps(url) ? url : null
}

export function toPost(m) {
  const isAlbum = m.media_type === 'CAROUSEL_ALBUM'
  const image = (isAlbum && pictureOf(m.children?.data?.[0])) || pictureOf(m)
  if (!image || !/^https:\/\/(www\.)?instagram\.com\//.test(m.permalink || '')) return null

  const text = String(m.alt_text || m.caption || '').replace(/\s+/g, ' ').trim()
  return {
    id: String(m.id),
    type: isAlbum ? 'album' : m.media_type === 'VIDEO' ? 'reel' : 'photo',
    image,
    link: m.permalink,
    date: m.timestamp || null,
    text: text.length > 140 ? `${text.slice(0, 139).trimEnd()}…` : text,
  }
}

// ── Optional Redis store (Upstash REST, from the Vercel Marketplace) ─

async function redis(...command) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const key = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !key) return null
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(command),
      signal: AbortSignal.timeout(3000),
    })
    return res.ok ? (await res.json()).result : null
  } catch {
    return null
  }
}

async function load(key) {
  try {
    return JSON.parse(await redis('GET', key))
  } catch {
    return null
  }
}

const save = (key, value) => redis('SET', key, JSON.stringify(value))

// ── Token ────────────────────────────────────────────────────

// Meta tokens last 60 days and can be renewed once they are a day old. The
// renewed token is kept in the store; pasting a new one into the settings
// always takes over from it.
async function currentToken() {
  const initial = (process.env.INSTAGRAM_ACCESS_TOKEN || '').trim()
  if (!initial) throw new FeedError('not_configured')

  const source = createHash('sha256').update(initial).digest('hex')
  const saved = await load(TOKEN_KEY)
  const state = saved?.source === source ? saved : { source, token: initial, renewedAt: 0, triedAt: 0 }

  const now = Date.now()
  if (now - state.renewedAt < RENEW_AFTER_MS || now - state.triedAt < DAY_MS) return state.token

  state.triedAt = now
  // Never renew without somewhere to keep the result.
  if ((await save(TOKEN_KEY, state)) !== 'OK') return state.token
  try {
    const renewed = await graph('refresh_access_token', { grant_type: 'ig_refresh_token' }, state.token)
    if (renewed.access_token) {
      state.token = renewed.access_token
      state.renewedAt = now
      await save(TOKEN_KEY, state)
    }
  } catch (err) {
    console.warn('[instagram] token not renewed, will retry tomorrow:', err.code, err.meta ?? '')
  }
  return state.token
}

// ── Feed ─────────────────────────────────────────────────────

async function fetchPosts() {
  const token = await currentToken()
  const answer = await graph(`${VERSION}/me`, { fields: 'user_id,username' }, token)
  const me = answer.data?.[0] || answer
  if (String(me.username).toLowerCase() !== EXPECTED_USERNAME) throw new FeedError('wrong_account')

  const media = await readMedia(me.user_id, token)
  const posts = (media.data || []).map(toPost).filter(Boolean).slice(0, POSTS)
  if (!posts.length) throw new FeedError('no_posts')
  return posts
}

async function getPosts() {
  const now = Date.now()
  if (good && now - good.at < FRESH_MS) return good.posts

  if (now - failedAt >= RETRY_MS) {
    try {
      const posts = await fetchPosts()
      good = { posts, at: now }
      failedAt = 0
      await save(POSTS_KEY, good)
      return posts
    } catch (err) {
      failedAt = now
      const code = err instanceof FeedError ? err.code : 'unexpected'
      console.warn('[instagram] feed unavailable:', code, err.meta ?? '')
      // Never fall back to stored posts when the account itself is wrong.
      if (code === 'wrong_account' || code === 'not_configured') {
        good = null
        return null
      }
      good ||= await load(POSTS_KEY)
    }
  }
  return good && now - good.at < LAST_GOOD_MS ? good.posts : null
}

export async function handleInstagram(req, res) {
  const send = (status, body, cache) => {
    res.statusCode = status
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', cache)
    res.end(JSON.stringify(body))
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    return send(405, { ok: false }, 'no-store')
  }

  // One request to Meta at a time, shared by everyone who is waiting.
  pending ||= getPosts().finally(() => {
    pending = null
  })
  const posts = await pending.catch(() => null)
  return posts
    ? send(200, { ok: true, posts }, 'public, max-age=300, s-maxage=1800, stale-while-revalidate=3600')
    : send(503, { ok: false }, 'no-store')
}
