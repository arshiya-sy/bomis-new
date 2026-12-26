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
import SiteHeader from '../SiteHeader.jsx'
import SportIcon from './SportIcon.jsx'
import SportsGallery from './SportsGallery.jsx'
import { SPORTS, SPORT_BY_ID } from './sportsData.js'
import '../AboutPage.css'
import './SportsPage.css'

const PAGE_TITLE = 'Sports | The Playverse | Birla Open Minds International School KR Puram'
const PAGE_DESCRIPTION =
  'Step into the Playverse at BOMIS KR Puram: swimming in an indoor semi-Olympic-size pool, football, basketball, cricket, pickleball, indoor badminton and skating.'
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
    </header>
  )
}

// ── Hero ─────────────────────────────────────────────────────
function SportsHero({ onExplore }) {
  return (
    <section className="pv-hero" aria-labelledby="pv-hero-title">
      <div className="pv-hero__photo">
        <img
          src="/images/sports/football-hero-1400.webp"
          srcSet="/images/sports/football-hero-800.webp 800w, /images/sports/football-hero-1400.webp 1400w, /images/sports/football-hero-2000.webp 2000w"
          sizes="(min-width: 900px) 66vw, 100vw"
          width="1400"
          height="933"
          alt="Students in house colours playing football on the school turf"
          fetchpriority="high"
          decoding="async"
        />
      </div>
      <div className="pv-hero__panel">
        <h1 className="pv-hero__title" id="pv-hero-title">
          Where little champions begin.
        </h1>
        <p className="pv-hero__copy">Seven sports. Endless possibilities. One extraordinary world of play.</p>
        <a className="pv-cta" href="#playverse" onClick={onExplore}>
          Explore the Playverse
        </a>
      </div>
    </section>
  )
}

// ── Detail panel ─────────────────────────────────────────────
function DetailPanel({ sport, onClose, onStep, panelRef, headingRef }) {
  const open = !!sport
  // keep showing the last sport while the panel slides away
  const lastRef = useRef(SPORTS[0])
  if (sport) lastRef.current = sport
  const s = lastRef.current
  return (
    <aside
      className={`pv-panel${open ? ' is-open' : ''}`}
      ref={panelRef}
      aria-labelledby="pv-panel-title"
      aria-hidden={!open}
      inert={!open ? '' : undefined}
    >
      <div className="pv-panel__media">
        <img key={s.id} src={s.image.src} srcSet={s.image.srcSet} sizes="(min-width: 900px) 600px, 100vw" width={s.image.width} height={s.image.height} alt={s.image.alt} decoding="async" />
      </div>
      <div className="pv-panel__body">
        <p className="pv-panel__eyebrow">
          <span>{s.name}</span>
          <span className="pv-panel__count">
            {Number(s.n)} of {SPORTS.length}
          </span>
        </p>
        <h2 className="pv-panel__title" id="pv-panel-title" tabIndex={-1} ref={headingRef}>
          {s.headline}
        </h2>
        <p className="pv-panel__copy">{s.copy}</p>
        <div className="pv-panel__nav">
          <button type="button" className="pv-back" onClick={onClose}>
            Back to the Playverse
          </button>
          <button type="button" className="pv-step" onClick={() => onStep(-1)} aria-label="Previous sport">
            <Arrow back />
          </button>
          <button type="button" className="pv-step" onClick={() => onStep(1)} aria-label="Next sport">
            <Arrow />
          </button>
        </div>
      </div>
      <button type="button" className="pv-panel__close" onClick={onClose} aria-label="Close details">
        <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
          <path d="M4 4l12 12M16 4L4 16" fill="none" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      </button>
    </aside>
  )
}

