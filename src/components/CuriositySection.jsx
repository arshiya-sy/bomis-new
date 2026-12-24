import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './CuriositySection.css'

gsap.registerPlugin(ScrollTrigger)

// SECTION 4 — "Curiosity"
//
// Isolated, additive component rendered after DayAtBomis. Owns its own
// gsap.context()/ScrollTrigger instance, scoped to this component's root node,
// so it cannot touch or interfere with any other section's animation.
//
// Structure: a tall outer <section> provides scroll distance. A
// position: sticky inner "stage" stays pinned (plain CSS) for that distance.
// ONE scrubbed timeline (0 -> 1 across the section's scroll distance) runs:
//
//    0 - 10%   opening typography held
//   10 - 40%   the two big lines zoom hard toward the viewer (transform only)
//   20 - 40%   small middle line fades
//   40 - 55%   giant typography fades away
//   45 - 60%   final image + copy reveal (hidden until now)
//   60 - 100%  final scene held fully visible, then the sticky stage releases
//
// WHY THIS WAS BROKEN: index.css sets `overflow-x: hidden` on html, body AND
// #root (all height: 100%). That makes #root the element that actually
// scrolls; the window never scrolls (window.scrollY stays 0). ScrollTrigger
// listens to the window by default, so it never saw any scroll and the
// timeline never moved. The trigger below therefore points `scroller` at the
// element that really scrolls (detected at runtime, falling back to window).

// Returns the nearest ancestor that genuinely scrolls vertically, or window.
function findScroller(el) {
  let node = el.parentElement
  while (node && node !== document.body && node !== document.documentElement) {
    const { overflowY } = getComputedStyle(node)
    if (/(auto|scroll|overlay)/.test(overflowY) && node.scrollHeight > node.clientHeight) {
      return node
    }
    node = node.parentElement
  }
  return window
}

// Flip to true to draw ScrollTrigger start/end markers while debugging.
const SHOW_MARKERS = false

