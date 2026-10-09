import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import AdmissionsModal from './AdmissionsModal.jsx'
import { NAV_ITEMS } from './HeroUI.jsx'
import './AboutPage.css'


// ─────────────────────────────────────────────────────────────
// ABOUT PAGE  (route: /about)
//
// Self-contained, additive page. Reuses:
//   • the homepage nav items (NAV_ITEMS exported from HeroUI.jsx)
//   • the existing AdmissionsModal for both CTAs
//   • the existing GSAP + ScrollTrigger setup, brand colours,
//     Inter / Caveat fonts and hand-drawn doodle language
//
// All class names are prefixed `about-` so nothing here can leak into
// (or be affected by) the homepage sections.
// ─────────────────────────────────────────────────────────────

const PAGE_TITLE = 'About Us | Birla Open Minds International School KR Puram'
const PAGE_DESCRIPTION =
  'Discover Birla Open Minds International School, KR Puram — a learning environment in Bengaluru focused on curiosity, strong academics, creativity, confidence and holistic development.'

const LOGO_SRC = '/images/bomis-logo.png'
const ANNOUNCEMENT = 'ADMISSIONS OPEN FOR 2027–2028 SESSION'
const MARQUEE_REPEATS = 10

// Real contact details, copied from AdmissionsModal.jsx / FinalCTASection.jsx.
const ADDRESS =
  'No. 50/1, Hebron Enclave Road, Kithagnur Main Road, Margondanahalli, Bengaluru, Karnataka 560036'
