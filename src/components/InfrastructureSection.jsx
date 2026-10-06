import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import './InfrastructureSection.css'

// ─────────────────────────────────────────────────────────────
// CONTENT — reused verbatim from the existing infrastructure
// data (titles, badges, descriptions, photo URLs). Nothing here
// is invented; only the presentation (open-book UI) is new.
// ─────────────────────────────────────────────────────────────
const SECTION_INTRO =
  "At BOMIS, education is not just about grades - it's about growth. Our holistic " +
  'learning environment is designed to nurture every child into a well-rounded ' +
  'individual with strong values, global awareness, and 21st-century skills. From ' +
  'classrooms to creative studios, playgrounds to performance halls - learning ' +
  'happens everywhere.'

const PAGES = [
  {
    id: 'smart-classrooms',
    number: '01',
    label: 'Interactive Learning',
    titleLines: [
      { text: 'SMART', hl: false },
      { text: 'TECH-ENABLED', hl: false },
      { text: 'CLASSROOMS', hl: true },
    ],
    description:
      'Our classrooms go beyond chalk and talk - they’re equipped with cutting-edge ' +
      'technology that makes learning immersive, interactive, and impactful. With ' +
      'smart boards, digital tools, and adaptive content, we empower students to ' +
      'think critically and learn joyfully in a future-ready environment.',
    note: 'think!',
    accent: '#EC4899',
    tint: '#FDF1F6',
    doodles: ['lightbulb', 'cursor', 'sparkle'],
    images: [
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786099964/WhatsApp_Image_2026-08-07_at_4.22.02_PM_1_xzbz2l.jpg',
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786099964/WhatsApp_Image_2026-08-07_at_4.22.03_PM_jtf52r.jpg',
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786099966/WhatsApp_Image_2026-08-07_at_4.22.01_PM_hnq8ck.jpg',
    ],
  },
  {
    id: 'science-labs',
    number: '02',
    label: 'Hands-on Science',
    titleLines: [
      { text: 'INTERACTIVE', hl: false },
      { text: 'SCIENCE &', hl: true },
      { text: 'INNOVATION LABS', hl: false },
    ],
    description:
      'Here, curiosity sparks discovery. Our modern science and innovation labs are ' +
      'hands-on spaces where students explore concepts through experiments, design ' +
      'their own projects, and ignite a lifelong love for inquiry, problem-solving, ' +
      'and creative thinking.',
    note: 'explore!',
    accent: '#14B8A6',
    tint: '#ECFBF8',
    doodles: ['atom', 'flask', 'formula'],
    images: [
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786101604/WhatsApp_Image_2026-08-07_at_4.29.07_PM_1_lupc1v.jpg',
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786101604/WhatsApp_Image_2026-08-07_at_4.29.10_PM_1_khsjdt.jpg',
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786101605/WhatsApp_Image_2026-08-07_at_4.29.09_PM_1_z8sfqy.jpg',
    ],
  },
  {
    id: 'performing-arts',
    number: '03',
    label: 'Creative Arts',
    titleLines: [
      { text: 'PERFORMING', hl: false },
      { text: 'ARTS STUDIOS', hl: true },
      { text: '& MUSIC LABS', hl: false },
    ],
    description:
      'Expression is celebrated at BOMIS. From drama and dance to vocals and ' +
      'instruments, our fully equipped studios and music labs nurture artistic ' +
      'talents, boost confidence, and let students find their unique voice on ' +
      'stage and beyond.',
    note: 'shine!',
    accent: '#EF4444',
    tint: '#FEF2F2',
    doodles: ['musicNote', 'star', 'curveLine'],
    images: [
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786101678/WhatsApp_Image_2026-08-07_at_4.33.55_PM_cdecw3.jpg',
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786101873/IMG_1151_n7jnvl.jpg',
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786101873/IMG_1173_gvja22.jpg',
    ],
  },
  {
    id: 'sports-complex',
    number: '04',
    label: 'Athletics & Play',
    titleLines: [
      { text: 'INDOOR &', hl: false },
      { text: 'OUTDOOR', hl: false },
      { text: 'SPORTS COMPLEX', hl: true },
    ],
    description:
      'Whether it’s sprinting on the field or strategizing on the court, our sports ' +
      'complex fosters fitness, teamwork, and resilience. With professional ' +
      'facilities for multiple sports, every child gets the chance to move, play, ' +
      'and shine.',
    note: 'go team!',
    accent: '#3B82F6',
    tint: '#EFF6FF',
    doodles: ['ballMotion', 'trophy'],
    images: [
      'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?auto=format&fit=crop&q=80&w=1200',
      'https://res.cloudinary.com/dspezarxg/image/upload/v1783489460/Football_2_czvmms.png',
      'https://res.cloudinary.com/dspezarxg/image/upload/v1783489443/Basketball_2_psfzki.png',
    ],
  },
  {
    id: 'it-labs',
    number: '05',
    label: 'Digital Fluency',
    titleLines: [
      { text: 'IT', hl: false },
      { text: 'LABS', hl: true },
    ],
    description:
      'Our state-of-the-art IT Labs introduce students to the world of technology ' +
      'through hands-on learning in coding, digital tools, and responsible internet ' +
      'use. Designed to build 21st-century skills, they inspire innovation, ' +
      'creativity, and tech fluency from an early age.',
    note: 'code on!',
    accent: '#8B5CF6',
    tint: '#F5F0FF',
    doodles: ['cursor', 'brackets', 'pixelDots'],
    images: [
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786101722/WhatsApp_Image_2026-08-07_at_4.35.53_PM_pb2smz.jpg',
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786101710/WhatsApp_Image_2026-08-07_at_4.35.55_PM_hja4qk.jpg',
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786101722/WhatsApp_Image_2026-08-07_at_4.35.52_PM_u4gbwf.jpg',
    ],
  },
  {
    id: 'library',
    number: '06',
    label: 'Quiet Research',
    titleLines: [{ text: 'LIBRARY', hl: true }],
    description:
      'Our vibrant library is a treasure trove of stories, knowledge, and ' +
      'imagination. With a rich collection of books across genres and levels, it ' +
      'cultivates reading habits, research skills, and a lifelong love for ' +
      'learning in a calm, inviting space.',
    note: 'read!',
    accent: '#F2B705',
    tint: '#FFFBEA',
    doodles: ['bookIcon', 'underline'],
    images: [
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786101691/WhatsApp_Image_2026-08-07_at_4.38.06_PM_h7kcp5.jpg',
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786101689/WhatsApp_Image_2026-08-07_at_4.37.47_PM_l3dg2b.jpg',
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786101688/WhatsApp_Image_2026-08-07_at_4.37.45_PM_dxlvkr.jpg',
    ],
  },
  {
    id: 'yoga-steam',
    number: '07',
    label: 'STEAM Learning',
    titleLines: [
      { text: 'STEAM', hl: true },
      { text: 'STUDIOS', hl: false },
    ],
    description:
      'Our state-of-the-art STEAM studios are designed to inspire imagination and ' +
      'innovation. Through hands-on projects integrating Science, Technology, ' +
      'Engineering, Arts, and Mathematics, students learn to design, experiment, ' +
      'and solve complex real-world problems creatively.',
    note: 'create!',
    accent: '#A78BFA',
    tint: '#F4F0FF',
    doodles: ['gear', 'lightbulb', 'squiggle'],
    images: [
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786101699/WhatsApp_Image_2026-08-07_at_4.40.12_PM_ttkisf.jpg',
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786101697/WhatsApp_Image_2026-08-07_at_4.40.11_PM_m7vane.jpg',
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786101697/WhatsApp_Image_2026-08-07_at_4.40.13_PM_yseznb.jpg',
    ],
  },
  {
    id: 'parent-partnership',
    number: '08',
    label: 'Cooperative Care',
    titleLines: [
      { text: 'PARENT-SCHOOL', hl: false },
      { text: 'PARTNERSHIP', hl: true },
    ],
    description:
      'We believe that education is a triangle of collaboration between the ' +
      'student, school, and family. With regular updates, parent orientations, ' +
      'digital dashboards, and real-time feedback, you’re always involved in your ' +
      'child’s journey.',
    note: 'together!',
    accent: '#FB7185',
    tint: '#FFF1F2',
    doodles: ['figures', 'heart'],
    images: [
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786173153/WhatsApp_Image_2026-08-08_at_12.40.06_PM_w6thts.jpg',
      'https://res.cloudinary.com/dspezarxg/image/upload/v1786173155/WhatsApp_Image_2026-08-08_at_12.39.57_PM_b57slv.jpg',
    ],
  },
]

