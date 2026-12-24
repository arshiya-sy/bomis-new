import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import './VideoIntro.css'


const CONFIG = {

  // How long WE INSPIRE sits completely still — no scale, no breathing,

  // no movement of any kind — before the zoom begins (seconds).

  initialDelay: 1,



  // Where inside the text the "camera" pushes through, as a % of the text's

  // own bounding box. "63.3% 55%" is the middle of the upright of the "P" in

  // INSPIRE. Try "50% 50%" for a dead-center push, or move it onto any

  // other letter.

  zoomOriginX: '63.3%',

  zoomOriginY: '55%',



  // The single, continuous zoom. One GSAP .to() takes the text from its

  // resting size all the way through the letter to fullscreen — no

  // intermediate stages, so there's no perceptible pause or speed reset

  // partway through.

  mainZoom: {

    duration: 3.6,

    scale: 42, // how large the letter grows relative to its resting size

    ease: 'expo.inOut', // smooth acceleration in, no jolt, no plateau

  },



  // The white backdrop fade + SVG mask drop, timed to land right as the

  // letter shape has swallowed the entire viewport. Because it's the same

  // <video> element the whole time (never swapped, never remounted), this

  // is a purely visual cleanup step, not a video change, and it overlaps

  // the tail end of mainZoom rather than running as a separate stage.

  handoff: {

    duration: 0.35,

    ease: 'power1.out',

  },



  // initialDelay (4s) + mainZoom.duration (3.6s) ≈ 7.6s from load to

  // fullscreen. Adjust mainZoom.duration to taste — it's the only lever

  // for the zoom's pacing now that it's a single tween.



  videoSrc: '/videos/school-intro.mp4',

}



/* ─────────────────────────────────────────────────────────────

   WE INSPIRE — HAND-DRAWN DOODLES

───────────────────────────────────────────────────────────── */



function RocketDoodle({ className }) {

  return (

    <svg className={className} viewBox="0 0 90 120" fill="none">

      <path d="M45 8 C58 17 66 36 61 59 C58 69 51 78 45 84 C38 77 31 68 28 58 C23 37 31 18 45 8Z"

        stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      <circle cx="45" cy="39" r="8" stroke="currentColor" strokeWidth="2.7" />

      <path d="M29 57 C22 61 18 67 16 76 L31 69" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />

      <path d="M60 57 C68 61 72 67 74 76 L59 69" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />

      <path d="M38 85 C36 94 40 101 45 111 C50 101 54 94 52 85"

        stroke="currentColor" strokeWidth="3" strokeLinecap="round" />

      <path d="M31 91 L25 99 M59 91 L65 99" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />

    </svg>

  )

}



function PlaneDoodle({ className }) {

  return (

    <svg className={className} viewBox="0 0 190 120" fill="none">

      <path d="M10 83 C26 108 54 104 55 85 C56 66 29 65 31 84 C34 107 86 107 103 75"

        stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 7" />

      <path d="M102 73 L178 18 L145 91 L128 64 Z"

        stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      <path d="M128 64 L177 19" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />

      <path d="M128 64 L124 85 L143 71" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" />

    </svg>

  )

}



function AtomDoodle({ className }) {

  return (

    <svg className={className} viewBox="0 0 110 100" fill="none">

      <ellipse cx="55" cy="50" rx="43" ry="15" stroke="currentColor" strokeWidth="2.5" />

      <ellipse cx="55" cy="50" rx="43" ry="15" transform="rotate(60 55 50)"

        stroke="currentColor" strokeWidth="2.5" />

      <ellipse cx="55" cy="50" rx="43" ry="15" transform="rotate(-60 55 50)"

        stroke="currentColor" strokeWidth="2.5" />

      <circle cx="55" cy="50" r="5" fill="currentColor" />

      <circle cx="97" cy="50" r="3.5" fill="currentColor" />

      <circle cx="34" cy="14" r="3.5" fill="currentColor" />

      <circle cx="35" cy="86" r="3.5" fill="currentColor" />

    </svg>

  )

}



