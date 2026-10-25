import { useEffect, useState } from 'react'
import AdmissionsModal from './AdmissionsModal.jsx'
import './HeroUI.css'

/**
 * Homepage hero UI that sits on top of the fullscreen intro video.
 *
 * This component is only mounted by App.jsx AFTER the WE INSPIRE intro has
 * completely finished, so none of it exists in the DOM during the intro.
 * It never touches VideoIntro — it just layers above it.
 */

// Drop the real logo at public/images/bomis-logo.png and it appears
// automatically. Until then, a clearly marked placeholder is shown.
const LOGO_SRC = '/images/bomis-logo.png'

const ANNOUNCEMENT = 'ADMISSIONS OPEN FOR 2027–2028 SESSION'

// How many times the announcement repeats inside ONE marquee group. Two
// identical groups are rendered and the track slides exactly -50%, which is
// what makes the loop mathematically seamless. Each group must be wider than
// the widest screen, so this is deliberately generous.
const MARQUEE_REPEATS = 10

// Exported so the About page (/about) can render the exact same nav items.
export const NAV_ITEMS = [
  { label: 'HOME', href: '/' },
  { label: 'ABOUT', href: '/about' },
  { label: 'SPORTS', href: '/sports' },
  // Academics / Contact Us pages are not built yet. Hash hrefs keep these
  // from reloading the page (and replaying the intro). Swap for real routes
  // when those pages exist.
  // { label: 'ACADEMICS', href: '#academics' },
  { label: 'CONTACT US', href: '#contact' },
]

function MarqueeGroup() {
  return (
    <div className="hero-marquee__group">
      {Array.from({ length: MARQUEE_REPEATS }, (_, i) => (
        <span className="hero-marquee__item" key={i}>
          {ANNOUNCEMENT}
          <span className="hero-marquee__dot" aria-hidden="true">
            •
          </span>
        </span>
      ))}
    </div>
  )
}

function Marquee() {
  return (
    <div
        className="hero-marquee hero-anim"
        role="region"
        aria-label="Announcement"
    >
      <p className="hero-sr-only">{ANNOUNCEMENT}</p>
      {/* Visual-only, duplicated for the seamless loop. */}
      <div className="hero-marquee__track" aria-hidden="true">
        <MarqueeGroup />
        <MarqueeGroup />
      </div>
    </div>
  )
}

function Brand() {
  const [logoMissing, setLogoMissing] = useState(false)

  return (
    <div className="hero-brand">
      {logoMissing ? (
        <div
          className="hero-brand__logo hero-brand__logo--placeholder"
          role="img"
          aria-label="School logo placeholder"
          title="Placeholder — add public/images/bomis-logo.png"
        >
          <span>LOGO</span>
        </div>
      ) : (
        <img
          className="hero-brand__logo"
          src={LOGO_SRC}
          alt="Birla Open Minds International School logo"
          onError={() => setLogoMissing(true)}
        />
      )}
      <div className="hero-brand__text">
        <span className="hero-brand__name">BIRLA OPEN MINDS</span>
        {/* <span>INTERNATIONAL SCHOOL</span>
        <span>KR PURAM</span> */}
      </div>
    </div>
  )
}

export default function HeroUI() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [admissionsOpen, setAdmissionsOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <div className="hero-ui">
      {/* Very subtle, localized readability gradients — no full-video overlay. */}
      <div className="hero-scrim hero-scrim--top hero-anim" aria-hidden="true" />
      <div className="hero-scrim hero-scrim--bottom hero-anim" aria-hidden="true" />

      <Marquee />

      <header className="hero-nav hero-anim">
        <Brand />

        <button
          type="button"
          className={`hero-burger${menuOpen ? ' is-open' : ''}`}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="hero-menu"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav
          id="hero-menu"
          className={`hero-menu${menuOpen ? ' is-open' : ''}`}
          aria-label="Primary"
        >
          <ul>
            {NAV_ITEMS.map((item) => (
              <li key={item.label}>
                <a
                  className="hero-menu__link"
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <section className="hero-content">
        <h2 className="hero-heading hero-anim" >
          <span className="hero-heading__line">WHERE CURIOSITY</span>{' '}
          <span className="hero-heading__line">TAKES FLIGHT.</span>
        </h2>

        {/* Admissions form/modal comes later — hook the click handler here. */}
        <button
          type="button"
          className="hero-cta hero-anim"
          onClick={() => setAdmissionsOpen(true)}
        >
          <span>ADMISSIONS</span>
          <span className="hero-cta__arrow" aria-hidden="true">
            →
          </span>
        </button>
      </section>
      <AdmissionsModal
        isOpen={admissionsOpen}
        onClose={() => setAdmissionsOpen(false)}
      />
    </div>
  )
}
