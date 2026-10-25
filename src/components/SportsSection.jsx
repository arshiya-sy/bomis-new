import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import AdmissionsModal from './AdmissionsModal.jsx'
import './SportsSection.css'

gsap.registerPlugin(ScrollTrigger)

// ─────────────────────────────────────────────────────────────
// SPORTS COMPLEX — "BORN TO PLAY."
//
// Homepage section, rendered after InfrastructureSection.
// Self-contained: its own gsap.context()/matchMedia, scoped to this
// section's root node, so it cannot touch any other section's animation.
// All classes are prefixed `sports-`; no global CSS.
//
// Content is fully visible by default (no JS, reduced motion, or before
// GSAP runs). GSAP only adds the entrance states when motion is allowed.
//
// SCROLLER: index.css makes #root the element that scrolls (the window
// never does), so every ScrollTrigger here points `scroller` at the real
// scrolling ancestor — the same approach CuriositySection/PurposeSection use.
// ─────────────────────────────────────────────────────────────

// The CTA links to the dedicated Sports page (THE PLAYVERSE). Set this to ''
// to fall back to opening the admissions enquiry form instead.
const SPORTS_PAGE_URL = '/sports'

// ── Photos ───────────────────────────────────────────────
// All real BOMIS KR Puram photographs, saved as optimised WebP crops in
// public/images/sports/ (two sizes each, so phones download the small one).
// To change a photo, replace the files and keep the same names, or point
// `src`/`srcSet` below at the new ones.
const photo = (name, small, large, width, height, alt) => ({
  src: `/images/sports/${name}-${large}.webp`,
  srcSet: `/images/sports/${name}-${small}.webp ${small}w, /images/sports/${name}-${large}.webp ${large}w`,
  width,
  height,
  alt,
})

const SPORTS = [
  {
    id: 'football',
    number: '02',
    name: 'Football',
    copy: 'Where teamwork, confidence, and a love for the game come together.',
    note: 'goal!',
    treatment: 'sticker',
    image: photo('football', 600, 960, 960, 1200, 'The artificial-turf football field at BOMIS KR Puram'),
  },
  {
    id: 'basketball',
    number: '03',
    name: 'Basketball',
    copy: 'Big energy, bold moves, and stronger teamwork.',
    note: 'swish!',
    treatment: 'court',
    image: photo('basketball', 560, 900, 900, 900, 'A basketball hoop on the BOMIS KR Puram campus'),
  },
  {
    id: 'cricket',
    number: '04',
    name: 'Cricket',
    copy: 'Building focus, patience, and team spirit with every innings.',
    note: 'howzat!',
    treatment: 'seam',
    image: photo('cricket', 640, 1200, 1200, 750, 'The cricket practice nets at BOMIS KR Puram'),
  },
  {
    id: 'badminton',
    number: '05',
    name: 'Indoor Badminton',
    copy: 'Agility, precision, and the thrill of every rally.',
    note: 'smash!',
    treatment: 'polaroid',
    image: photo('badminton', 520, 900, 900, 1050, 'The indoor badminton courts at BOMIS KR Puram'),
  },
  {
    id: 'pickleball',
    number: '06',
    name: 'Pickleball',
    copy: 'Fast-paced rallies, quick thinking, and plenty of fun.',
    note: 'rally!',
    treatment: 'ball',
    image: photo('pickleball', 520, 900, 900, 900, 'Pickleball courts at BOMIS KR Puram'),
  },
  {
    id: 'skating',
    number: '07',
    name: 'Skating',
    copy: 'Finding balance, building confidence, and discovering the joy of movement — one glide at a time.',
    note: 'glide!',
    treatment: 'speed',
    image: photo('skating', 640, 1100, 1100, 733, 'Students skating on the BOMIS KR Puram sports court'),
  },
]

const TICKER = ['Swimming', 'Football', 'Basketball', 'Cricket', 'Badminton', 'Pickleball', 'Skating']

// Returns the nearest ancestor that genuinely scrolls vertically, or window.
function findScroller(el) {
  let node = el.parentElement
  while (node && node !== document.body && node !== document.documentElement) {
    const { overflowY } = getComputedStyle(node)
    if (/(auto|scroll|overlay)/.test(overflowY) && node.scrollHeight > node.clientHeight) return node
    node = node.parentElement
  }
  return window
}