function PaletteDoodle({ className }) {

  return (

    <svg className={className} viewBox="0 0 110 100" fill="none">

      <path d="M54 9 C28 8 10 27 12 51 C14 74 35 87 56 84 C65 83 68 76 63 69 C59 62 66 56 75 59 C89 63 101 52 98 38 C94 20 76 9 54 9Z"

        stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      <circle cx="34" cy="31" r="4.5" stroke="currentColor" strokeWidth="2.4" />

      <circle cx="54" cy="23" r="4.5" stroke="currentColor" strokeWidth="2.4" />

      <circle cx="76" cy="31" r="4.5" stroke="currentColor" strokeWidth="2.4" />

      <circle cx="29" cy="53" r="4.5" stroke="currentColor" strokeWidth="2.4" />

      <path d="M77 65 L101 89" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />

    </svg>

  )

}



function MicroscopeDoodle({ className }) {

  return (

    <svg className={className} viewBox="0 0 100 120" fill="none">

      <path d="M37 13 L54 8 L64 35 L48 41 Z"

        stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />

      <path d="M51 41 C67 48 69 66 61 78 C54 88 41 91 29 84"

        stroke="currentColor" strokeWidth="3" strokeLinecap="round" />

      <path d="M24 82 C38 80 54 81 69 82" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />

      <path d="M45 88 L44 102" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />

      <path d="M20 106 C38 104 58 105 76 106" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />

      <path d="M64 42 L75 64" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />

    </svg>

  )

}



function BulbDoodle({ className }) {

  return (

    <svg className={className} viewBox="0 0 90 110" fill="none">

      <path d="M45 17 C28 16 18 29 18 44 C18 58 27 64 34 71 C38 75 37 81 37 82 L53 82 C53 77 54 73 59 68 C67 61 72 55 72 43 C72 27 61 17 45 17Z"

        stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      <path d="M36 90 C42 89 49 90 55 89 M39 98 H51"

        stroke="currentColor" strokeWidth="3" strokeLinecap="round" />

      <path d="M45 7 V1 M20 16 L14 9 M70 16 L77 9 M11 42 H3 M79 42 H87"

        stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" />

    </svg>

  )

}



function BookDoodle({ className }) {

  return (

    <svg className={className} viewBox="0 0 120 90" fill="none">

      <path d="M60 73 C45 59 29 56 9 62 L10 18 C29 12 47 18 60 31Z"

        stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      <path d="M60 73 C75 59 91 56 111 62 L110 18 C91 12 73 18 60 31Z"

        stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      <path d="M60 31 V73" stroke="currentColor" strokeWidth="2.7" />

      <path d="M21 31 C31 27 42 29 51 34 M22 43 C32 40 42 41 50 46"

        stroke="currentColor" strokeWidth="2" strokeLinecap="round" />

      <path d="M69 34 C79 29 89 27 100 31 M70 46 C79 41 89 40 99 43"

        stroke="currentColor" strokeWidth="2" strokeLinecap="round" />

    </svg>

  )

}



function PencilDoodle({ className }) {

  return (

    <svg className={className} viewBox="0 0 140 60" fill="none">

      <path d="M13 41 L99 8 L117 26 L31 51 Z"

        stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      <path d="M99 8 L108 4 L126 21 L117 26"

        stroke="currentColor" strokeWidth="3" strokeLinecap="round" />

      <path d="M13 41 L7 55 L31 51" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />

      <path d="M19 46 L13 41" stroke="currentColor" strokeWidth="2.5" />

    </svg>

  )

}



function GlobeDoodle({ className }) {

  return (

    <svg className={className} viewBox="0 0 110 125" fill="none">

      <circle cx="55" cy="46" r="34" stroke="currentColor" strokeWidth="3" />

      <path d="M21 46 C39 44 70 48 89 46 M29 27 C43 34 68 35 81 27 M29 65 C45 59 67 59 81 66"

        stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />

      <path d="M55 12 C39 26 39 67 55 80 M55 12 C71 26 72 67 55 80"

        stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />

      <path d="M55 81 V101 M37 107 C48 102 64 102 75 107"

        stroke="currentColor" strokeWidth="3" strokeLinecap="round" />

    </svg>

  )

}



function SaturnDoodle({ className }) {

  return (

    <svg className={className} viewBox="0 0 120 90" fill="none">

      <circle cx="60" cy="45" r="24" stroke="currentColor" strokeWidth="3" />

      <path d="M12 58 C24 75 68 68 94 54 C113 44 113 34 101 30"

        stroke="currentColor" strokeWidth="3" strokeLinecap="round" />

      <path d="M18 35 C31 22 65 24 89 34 C108 42 111 51 102 59"

        stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />

      <circle cx="93" cy="14" r="3" fill="currentColor" />

    </svg>

  )

}