function CuriositySparkle() {
  return (
    <svg viewBox="0 0 40 40" fill="none">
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

function CuriosityPlane() {
  return (
    <svg viewBox="0 0 60 52" fill="none">
      <path
        d="M4 26 L53 7 C55 6.3 56 8 55 9.3 L31 46 C30 47.4 28 47 27.7 45.3 L25 31 L11 24.7 C9.4 24 9.6 22 11.2 21.6 L38 15"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25 31 L38 15"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function CuriosityBulb() {
  return (
    <svg viewBox="0 0 48 62" fill="none">
      <path
        d="M24 5 C34 5 41 13 41 22.5 C41 29.5 37 33.5 33.5 37 C31.5 39 30.5 41 30.5 44 L17.5 44 C17.5 41 16.5 39 14.5 37 C11 33.5 7 29.5 7 22.5 C7 13 14 5 24 5Z"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 50 L30 50 M19.5 56 L28.5 56"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

function CuriositySquiggle() {
  return (
    <svg viewBox="0 0 90 20" fill="none">
      <path
        d="M2 14 C10 4 16 4 22 14 C28 24 34 4 40 14 C46 24 52 4 58 14 C64 24 70 4 76 14 C79 18 84 15 88 10"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

function CuriosityArrow() {
  return (
    <svg viewBox="0 0 70 56" fill="none">
      <path
        d="M4 14 C10 6 24 4 30 13 C36 22 26 30 19 25 C13 21 16 13 23 13.5 C34 14.3 45 22 48 34"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M40 27 L49 35 L57 25"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CuriositySection() {
  const sectionRef = useRef(null)
  const lineTopRef = useRef(null)
  const lineBottomRef = useRef(null)
  const subRef = useRef(null)
  const typeWrapRef = useRef(null)
  const imageWrapRef = useRef(null)
  const contentWrapRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()

      mm.add(
        {
          isMobile: '(max-width: 639px)',
          isTablet: '(min-width: 640px) and (max-width: 1023px)',
          isDesktop: '(min-width: 1024px)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isMobile, isTablet, reduceMotion } = context.conditions

          // Reduced motion: no scale/opacity scroll animation at all. The
          // CSS fallback (see CuriositySection.css) already lays the
          // opening statement and final scene out in normal, fully visible
          // document flow, so there is nothing further to do here.
          if (reduceMotion) return

          // Peak zoom, reached as the giant lettering finishes fading (55%).
          // The wrapper scales about the viewport centre, so the top line
          // sweeps up/out and the bottom line down/out, past every screen
          // edge — the viewer flies through the lettering.
          const maxScale = isMobile ? 9 : isTablet ? 14 : 20
          // Perceived zoom speed is exponential, so scale = maxScale^progress
          // reads as one steady, continuous push forward (no dead frames).
          const zoom = { p: 0 }
          const applyZoom = () =>
            gsap.set(typeWrapRef.current, { scale: Math.pow(maxScale, zoom.p) })

          gsap.set(typeWrapRef.current, {
            scale: 1,
            opacity: 1,
            transformOrigin: '50% 50%',
          })
          gsap.set(subRef.current, { opacity: 1 })
          gsap.set(imageWrapRef.current, { opacity: 0, scale: 1.05 })
          gsap.set(contentWrapRef.current, { opacity: 0, y: 30 })

          // When each step starts and how long it lasts, as scroll fractions.
          // Phones have a much shorter section, so the steps fill it and the
          // finished scene moves on almost at once instead of being held.
          const at = isMobile
            ? { zoom: [0.04, 0.66], sub: [0.12, 0.25], fade: [0.48, 0.22], image: [0.56, 0.26], copy: [0.62, 0.26] }
            : { zoom: [0.1, 0.45], sub: [0.2, 0.2], fade: [0.4, 0.15], image: [0.45, 0.15], copy: [0.48, 0.12] }

          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: sectionRef.current,
              scroller: findScroller(sectionRef.current),
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.5,
              invalidateOnRefresh: true,
              markers: SHOW_MARKERS,
            },
          })

          // Timeline duration is 1. The fractions below are for tablet/desktop.
          // 0 - 0.10: hold (no tween).
          // 0.10 - 0.55: the zoom starts at 10% and keeps pushing forward
          // while the small line and then the giant lettering fade out, so
          // glyphs never vanish before they fade. (It is already ~7x scale on desktop,
          // far beyond the viewport edges, by 40%.)
          tl.to(zoom, { p: 1, duration: at.zoom[1], ease: 'none', onUpdate: applyZoom }, at.zoom[0])
          // 0.20 - 0.40: the small middle line fades while the zoom runs.
          tl.to(subRef.current, { opacity: 0, duration: at.sub[1] }, at.sub[0])
          // 0.40 - 0.55: the giant lettering fades away.
          tl.to(typeWrapRef.current, { opacity: 0, duration: at.fade[1] }, at.fade[0])
          // 0.45 - 0.60: final scene resolves in.
          tl.to(imageWrapRef.current, { opacity: 1, scale: 1, duration: at.image[1] }, at.image[0])
          tl.to(contentWrapRef.current, { opacity: 1, y: 0, duration: at.copy[1] }, at.copy[0])
          // 0.60 - 1.00: hold the finished scene (empty tween pads the
          // timeline to exactly 1 so the hold is real scroll distance).
          tl.to({}, { duration: 1 - tl.duration() }, tl.duration())

          return () => {
            tl.scrollTrigger && tl.scrollTrigger.kill()
            tl.kill()
          }
        }
      )

      return () => mm.revert()
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section className="curiosity-section" ref={sectionRef}>
      <div className="curiosity-stage">
        <div className="curiosity-final">
          <div className="curiosity-final-image" ref={imageWrapRef}>
            {/* Real file: public/images/curiosity-learning.webp */}
            <img
              src="/images/curiosity-learning.webp"
              alt="Students collaborating on a hands-on learning activity at Birla Open Minds"
              decoding="async"
            />
          </div>

          <div className="curiosity-final-content" ref={contentWrapRef}>
            <span className="curiosity-eyebrow">LEARNING AT BOMIS</span>
            <h2 className="curiosity-heading">
              <span>CURIOSITY</span>
              <span>BECOMES</span>
              <span className="curiosity-heading-accent">POSSIBILITY.</span>
            </h2>
            <p className="curiosity-copy">
              At Birla Open Minds International School, KR Puram, learning goes beyond
              textbooks. We encourage students to question, experiment, create and
              discover — building strong academic foundations while developing the
              confidence to think independently.
            </p>
            <p className="curiosity-copy">
              From science, technology and mathematics to languages, arts and
              collaborative learning, every experience is designed to help students
              discover their strengths and turn curiosity into meaningful understanding.
            </p>
            <a href="#academics" className="curiosity-cta">
              EXPLORE ACADEMICS <span className="curiosity-cta-arrow" aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <div className="curiosity-type" ref={typeWrapRef}>

  {/* Playful school doodles */}
  <div className="curiosity-doodles" aria-hidden="true">

    <div className="curiosity-doodle curiosity-doodle--bulb">
      <CuriosityBulb />
    </div>

    <div className="curiosity-doodle curiosity-doodle--plane">
      <CuriosityPlane />
    </div>

    <div className="curiosity-doodle curiosity-doodle--sparkle-one">
      <CuriositySparkle />
    </div>

    <div className="curiosity-doodle curiosity-doodle--sparkle-two">
      <CuriositySparkle />
    </div>

    <div className="curiosity-doodle curiosity-doodle--arrow">
      <CuriosityArrow />
    </div>

    <div className="curiosity-doodle curiosity-doodle--squiggle">
      <CuriositySquiggle />
    </div>

    <div className="curiosity-doodle curiosity-doodle--book">📖</div>

<div className="curiosity-doodle curiosity-doodle--pencil">✏️</div>

<div className="curiosity-doodle curiosity-doodle--star">☆</div>

<div className="curiosity-doodle curiosity-doodle--math">
  x + y = ?
</div>

<div className="curiosity-doodle curiosity-doodle--abc">
  ABC
</div>

<div className="curiosity-doodle curiosity-doodle--idea">
  imagine!
</div>

  </div>

  <div
    className="curiosity-type-line curiosity-type-line--top"
    ref={lineTopRef}
  >
    EVERY BIG DREAM
  </div>

  <div className="curiosity-type-sub" ref={subRef}>
    WE GIVE IT ROOM TO GROW
  </div>

  <div
    className="curiosity-type-line curiosity-type-line--bottom"
    ref={lineBottomRef}
  >
    STARTS WITH CURIOSITY
  </div>

</div>
      </div>
    </section>
  )
}

export default CuriositySection