// ── Hand-drawn doodles (same stroke language as the rest of the site) ──
const Svg = ({ children, viewBox, className }) => (
  <svg className={className} viewBox={viewBox} fill="none" aria-hidden="true" focusable="false">
    {children}
  </svg>
)
const stroke = { stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' }

function BallDoodle({ className }) {
  return (
    <Svg className={className} viewBox="0 0 48 48">
      <circle cx="24" cy="24" r="20" {...stroke} fill="#fafaf8" />
      <path d="M24 14 L32 20 L29 30 L19 30 L16 20 Z" {...stroke} fill="#0b1b3d" />
      <path d="M24 14 V5 M32 20 L41 16 M29 30 L35 39 M19 30 L13 39 M16 20 L7 16" {...stroke} />
    </Svg>
  )
}
function ShuttleDoodle({ className }) {
  return (
    <Svg className={className} viewBox="0 0 48 60">
      <path d="M17 44 C17 50 31 50 31 44 L31 41 L17 41 Z" {...stroke} />
      <path d="M17 41 L7 6 M31 41 L41 6 M21 41 L17 4 M27 41 L31 4 M24 41 V3" {...stroke} />
      <path d="M9 14 C18 11 30 11 39 14 M11 24 C19 21 29 21 37 24" {...stroke} />
    </Svg>
  )
}
function HoopDoodle({ className }) {
  return (
    <Svg className={className} viewBox="0 0 60 56">
      <path d="M8 6 H52 V24 H8 Z" {...stroke} />
      <path d="M18 24 H42 L38 50 H22 Z" {...stroke} />
      <path d="M20 31 L40 38 M40 31 L20 38 M21 43 L39 47 M39 43 L21 47" {...stroke} strokeWidth="1.8" />
    </Svg>
  )
}
function BatDoodle({ className }) {
  return (
    <Svg className={className} viewBox="0 0 64 64">
      <path d="M44 8 L56 20 L27 49 C24 52 18 52 15 49 C12 46 12 40 15 37 Z" {...stroke} />
      <path d="M17 47 L6 58" {...stroke} strokeWidth="4" />
      <circle cx="51" cy="50" r="7" {...stroke} />
      <path d="M46 46 C49 49 53 53 56 54" {...stroke} strokeWidth="1.6" />
    </Svg>
  )
}
function PaddleDoodle({ className }) {
  return (
    <Svg className={className} viewBox="0 0 60 64">
      <rect x="10" y="4" width="34" height="38" rx="16" {...stroke} />
      <path d="M27 42 V60" {...stroke} strokeWidth="5" />
      <circle cx="49" cy="50" r="7" {...stroke} />
      <path d="M47 48 h0.1 M51 48 h0.1 M49 52 h0.1" {...stroke} strokeWidth="2.6" />
    </Svg>
  )
}
function SkateDoodle({ className }) {
  return (
    <Svg className={className} viewBox="0 0 64 56">
      <path d="M12 6 H28 C31 6 32 8 32 11 V23 L48 29 C53 31 56 35 56 40 H10 V9 C10 7 11 6 12 6 Z" {...stroke} />
      <path d="M10 40 H56 V44 H10 Z" {...stroke} />
      <circle cx="17" cy="50" r="4" {...stroke} />
      <circle cx="31" cy="50" r="4" {...stroke} />
      <circle cx="45" cy="50" r="4" {...stroke} />
      <path d="M16 14 H26 M16 20 H26" {...stroke} />
    </Svg>
  )
}
function SpeedLines({ className }) {
  return (
    <Svg className={className} viewBox="0 0 120 70">
      <path d="M8 10 H84 M28 30 H116 M4 50 H90 M40 66 H104" {...stroke} strokeWidth="5" />
    </Svg>
  )
}
function WhistleDoodle({ className }) {
  return (
    <Svg className={className} viewBox="0 0 64 48">
      <path d="M6 18 H34 C44 18 52 24 52 32 C52 40 45 44 38 44 C30 44 24 38 24 30 L6 30 Z" {...stroke} />
      <circle cx="38" cy="31" r="4" {...stroke} />
      <path d="M50 10 L56 4 M54 16 L61 14 M44 8 L45 1" {...stroke} />
    </Svg>
  )
}
function SparkleDoodle({ className }) {
  return (
    <Svg className={className} viewBox="0 0 40 40">
      <path d="M20 3 C20.8 12 21 19.2 30 20 C21 20.8 20.8 28 20 37 C19.2 28 19 20.8 10 20 C19 19.2 19.2 12 20 3Z" {...stroke} strokeWidth="2.2" />
    </Svg>
  )
}
function StarDoodle({ className }) {
  return (
    <Svg className={className} viewBox="0 0 48 48">
      <path d="M24 4 L29.5 17.5 L44 18.5 L33 28 L36.5 42.5 L24 34.8 L11.5 42.5 L15 28 L4 18.5 L18.5 17.5 Z" {...stroke} strokeWidth="2.2" />
    </Svg>
  )
}
function RippleDoodle({ className }) {
  return (
    <Svg className={className} viewBox="0 0 120 60">
      <path className="sports-ripple-1" d="M10 30 C10 18 110 18 110 30 C110 42 10 42 10 30 Z" {...stroke} />
      <path className="sports-ripple-2" d="M30 30 C30 24 90 24 90 30 C90 36 30 36 30 30 Z" {...stroke} />
      <path className="sports-ripple-3" d="M48 30 C48 28 72 28 72 30 C72 32 48 32 48 30 Z" {...stroke} />
    </Svg>
  )
}
function CurlyArrow({ className }) {
  return (
    <Svg className={className} viewBox="0 0 70 56">
      <path
        d="M4 14 C10 6 24 4 30 13 C36 22 26 30 19 25 C13 21 16 13 23 13.5 C34 14.3 45 22 48 34"
        {...stroke}
        strokeWidth="2.6"
        pathLength="1"
        className="sports-draw"
      />
      <path d="M40 27 L49 35 L57 25" {...stroke} strokeWidth="2.6" />
    </Svg>
  )
}
function Swoosh({ className }) {
  return (
    <svg className={className} viewBox="0 0 400 40" preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">
      <path
        className="sports-draw"
        d="M4 26 C70 10 140 34 210 20 C270 8 330 14 396 6"
        pathLength="1"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
      />
    </svg>
  )
}

// Fallback art if a photo ever fails to load: a branded
// panel with the sport's doodle, so the layout never shows a broken image.
const FALLBACK_ART = { cricket: BatDoodle, badminton: ShuttleDoodle, pickleball: PaddleDoodle, football: BallDoodle, basketball: HoopDoodle, skating: SkateDoodle }

function SportPhoto({ sport, sizes }) {
  const [failed, setFailed] = useState(false)
  const { image } = sport
  if (failed) {
    const Art = FALLBACK_ART[sport.id] || SparkleDoodle
    return (
      <div className="sports-photo-fallback" role="img" aria-label={`${sport.name} illustration`}>
        <Art className="sports-photo-fallback__art" />
      </div>
    )
  }
  return (
    <img
      src={image.src}
      srcSet={image.srcSet}
      sizes={sizes}
      width={image.width}
      height={image.height}
      alt={image.alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  )
}

const SIZES = {
  speed: '(max-width: 719px) 88vw, (max-width: 1023px) 80vw, 620px',
  sticker: '(max-width: 719px) 88vw, (max-width: 1023px) 46vw, 560px',
  court: '(max-width: 719px) 80vw, (max-width: 1023px) 42vw, 460px',
  seam: '(max-width: 719px) 92vw, (max-width: 1023px) 60vw, 640px',
  polaroid: '(max-width: 719px) 72vw, (max-width: 1023px) 40vw, 400px',
  ball: '(max-width: 719px) 74vw, (max-width: 1023px) 40vw, 400px',
}

const NOTE_DOODLE = { sticker: BallDoodle, court: HoopDoodle, seam: BatDoodle, polaroid: ShuttleDoodle, ball: PaddleDoodle, speed: SkateDoodle }

function SportCard({ sport }) {
  const Doodle = NOTE_DOODLE[sport.treatment]
  const headingId = `sports-${sport.id}-title`
  return (
    <article className={`sports-card sports-card--${sport.treatment}`} aria-labelledby={headingId}>
      <div className="sports-card__visual">
        <div className="sports-media">
          <div className="sports-media__inner">
            <SportPhoto sport={sport} sizes={SIZES[sport.treatment]} />
          </div>
        </div>
        {sport.treatment === 'speed' && <SpeedLines className="sports-speed" />}
        {sport.treatment === 'polaroid' && (
          <>
            <span className="sports-tape sports-tape--a" aria-hidden="true" />
            <span className="sports-tape sports-tape--b" aria-hidden="true" />
          </>
        )}
        <span className="sports-card__note" aria-hidden="true">
          {sport.note}
        </span>
        <span className="sports-card__doodle">
          <Doodle className="sports-card__doodle-art" />
        </span>
      </div>
      <div className="sports-card__body">
        <span className="sports-card__num" aria-hidden="true">
          {sport.number}
        </span>
        <h3 id={headingId} className="sports-card__name">
          {sport.name}
        </h3>
        <p className="sports-card__copy">{sport.copy}</p>
      </div>
    </article>
  )
}

// Splits a word into per-letter spans for the headline entrance.
function Letters({ text }) {
  return text.split('').map((ch, i) => (
    <span className="sports-char" key={`${ch}${i}`}>
      {ch}
    </span>
  ))
}

export default function SportsSection() {
  const sectionRef = useRef(null)
  const [enquiryOpen, setEnquiryOpen] = useState(false)

  useEffect(() => {
    const root = sectionRef.current
    if (!root) return undefined
    const scroller = findScroller(root)

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add(
        {
          motion: '(prefers-reduced-motion: no-preference)',
          isDesktop: '(min-width: 1024px)',
        },
        ({ conditions }) => {
          if (!conditions.motion) return undefined
          const q = gsap.utils.selector(root)
          const reveal = (trigger, start = 'top 82%') => ({ trigger, scroller, start, once: true })

          // A — headline: letters rise out of their line, the ball drops in
          // and bounces into place as the full stop, the swoosh draws.
          const intro = gsap.timeline({ scrollTrigger: reveal(q('.sports-intro')[0], 'top 72%') })
          intro
            .from(q('.sports-eyebrow'), { y: 16, opacity: 0, duration: 0.5, ease: 'power2.out' })
            .from(q('.sports-char'), { yPercent: 115, rotate: 8, duration: 0.85, ease: 'power4.out', stagger: 0.04 }, '-=0.2')
            .from(q('.sports-title__ball'), { y: -260, rotate: -200, duration: 1.15, ease: 'bounce.out' }, '-=0.55')
            .fromTo(q('.sports-title .sports-draw'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut' }, '-=0.6')
            .from(q('.sports-intro__side > *'), { y: 26, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.1 }, '-=0.7')
            .fromTo(q('.sports-intro__note .sports-draw'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.out' }, '-=0.3')
            .from(q('.sports-intro .sports-doodle'), { scale: 0, rotate: -40, opacity: 0, duration: 0.6, ease: 'back.out(2.2)', stagger: 0.06 }, 0.4)

          // Ticker drifts sideways with the scroll (the "transition" band).
          gsap.fromTo(
            q('.sports-ticker__track'),
            { xPercent: 0 },
            {
              xPercent: -18,
              ease: 'none',
              scrollTrigger: { trigger: q('.sports-ticker')[0], scroller, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
            },
          )

          // B — the pool: photo wipes up like rising water, the giant
          // outline "SWIM" slides across, stickers pop on.
          const pool = q('.sports-pool')[0]
          const poolTl = gsap.timeline({ scrollTrigger: reveal(pool, 'top 75%') })
          poolTl
            .fromTo(q('.sports-pool__media'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power3.inOut', clearProps: 'clipPath' })
            .from(q('.sports-pool__media img'), { scale: 1.2, duration: 1.8, ease: 'power3.out' }, 0)
            .from(q('.sports-pool__body > *'), { y: 28, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.09 }, 0.35)
            .from(q('.sports-sticker'), { scale: 0.2, opacity: 0, duration: 0.55, ease: 'back.out(2.4)', stagger: 0.12 }, 0.9)
          gsap.fromTo(
            q('.sports-pool__word'),
            { xPercent: 6 },
            { xPercent: -10, ease: 'none', scrollTrigger: { trigger: pool, scroller, start: 'top bottom', end: 'bottom top', scrub: 0.8 } },
          )

          // Cards: image reveal (clip wipe + settle), then the text.
          q('.sports-card').forEach((card, i) => {
            const media = card.querySelector('.sports-media')
            const img = card.querySelector('.sports-media__inner')
            const tl = gsap.timeline({ scrollTrigger: reveal(card, 'top 85%') })
            const from = ['inset(0% 100% 0% 0%)', 'inset(0% 0% 100% 0%)', 'inset(0% 0% 0% 100%)'][i % 3]
            tl.fromTo(media, { clipPath: from }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.inOut', clearProps: 'clipPath' })
              .from(img, { scale: 1.22, duration: 1.5, ease: 'power3.out' }, 0)
              .from(card.querySelectorAll('.sports-card__body > *'), { y: 24, opacity: 0, duration: 0.6, ease: 'power3.out', stagger: 0.08 }, 0.45)
              .from(card.querySelectorAll('.sports-card__note, .sports-card__doodle'), { scale: 0, rotate: -30, opacity: 0, duration: 0.5, ease: 'back.out(2.4)', stagger: 0.08 }, 0.8)

            // Gentle parallax on larger screens only.
            if (conditions.isDesktop) {
              gsap.fromTo(
                card.querySelector('.sports-card__visual'),
                { y: 30 * ((i % 2) + 1) },
                { y: -30 * ((i % 2) + 1), ease: 'none', scrollTrigger: { trigger: card, scroller, start: 'top bottom', end: 'bottom top', scrub: 1 } },
              )
            }
          })

          // The dashed pass from the football to the hoop draws with the scroll.
          const pass = q('.sports-pass')[0]
          if (pass && conditions.isDesktop) {
            gsap.fromTo(
              pass,
              { clipPath: 'inset(0% 100% 0% 0%)' },
              { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: q('.sports-grid')[0], scroller, start: 'top 70%', end: 'top 10%', scrub: 0.8 } },
            )
          }

          // C — CTA.
          gsap.from(q('.sports-cta > :not(.sports-cta__star)'), { y: 30, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.1, scrollTrigger: reveal(q('.sports-cta')[0], 'top 85%') })

          return undefined
        },
      )
      return () => mm.revert()
    }, root)

    return () => ctx.revert()
  }, [])

  const ctaInner = (
    <>
      <span>Explore Our Sports Complex</span>
      <span className="sports-cta__arrow" aria-hidden="true">
        →
      </span>
    </>
  )

  return (
    <section id="sports" className="sports" ref={sectionRef} aria-labelledby="sports-title">
      <svg className="sports-edge sports-edge--top" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M0 0 H1440 V22 C1320 52 1200 52 1080 30 C960 8 840 8 720 30 C600 52 480 52 360 30 C240 8 120 8 0 30 Z" />
      </svg>

      {/* ── A. Introduction ─────────────────────────────── */}
      <div className="sports-wrap">
        <header className="sports-intro">
          <div className="sports-intro__type">
            <p className="sports-eyebrow">Sports at BOMIS · Seven ways to play</p>
            <h2 id="sports-title" className="sports-title">
              <span className="sports-sr">Born to play.</span>
              <span className="sports-title__line" aria-hidden="true">
                <span className="sports-title__mask">
                  <Letters text="BORN" />
                </span>
              </span>
              <span className="sports-title__line" aria-hidden="true">
                <span className="sports-title__mask sports-title__to">
                  <Letters text="TO" />
                </span>
                <span className="sports-title__play">
                  <span className="sports-title__mask">
                    <Letters text="PLAY" />
                  </span>
                  <BallDoodle className="sports-title__ball" />
                  <Swoosh className="sports-title__swoosh" />
                </span>
              </span>
            </h2>
          </div>

          <div className="sports-intro__side">
            <p className="sports-tagline">
              Big Dreams. <span>Bigger Playgrounds.</span>
            </p>
            <p className="sports-lede">
              Because learning doesn&rsquo;t stop at the classroom door. From the swimming pool to the
              football field, every game is an opportunity to build confidence, discover strengths, and
              grow together.
            </p>
            <p className="sports-intro__note">
              scroll down &amp; dive in
              <CurlyArrow className="sports-intro__arrow" />
            </p>
          </div>

          <div className="sports-doodles" aria-hidden="true">
            <span className="sports-doodle sports-doodle--whistle">
              <WhistleDoodle className="sports-doodle__art" />
            </span>
            <span className="sports-doodle sports-doodle--shuttle">
              <ShuttleDoodle className="sports-doodle__art" />
            </span>
            <span className="sports-doodle sports-doodle--star">
              <StarDoodle className="sports-doodle__art" />
            </span>
            <span className="sports-doodle sports-doodle--sparkle">
              <SparkleDoodle className="sports-doodle__art" />
            </span>
            <span className="sports-doodle sports-doodle--bat">
              <BatDoodle className="sports-doodle__art" />
            </span>
          </div>
        </header>
      </div>

      {/* ── Ticker: the band between the intro and the showcase ── */}
      <div className="sports-ticker" aria-hidden="true">
        <div className="sports-ticker__track">
          {[0, 1, 2].map((r) =>
            TICKER.map((name, i) => (
              <span className="sports-ticker__item" key={`${r}-${name}`}>
                <span className={i % 2 ? 'sports-ticker__word sports-ticker__word--outline' : 'sports-ticker__word'}>{name}</span>
                <SparkleDoodle className="sports-ticker__spark" />
              </span>
            )),
          )}
        </div>
      </div>

      <div className="sports-wrap">
        {/* ── B1. The pool (featured) ─────────────────────── */}
        <article className="sports-pool" aria-labelledby="sports-swimming-title">
          <div className="sports-pool__visual">
            <div className="sports-pool__media">
              <picture>
                <source media="(max-width: 719px)" srcSet="/images/sports/swimming-tall-720.webp" width="720" height="900" />
                <img
                  src="/images/sports/swimming-wide-1600.webp"
                  srcSet="/images/sports/swimming-wide-960.webp 960w, /images/sports/swimming-wide-1600.webp 1600w"
                  sizes="(max-width: 719px) 92vw, (max-width: 1023px) 92vw, 820px"
                  width="1600"
                  height="1067"
                  alt="The indoor, semi-Olympic-size swimming pool at BOMIS KR Puram"
                  loading="lazy"
                  decoding="async"
                />
              </picture>
            </div>
            <RippleDoodle className="sports-pool__ripple" />
            <span className="sports-pool__word" aria-hidden="true">
              SWIM.
            </span>
          </div>

          <div className="sports-pool__body">
            <span className="sports-pool__kicker">
              <span className="sports-card__num">01</span> The pool
            </span>
            <h3 id="sports-swimming-title" className="sports-pool__name">
              Swimming
            </h3>
            <p className="sports-pool__copy">
              A temperature-controlled, semi-Olympic-size indoor swimming pool designed for year-round
              swimming.
            </p>
            <ul className="sports-stickers" aria-label="Pool highlights">
              <li className="sports-sticker">
                <span className="sports-sticker__label sports-sticker--yellow">Indoor</span>
              </li>
              <li className="sports-sticker">
                <span className="sports-sticker__label sports-sticker--sky">Temperature-controlled</span>
              </li>
              <li className="sports-sticker">
                <span className="sports-sticker__label sports-sticker--white">Semi-Olympic size</span>
              </li>
            </ul>
            <p className="sports-pool__note" aria-hidden="true">
              swim all year round!
            </p>
          </div>
        </article>

        {/* ── B2. The other five, as an editorial spread ─────── */}
        <div className="sports-grid">
          <svg className="sports-pass" viewBox="0 0 600 220" fill="none" aria-hidden="true" focusable="false">
            <path
              d="M20 200 C120 40 360 -20 580 70"
              pathLength="1"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="10 12"
            />
            <path d="M560 52 L582 70 L556 80" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {SPORTS.map((sport) => (
            <SportCard key={sport.id} sport={sport} />
          ))}

          {/* ── C. Call to action ─────────────────────────── */}
          <div className="sports-cta">
            <StarDoodle className="sports-cta__star" />
            <p className="sports-cta__kicker">seven sports, one campus</p>
            <p className="sports-cta__title">
              A Whole World of Play <span>Awaits.</span>
            </p>
            <div className="sports-cta__action">
              {SPORTS_PAGE_URL ? (
                <a className="sports-cta__btn" href={SPORTS_PAGE_URL}>
                  {ctaInner}
                </a>
              ) : (
                <button type="button" className="sports-cta__btn" onClick={() => setEnquiryOpen(true)} aria-haspopup="dialog">
                  {ctaInner}
                </button>
              )}
            </div>
            {!SPORTS_PAGE_URL && <p className="sports-cta__hint">Book a campus visit to see them in person.</p>}
          </div>
        </div>
      </div>

      <svg className="sports-edge sports-edge--bottom" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M0 60 H1440 V38 C1320 8 1200 8 1080 30 C960 52 840 52 720 30 C600 8 480 8 360 30 C240 52 120 52 0 30 Z" />
      </svg>

      {!SPORTS_PAGE_URL && <AdmissionsModal isOpen={enquiryOpen} onClose={() => setEnquiryOpen(false)} />}
    </section>
  )
}