function FlaskDoodle({ className }) {

  return (

    <svg className={className} viewBox="0 0 80 100" fill="none">

      <path d="M31 9 H50 M35 10 V40 L17 76 C13 84 20 91 29 91 H55 C64 91 69 83 64 75 L47 40 V10"

        stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      <path d="M24 68 C35 64 48 72 58 67"

        stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />

      <circle cx="34" cy="76" r="2.5" fill="currentColor" />

      <circle cx="48" cy="80" r="2" fill="currentColor" />

    </svg>

  )

}



function MusicDoodle({ className }) {

  return (

    <svg className={className} viewBox="0 0 85 90" fill="none">

      <path d="M32 61 V19 L67 11 V52 M32 30 L67 22"

        stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      <ellipse cx="22" cy="66" rx="11" ry="8" transform="rotate(-14 22 66)"

        stroke="currentColor" strokeWidth="3" />

      <ellipse cx="57" cy="57" rx="11" ry="8" transform="rotate(-14 57 57)"

        stroke="currentColor" strokeWidth="3" />

    </svg>

  )

}



function CapDoodle({ className }) {

  return (

    <svg className={className} viewBox="0 0 110 80" fill="none">

      <path d="M8 29 L54 10 L102 29 L54 48 Z"

        stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />

      <path d="M29 39 V56 C43 66 67 66 82 55 V39"

        stroke="currentColor" strokeWidth="3" strokeLinecap="round" />

      <path d="M101 30 V55" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />

      <circle cx="101" cy="60" r="4" stroke="currentColor" strokeWidth="2.5" />

    </svg>

  )

}



function RulerDoodle({ className }) {

  return (

    <svg className={className} viewBox="0 0 150 45" fill="none">

      <path d="M6 8 C40 7 107 9 144 7 L144 37 C103 36 44 38 6 37Z"

        stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />

      <path d="M22 8 V20 M38 8 V16 M54 8 V20 M70 8 V16 M86 8 V20 M102 8 V16 M118 8 V20 M134 8 V16"

        stroke="currentColor" strokeWidth="2" />

    </svg>

  )

}



function StarDoodle({ className }) {

  return (

    <svg className={className} viewBox="0 0 60 60" fill="none">

      <path d="M30 5 L36 23 L55 25 L40 37 L45 55 L30 44 L14 55 L20 37 L5 25 L24 23 Z"

        stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />

    </svg>

  )

}



function SparkleDoodle({ className }) {

  return (

    <svg className={className} viewBox="0 0 45 45" fill="none">

      <path d="M22 3 C24 14 27 20 39 22 C28 25 24 29 22 41 C20 30 17 25 6 22 C17 20 20 14 22 3Z"

        stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

    </svg>

  )

}



function SquiggleDoodle({ className }) {

  return (

    <svg className={className} viewBox="0 0 150 50" fill="none">

      <path d="M4 29 C17 6 31 7 40 27 C48 45 61 44 70 25 C79 6 92 7 101 27 C110 45 124 39 145 14"

        stroke="currentColor" strokeWidth="3" strokeLinecap="round" />

    </svg>

  )

}



function ArrowDoodle({ className }) {

  return (

    <svg className={className} viewBox="0 0 120 80" fill="none">

      <path d="M8 12 C21 47 46 64 78 59 C93 57 103 49 111 39"

        stroke="currentColor" strokeWidth="3" strokeLinecap="round" />

      <path d="M98 40 L113 38 L108 53"

        stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

    </svg>

  )

}





/* ─────────────────────────────────────────────────────────────

   COMPLETE DOODLE COMPOSITION

───────────────────────────────────────────────────────────── */



