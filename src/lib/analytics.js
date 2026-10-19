// ─────────────────────────────────────────────────────────────
// Google Tag Manager helpers (container GTM-NGS8F6GC).
//
// The GTM loader itself lives in index.html. This file only pushes
// events into window.dataLayer; Google Analytics, Meta Pixel etc.
// are configured inside GTM, never here.
//
// PRIVACY: never push names, phone numbers, email addresses, messages
// or any other personal details. Every helper below sends an explicit
// allow-list of non-personal fields only.
// ─────────────────────────────────────────────────────────────

function dataLayer() {
  window.dataLayer = window.dataLayer || []
  return window.dataLayer
}

/** Low-level push. Prefer the named helpers below. */
export function pushEvent(payload) {
  if (typeof window === 'undefined' || !payload || typeof payload.event !== 'string') return false
  dataLayer().push(payload)
  return true
}

// ── SPA pageviews ────────────────────────────────────────────

// The page_path of the last pageview we reported. The very first page is
// recorded by GTM's own page-load trigger, so it is stored here as
// "already counted" and never pushed a second time.
let lastPath = null

/**
 * Push a virtual_pageview, unless this path was the last one reported
 * (prevents duplicates from replaceState, hash/query changes or
 * React StrictMode double effects).
 */
export function trackVirtualPageview(path = window.location.pathname) {
  if (path === lastPath) return false
  lastPath = path
  return pushEvent({ event: 'virtual_pageview', page_path: path })
}

/**
 * Start watching route changes. Safe to call more than once: it only
 * installs itself the first time.
 *
 * The site's routing reads window.location.pathname (see getRoute() in
 * App.jsx). Any in-app navigation goes through history.pushState /
 * replaceState or the browser's Back/Forward buttons (popstate), so all
 * three are observed here. Full page loads are left to GTM's normal
 * page-load trigger.
 */
export function initPageviewTracking() {
  if (typeof window === 'undefined' || window.__bomisPageviewTracking) return
  window.__bomisPageviewTracking = true
  lastPath = window.location.pathname

  const onRouteChange = () => trackVirtualPageview(window.location.pathname)

  for (const method of ['pushState', 'replaceState']) {
    const original = window.history[method]
    window.history[method] = function patchedHistoryMethod(...args) {
      const result = original.apply(this, args)
      onRouteChange()
      return result
    }
  }
  window.addEventListener('popstate', onRouteChange)
}

// ── Admissions leads ─────────────────────────────────────────

const reportedLeads = new Set()

// Locality is free text typed by parents, so it is trimmed, shortened,
// and dropped completely if it looks like it contains contact details.
function safeLocality(value) {
  const v = String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, 60)
  if (!v || /@/.test(v) || /\d{5,}/.test(v.replace(/[\s-]/g, ''))) return undefined
  return v
}

function safeGrade(value) {
  const v = String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, 40)
  return v || undefined
}

/**
 * Report an admissions lead to GTM.
 *
 * CALL THIS ONLY AFTER THE BACKEND HAS CONFIRMED THE LEAD WAS SAVED.
 * Never call it on submit, on validation errors or when saving fails.
 *
 *   const res = await saveLead(form)          // your API call
 *   if (res.ok) trackAdmissionsLead({ grade: form.grade, locality: form.locality }, { dedupeKey: res.reference })
 *
 * Only `grade` and `locality` are sent. Anything else passed in is ignored.
 * `dedupeKey` (e.g. the saved record's reference) makes sure the same lead
 * is reported once even if this is called twice; it is NOT sent to GTM.
 *
 * @returns {boolean} true if an event was pushed
 */
export function trackAdmissionsLead({ grade, locality } = {}, { dedupeKey } = {}) {
  if (dedupeKey) {
    if (reportedLeads.has(dedupeKey)) return false
    reportedLeads.add(dedupeKey)
  }
  const payload = { event: 'admissions_lead', grade: safeGrade(grade), locality: safeLocality(locality) }
  return pushEvent(payload)
}
