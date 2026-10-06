import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './CBSESection.css'

gsap.registerPlugin(ScrollTrigger)

function GlobeDoodle() {
  return (
    <svg viewBox="0 0 80 80" fill="none">
      <circle cx="40" cy="40" r="29" />
      <path d="M11 40H69" />
      <path d="M40 11C29 21 26 31 26 40C26 50 29 60 40 69" />
      <path d="M40 11C51 21 54 31 54 40C54 50 51 60 40 69" />
      <path d="M17 25C31 31 49 31 63 25" />
      <path d="M17 55C31 49 49 49 63 55" />
    </svg>
  )
}

function PlaneDoodle() {
  return (
    <svg viewBox="0 0 70 55" fill="none">
      <path d="M5 25L62 7L39 48L32 31L5 25Z" />
      <path d="M32 31L62 7" />
    </svg>
  )
}

function BookDoodle() {
  return (
    <svg viewBox="0 0 75 55" fill="none">
      <path d="M37 47C28 40 17 39 7 41V9C18 7 29 10 37 17V47Z" />
      <path d="M38 47C47 40 58 39 68 41V9C57 7 46 10 38 17V47Z" />
      <path d="M37 17V47" />
    </svg>
  )
}

function SparkleDoodle() {
  return (
    <svg viewBox="0 0 40 40" fill="none">
      <path d="M20 3C21 13 22 19 32 20C22 21 21 27 20 37C19 27 18 21 8 20C18 19 19 13 20 3Z" />
    </svg>
  )
}

function CBSESection() {
  const sectionRef = useRef(null)
  const headingRef = useRef(null)
  const photosRef = useRef(null)
  const badgeRef = useRef(null)
  const contentRef = useRef(null)
  const doodlesRef = useRef(null)

  useEffect(() => {
    // const ctx = gsap.context(() => {
    //   gsap.from(headingRef.current, {
    //     y: 45,
    //     opacity: 0,
    //     duration: 0.9,
    //     ease: 'power3.out',
    //     scrollTrigger: {
    //       trigger: sectionRef.current,
    //       start: 'top 75%',
    //     },
    //   })

    //   gsap.from(photosRef.current.children, {
    //     y: 35,
    //     opacity: 0,
    //     rotate: 0,
    //     stagger: 0.12,
    //     duration: 0.8,
    //     ease: 'power3.out',
    //     scrollTrigger: {
    //       trigger: photosRef.current,
    //       start: 'top 85%',
    //     },
    //   })

    //   gsap.from(badgeRef.current, {
    //     y: 25,
    //     opacity: 0,
    //     duration: 0.7,
    //     ease: 'power2.out',
    //     scrollTrigger: {
    //       trigger: badgeRef.current,
    //       start: 'top 90%',
    //     },
    //   })

    //   gsap.from(contentRef.current, {
    //     x: 35,
    //     opacity: 0,
    //     duration: 0.9,
    //     ease: 'power3.out',
    //     scrollTrigger: {
    //       trigger: contentRef.current,
    //       start: 'top 80%',
    //     },
    //   })

    //   gsap.from(doodlesRef.current.children, {
    //     scale: 0.5,
    //     opacity: 0,
    //     stagger: 0.12,
    //     duration: 0.7,
    //     ease: 'back.out(1.7)',
    //     scrollTrigger: {
    //       trigger: sectionRef.current,
    //       start: 'top 70%',
    //     },
    //   })
    // }, sectionRef)

    // return () => ctx.revert()
  }, [])

  return (
    <section className="cbse-section" ref={sectionRef}>

      {/* Background */}
      <div className="cbse-background">
        <img
          src="/images/cbse-background.webp"
          alt=""
          aria-hidden="true"
        />
      </div>

      <div className="cbse-overlay" />

      {/* Doodles */}
      <div className="cbse-doodles" ref={doodlesRef} aria-hidden="true">

        <div className="cbse-doodle cbse-doodle--plane">
          <PlaneDoodle />
        </div>

        <div className="cbse-doodle cbse-doodle--book">
          <BookDoodle />
        </div>

        <div className="cbse-doodle cbse-doodle--sparkle">
          <SparkleDoodle />
        </div>

        <div className="cbse-flight-path" />

      </div>

      <div className="cbse-container">

        {/* LEFT */}
        <div className="cbse-left">

          <span className="cbse-eyebrow">
            THE BEST OF BOTH WORLDS
          </span>

          <h2 className="cbse-title" ref={headingRef}>
            <span>A PERFECT BLEND OF</span>
            <strong>CBSE EXCELLENCE</strong>
            <em>&amp; Global Perspective.</em>
          </h2>

          {/* Student snapshots */}
          <div className="cbse-photos" ref={photosRef}>

            <div className="cbse-photo cbse-photo--one">
              <img
                src="/images/day-at-bomis/01.jpg"
                alt="Students learning together at BOMIS"
              />
            </div>

            <div className="cbse-photo cbse-photo--two">
              <img
                src="/images/day-at-bomis/07.jpg"
                alt="Student learning at BOMIS"
              />
            </div>

            <div className="cbse-photo cbse-photo--three">
              <img
                src="/images/day-at-bomis/11.jpg"
                alt="Students participating in school activities"
              />
            </div>

            <span className="cbse-photo-note">
              learning without borders →
            </span>

          </div>

          {/* CBSE badge */}
          <div className="cbse-badge" ref={badgeRef}>

            <div className="cbse-badge-logo">
              <img
                src="/images/cbse-logo.png"
                alt="CBSE"
              />
            </div>

            <div className="cbse-badge-content">
              <span>CBSE AFFILIATED</span>
              <small>Central Board of Secondary Education</small>
            </div>

            <div className="cbse-badge-check">
              ✓
            </div>

          </div>

        </div>


        {/* RIGHT */}
        <div className="cbse-right" ref={contentRef}>

          <span className="cbse-right-eyebrow">
            OUR APPROACH
          </span>

          <h3>
            Strong roots.
            <br />
            <span>Wider horizons.</span>
          </h3>

          <p className="cbse-intro">
            At BOMIS, we bring together the academic strength and discipline
            of the CBSE curriculum with international exposure that prepares
            students for a global future.
          </p>

          {/* Comparison */}
          <div className="cbse-balance">

            <div className="cbse-balance-head">
              <span>CBSE FOUNDATION</span>

              <div className="cbse-line">
                <span />
              </div>

              <span>GLOBAL OUTLOOK</span>
            </div>

          </div>

          <p className="cbse-description">
            Through rigorous learning, cross-cultural experiences and
            opportunities to think independently, students grow into
            confident, compassionate and culturally aware global citizens.
          </p>

        </div>

      </div>
    </section>
  )
}

export default CBSESection