function IntroDoodles({ doodleRef }) {

  return (

    <div ref={doodleRef} className="video-intro__doodles" aria-hidden="true">



      <RocketDoodle className="intro-doodle doodle-rocket" />



      <StarDoodle className="intro-doodle doodle-star-one" />



      <PencilDoodle className="intro-doodle doodle-pencil" />



      <SparkleDoodle className="intro-doodle doodle-spark-one" />



      <AtomDoodle className="intro-doodle doodle-atom" />



      <SparkleDoodle className="intro-doodle doodle-spark-two" />



      <PlaneDoodle className="intro-doodle doodle-plane" />



      <PaletteDoodle className="intro-doodle doodle-palette" />



      <ArrowDoodle className="intro-doodle doodle-arrow" />



      <MicroscopeDoodle className="intro-doodle doodle-microscope" />



      <BulbDoodle className="intro-doodle doodle-bulb" />



      <MusicDoodle className="intro-doodle doodle-music" />



      <BookDoodle className="intro-doodle doodle-book" />



      <RulerDoodle className="intro-doodle doodle-ruler" />



      <FlaskDoodle className="intro-doodle doodle-flask" />



      <SquiggleDoodle className="intro-doodle doodle-squiggle" />



      <SaturnDoodle className="intro-doodle doodle-saturn" />



      <CapDoodle className="intro-doodle doodle-cap" />



      <GlobeDoodle className="intro-doodle doodle-globe" />



      <StarDoodle className="intro-doodle doodle-star-two" />



      <SparkleDoodle className="intro-doodle doodle-spark-three" />



      <SparkleDoodle className="intro-doodle doodle-spark-four" />



      <span className="doodle-dot-cluster doodle-dots-one">

        <i />

        <i />

        <i />

      </span>



      <span className="doodle-dot-cluster doodle-dots-two">

        <i />

        <i />

        <i />

      </span>



    </div>

  )

}



function useViewportSize() {

  const [size, setSize] = useState(() => ({

    w: typeof window !== 'undefined' ? window.innerWidth : 1920,

    h: typeof window !== 'undefined' ? window.innerHeight : 1080,

  }))



  useEffect(() => {

    let frame

    const onResize = () => {

      cancelAnimationFrame(frame)

      frame = requestAnimationFrame(() => {

        setSize({ w: window.innerWidth, h: window.innerHeight })

      })

    }

    window.addEventListener('resize', onResize)

    return () => {

      window.removeEventListener('resize', onResize)

      cancelAnimationFrame(frame)

    }

  }, [])



  return size

}