function Arrow({ back = false }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false" style={back ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M2 10h15M11 4l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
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
  const titleRef = useRef(null)
  const railRef = useRef(null)
  const pvRef = useRef(null)
  const lastTriggerRef = useRef(null)
  const onScreenRef = useRef(false)

  const [reduced] = useState(prefersReducedMotion)
  const [status, setStatus] = useState('loading') // loading | ready | fallback
  const [introDone, setIntroDone] = useState(reduced)
  const [introOn, setIntroOn] = useState(false)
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
        overview: { top: 64, right: 16, bottom: sr.height - railTop + 64, left: 40 },
        focus: { top: 40, right: pw + 40, bottom: Math.max(24, sr.height - railTop + 4), left: 40 },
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
  const selectedRef = useRef(selected)
  selectedRef.current = selected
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
  // The hero comes first, so the world is built once the page has loaded and
  // is idle (or sooner if the visitor reaches it), and its opening camera move
  // waits until the park is on screen.
  useEffect(() => {
    let cancelled = false
    let begun = false
    let idle = 0
    let pv = null
    const stage = stageRef.current
    if (!webglAvailable()) {
      setStatus('fallback')
      return undefined
    }
    const begin = () => {
      if (begun || cancelled) return
      begun = true
      import('./playverse/createPlayverse.js')
        .then(({ createPlayverse }) => {
          if (cancelled || !worldRef.current) return
          pv = createPlayverse(worldRef.current, {
            labelEl: labelRef.current,
            reducedMotion: reduced,
            intro: !reduced,
            holdIntro: true,
            sky: false,
            onHover: (id) => setHovered(id),
            onSelect: (id) => selectRef.current(id),
            onReady: () => !cancelled && setStatus('ready'),
            onIntroEnd: () => !cancelled && setIntroDone(true),
          })
          pvRef.current = pv
          measureInsets()
          if (onScreenRef.current) pv.startIntro()
          if (selectedRef.current) pv.focus(selectedRef.current)
        })
        .catch((err) => {
          console.error('[Playverse] 3D world unavailable, showing the photo version.', err)
          if (!cancelled) setStatus('fallback')
        })
    }
    const whenIdle = () => {
      idle = window.requestIdleCallback ? window.requestIdleCallback(begin, { timeout: 2500 }) : window.setTimeout(begin, 600)
    }
    if (document.readyState === 'complete') whenIdle()
    else window.addEventListener('load', whenIdle, { once: true })

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) begin()
        if (entry.intersectionRatio >= 0.35) {
          onScreenRef.current = true
          setIntroOn(true)
          pv?.startIntro()
          io.disconnect()
        }
      },
      { threshold: [0, 0.35] },
    )
    io.observe(stage)
    return () => {
      cancelled = true
      io.disconnect()
      window.removeEventListener('load', whenIdle)
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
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
  const explore = (e) => {
    e.preventDefault()
    stageRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
    titleRef.current?.focus({ preventScroll: true })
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
      <SiteHeader current="/sports" onAdmissions={() => setAdmissionsOpen(true)} />

      <main id="pv-main">
        <SportsHero onExplore={explore} />

        <section
          id="playverse"
          className={`pv-stage${selected ? ' is-focused' : ''}${introDone ? ' is-intro-done' : ''}${fallback ? ' is-fallback' : ''} is-${status}`}
          ref={stageRef}
          aria-labelledby="pv-title"
        >
          <div className="pv-world" ref={worldRef} />

          {status === 'loading' && (
            <div className="pv-loading" role="status">
              Building the Playverse…
            </div>
          )}

          {fallback && (
            <ul className="pv-fallback" aria-label="Sports">
              {SPORTS.map((s) => (
                <li key={s.id}>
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
            <h2 className="pv-title" id="pv-title" tabIndex={-1} ref={titleRef}>
              <span className="pv-title__small">Welcome to</span> The Playverse.
            </h2>
            <p className="pv-cue">Pick a sport. Explore the fun!</p>
          </div>

          {introOn && !introDone && status === 'ready' && (
            <button type="button" className="pv-skip" onClick={skipIntro}>
              Skip intro
            </button>
          )}

          <div className="pv-label" ref={labelRef} data-visible="false" aria-hidden="true">
            <div className="pv-label__bubble">
              <span className="pv-label__hover">{labelSport?.hover}</span>
              <span className="pv-label__name">{labelSport?.name}</span>
            </div>
          </div>

          <div className="pv-dock">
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
          <div className="pv-ending__photo">
            <img
              src="/images/sports/skating-1100.webp"
              srcSet="/images/sports/skating-640.webp 640w, /images/sports/skating-1100.webp 1100w"
              sizes="(min-width: 768px) 53vw, 100vw"
              width="1100"
              height="733"
              alt="Young students in helmets and pads skating across the school sports court"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="pv-ending__text">
            <h2 className="pv-ending__title" id="pv-ending-title">
              <span>Little players.</span> <span>Big dreams.</span>
            </h2>
            <p className="pv-ending__copy">Seven sports. One extraordinary playground. Endless opportunities to discover what moves you.</p>
            <button type="button" className="pv-cta" onClick={() => setAdmissionsOpen(true)}>
              Begin your BOMIS journey
            </button>
          </div>
        </section>
      </main>

      <AdmissionsModal isOpen={admissionsOpen} onClose={() => setAdmissionsOpen(false)} />
    </div>
  )
}
