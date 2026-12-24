import { useEffect, useRef } from 'react'
import { useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './PurposeSection.css'

gsap.registerPlugin(ScrollTrigger)

const stats = [
  {
    value: 280,
    suffix: '+',
    label: 'INSTITUTIONS',
  },
  {
    value: 160,
    suffix: '+',
    label: 'CITIES',
  },
  {
    value: 24,
    suffix: '+',
    label: 'STATES',
  },
  {
    value: 100000,
    suffix: '+',
    label: 'STUDENTS',
    indianFormat: true,
  },
]

function AnimatedNumber({ value, suffix, indianFormat }) {
  const [count, setCount] = useState(0)
  const numberRef = useRef(null)
  const hasAnimated = useRef(false)

  useEffect(() => {
    const element = numberRef.current

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasAnimated.current) {
          return
        }

        hasAnimated.current = true

        const duration = 1500
        const startTime = performance.now()

        const animate = (currentTime) => {
          const progress = Math.min(
            (currentTime - startTime) / duration,
            1
          )

          // Smooth ease-out animation.
          const easedProgress = 1 - Math.pow(1 - progress, 3)

          setCount(Math.floor(value * easedProgress))

          if (progress < 1) {
            requestAnimationFrame(animate)
          }
        }

        requestAnimationFrame(animate)
        observer.disconnect()
      },
      {
        threshold: 0.4,
      }
    )

    if (element) {
      observer.observe(element)
    }

    return () => observer.disconnect()
  }, [value])

  const formattedNumber = indianFormat
    ? count.toLocaleString('en-IN')
    : count.toLocaleString('en-US')

  return (
    <span ref={numberRef}>
      {formattedNumber}
      {suffix}
    </span>
  )
}

// Returns the nearest ancestor that genuinely scrolls vertically, or window.
// (Same helper/reasoning as CuriositySection.jsx — #root is the real
// scroller in this app, not window, because index.css sets overflow on it.)
function findScroller(el) {
  let node = el?.parentElement
  while (node && node !== document.body && node !== document.documentElement) {
    const { overflowY } = getComputedStyle(node)
    if (/(auto|scroll|overlay)/.test(overflowY) && node.scrollHeight > node.clientHeight) {
      return node
    }
    node = node.parentElement
  }
  return window
}

// ─────────────────────────────────────────────────────────────
// HAND-DRAWN DOODLES
//
// The project doesn't have a shared "SchoolDoodles" library yet, so these
// small wobbly-stroke SVGs are drawn fresh here, scoped to this file only.
// Each one is a plain, dependency-free <svg> sized by its wrapper's CSS
// (width/height in PurposeSection.css) and colored via `currentColor`, so
// palette + placement stay fully in CSS.
// ─────────────────────────────────────────────────────────────

