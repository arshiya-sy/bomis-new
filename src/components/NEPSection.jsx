import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import './NEPSection.css'

// ─────────────────────────────────────────────────────────────
// CONTENT — existing NEP cards, unchanged text.
// ─────────────────────────────────────────────────────────────
const CARDS = [
  {
    title: 'Skill-Driven',
    tag: 'NOT ROTE-DRIVEN',
    body: 'Our classrooms shift the focus from memorization to critical thinking, creativity, communication, and collaboration – empowering learners to question, explore, and innovate.',
    theme: 'navy',
    icon: 'bulb',
  },
  {
    title: 'Personalized Pathways',
    tag: 'FOUNDATIONAL TO SECONDARY',
    body: "We follow the NEP's 5+3+3+4 structure, offering age-appropriate experiences from Foundational Stage to Grade 12, with a strong focus on early literacy, numeracy, and life skills.",
    theme: 'cream',
    icon: 'compass',
  },
  {
    title: 'Multi-Disciplinary',
    tag: 'HOLISTIC LEARNING',
    body: "At BOMIS, students experience academic integration with the arts, sports, and STEAM, embracing NEP's call for a holistic, well-rounded education that caters to all types of learners.",
    theme: 'red',
    icon: 'palette',
  },
  {
    title: 'Choice-Based Learning',
    tag: 'VOCATIONAL EXPLORATION',
    body: 'From coding and robotics to performing arts, we offer students the freedom to explore their interests early on, helping them make informed choices in senior grades.',
    theme: 'blush',
    icon: 'compassAlt',
  },
  {
    title: 'Technology-Enabled',
    tag: 'FUTURE-READY LEARNING',
    body: 'Blended learning, digital assessments, and interactive tools ensure students are AI-aware, tech-savvy, and future-ready – just as NEP 2020 envisions.',
    theme: 'mint',
    icon: 'laptop',
  },
  {
    title: 'Values & Well-Being',
    tag: 'CHARACTER BUILDING',
    body: "Our values-based education model nurtures empathy, emotional resilience, and civic responsibility, aligning with NEP's vision of character-building alongside academics.",
    theme: 'navy',
    icon: 'heartHands',
  },
]

const COUNT = CARDS.length