const COUNT = PAGES.length

// ─────────────────────────────────────────────────────────────
// HAND-DRAWN DOODLES — inline SVG, deliberately wobbly strokes.
// ─────────────────────────────────────────────────────────────
function Doodle({ name }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' }
  switch (name) {
    case 'lightbulb':
      return (
        <svg viewBox="0 0 40 40" {...common}>
          <path d="M20 6c-6 0-10 4.4-10 9.6 0 3.4 1.8 5.6 3.4 7.2 1.3 1.3 1.9 2.4 1.9 3.9h9.4c0-1.5.6-2.6 1.9-3.9 1.6-1.6 3.4-3.8 3.4-7.2C30 10.4 26 6 20 6Z" />
          <path d="M15.6 30.6h8.8M16.6 34h6.6" />
        </svg>
      )
    case 'cursor':
      return (
        <svg viewBox="0 0 40 40" {...common}>
          <path d="M9 7 24.5 22.5l-6.8 1.3L22 33l-3.4 1.6-4.4-9.5-4.7 4.6Z" />
        </svg>
      )
    case 'sparkle':
      return (
        <svg viewBox="0 0 40 40" {...common}>
          <path d="M20 5c.7 8.3 2.4 10 10.6 11-8.2 1-9.9 2.7-10.6 11-.7-8.3-2.4-10-10.6-11 8.2-1 9.9-2.7 10.6-11Z" />
        </svg>
      )
    case 'atom':
      return (
        <svg viewBox="0 0 40 40" {...common}>
          <ellipse cx="20" cy="20" rx="16" ry="6.4" transform="rotate(20 20 20)" />
          <ellipse cx="20" cy="20" rx="16" ry="6.4" transform="rotate(-20 20 20)" />
          <ellipse cx="20" cy="20" rx="16" ry="6.4" transform="rotate(90 20 20)" />
          <circle cx="20" cy="20" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'flask':
      return (
        <svg viewBox="0 0 40 40" {...common}>
          <path d="M16.5 6h7M17.5 6.3v9.4L10.2 29a3 3 0 0 0 2.6 4.5h14.4a3 3 0 0 0 2.6-4.5l-7.3-13.3V6.3" />
          <path d="M14.6 24.2h10.8" />
        </svg>
      )
    case 'formula':
      return (
        <svg viewBox="0 0 60 26" {...common} strokeWidth={2.2}>
          <path d="M4 20c2-11 5-15 8-4 2 8 4 5 6-6" />
          <path d="M24 8h9M24 18h9" />
          <path d="M42 6l9 14M51 6l-9 14" />
        </svg>
      )
    case 'musicNote':
      return (
        <svg viewBox="0 0 40 40" {...common}>
          <path d="M16 27.5V9.5l14-3v18" />
          <circle cx="12.8" cy="28" r="4.6" />
          <circle cx="26.8" cy="24.5" r="4.6" />
        </svg>
      )
    case 'star':
      return (
        <svg viewBox="0 0 40 40" {...common}>
          <path d="M20 4 24 15.5 36 16.5 27 24.4 30 36 20 29.3 10 36 13 24.4 4 16.5 16 15.5Z" />
        </svg>
      )
    case 'curveLine':
      return (
        <svg viewBox="0 0 60 26" {...common} strokeWidth={2.2}>
          <path d="M3 20c9-16 18-18 27-8 8 9 17 10 27-4" />
        </svg>
      )
    case 'ballMotion':
      return (
        <svg viewBox="0 0 46 26" {...common} strokeWidth={2.2}>
          <circle cx="37" cy="9" r="5.4" />
          <path d="M2 22c9-2 15-4 22-9M2 15c8-1 13-2 17-4" />
        </svg>
      )
    case 'trophy':
      return (
        <svg viewBox="0 0 40 40" {...common}>
          <path d="M13 8h14v8c0 4.4-3.1 7.6-7 7.6s-7-3.2-7-7.6V8Z" />
          <path d="M13 10H8c0 4.5 2.2 7 5.6 7.4M27 10h5c0 4.5-2.2 7-5.6 7.4" />
          <path d="M20 23.6V29M14.5 34.5h11l-1.4-4h-8.2Z" />
        </svg>
      )
    case 'brackets':
      return (
        <svg viewBox="0 0 40 40" {...common}>
          <path d="M15 9c-4 0-5.5 2-5.5 5.5v3c0 2-.8 2.9-2.5 2.9 1.7 0 2.5.9 2.5 2.9v3c0 3.5 1.5 5.5 5.5 5.5" />
          <path d="M25 9c4 0 5.5 2 5.5 5.5v3c0 2 .8 2.9 2.5 2.9-1.7 0-2.5.9-2.5 2.9v3c0 3.5-1.5 5.5-5.5 5.5" />
        </svg>
      )
    case 'pixelDots':
      return (
        <svg viewBox="0 0 40 20" fill="currentColor" stroke="none">
          <rect x="2" y="2" width="5" height="5" />
          <rect x="11" y="8" width="5" height="5" />
          <rect x="20" y="2" width="5" height="5" />
          <rect x="29" y="10" width="5" height="5" />
        </svg>
      )
    case 'bookIcon':
      return (
        <svg viewBox="0 0 40 40" {...common}>
          <path d="M20 10c-3-2.4-7-3-11.5-2.4v20.6C13 27.6 17 28.2 20 30.6c3-2.4 7-3 11.5-2.4V7.6C27 7 23 7.6 20 10Z" />
          <path d="M20 10.2v20.4" />
        </svg>
      )
    case 'underline':
      return (
        <svg viewBox="0 0 60 14" {...common} strokeWidth={2.4}>
          <path d="M3 9c11-4 24-4.5 34-3.5 7 .7 14 2.4 20 4.5" />
        </svg>
      )
    case 'gear':
      return (
        <svg viewBox="0 0 40 40" {...common}>
          <circle cx="20" cy="20" r="6.4" />
          <path d="M20 4.5v5M20 30.5v5M35.5 20h-5M9.5 20h-5M30.6 9.4l-3.5 3.5M12.9 27.1l-3.5 3.5M30.6 30.6l-3.5-3.5M12.9 12.9 9.4 9.4" />
        </svg>
      )
    case 'squiggle':
      return (
        <svg viewBox="0 0 60 20" {...common} strokeWidth={2.2}>
          <path d="M2 14c6-14 12-14 16-3 4 10 10 10 15-1 4-8 10-9 25 2" />
        </svg>
      )
    case 'figures':
      return (
        <svg viewBox="0 0 44 32" {...common} strokeWidth={2.2}>
          <circle cx="13" cy="7.5" r="4" />
          <path d="M6 27c0-6.6 3.6-11 7-11s7 4.4 7 11" />
          <circle cx="31" cy="7.5" r="4" />
          <path d="M24 27c0-6.6 3.6-11 7-11s7 4.4 7 11" />
        </svg>
      )
    case 'heart':
      return (
        <svg viewBox="0 0 40 40" {...common}>
          <path d="M20 33s-13-7.4-13-16c0-4.4 3.4-7.4 7-7.4 2.6 0 4.7 1.4 6 3.5 1.3-2.1 3.4-3.5 6-3.5 3.6 0 7 3 7 7.4 0 8.6-13 16-13 16Z" />
        </svg>
      )
    default:
      return null
  }
}

// ─────────────────────────────────────────────────────────────
// RESPONSIVE BREAKPOINTS
// ─────────────────────────────────────────────────────────────
function getBreakpoint(width) {
  if (width < 720) return 'mobile'
  if (width < 1080) return 'tablet'
  return 'desktop'
}

// ─────────────────────────────────────────────────────────────
// PAGE CONTENT — left (text) and right (photos) faces, reused
// both for the static resting pages and for the flipping leaf.
// ─────────────────────────────────────────────────────────────
function LeftFace({ page }) {
  return (
    <div className="infra-page infra-page--left" style={{ '--accent': page.accent, '--tint': page.tint }}>
      <div className="infra-page__doodles" aria-hidden="true">
        {page.doodles.map((d, i) => (
          <span key={d} className={`infra-doodle infra-doodle--${i}`}>
            <Doodle name={d} />
          </span>
        ))}
      </div>
      <span className="infra-page__number">{page.number}</span>
      <span className="infra-page__label">{page.label}</span>
      <h3 className="infra-page__title">
        {page.titleLines.map((line, i) => (
          <span key={i} className={`infra-title-line${line.hl ? ' is-accent' : ''}`}>
            {line.text}
          </span>
        ))}
      </h3>
      <p className="infra-page__desc">{page.description}</p>
      <span className="infra-page__note">{page.note}</span>
    </div>
  )
}

function RightFace({ page, priority }) {
  const [hero, side, narrow] = page.images
  const loading = priority ? 'eager' : 'lazy'
  return (
    <div className="infra-page infra-page--right" style={{ '--accent': page.accent }}>
      <div className="infra-scrapbook">
        <img className="infra-photo infra-photo--hero" src={hero} alt={page.titleLines.map((l) => l.text).join(' ')} loading={loading} />
        {side && (
          <img className="infra-photo infra-photo--side" src={side} alt="" loading={loading} />
        )}
        {narrow && (
          <img className="infra-photo infra-photo--narrow" src={narrow} alt="" loading="lazy" />
        )}
        <span className="infra-scrapbook__annotation">
          {page.number.endsWith('1') || page.number.endsWith('3') || page.number.endsWith('5') || page.number.endsWith('7')
            ? 'learning in action!'
            : 'explore \u2192'}
        </span>
      </div>
    </div>
  )
}

function MobileFace({ page, priority }) {
  return (
    <div className="infra-page infra-page--mobile" style={{ '--accent': page.accent, '--tint': page.tint }}>
      <LeftFace page={page} />
      <RightFace page={page} priority={priority} />
    </div>
  )
}

export default function InfrastructureSection() {
  const [settled, setSettled] = useState(0)
  const [breakpoint, setBreakpoint] = useState(() =>
    typeof window === 'undefined' ? 'desktop' : getBreakpoint(window.innerWidth)
  )
  const [anim, setAnim] = useState(null) // { dir: 'next' | 'prev', target } | null

  const sectionRef = useRef(null)
  const flipRef = useRef(null)
  const inViewRef = useRef(false)
  const animRef = useRef(null) // mirrors `anim` synchronously for the goTo guard

  useEffect(() => {
    const onResize = () => setBreakpoint(getBreakpoint(window.innerWidth))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting
      },
      { threshold: 0.3 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const goTo = useCallback(
    (target) => {
      if (animRef.current) return
      if (target < 0 || target > COUNT - 1 || target === settled) return

      const reduceMotion =
        typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const dir = target > settled ? 'next' : 'prev'
      const nextAnim = { dir, target }
      animRef.current = nextAnim
      setAnim(nextAnim)

      const finish = () => {
        setSettled(target)
        animRef.current = null
        setAnim(null)
      }

      if (reduceMotion || !flipRef.current) {
        // Simple, short fade instead of the 3D flip.
        if (flipRef.current) {
          gsap.fromTo(flipRef.current, { opacity: 0.4 }, { opacity: 1, duration: 0.2, onComplete: finish })
        } else {
          finish()
        }
        return
      }

      const el = flipRef.current
      if (dir === 'next') {
        gsap.set(el, { rotateY: 0 })
        gsap.to(el, { rotateY: -180, duration: 0.95, ease: 'power3.inOut', onComplete: finish })
      } else {
        gsap.set(el, { rotateY: -180 })
        gsap.to(el, { rotateY: 0, duration: 0.95, ease: 'power3.inOut', onComplete: finish })
      }
    },
    [settled]
  )

  const handleNext = useCallback(() => goTo(settled + 1), [goTo, settled])
  const handlePrev = useCallback(() => goTo(settled - 1), [goTo, settled])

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

  const isFirst = settled === 0
  const isLast = settled === COUNT - 1
  const isAnimating = Boolean(anim)

  // Leaf between spread k and k+1 that is currently being turned.
  const leafIndex = isAnimating ? Math.min(settled, anim.target) : null
  const leafFrontPage = leafIndex !== null ? PAGES[leafIndex] : null
  const leafBackPage = leafIndex !== null ? PAGES[leafIndex + 1] : null

  // The far side (not covered by the flip) jumps to the target content
  // immediately; the near side stays put until the flip completes.
  const leftPage =
    isAnimating && anim.dir === 'prev' ? PAGES[anim.target] : PAGES[settled]
  const rightPage =
    isAnimating && anim.dir === 'next' ? PAGES[anim.target] : PAGES[settled]

  const mobilePage = isAnimating && anim.dir === 'prev' ? PAGES[anim.target] : PAGES[settled]
  const mobileLeafFront = isAnimating ? PAGES[isAnimating && anim.dir === 'next' ? settled : anim.target] : null
  const mobileLeafBack = isAnimating ? PAGES[isAnimating && anim.dir === 'next' ? anim.target : settled] : null

  const isMobile = breakpoint === 'mobile'

  return (
    <section className="infra-section" ref={sectionRef} aria-label="BOMIS campus infrastructure">
      <div className="infra-container">
        <div className="infra-eyebrow">OUR CAMPUS</div>
        <h2 className="infra-heading">Learning powered by infrastructure.</h2>
        <p className="infra-intro">{SECTION_INTRO}</p>

        <div className={`infra-book-wrap infra-book-wrap--${breakpoint}`}>
          <div className="infra-book-shadow" aria-hidden="true" />
          <div className="infra-paper-stack" aria-hidden="true">
            <span className="infra-paper-layer infra-paper-layer--1" />
            <span className="infra-paper-layer infra-paper-layer--2" />
          </div>

          <div className="infra-book">
            <span className="infra-bookmark" aria-hidden="true" />

            {!isMobile ? (
              <>
                <div
                  className={`infra-page-hit infra-page-hit--left${isFirst ? ' is-inert' : ''}`}
                  onClick={() => !isFirst && handlePrev()}
                  aria-hidden="true"
                >
                  <LeftFace page={leftPage} />
                </div>

                <span className="infra-spine" aria-hidden="true" />

                <div
                  className={`infra-page-hit infra-page-hit--right${isLast ? ' is-inert' : ''}`}
                  onClick={() => !isLast && handleNext()}
                  aria-hidden="true"
                >
                  <RightFace page={rightPage} priority />
                  <span className="infra-edge-hit" aria-hidden="true" />
                </div>

                {isAnimating && leafFrontPage && (
                  <div
                    ref={flipRef}
                    className="infra-flip-leaf"
                    style={{ transformOrigin: 'left center' }}
                    aria-hidden="true"
                  >
                    <div className="infra-flip-face infra-flip-face--front">
                      <RightFace page={leafFrontPage} priority />
                    </div>
                    <div className="infra-flip-face infra-flip-face--back">
                      <LeftFace page={leafBackPage} />
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="infra-mobile-stage">
                <MobileFace page={mobilePage} priority />
                {isAnimating && mobileLeafFront && (
                  <div ref={flipRef} className="infra-flip-leaf infra-flip-leaf--mobile" style={{ transformOrigin: 'left center' }} aria-hidden="true">
                    <div className="infra-flip-face infra-flip-face--front">
                      <MobileFace page={mobileLeafFront} priority />
                    </div>
                    <div className="infra-flip-face infra-flip-face--back">
                      <MobileFace page={mobileLeafBack} />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className="infra-arrow infra-arrow--prev"
            aria-label="Previous infrastructure page"
            onClick={handlePrev}
            disabled={isFirst || isAnimating}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M14.5 5.5 8 12l6.5 6.5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <span className="infra-counter">
            {leftPage.number} / {String(COUNT).padStart(2, '0')}
          </span>

          <button
            type="button"
            className="infra-arrow infra-arrow--next"
            aria-label="Next infrastructure page"
            onClick={handleNext}
            disabled={isLast || isAnimating}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M9.5 5.5 16 12l-6.5 6.5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <p className="infra-visually-hidden" aria-live="polite">
          {PAGES[settled].titleLines.map((l) => l.text).join(' ')}
        </p>
      </div>
    </section>
  )
}
