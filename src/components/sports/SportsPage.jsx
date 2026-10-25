// ─────────────────────────────────────────────────────────────
// /sports — THE PLAYVERSE
// A miniature 3D sports park (three.js, lazy-loaded) with an HTML
// layer for everything that matters: headings, the sport list,
// detail panels with real school photos and CTAs.
// All copy lives in the HTML for SEO / screen readers; the 3D
// world is decoration + navigation on top of it.
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import AdmissionsModal from '../AdmissionsModal.jsx'
import { NAV_ITEMS } from '../HeroUI.jsx'
import SportIcon from './SportIcon.jsx'
import SportsGallery from './SportsGallery.jsx'
import { SPORTS, SPORT_BY_ID } from './sportsData.js'
import '../AboutPage.css'
import './SportsPage.css'

const PAGE_TITLE = 'Sports | The Playverse | Birla Open Minds International School KR Puram'
const PAGE_DESCRIPTION =
  'Step into the Playverse at BOMIS KR Puram: swimming in an indoor semi-Olympic-size pool, football, basketball, cricket, pickleball, indoor badminton and skating.'
const LOGO_SRC = '/images/bomis-logo.png'
const ANNOUNCEMENT = 'ADMISSIONS OPEN FOR 2027–2028 SESSION'
const MARQUEE_REPEATS = 10
const DESKTOP = '(min-width: 900px)'

function useDocumentMeta(title, description) {
  useEffect(() => {
    const previousTitle = document.title
    document.title = title
    const restore = []
    const setMeta = (attr, key, content) => {
      let tag = document.head.querySelector(`meta[${attr}="${key}"]`)
      const created = !tag
      const previous = tag ? tag.getAttribute('content') : null
      if (!tag) {
        tag = document.createElement('meta')
        tag.setAttribute(attr, key)
        document.head.appendChild(tag)
      }
      tag.setAttribute('content', content)
      restore.push(() => {
        if (created) tag.remove()
        else if (previous !== null) tag.setAttribute('content', previous)
      })
    }
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:type', 'website')
    return () => {
      document.title = previousTitle
      restore.forEach((fn) => fn())
    }
  }, [title, description])
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

function webglAvailable() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2')) || !!c.getContext('webgl')
  } catch {
    return false
  }
}