export default function VideoIntro({ onComplete }) {

  const rootRef = useRef(null)

  const bgRef = useRef(null) // the white background layer

  const maskGroupRef = useRef(null) // <g> wrapping the SVG <text>, animated by GSAP

  const doodlesRef = useRef(null)

  const videoRef = useRef(null) // the ONE video element, never swapped or remounted

  const [revealed, setRevealed] = useState(false)

  const { w, h } = useViewportSize()



  // Kick playback once, on mount. This is the only <video> element that

  // will ever exist for this experience — it stays mounted in the exact

  // same place in the tree for the component's whole lifetime, so its

  // playback position is never reset.

  useEffect(() => {

    const video = videoRef.current

    if (!video) return

    const playPromise = video.play()

    if (playPromise && typeof playPromise.catch === 'function') {

      playPromise.catch(() => {

        /* autoplay was blocked; will resume on first user gesture */

      })

    }

  }, [])



  useEffect(() => {

    const prefersReducedMotion = window.matchMedia(

      '(prefers-reduced-motion: reduce)'

    ).matches



    const heroEls = (sel = '.hero-anim') =>




      rootRef.current?.parentElement?.querySelectorAll(




        sel.split(',').map((s) => `.hero-ui ${s.trim()}`).join(', ')




      ) ?? []





    const ctx = gsap.context(() => {

      if (prefersReducedMotion) {

        const tl = gsap.timeline({

          delay: CONFIG.initialDelay,

          onComplete: () => {

            setRevealed(true)

            onComplete?.()

          },

        })

        // Hide doodles first

        tl.set(doodlesRef.current, {

          opacity: 0,

        })

        // Then fade the white background

        tl.to(bgRef.current, {

          duration: 0.8,

          opacity: 0,

          ease: 'power1.out',

        })

      tl.to(heroEls(), { duration: 0.8, autoAlpha: 1, ease: 'power1.out' }, '<0.2')

        return

      }



      gsap.set(maskGroupRef.current, {

        transformOrigin: `${CONFIG.zoomOriginX} ${CONFIG.zoomOriginY}`,

        scale: 1,

      })



      const tl = gsap.timeline({

        delay: CONFIG.initialDelay,

        defaults: { transformOrigin: `${CONFIG.zoomOriginX} ${CONFIG.zoomOriginY}` },

        onComplete: () => {

          setRevealed(true)

          onComplete?.()

        },

      })



      // The text holds perfectly still for CONFIG.initialDelay (4s) — that's

      // the timeline's `delay` above, not a tween, so nothing animates

      // during the hold. Then one single continuous zoom takes it from

      // resting size through the letter to fullscreen, smoothly

      // accelerating the whole way with no intermediate stage boundaries.

      // Start the WE INSPIRE zoom

tl.to(maskGroupRef.current, {

  duration: CONFIG.mainZoom.duration,

  scale: CONFIG.mainZoom.scale,

  ease: CONFIG.mainZoom.ease,

})



// Keep doodles visible during the beginning of the zoom,

// then gently fade them away.

tl.to(

  doodlesRef.current,

  {

    opacity: 0,

    duration: 0.6,

    ease: 'power1.out',

  },

  '-=2.7'

)



      // Fade the white background out just as the letter shape has

      // swallowed the entire viewport, so removing the mask afterwards is

      // a zero-change no-op visually (same video, same frame, no cut).

      // This overlaps the tail of the single zoom tween above rather than

      // running as its own sequential stage.

      tl.to(

        bgRef.current,

        {

          duration: CONFIG.handoff.duration,

          opacity: 0,

          ease: CONFIG.handoff.ease,

        },

        `-=${CONFIG.handoff.duration}`

      )

    // marquee + scrims: fade only (they're edge-anchored)
    tl.to(
      heroEls('.hero-marquee, .hero-scrim'),
      { duration: 0.9, autoAlpha: 1, ease: 'power2.out' },
      '<'
    )

    // nav, heading, CTA: fade + small rise, light stagger
    tl.fromTo(
      heroEls('.hero-nav, .hero-heading, .hero-cta'),
      { autoAlpha: 0, y: 10 },
      {
        duration: 0.9,
        autoAlpha: 1,
        y: 0,
        ease: 'power3.out',
        stagger: 0.12,
        clearProps: 'transform',
      },
      '<'
    )

    }, rootRef)



    return () => ctx.revert()

  }, [onComplete])



  return (

    <div

      ref={rootRef}

      className={`video-intro${revealed ? ' video-intro--revealed' : ''}`}

    >

      {/* White background layer, faded out only once the mask already

          covers the full frame — never creates a visible cut. */}

      <div ref={bgRef} className="video-intro__bg" />

      {!revealed && (

  <IntroDoodles doodleRef={doodlesRef} />

)}



      {/* This SVG (and the <video> inside it) stays mounted for the entire

          lifetime of the component. Nothing is ever swapped or remounted:

          we only toggle the `mask` attribute off once the letter has grown

          to cover the full viewport, which reveals the rest of the frame

          with zero visual change — guaranteeing one continuous video with

          no cut, restart, flash or flicker. */}

      <svg

        className="video-intro__mask-svg"

        width="100%"

        height="100%"

        viewBox={`0 0 ${w} ${h}`}

        preserveAspectRatio="xMidYMid slice"

        aria-hidden="true"

      >

        <defs>

          <mask

            id="wordMask"

            maskUnits="userSpaceOnUse"

            x="0"

            y="0"

            width={w}

            height={h}

          >

            {/* Everything outside the letters stays black -> hidden,

                revealing the white page behind the SVG. */}

            <rect x="0" y="0" width={w} height={h} fill="black" />

            <g ref={maskGroupRef}>

              <text

                x="50%"

                y="50%"

                textAnchor="middle"

                dominantBaseline="central"

                className="video-intro__mask-text"

              >

                WE INSPIRE

              </text>

            </g>

          </mask>

        </defs>



        {/* The actual fullscreen video, only visible through the text mask

            above while `revealed` is false — a real SVG text mask, not a

            fake transparent-text-over-video overlay. Once revealed, the

            mask attribute is removed and the same element simply fills

            the screen. */}

        <foreignObject

          x="0"

          y="0"

          width={w}

          height={h}

          mask={revealed ? undefined : 'url(#wordMask)'}

        >

          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}

          <video

            ref={videoRef}

            xmlns="http://www.w3.org/1999/xhtml"

            className="video-intro__video"

            src={CONFIG.videoSrc}

            autoPlay

            muted

            playsInline

            loop

            preload="auto"

            aria-hidden="true"

          />

        </foreignObject>

      </svg>



      {/* Visually-hidden but accessible heading, since the visible "WE

          INSPIRE" lives inside an aria-hidden SVG mask. */}

      <h1 className="video-intro__sr-heading">WE INSPIRE</h1>

    </div>

  )

}
