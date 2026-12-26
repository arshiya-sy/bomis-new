import { useState } from 'react'
import AdmissionsModal from './AdmissionsModal.jsx'
import './HeroUI.css'

/**
 * Homepage hero UI that sits on top of the fullscreen hero video
 * (HeroVideo), which also runs its fade-in.
 */

// Logo shown in the homepage hero.
const HERO_LOGO_SRC = '/images/bomis-logo.png'

const ANNOUNCEMENT = 'ADMISSIONS OPEN FOR 2027–2028 SESSION'

// How many times the announcement repeats inside ONE marquee group. Two
// identical groups are rendered and the track slides exactly -50%, which is
// what makes the loop mathematically seamless. Each group must be wider than
// the widest screen, so this is deliberately generous.
const MARQUEE_REPEATS = 10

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

export default function HeroUI() {
  const [admissionsOpen, setAdmissionsOpen] = useState(false)

  return (
    <div className="hero-ui">
      {/* Very subtle, localized readability gradients — no full-video overlay. */}
      <div className="hero-scrim hero-scrim--top hero-anim" aria-hidden="true" />
      <div className="hero-scrim hero-scrim--bottom hero-anim" aria-hidden="true" />

      <Marquee />

      <section className="hero-content">
        <h1 className="hero-heading hero-anim">
          <span className="hero-heading__line">WHERE CURIOSITY</span>{' '}
          <span className="hero-heading__line">TAKES FLIGHT.</span>
        </h1>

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