// ─────────────────────────────────────────────────────────────
// SMALL BADGE ICONS — simple stroke icons, sized by the CSS badge.
// ─────────────────────────────────────────────────────────────
function Icon({ name, ...props }) {
  switch (name) {
    case 'bulb':
      return (
        <svg viewBox="0 0 24 24" fill="none" {...props}>
          <path d="M12 2.5c-3.6 0-6.2 2.7-6.2 5.9 0 2.1 1.1 3.5 2.1 4.5.8.8 1.2 1.5 1.2 2.4h5.8c0-.9.4-1.6 1.2-2.4 1-1 2.1-2.4 2.1-4.5 0-3.2-2.6-5.9-6.2-5.9Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M9.4 18.5h5.2M10.1 21h3.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
    case 'compass':
      return (
        <svg viewBox="0 0 24 24" fill="none" {...props}>
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M15.2 8.8 13 13l-4.2 2.2L11 11l4.2-2.2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      )
    case 'palette':
      return (
        <svg viewBox="0 0 24 24" fill="none" {...props}>
          <path d="M12 3c-5 0-9 3.7-9 8.2 0 3.2 2.6 4.4 4.6 4.1.9-.1 1.6.6 1.5 1.5-.1.7-.2 1.6.6 2.2.7.5 1.7.6 2.6.5 4.6-.6 8-4.4 8-8.9C20.3 6.1 16.6 3 12 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="8.7" cy="9.6" r="1" fill="currentColor" />
          <circle cx="12" cy="7.6" r="1" fill="currentColor" />
          <circle cx="15.3" cy="9.6" r="1" fill="currentColor" />
        </svg>
      )
    case 'compassAlt':
      return (
        <svg viewBox="0 0 24 24" fill="none" {...props}>
          <path d="M4 12c0-3 2-5.5 5-6.4M20 12c0 3-2 5.5-5 6.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M8 5.2 9.4 3M8 5.2l1 2.4M16 18.8 14.6 21M16 18.8l-1-2.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="2.2" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      )
    case 'laptop':
      return (
        <svg viewBox="0 0 24 24" fill="none" {...props}>
          <rect x="5" y="5.5" width="14" height="9" rx="1.2" stroke="currentColor" strokeWidth="1.6" />
          <path d="M3 18.5h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
    case 'heartHands':
      return (
        <svg viewBox="0 0 24 24" fill="none" {...props}>
          <path d="M12 19s-6.5-4-6.5-8.4c0-2.2 1.7-3.6 3.5-3.6 1.3 0 2.3.7 3 1.7.7-1 1.7-1.7 3-1.7 1.8 0 3.5 1.4 3.5 3.6 0 4.4-6.5 8.4-6.5 8.4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      )
    default:
      return null
  }
}

// ─────────────────────────────────────────────────────────────
// Responsive tier config — how far each card sits from the
// center for a given signed "diff" (see getDiff below), broken
// out per breakpoint since the amount of side/far peek should
// shrink on smaller screens.
// ─────────────────────────────────────────────────────────────
const TIERS = {
  desktop: {
    0: { x: 0, y: 0, scale: 1, rot: 0, op: 1, z: 60, pe: 'auto' },
    '-1': { x: -64, y: 34, scale: 0.82, rot: -7, op: 0.72, z: 40, pe: 'auto' },
    1: { x: 64, y: 34, scale: 0.82, rot: 7, op: 0.72, z: 40, pe: 'auto' },
    '-2': { x: -122, y: 54, scale: 0.66, rot: -13, op: 0.26, z: 20, pe: 'none' },
    2: { x: 122, y: 54, scale: 0.66, rot: 13, op: 0.26, z: 20, pe: 'none' },
    hidden: { x: 0, y: 80, scale: 0.5, rot: 0, op: 0, z: 5, pe: 'none' },
  },
  tablet: {
    0: { x: 0, y: 0, scale: 1, rot: 0, op: 1, z: 60, pe: 'auto' },
    '-1': { x: -56, y: 30, scale: 0.78, rot: -6, op: 0.6, z: 40, pe: 'auto' },
    1: { x: 56, y: 30, scale: 0.78, rot: 6, op: 0.6, z: 40, pe: 'auto' },
    '-2': { x: -92, y: 60, scale: 0.55, rot: -10, op: 0, z: 10, pe: 'none' },
    2: { x: 92, y: 60, scale: 0.55, rot: 10, op: 0, z: 10, pe: 'none' },
    hidden: { x: 0, y: 70, scale: 0.5, rot: 0, op: 0, z: 5, pe: 'none' },
  },
  mobile: {
    0: { x: 0, y: 0, scale: 1, rot: 0, op: 1, z: 60, pe: 'auto' },
    '-1': { x: -40, y: 20, scale: 0.72, rot: -5, op: 0.4, z: 40, pe: 'auto' },
    1: { x: 40, y: 20, scale: 0.72, rot: 5, op: 0.4, z: 40, pe: 'auto' },
    '-2': { x: -60, y: 45, scale: 0.55, rot: -8, op: 0, z: 10, pe: 'none' },
    2: { x: 60, y: 45, scale: 0.55, rot: 8, op: 0, z: 10, pe: 'none' },
    hidden: { x: 0, y: 60, scale: 0.5, rot: 0, op: 0, z: 5, pe: 'none' },
  },
}

// Signed distance of card index `i` from `active`, wrapped into
// the range (-2, 3], i.e. one of { -2, -1, 0, 1, 2, 3 }. 3 is the
// single card directly opposite the center on the circular track.
function getDiff(i, active) {
  let rel = (i - active + COUNT) % COUNT
  if (rel > COUNT / 2) rel -= COUNT
  return rel
}

function getBreakpoint(width) {
  if (width < 640) return 'mobile'
  if (width < 1024) return 'tablet'
  return 'desktop'
}

// ─────────────────────────────────────────────────────────────
// PLAYFUL NEP DOODLES
// ─────────────────────────────────────────────────────────────

function DoodleStar() {
  return (
    <svg viewBox="0 0 70 70" fill="none">
      <path
        d="M35 5 L41 25 L61 17 L47 34 L64 44 L43 42 L39 64 L31 44 L11 54 L24 36 L6 27 L28 29 Z"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function DoodleBurst() {
  return (
    <svg viewBox="0 0 70 70" fill="none">
      <path d="M35 7 L35 23" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <path d="M12 17 L23 28" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <path d="M58 17 L47 28" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

function DoodleLoop() {
  return (
    <svg viewBox="0 0 120 70" fill="none">
      <path
        d="M5 20
           C28 5 46 10 48 28
           C50 48 29 54 27 36
           C25 18 58 12 74 24
           C91 37 82 56 70 51
           C59 46 72 28 91 26
           C103 25 110 31 115 38"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  )
}

function DoodleSquiggle() {
  return (
    <svg viewBox="0 0 120 60" fill="none">
      <path
        d="M6 10
           C19 50 37 48 42 30
           C46 15 31 15 32 31
           C33 51 60 55 80 42
           C91 35 101 27 114 25"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  )
}

function DoodleSpark() {
  return (
    <svg viewBox="0 0 60 60" fill="none">
      <path
        d="M30 4
           C31 19 34 25 47 29
           C35 31 30 36 28 53
           C26 38 22 33 8 30
           C22 27 27 20 30 4Z"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function DoodleArrow() {
  return (
    <svg viewBox="0 0 120 80" fill="none">
      <path
        d="M7 17
           C37 2 71 11 83 35
           C90 49 84 60 73 66"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />

      <path
        d="M67 55 L73 67 L86 62"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function NEPSection() {
  const sectionRef = useRef(null)
  const cardRefs = useRef([])
  const [active, setActive] = useState(0)
  const [breakpoint, setBreakpoint] = useState(
    typeof window !== 'undefined' ? getBreakpoint(window.innerWidth) : 'desktop'
  )
  const inViewRef = useRef(false)
  const firstRenderRef = useRef(true)

  // Track breakpoint on resize.
  useEffect(() => {
    const onResize = () => setBreakpoint(getBreakpoint(window.innerWidth))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Only treat the keyboard's Left/Right as carousel input while
  // the section is actually in view, so we never steal arrow keys
  // used elsewhere on the page.
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting
      },
      { threshold: 0.35 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const goTo = useCallback((next) => {
    setActive(((next % COUNT) + COUNT) % COUNT)
  }, [])

  const handleNext = useCallback(() => goTo(active + 1), [active, goTo])
  const handlePrev = useCallback(() => goTo(active - 1), [active, goTo])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (!inViewRef.current) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        handleNext()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        handlePrev()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleNext, handlePrev])

  // Animate (or, on first paint / reduced motion, instantly set)
  // every card to its target transform for the current `active`
  // index + breakpoint.
  useEffect(() => {
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const tiers = TIERS[breakpoint]

    CARDS.forEach((_, i) => {
      const el = cardRefs.current[i]
      if (!el) return

      const diff = getDiff(i, active)
      const key = diff === -2 || diff === -1 || diff === 0 || diff === 1 || diff === 2 ? diff : 'hidden'
      const t = tiers[key] || tiers.hidden

      const target = {
        xPercent: -50 + t.x,
        yPercent: -50,
        y: t.y,
        scale: t.scale,
        rotation: t.rot,
        opacity: t.op,
        zIndex: t.z,
      }

      el.style.pointerEvents = t.pe

      if (firstRenderRef.current || reduceMotion) {
        gsap.set(el, target)
      } else {
        gsap.to(el, {
          ...target,
          duration: 0.72,
          ease: 'power3.inOut',
        })
      }
    })

    firstRenderRef.current = false
  }, [active, breakpoint])

  const handleCardClick = (i) => {
    const diff = getDiff(i, active)
    if (diff === 0) return
    goTo(active + diff)
  }

  return (
    <section
  className="nep-section"
  ref={sectionRef}
  aria-label="BOMIS and NEP 2020"
>

  {/* Decorative hand-drawn doodles */}

  <div
    className="nep-doodle nep-doodle--star"
    aria-hidden="true"
  >
    <DoodleStar />
  </div>

  <div
    className="nep-doodle nep-doodle--heading-burst"
    aria-hidden="true"
  >
    <DoodleBurst />
  </div>

  <div
    className="nep-doodle nep-doodle--loop"
    aria-hidden="true"
  >
    <DoodleLoop />
  </div>

  <div
    className="nep-doodle nep-doodle--left-burst"
    aria-hidden="true"
  >
    <DoodleBurst />
  </div>

  <div
    className="nep-doodle nep-doodle--squiggle"
    aria-hidden="true"
  >
    <DoodleSquiggle />
  </div>

  <div
    className="nep-doodle nep-doodle--spark"
    aria-hidden="true"
  >
    <DoodleSpark />
  </div>

  <div
    className="nep-doodle nep-doodle--arrow"
    aria-hidden="true"
  >
    <DoodleArrow />
  </div>


  <div className="nep-container">
        <div className="nep-eyebrow">OUR APPROACH</div>

        <h2 className="nep-heading">
          BOMIS &amp; NEP 2020:
          <br />
          Redefining Education for a New India
        </h2>

        <p className="nep-intro">
          At Birla Open Minds International School, Bangalore, we don&rsquo;t just follow NEP
          2020 &ndash; we bring it to life. The National Education Policy 2020 envisions a
          learner-centric, flexible, and skills-driven education system and that&rsquo;s exactly
          what we&rsquo;ve been building for years. We are proud to be one of the frontrunners in
          implementing NEP 2020, nurturing students who are not just academically strong, but
          emotionally intelligent, creatively confident, and globally competitive.
        </p>

        <div className="nep-carousel">
          <button
            type="button"
            className="nep-arrow nep-arrow--prev"
            aria-label="Previous NEP principle"
            onClick={handlePrev}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M14.5 5.5 8 12l6.5 6.5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <div className="nep-track">
            {CARDS.map((card, i) => (
              <div
                key={card.title}
                className={`nep-card nep-card--${card.theme}`}
                ref={(el) => {
                  cardRefs.current[i] = el
                }}
                onClick={() => handleCardClick(i)}
                aria-hidden={i !== active}
              >
                <span className="nep-card__badge">
                  <Icon name={card.icon} />
                </span>
                <h3 className="nep-card__title">{card.title}</h3>
                <p className="nep-card__tag">{card.tag}</p>
                <div className="nep-card__rule" />
                <p className="nep-card__body">{card.body}</p>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="nep-arrow nep-arrow--next"
            aria-label="Next NEP principle"
            onClick={handleNext}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M9.5 5.5 16 12l-6.5 6.5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <div className="nep-dots" role="tablist" aria-label="NEP principle selector">
          {CARDS.map((card, i) => (
            <button
              key={card.title}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Go to ${card.title}`}
              className={`nep-dot ${i === active ? 'is-active' : ''}`}
              onClick={() => goTo(i)}
            />
          ))}
        </div>

        <p className="nep-visually-hidden" aria-live="polite">
          {CARDS[active].title}
        </p>
      </div>
    </section>
  )
}