// ── Header (same markup + classes as the About page header) ──
function SportsHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <header className="about-header pv-header">
      <div className="about-marquee" role="region" aria-label="Announcement">
        <p className="about-sr">{ANNOUNCEMENT}</p>
        <div className="about-marquee__track" aria-hidden="true">
          {[0, 1].map((group) => (
            <div className="about-marquee__group" key={group}>
              {Array.from({ length: MARQUEE_REPEATS }, (_, i) => (
                <span className="about-marquee__item" key={i}>
                  {ANNOUNCEMENT}
                  <span className="about-marquee__dot">•</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="about-nav">
        <a className="about-brand" href="/" aria-label="Birla Open Minds International School — home">
          <img className="about-brand__logo" src={LOGO_SRC} alt="" width="56" height="56" />
          <span className="about-brand__name">BIRLA OPEN MINDS</span>
        </a>
        <button
          type="button"
          className={`about-burger${menuOpen ? ' is-open' : ''}`}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="sports-menu"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav id="sports-menu" className={`about-menu${menuOpen ? ' is-open' : ''}`} aria-label="Primary">
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.label}>
                <a
                  className="about-menu__link"
                  href={item.href}
                  aria-current={item.href === '/sports' ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}

// ── Detail panel ─────────────────────────────────────────────
function DetailPanel({ sport, onClose, onStep, panelRef, headingRef }) {
  const open = !!sport
  const s = sport || SPORTS[0]
  return (
    <aside
      className={`pv-panel${open ? ' is-open' : ''}`}
      ref={panelRef}
      aria-labelledby="pv-panel-title"
      aria-hidden={!open}
      inert={!open ? '' : undefined}
      style={{ '--pv-accent': s.accent, '--pv-tint': s.tint }}
    >
      <div className="pv-panel__media">
        <img key={s.id} src={s.image.src} srcSet={s.image.srcSet} sizes="(min-width: 900px) 420px, 100vw" width={s.image.width} height={s.image.height} alt={s.image.alt} decoding="async" />
        <span className="pv-panel__badge">
          <SportIcon id={s.id} className="pv-panel__badge-icon" />
          {s.n}
        </span>
      </div>
      <div className="pv-panel__body">
        <p className="pv-panel__eyebrow">{s.name}</p>
        <h2 className="pv-panel__title" id="pv-panel-title" tabIndex={-1} ref={headingRef}>
          {s.headline}
        </h2>
        <p className="pv-panel__copy">{s.copy}</p>
        <div className="pv-panel__nav">
          <button type="button" className="pv-round" onClick={() => onStep(-1)} aria-label="Previous sport">
            ←
          </button>
          <button type="button" className="pv-btn pv-btn--ghost" onClick={onClose}>
            Back to the Playverse
          </button>
          <button type="button" className="pv-round" onClick={() => onStep(1)} aria-label="Next sport">
            →
          </button>
        </div>
      </div>
      <button type="button" className="pv-panel__close" onClick={onClose} aria-label="Close details">
        <span aria-hidden="true">×</span>
      </button>
    </aside>
  )
}

// ── Page ─────────────────────────────────────────────────────
export default function SportsPage() {
  useDocumentMeta(PAGE_TITLE, PAGE_DESCRIPTION)

  const rootRef = useRef(null)
  const stageRef = useRef(null)
  const worldRef = useRef(null)
  const labelRef = useRef(null)
  const panelRef = useRef(null)
  const headingRef = useRef(null)
  const introRef = useRef(null)
  const railRef = useRef(null)
  const pvRef = useRef(null)
  const lastTriggerRef = useRef(null)

  const [reduced] = useState(prefersReducedMotion)
  const [status, setStatus] = useState('loading') // loading | ready | fallback
  const [introDone, setIntroDone] = useState(reduced)
  const [selected, setSelected] = useState(null)
  const [hovered, setHovered] = useState(null)
  const [railHint, setRailHint] = useState(null)
  const [admissionsOpen, setAdmissionsOpen] = useState(false)

  // Always open at the top (#root is the scroller on this site).
  useLayoutEffect(() => {
    const root = document.getElementById('root')
    if (root) root.scrollTop = 0
    window.scrollTo(0, 0)
  }, [])

  // ── insets: tell the camera which part of the stage is free ──
  const measureInsets = useCallback(() => {
    const stage = stageRef.current
    const pv = pvRef.current
    if (!stage || !pv) return
    const sr = stage.getBoundingClientRect()
    const desktop = window.matchMedia(DESKTOP).matches
    const rail = railRef.current
    const railTop = rail ? rail.getBoundingClientRect().top - sr.top : sr.height
    const intro = introRef.current
    const introBottom = intro ? intro.getBoundingClientRect().bottom - sr.top : 0
    const panel = panelRef.current
    if (desktop) {
      const pw = panel ? panel.offsetWidth : 420
      pv.setInsets({
        overview: { top: Math.round(Math.min(110, Math.max(40, introBottom * 0.42))), right: 16, bottom: Math.max(16, sr.height - railTop - 6), left: 40 },
        focus: { top: 40, right: pw + 56, bottom: Math.max(24, sr.height - railTop + 4), left: 40 },
      })
    } else {
      const ph = panel ? panel.offsetHeight : sr.height * 0.5
      pv.setInsets({
        overview: { top: introBottom + 2, right: 6, bottom: Math.max(10, sr.height - railTop + 2), left: 6 },
        focus: { top: 14, right: 12, bottom: ph + 18, left: 12 },
      })
    }
  }, [])

  // ── selection ────────────────────────────────────────────
  const select = useCallback((id) => {
    if (!id) return
    setSelected(id)
  }, [])
  const close = useCallback(() => {
    setSelected(null)
    pvRef.current?.reset()
    const t = lastTriggerRef.current
    if (t && document.contains(t)) t.focus({ preventScroll: true })
  }, [])
  const step = useCallback(
    (dir) => {
      const i = SPORTS.findIndex((s) => s.id === selected)
      select(SPORTS[(i + dir + SPORTS.length) % SPORTS.length].id)
    },
    [selected, select],
  )
  const selectRef = useRef(select)
  selectRef.current = (id) => {
    if (id) {
      lastTriggerRef.current = null
      select(id)
    } else if (selected) close()
  }

  // Focus the camera after the panel has laid out (so the free area is known).
  useLayoutEffect(() => {
    const pv = pvRef.current
    if (!selected) return
    if (pv) {
      measureInsets()
      pv.focus(selected)
    }
    const h = headingRef.current
    if (h) requestAnimationFrame(() => h.focus({ preventScroll: true }))
  }, [selected, measureInsets])

  // ── boot the 3D world (separate chunk: three.js loads only here) ──
  useEffect(() => {
    let cancelled = false
    let pv = null
    if (!webglAvailable()) {
      setStatus('fallback')
      return undefined
    }
    import('./playverse/createPlayverse.js')
      .then(({ createPlayverse }) => {
        if (cancelled || !worldRef.current) return
        pv = createPlayverse(worldRef.current, {
          labelEl: labelRef.current,
          reducedMotion: reduced,
          intro: !reduced,
          onHover: (id) => setHovered(id),
          onSelect: (id) => selectRef.current(id),
          onReady: () => !cancelled && setStatus('ready'),
          onIntroEnd: () => !cancelled && setIntroDone(true),
        })
        pvRef.current = pv
        measureInsets()
      })
      .catch((err) => {
        console.error('[Playverse] 3D world unavailable, showing the photo version.', err)
        if (!cancelled) setStatus('fallback')
      })
    return () => {
      cancelled = true
      pvRef.current = null
      pv?.dispose()
    }
  }, [reduced, measureInsets])

  // keep insets right when the stage resizes
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return undefined
    const ro = new ResizeObserver(() => measureInsets())
    ro.observe(stage)
    return () => ro.disconnect()
  }, [measureInsets])

  // pause rendering while the enquiry modal covers the page
  useEffect(() => {
    pvRef.current?.setPaused(admissionsOpen)
  }, [admissionsOpen])

  // Escape closes the open sport
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !admissionsOpen && selected) close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected, close, admissionsOpen])

  const skipIntro = () => {
    pvRef.current?.skipIntro()
    setIntroDone(true)
  }
  const showInWorld = (id, e) => {
    lastTriggerRef.current = e?.currentTarget || null
    stageRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
    select(id)
  }

  const labelSport = SPORT_BY_ID[hovered || railHint]
  const sport = SPORT_BY_ID[selected]
  const fallback = status === 'fallback'

  return (
    <div className="about-page pv-page" ref={rootRef}>
      <a className="about-skip" href="#pv-main">
        Skip to content
      </a>
      <SportsHeader />

      <main id="pv-main">
        <section
          className={`pv-stage${selected ? ' is-focused' : ''}${introDone ? ' is-intro-done' : ''}${fallback ? ' is-fallback' : ''} is-${status}`}
          ref={stageRef}
          aria-labelledby="pv-title"
        >
          <div className="pv-sky" aria-hidden="true">
            <span className="pv-sun" />
          </div>
          <div className="pv-world" ref={worldRef} />

          {status === 'loading' && (
            <div className="pv-loading" role="status">
              <span className="pv-loading__ball" aria-hidden="true" />
              <span>Building the Playverse…</span>
            </div>
          )}

          {fallback && (
            <ul className="pv-fallback" aria-label="Sports">
              {SPORTS.map((s) => (
                <li key={s.id} style={{ '--pv-accent': s.accent }}>
                  <button type="button" className="pv-fallback__tile" onClick={(e) => showInWorld(s.id, e)}>
                    <img src={s.image.src} srcSet={s.image.srcSet} sizes="(min-width: 900px) 25vw, 50vw" alt="" loading="lazy" decoding="async" />
                    <span className="pv-fallback__name">
                      <SportIcon id={s.id} className="pv-fallback__icon" />
                      {s.name}
                    </span>
                    <span className="pv-fallback__hover">{s.hover}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="pv-intro" ref={introRef}>
            <h1 className="pv-title" id="pv-title">
              <span className="pv-title__line">WELCOME TO</span> <span className="pv-title__line pv-title__big">THE PLAYVERSE.</span>
            </h1>
            <p className="pv-note">Where little champions begin!</p>
            <p className="pv-lede">Seven sports. Endless possibilities. One extraordinary world of play.</p>
          </div>

          {!introDone && status === 'ready' && (
            <button type="button" className="pv-skip" onClick={skipIntro}>
              Skip intro <span aria-hidden="true">→</span>
            </button>
          )}

          <div className="pv-label" ref={labelRef} data-visible="false" aria-hidden="true">
            <div className="pv-label__bubble" style={{ '--pv-accent': labelSport?.accent }}>
              <span className="pv-label__hover">{labelSport?.hover}</span>
              <span className="pv-label__name">{labelSport?.name}</span>
            </div>
          </div>

          <div className="pv-dock">
            <p className="pv-cue" aria-hidden={!!selected}>
              <span className="pv-cue__text">Pick a sport. Explore the fun!</span>
              <svg className="pv-cue__arrow" viewBox="0 0 60 40" aria-hidden="true" focusable="false">
                <path d="M4 6c14 2 30 8 38 26" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M34 28l8 6 3-10" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </p>
            <div className="pv-bar" ref={railRef}>
            <nav className="pv-rail" aria-label="Choose a sport">
              <ul>
                {SPORTS.map((s) => {
                  const active = selected === s.id
                  const lit = hovered === s.id
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        className={`pv-chip${active ? ' is-active' : ''}${lit ? ' is-lit' : ''}`}
                        style={{ '--pv-accent': s.accent }}
                        aria-pressed={active}
                        onClick={(e) => {
                          lastTriggerRef.current = e.currentTarget
                          select(s.id)
                        }}
                        onMouseEnter={() => {
                          setRailHint(s.id)
                          pvRef.current?.highlight(s.id)
                        }}
                        onMouseLeave={() => {
                          setRailHint(null)
                          pvRef.current?.highlight(null)
                        }}
                        onFocus={() => {
                          setRailHint(s.id)
                          pvRef.current?.highlight(s.id)
                        }}
                        onBlur={() => {
                          setRailHint(null)
                          pvRef.current?.highlight(null)
                        }}
                      >
                        <SportIcon id={s.id} className="pv-chip__icon" />
                        <span className="pv-chip__name">{s.name}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </nav>
            </div>
          </div>

          {/* All seven sports in text, for search engines and screen readers. */}
          <div className="about-sr">
            <h2>The seven sports at BOMIS KR Puram</h2>
            <ul>
              {SPORTS.map((s) => (
                <li key={s.id}>
                  <h3>{s.name}</h3>
                  <p>{s.headline}</p>
                  <p>{s.copy}</p>
                </li>
              ))}
            </ul>
          </div>

          <DetailPanel sport={sport} onClose={close} onStep={step} panelRef={panelRef} headingRef={headingRef} />

        </section>

        {/* THE PLAYVERSE GALLERY: real campus photos on two drifting rows. */}
        <SportsGallery />

        <section className="pv-ending" aria-labelledby="pv-ending-title">
          <div className="pv-wrap pv-ending__inner">
            <svg className="pv-ending__star pv-ending__star--a" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z" />
            </svg>
            <svg className="pv-ending__star pv-ending__star--b" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z" />
            </svg>
            <h2 className="pv-ending__title" id="pv-ending-title">
              LITTLE PLAYERS. <span>BIG DREAMS.</span>
            </h2>
            <p className="pv-ending__copy">Seven sports. One extraordinary playground. Endless opportunities to discover what moves you.</p>
            <button type="button" className="pv-btn pv-btn--yellow pv-btn--lg" onClick={() => setAdmissionsOpen(true)}>
              BEGIN YOUR BOMIS JOURNEY →
            </button>
          </div>
        </section>
      </main>

      <AdmissionsModal isOpen={admissionsOpen} onClose={() => setAdmissionsOpen(false)} />
    </div>
  )
}