const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  ADDRESS,
)}`

// Optimised crops of the existing school photographs (see public/images/about).
// Each image is published at 640w and 1200w.
function img(name, w = 1200) {
  return `/images/about/${name}-${w}.webp`
}
function srcSet(name) {
  return `${img(name, 640)} 640w, ${img(name, 1200)} 1200w`
}

const PRINCIPLES = [
  { n: '01', name: 'Curiosity', line: 'Ask better questions.' },
  { n: '02', name: 'Creativity', line: 'Imagine new possibilities.' },
  { n: '03', name: 'Confidence', line: 'Find your own voice.' },
  { n: '04', name: 'Character', line: 'Grow with empathy and purpose.' },
]

const TILES = [
  {
    id: 'explore',
    word: 'Explore',
    image: '/images/discovery/group-activity.jpg',
    ratio: [1200, 750],
    alt: 'Students exploring at BOMIS KR Puram',
  },
  {
    id: 'learn',
    word: 'Learn',
    image: '/images/discovery/classroom.jpg',
    ratio: [1200, 1501],
    alt: 'Students learning at BOMIS KR Puram',
  },
  {
    id: 'create',
    word: 'Create',
    image: '/images/discovery/craft.jpg',
    ratio: [1200, 1128],
    alt: 'Students creating and learning at BOMIS KR Puram',
  },
  {
    id: 'play',
    word: 'Play',
    image: '/images/discovery/play.jpg',
    ratio: [1200, 1501],
    alt: 'Students playing at BOMIS KR Puram',
  },
  {
    id: 'grow',
    word: 'Grow',
    image: '/images/discovery/grow.jpg',
    ratio: [1200, 673],
    alt: 'Students growing at BOMIS KR Puram',
  },
]

const APPROACH = [
  {
    title: 'Academic foundation',
    text: 'A learning environment designed to build understanding, not simply memorisation.',
  },
  {
    title: 'Holistic development',
    text: 'Opportunities across academics, sports, creativity and collaboration help students discover their strengths.',
  },
  {
    title: 'Future-ready thinking',
    text: 'Students are encouraged to communicate, solve problems, think independently and approach the world with curiosity.',
  },
]

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

// Sets <title> + description/OG tags while the About page is mounted and
// restores the previous values on unmount.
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

// index.css sets overflow on html/body/#root, which makes #root (not window)
// the element that actually scrolls. Same reasoning as CuriositySection.jsx.
function getScroller(el) {
  let node = el?.parentElement
  while (node && node !== document.body && node !== document.documentElement) {
    if (/(auto|scroll|overlay)/.test(getComputedStyle(node).overflowY)) return node
    node = node.parentElement
  }
  return window
}

// One reveal line: the outer span masks, the inner span slides up.
function Line({ children, hl = false }) {
  return (
    <span className={`about-line${hl ? ' about-line--hl' : ''}`}>
      <span className="about-line__in">{children}</span>
    </span>
  )
}

// ─────────────────────────────────────────────────────────────
// Hand-drawn doodles (same wobbly-stroke language as the homepage)
// ─────────────────────────────────────────────────────────────

function DoodleUnderline({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 300 24"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 15 C50 6 96 21 150 12 C204 3 250 18 297 8"
        pathLength="1"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function DoodleSparkle({ className }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path
        d="M20 3 C20.8 12 21 19.2 30 20 C21 20.8 20.8 28 20 37 C19.2 28 19 20.8 10 20 C19 19.2 19.2 12 20 3Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

function DoodleStar({ className }) {
  return (
    <svg className={className} viewBox="0 0 42 40" fill="none" aria-hidden="true">
      <path
        d="M21 3.5 L26 15 L38.5 16 L29 24 L32 36.5 L21 30 L10 36.5 L13 24 L3.5 16 L16 15 Z"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

function DoodleSquiggle({ className }) {
  return (
    <svg className={className} viewBox="0 0 90 20" fill="none" aria-hidden="true">
      <path
        d="M2 14 C10 4 16 4 22 14 C28 24 34 4 40 14 C46 24 52 4 58 14 C64 24 70 4 76 14 C79 18 84 15 88 10"
        pathLength="1"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

function DoodleArrow({ className }) {
  return (
    <svg className={className} viewBox="0 0 96 44" fill="none" aria-hidden="true">
      <path
        d="M4 30 C22 10 54 6 84 22"
        pathLength="1"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M70 12 L85 23 L67 32"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function DoodleArch({ className }) {
  // Hand-drawn arch outline. viewBox matches the photo's 4:5 ratio so the
  // stroke scales uniformly.
  return (
    <svg className={className} viewBox="0 0 100 125" fill="none" aria-hidden="true">
      <path
        d="M1.6 124 C1.2 100 1.8 76 1.4 52 C1.4 24 22 1.8 50.5 1.6 C78 1.4 98.6 24 98.4 52 C98.2 76 98.8 100 98.4 124"
        pathLength="1"
        stroke="currentColor"
        strokeWidth="0.55"
        strokeLinecap="round"
      />
    </svg>
  )
}

function DoodleQuote({ className }) {
  return (
    <svg className={className} viewBox="0 0 96 70" fill="currentColor" aria-hidden="true">
      <path d="M4 44 C2 24 12 9 32 3 C34 2.6 35.4 4.2 34.4 5.8 C28 14.5 25.6 20.5 26 26.5 C35 26 42 32.5 41 42 C40 50.5 32 56.5 22.5 55.5 C12 54.3 5 51 4 44Z" />
      <path d="M54 44 C52 24 62 9 82 3 C84 2.6 85.4 4.2 84.4 5.8 C78 14.5 75.6 20.5 76 26.5 C85 26 92 32.5 91 42 C90 50.5 82 56.5 72.5 55.5 C62 54.3 55 51 54 44Z" />
    </svg>
  )
}

function ButtonArrow({ className }) {
  return (
    <svg className={className} viewBox="0 0 20 16" fill="none" aria-hidden="true">
      <path d="M1 8 L18 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M11 1 L18 8 L11 15"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// ─────────────────────────────────────────────────────────────
// Header — same structure, nav items and mobile menu behaviour as the
// homepage nav (HeroUI.jsx), restyled for a light page.
// ─────────────────────────────────────────────────────────────

function AboutHeader() {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <header className="about-header">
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
        <a
          className="about-brand"
          href="/"
          aria-label="Birla Open Minds International School — home"
        >
          <img
            className="about-brand__logo"
            src={LOGO_SRC}
            alt=""
            width="56"
            height="56"
          />
          <span className="about-brand__name">BIRLA OPEN MINDS</span>
        </a>

        <button
          type="button"
          className={`about-burger${menuOpen ? ' is-open' : ''}`}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="about-menu"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav
          id="about-menu"
          className={`about-menu${menuOpen ? ' is-open' : ''}`}
          aria-label="Primary"
        >
          <ul>
            {NAV_ITEMS.map((item) => {
              const current = item.href === '/about'
              return (
                <li key={item.label}>
                  <a
                    className="about-menu__link"
                    href={item.href}
                    aria-current={current ? 'page' : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </header>
  )
}

// ─────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────

export default function AboutPage() {
  const rootRef = useRef(null)
  const [admissionsOpen, setAdmissionsOpen] = useState(false)

  useDocumentMeta(PAGE_TITLE, PAGE_DESCRIPTION)

  // Always open at the top (the page is its own document, but #root is the
  // scroller and may retain a position on soft reloads).
  useLayoutEffect(() => {
    const scroller = getScroller(rootRef.current)
    if (scroller && scroller !== window) scroller.scrollTop = 0
    else window.scrollTo(0, 0)
  }, [])

  // ── Animation ──────────────────────────────────────────────
  // Content is fully visible by default in CSS. The hidden "from" states
  // below are only applied here (before first paint, via useLayoutEffect),
  // so reduced-motion users and any JS failure still see everything.


  const openAdmissions = () => setAdmissionsOpen(true)

  return (
    <div className="about-page" ref={rootRef}>
      <a className="about-skip" href="#about-main">
        Skip to content
      </a>

      <AboutHeader />

      <main id="about-main">
        {/* ───────── 1. HERO ───────── */}
        <section className="about-hero" aria-labelledby="about-title">
          <div className="about-wrap about-hero__grid">
            <div className="about-hero__text">
              <p className="about-eyebrow" data-hero="eyebrow">
                ABOUT BOMIS KR PURAM
              </p>

              {/* The single H1. The first span carries the full descriptive
                  title for search engines / screen readers; the visible,
                  expressive headline sits right after it. */}
              <h1 id="about-title" className="about-hero__title">
                <span className="about-sr">
                  About Birla Open Minds International School, KR Puram.{' '}
                </span>
                <Line>Where Young Minds</Line>
                <Line>Learn to</Line>
                <Line hl>
                  <span className="about-hero__hl">
                    Think Bigger.
                    <DoodleUnderline className="about-hero__underline" />
                  </span>
                </Line>
              </h1>

              <p className="about-hero__copy" data-hero="copy">
                At Birla Open Minds International School, KR Puram, learning goes beyond
                the classroom. We create an environment where curiosity is encouraged,
                ideas are explored, and every child is empowered to discover who they can
                become.
              </p>
            </div>

            <div className="about-hero__visual">
              <DoodleArch className="about-hero__arch" />
              <div className="about-hero__photo" data-hero="photo">
                <img
                  src="https://9rewliac2b6cpcaq.public.blob.vercel-storage.com/bomis-images/class.jpg"
                  sizes="(max-width: 900px) 86vw, 480px"
                  width="1200"
                  height="1499"
                  // alt="Smiling students in school uniform raising their hands during a classroom activity at BOMIS KR Puram"
                  fetchpriority="high"
                  decoding="async"
                />
              </div>
              <p className="about-hero__tag" data-hero="pop">
                Bengaluru • CBSE
              </p>
              <DoodleSparkle className="about-hero__sparkle" />
            </div>
          </div>
        </section>

        {/* ───────── 2. OUR STORY ───────── */}
        <section className="about-section about-story" aria-labelledby="about-story-title">
          <div className="about-wrap">
            <p className="about-eyebrow" data-a="fade">
              OUR STORY
            </p>
            <h2 id="about-story-title" className="about-h2 about-story__title" data-a="lines">
              <Line>More than a school.</Line>
              <Line>
                <span className="about-story__title-soft">
                  A place to discover what you&rsquo;re capable of.
                </span>
              </Line>
            </h2>

            <div className="about-story__grid">
              <figure className="about-story__figure">
                <div className="about-media about-story__media" data-a="clip" data-dir="left">
                  <img
                    src= '/images/discovery/library.jpg'
                    sizes="(max-width: 800px) 90vw, 520px"
                    width="1200"
                    height="1499"
                    alt="Students sharing illustrated books in the BOMIS library"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption className="about-note about-story__note" data-a="fade">
                  <span>Learning begins with curiosity</span>
                  <span data-a="draw">
                    <DoodleArrow className="about-story__arrow" />
                  </span>
                </figcaption>
              </figure>

              <div className="about-story__copy" data-a="group">
                <p className="about-lead" data-a-item>
                  Birla Open Minds International School, KR Puram is built around the
                  belief that education should inspire children to question, explore,
                  create and grow.
                </p>
                <p className="about-body" data-a-item>
                  Our learning environment brings together strong academics, creativity,
                  collaboration and real-world experiences, helping students develop not
                  only knowledge, but confidence, character and curiosity.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── 3. WHAT WE BELIEVE ───────── */}
        <section className="about-beliefs" aria-labelledby="about-beliefs-title">
          <div className="about-wrap">
            <DoodleStar className="about-beliefs__star" />
            <h2 id="about-beliefs-title" className="about-beliefs__title" data-a="lines">
              <Line>Education should prepare children</Line>
              <Line>for more than exams.</Line>
            </h2>
            <p className="about-beliefs__lead" data-a="fade">
              It should prepare them{' '}
              <span className="about-beliefs__life">
                for life.
                <DoodleUnderline className="about-beliefs__underline" />
              </span>
            </p>

            <ol className="about-beliefs__list" data-a="group">
              {PRINCIPLES.map((p) => (
                <li className="about-principle" key={p.n} data-a-item>
                  <span className="about-principle__num" aria-hidden="true">
                    {p.n}
                  </span>
                  <div className="about-principle__body">
                    <h3 className="about-principle__name">{p.name}</h3>
                    <p className="about-principle__line">{p.line}</p>
                  </div>
                </li>
              ))}
              <li className="about-beliefs__squiggle" aria-hidden="true" role="presentation" data-a="draw">
                <DoodleSquiggle className="about-beliefs__squiggle-svg" />
              </li>
            </ol>
          </div>
        </section>

        {/* ───────── 4. THE BOMIS EXPERIENCE ───────── */}
        <section className="about-section about-exp" aria-labelledby="about-exp-title">
          <div className="about-wrap about-exp__grid">
            <div className="about-exp__intro">
              <h2 id="about-exp-title" className="about-h2" data-a="lines">
                <Line>Learning happens</Line>
                <Line>everywhere.</Line>
              </h2>
              <p className="about-body about-exp__text" data-a="fade">
                From classrooms and laboratories to sports, creativity and collaboration,
                every experience is an opportunity to learn.
              </p>
            </div>

            {TILES.map((tile) => (
              <figure className={`about-tile about-tile--${tile.id}`} key={tile.id}>
                <div
                  className="about-tile__frame"
                  style={{ aspectRatio: `${tile.ratio[0]} / ${tile.ratio[1]}` }}
                  data-a="clip"
                  data-dir={tile.id === 'learn' || tile.id === 'play' ? 'up' : 'left'}
                  data-parallax
                >
                  <img
                    src={tile.image}
                    sizes="(max-width: 900px) 80vw, 40vw"
                    width={tile.ratio[0]}
                    height={tile.ratio[1]}
                    alt={tile.alt}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption className="about-tile__word">{tile.word}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* ───────── 5. OUR APPROACH ───────── */}
        <section className="about-approach" aria-labelledby="about-approach-title">
          <div className="about-wrap">
            <p className="about-eyebrow about-eyebrow--light" data-a="fade">
              OUR APPROACH
            </p>
            <h2 id="about-approach-title" className="about-approach__title" data-a="lines">
              <Line>Strong foundations.</Line>
              <Line>Curious minds.</Line>
              <Line>
                <span className="about-approach__accent">Future-ready learners.</span>
              </Line>
            </h2>

            <div className="about-approach__list" data-a="group">
              {APPROACH.map((item) => (
                <article className="about-approach__item" key={item.title} data-a-item>
                  <h3 className="about-approach__name">{item.title}</h3>
                  <p className="about-approach__text">{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── 6. A HUMAN MOMENT ───────── */}
        <section className="about-moment" aria-labelledby="about-moment-title">
          <div className="about-moment__grid">
            <div
              className="about-media about-moment__media"
              data-a="clip"
              data-dir="left"
              data-parallax
            >
              <img
                src='/images/discovery/swim.jpg'
                sizes="(max-width: 900px) 100vw, 58vw"
                width="1200"
                height="800"
                alt="A teacher guiding young students through a hands-on craft activity"
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="about-moment__text">
              <span data-a="pop" className="about-moment__quote-wrap">
                <DoodleQuote className="about-moment__quote" />
              </span>
              <h2 id="about-moment-title" className="about-moment__title" data-a="lines">
                <Line>
                  Every child brings a{' '}
                  <span className="about-moment__hl">different kind of brilliance.</span>
                </Line>
              </h2>
              <p className="about-moment__sub" data-a="fade">
                Our role is to help them discover it.
              </p>
            </div>
          </div>
        </section>

        {/* ───────── 7. NEXT STEP / CTA ───────── */}
        <section className="about-cta" aria-labelledby="about-cta-title">
          <div className="about-wrap about-cta__inner">
            <DoodleSparkle className="about-cta__sparkle" />
            <h2 id="about-cta-title" className="about-cta__title" data-a="lines">
              <Line>Come see learning</Line>
              <Line>
                <span className="about-cta__accent">in action.</span>
              </Line>
            </h2>
            <p className="about-cta__text" data-a="fade">
              Visit our campus and discover the BOMIS KR Puram experience for yourself.
            </p>

            <div className="about-cta__buttons" data-a="fade">
              <button type="button" className="about-btn about-btn--primary" onClick={openAdmissions}>
                <span>Book a campus tour</span>
                <ButtonArrow className="about-btn__arrow" />
              </button>
              {/* <button type="button" className="about-btn about-btn--ghost" onClick={openAdmissions}>
                <span>Explore admissions</span>
              </button> */}
            </div>

            <p className="about-cta__meta" data-a="fade">
              {ADDRESS}.{' '}
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer">
                Get directions
              </a>
            </p>
          </div>
        </section>
      </main>

      <AdmissionsModal isOpen={admissionsOpen} onClose={() => setAdmissionsOpen(false)} />
    </div>
  )
}