function DoodlePencil(props) {
  return (
    <svg viewBox="0 0 60 60" fill="none" {...props}>
      <path
        d="M13 47 L38 13 C39.5 11 42.5 11 44.5 13.5 L47.5 17.5 C49.5 20 49 22.5 47 24.5 L21.5 48 L10 51.5 L13 47Z"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path d="M32.5 19 L41.5 30.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M11 50.5 L13.5 46.5 L16.5 49.5 L11 50.5Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  )
}

function DoodleBook(props) {
  return (
    <svg viewBox="0 0 64 48" fill="none" {...props}>
      <path
        d="M32 12 C27 8 17 7 8 9 L8 39 C17 37 27 38 32 42"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M32 12 C37 8 47 7 56 9 L56 39 C47 37 37 38 32 42"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M32 12 L32 42" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M14 16 C19 15 24 15.5 27 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M14 23 C19 22 24 22.5 27 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function DoodlePlane(props) {
  return (
    <svg viewBox="0 0 60 52" fill="none" {...props}>
      <path
        d="M4 26 L53 7 C55 6.3 56 8 55 9.3 L31 46 C30 47.4 28 47 27.7 45.3 L25 31 L11 24.7 C9.4 24 9.6 22 11.2 21.6 L38 15"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M25 31 L38 15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function DoodleLoopArrow(props) {
  return (
    <svg viewBox="0 0 70 56" fill="none" {...props}>
      <path
        d="M4 14 C10 6 24 4 30 13 C36 22 26 30 19 25 C13 21 16 13 23 13.5 C34 14.3 45 22 48 34"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path d="M40 27 L49 35 L57 25" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function DoodleBulb(props) {
  return (
    <svg viewBox="0 0 48 62" fill="none" {...props}>
      <path
        d="M24 5 C34 5 41 13 41 22.5 C41 29.5 37 33.5 33.5 37 C31.5 39 30.5 41 30.5 44 L17.5 44 C17.5 41 16.5 39 14.5 37 C11 33.5 7 29.5 7 22.5 C7 13 14 5 24 5Z"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M18 50 L30 50" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M19.5 56 L28.5 56" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M24 12 C19 13 16.5 17 16.5 22" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function DoodleSparkle(props) {
  return (
    <svg viewBox="0 0 40 40" fill="none" {...props}>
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

function DoodleStars(props) {
  return (
    <svg viewBox="0 0 52 28" fill="none" {...props}>
      <path d="M10 4 L11.6 9.6 L17 11 L11.6 12.4 L10 18 L8.4 12.4 L3 11 L8.4 9.6Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M35 12 L36 15.4 L39.4 16.3 L36 17.2 L35 20.6 L34 17.2 L30.6 16.3 L34 15.4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M46 3 L46.7 5.4 L49 6 L46.7 6.6 L46 9 L45.3 6.6 L43 6 L45.3 5.4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

function DoodleSquiggle(props) {
  return (
    <svg viewBox="0 0 90 20" fill="none" {...props}>
      <path
        d="M2 14 C10 4 16 4 22 14 C28 24 34 4 40 14 C46 24 52 4 58 14 C64 24 70 4 76 14 C79 18 84 15 88 10"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

function DoodleSun(props) {
  return (
    <svg viewBox="0 0 56 56" fill="none" {...props}>
      <circle cx="28" cy="28" r="11" stroke="currentColor" strokeWidth="2.4" />
      <path d="M28 3 L28 10.5 M28 45.5 L28 53 M53 28 L45.5 28 M10.5 28 L3 28 M46 10 L40.7 15.3 M15.3 40.7 L10 46 M46 46 L40.7 40.7 M15.3 15.3 L10 10" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

export default function PurposeSection() {
  const sectionRef = useRef(null)
  const headingRef = useRef(null)
  const copyRef = useRef(null)
  const photoLeftRef = useRef(null)
  const photoCenterRef = useRef(null)
  const photoRightRef = useRef(null)
  const cloudsRef = useRef(null)
  const doodleWrapRef = useRef(null)
  const noteWrapRef = useRef(null)

  useEffect(() => {
    // Scoped gsap.context so this section owns and cleans up its own
    // ScrollTrigger instance only — Sections 1/3/4 are untouched.
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const doodles = doodleWrapRef.current
          ? gsap.utils.toArray(doodleWrapRef.current.children)
          : []
        const notes = noteWrapRef.current
          ? gsap.utils.toArray(noteWrapRef.current.children)
          : []

        gsap.set(headingRef.current, { opacity: 0, y: 26 })
        gsap.set(copyRef.current, { opacity: 0, y: 18 })
        // gsap.set(photoLeftRef.current, { opacity: 0, y: 40, rotate: -13 })
        // gsap.set(photoCenterRef.current, { opacity: 0, y: 30, scale: 0.94 })
        // gsap.set(photoRightRef.current, { opacity: 0, y: 40, rotate: 13 })
        gsap.set(cloudsRef.current, { opacity: 0, y: 24 })
        // if (doodles.length) gsap.set(doodles, { opacity: 0, scale: 0.6 })
        if (notes.length) gsap.set(notes, { opacity: 0, y: 8 })

        const tl = gsap.timeline({
          defaults: { ease: 'power3.out' },
          scrollTrigger: {
            trigger: sectionRef.current,
            scroller: findScroller(sectionRef.current),
            start: 'top 78%',
            toggleActions: 'play none none none',
          },
        })

        tl.to(headingRef.current, { opacity: 1, y: 0, duration: 0.7 })
        tl.to(copyRef.current, { opacity: 1, y: 0, duration: 0.6 }, '-=0.4')
        // tl.to(
        //   photoLeftRef.current,
        //   { opacity: 1, y: 0, rotate: -6, duration: 0.7 },
        //   '-=0.25'
        // )
        // tl.to(
        //   photoCenterRef.current,
        //   { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.4)' },
        //   '-=0.55'
        // )
        // tl.to(
        //   photoRightRef.current,
        //   { opacity: 1, y: 0, rotate: 6, duration: 0.7 },
        //   '-=0.55'
        // )
        tl.to(cloudsRef.current, { opacity: 1, y: 0, duration: 0.8 }, '-=0.3')
        if (doodles.length) {
          tl.to(
            doodles,
            { opacity: 1, scale: 1, duration: 0.5, stagger: 0.06 },
            '-=0.5'
          )
        }
        if (notes.length) {
          tl.to(notes, { opacity: 1, y: 0, duration: 0.5, stagger: 0.1 }, '-=0.3')
        }

        return () => {
          tl.scrollTrigger && tl.scrollTrigger.kill()
          tl.kill()
        }
      })

      return () => mm.revert()
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section className="purpose-section" ref={sectionRef}>

      {/* Very subtle background typography */}
      <div
        className="purpose-watermark"
        aria-hidden="true"
      >
        WE INSPIRE
      </div>

      <div className="purpose-container">

        {/* Small section label */}
        <div className="purpose-eyebrow">
          OUR PURPOSE
        </div>

        {/* Main heading */}
        <h2 className="purpose-heading" ref={headingRef}>
          Empowering minds,{' '}
          <br />
          <span>nurturing India’s tomorrow.</span>
        </h2>

        <div className="purpose-accent" />

        {/* Description */}
        <div className="purpose-copy" ref={copyRef}>
          {/* <p>
            This isn’t just our motto, it’s our mission.
            At BOMIS, KR Puram, we believe in shaping{' '}
            <strong>
              curious, confident and compassionate learners
            </strong>{' '}
            through a blend of academic excellence,
            value-based education and future-ready skills.
          </p> */}

          {/* <p>
            From coding and robotics to mindfulness and
            emotional intelligence, our curriculum is designed
            to empower learners with the skills that matter in
            today’s world. We create an environment where every
            child can be{' '}
            <strong>seen, heard and supported.</strong>
          </p> */}
        </div>

        {/* ─────────────────────────────
            PLAYFUL VISUAL: doodles + overlapping student
            photographs + fluffy clouds, rising into the stats.
        ───────────────────────────── */}
        <div className="purpose-visual">

          <div className="purpose-doodles" aria-hidden="true" ref={doodleWrapRef}>
            <DoodlePencil className="doodle doodle--pencil doodle--navy" />
            <DoodleBook className="doodle doodle--book doodle--red" />
            <DoodlePlane className="doodle doodle--plane doodle--sky doodle--idle" />
            <DoodleLoopArrow className="doodle doodle--arrow doodle--yellow" />
            <DoodleBulb className="doodle doodle--bulb doodle--navy" />
            <DoodleSparkle className="doodle doodle--sparkle-a doodle--red doodle--idle" />
            <DoodleSparkle className="doodle doodle--sparkle-b doodle--sky" />
            <DoodleStars className="doodle doodle--stars doodle--yellow" />
            <DoodleSquiggle className="doodle doodle--squiggle doodle--navy" />
            <DoodleSun className="doodle doodle--sun doodle--yellow" />
          </div>

          {/* <div className="purpose-notes" aria-hidden="true" ref={noteWrapRef}>
            <span className="purpose-note purpose-note--1">big ideas!</span>
            <span className="purpose-note purpose-note--2">let’s explore!</span>
          </div> */}

          <div className="purpose-photos">
            <figure className="purpose-photo purpose-photo--left" ref={photoLeftRef}>
              <img
                src="/images/day-at-bomis/09.jpg"
                alt="BOMIS student practising keyboard during music class"
                style={{ objectPosition: '83% 72%' }}
              />
            </figure>

            <figure className="purpose-photo purpose-photo--center" ref={photoCenterRef}>
              <img
                src="/images/day-at-bomis/07.jpg"
                alt="BOMIS student reading a picture book in the school library"
                style={{ objectPosition: '38% 32%' }}
              />
            </figure>

            <figure className="purpose-photo purpose-photo--right" ref={photoRightRef}>
              <img
                src="/images/day-at-bomis/11.jpg"
                alt="BOMIS student playing the drums during a music session"
                style={{ objectPosition: '30% 40%' }}
              />
            </figure>
          </div>

        </div>

        {/* Statistics — unchanged content, markup and count-up logic */}
        <div className="purpose-stats">
          {stats.map((stat) => (
            <div
              className="purpose-stat"
              key={stat.label}
            >
              <div className="purpose-stat__number">
                <AnimatedNumber
                  value={stat.value}
                  suffix={stat.suffix}
                  indianFormat={stat.indianFormat}
                />
              </div>

              <div className="purpose-stat__label">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
