import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import './CuriosityMachine.css'

// ─────────────────────────────────────────────────────────────
// THE CURIOSITY MACHINE  (standalone — not mounted on any page yet)
//
// pick an object → it travels into the machine → machine whirs →
// a question appears → "show me why" reveals the answer → try another.
//
// Click / tap / keyboard all work (no drag-and-drop dependency).
// GSAP drives the tactile motion; CSS drives only the idle float.
// Under prefers-reduced-motion nothing travels or shakes; the same
// states simply change in place.
// ─────────────────────────────────────────────────────────────

const OBJECTS = [
  {
    id: 'experiment',
    label: 'Experiment',
    theme: 'Science & Discovery',
    question: 'What happens when curiosity meets a science lab?',
    answer:
      'At BOMIS, curiosity becomes discovery. Through hands-on exploration, experiments, and scientific thinking, children learn to ask questions, investigate possibilities, and understand the world around them.',
  },
  {
    id: 'create',
    label: 'Create',
    theme: 'Art & Imagination',
    question: 'What if your imagination had no limits?',
    answer:
      'Every great idea begins with imagination. At BOMIS, creative expression encourages children to explore their ideas through art, music, and hands-on activities, building confidence in their unique creativity.',
  },
  {
    id: 'play',
    label: 'Play',
    theme: 'Sports & Teamwork',
    question: 'Can playing make you a better learner?',
    answer:
      "Learning doesn't stop when the games begin! At BOMIS, play and physical activities encourage teamwork, resilience, confidence, and the joy of growing together.",
  },
  {
    id: 'explore',
    label: 'Explore',
    theme: 'Reading & Learning',
    question: 'How many worlds can you visit without leaving school?',
    answer:
      'A single book can open a thousand doors. At BOMIS, reading, storytelling, and exploration inspire children to discover new perspectives, develop their imagination, and become lifelong learners.',
  },
  {
    id: 'invent',
    label: 'Invent',
    theme: 'Innovation & Problem-Solving',
    question: 'What could you build if you thought differently?',
    answer:
      'Big ideas start with little questions. At BOMIS, children are encouraged to think independently, solve problems creatively, and discover that every challenge can become an opportunity to learn.',
  },
  {
    id: 'grow',
    label: 'Grow',
    theme: 'Confidence & Character',
    question: 'What makes every child extraordinary?',
    answer:
      "Every child has something special to offer. At BOMIS, learning is about more than academics — it's about building confidence, empathy, character, and the courage to become your best self.",
  },
]

// ─────────────────────────────────────────────────────────────
// DISCOVERY IMAGES — the ONE place to swap in real BOMIS photographs.
//
// Each category id maps to the picture shown beside its answer.
// To replace one, change its `src` (and `alt`) and set `placeholder: false`.
// Recommended: landscape 4:3, about 800 × 600 px, under ~100 KB.
//
// All current images are TEMPORARY MATCHES taken from existing BOMIS photos
// in /public/images/day-at-bomis (resized into /public/images/discovery).
// They are flagged `placeholder: true`: they don't exactly illustrate the
// topic, and a small "Placeholder image" caption is shown until you replace
// them (set SHOW_PLACEHOLDER_CAPTION to false to hide the caption globally).
//
// ─────────────────────────────────────────────────────────────

const SHOW_PLACEHOLDER_CAPTION = false

const PHOTO = {
  classroom: {
    src: '/images/discovery/classroom.jpg',
    alt: 'Students in a classroom',
  },
  library: {
    src: '/images/discovery/library.jpg',
    alt: 'Students reading in the library',
  },
  craft: {
    src: '/images/discovery/craft.jpg',
    alt: 'Students participating in creative activities',
  },
  football: {
    src: '/images/discovery/football.jpg',
    alt: 'Students playing football',
  },
  computerLab: {
    src: '/images/discovery/computer-lab.jpg',
    alt: 'Students working in a computer lab',
  },
  groupActivity: {
    src: '/images/discovery/group-activity.jpg',
    alt: 'Students participating in group activities',
  },
}

const DISCOVERY_IMAGES = {
  experiment: { ...PHOTO.computerLab, placeholder: true }, // Science / STEM
  create: { ...PHOTO.craft, placeholder: true }, // Art & creativity
  play: { ...PHOTO.football, placeholder: true }, // Sports & games
  explore: { ...PHOTO.library, placeholder: true }, // Library & reading
  invent: { ...PHOTO.groupActivity, placeholder: true }, // Hands-on projects
  grow: { ...PHOTO.classroom, placeholder: true }, // Group activities
}

// Desktop scene positions (percent of the stage) + tilt/float personality.
const SCENE = {
  experiment: { left: 15, top: 1, tilt: -4, dur: 6.4, delay: 0 },
  create: { left: 73, top: 3, tilt: 3, dur: 7.2, delay: -2 },
  play: { left: 1, top: 30, tilt: 3, dur: 5.8, delay: -1 },
  explore: { left: 87, top: 31, tilt: -3, dur: 6.8, delay: -3.4 },
  invent: { left: 11, top: 62, tilt: -2, dur: 7.4, delay: -4.2 },
  grow: { left: 77, top: 64, tilt: 4, dur: 6.1, delay: -2.6 },
}

// Machine geometry (viewBox 0 0 520 470)
const GEAR_A = { cx: 424, cy: 262, ro: 54, ri: 43, n: 10 }
const GEAR_B = { cx: 98, cy: 318, ro: 42, ri: 33, n: 9 }
const KNOB = { cx: 346, cy: 252 }
const GAUGE = { cx: 466, cy: 152 }

function gearPath({ cx, cy, ro, ri, n }) {
  const step = (Math.PI * 2) / n
  const pts = []
  for (let i = 0; i < n; i += 1) {
    const a = i * step - Math.PI / 2
    ;[
      [a - step * 0.36, ri],
      [a - step * 0.2, ro],
      [a + step * 0.2, ro],
      [a + step * 0.36, ri],
    ].forEach(([ang, r]) => pts.push([cx + r * Math.cos(ang), cy + r * Math.sin(ang)]))
  }
  return `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}Z`
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

// ─────────────────────────────────────────────────────────────
// Hand-drawn object illustrations (viewBox 0 0 80 80)
// ─────────────────────────────────────────────────────────────

const INK = 'var(--neutral-ink)'
const RED = 'var(--crimson)'
const YEL = 'var(--gold)'
const ORG = 'var(--orange)'

function ObjectArt({ id }) {
  const common = {
    viewBox: '0 0 80 80',
    fill: 'none',
    stroke: INK,
    strokeWidth: 2.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
    focusable: 'false',
  }
  switch (id) {
    case 'experiment':
      return (
        <svg {...common}>
          <path d="M31 12 H49" />
          <path d="M33 12 V30 L15 62 C12 68 16 70 21 70 H59 C64 70 68 68 65 62 L47 30 V12" fill="#fff" />
          <path d="M24 54 C32 50 40 58 48 54 C54 52 58 54 60 56 L65 62 C68 68 64 70 59 70 H21 C16 70 12 68 15 62Z" fill={ORG} strokeWidth="2.4" />
          <circle cx="36" cy="46" r="3.2" fill="#fff" strokeWidth="2" />
          <circle cx="45" cy="38" r="2.4" fill="#fff" strokeWidth="2" />
          <circle cx="42" cy="26" r="1.8" strokeWidth="2" stroke={RED} />
        </svg>
      )
    case 'create':
      return (
        <svg {...common}>
          <path
            d="M40 12 C58 11 70 24 68 40 C66 54 54 58 46 54 C40 51 38 58 42 64 C30 70 12 62 10 42 C8 24 24 13 40 12Z"
            fill="#fff"
          />
          <circle cx="26" cy="30" r="5" fill={RED} strokeWidth="2" />
          <circle cx="40" cy="24" r="5" fill={YEL} strokeWidth="2" />
          <circle cx="54" cy="30" r="5" fill={ORG} strokeWidth="2" />
          <circle cx="23" cy="45" r="4" fill="#fff" strokeWidth="2" />
          <path d="M60 66 L72 46" strokeWidth="3.4" stroke={RED} />
          <path d="M72 46 L75 41" strokeWidth="3.4" />
        </svg>
      )
    case 'play':
      return (
        <svg {...common}>
          <circle cx="44" cy="42" r="22" fill="#fff" />
          <path d="M44 34 L51.6 39.5 L48.7 48.5 L39.3 48.5 L36.4 39.5Z" fill={INK} strokeWidth="2" />
          <path d="M44 34 L44 20 M51.6 39.5 L64.9 35.2 M48.7 48.5 L56.9 59.8 M39.3 48.5 L31.1 59.8 M36.4 39.5 L23.1 35.2" strokeWidth="2.2" />
          <path d="M8 30 H17 M4 42 H15 M8 54 H17" stroke={RED} strokeWidth="2.6" />
          <path d="M66 12 L67.4 16.4 L71.8 17.8 L67.4 19.2 L66 23.6 L64.6 19.2 L60.2 17.8 L64.6 16.4Z" fill={YEL} strokeWidth="1.8" />
        </svg>
      )
    case 'explore':
      return (
        <svg {...common}>
          <path d="M40 28 C32 21 20 21 9 25 V58 C20 54 32 54 40 61Z" fill="#fff" />
          <path d="M40 28 C48 21 60 21 71 25 V58 C60 54 48 54 40 61Z" fill={ORG} />
          <path d="M40 28 V61" />
          <path d="M16 33 C21 32 26 33 32 36 M16 41 C21 40 26 41 32 44 M16 49 C21 48 26 49 32 52" strokeWidth="1.8" />
          <path d="M40 4 L41.8 9.6 L47.4 11.4 L41.8 13.2 L40 18.8 L38.2 13.2 L32.6 11.4 L38.2 9.6Z" fill={YEL} strokeWidth="1.8" />
          <path d="M62 8 v7 M58.5 11.5 h7" stroke={RED} strokeWidth="2" />
          <path d="M16 12 v6 M13 15 h6" strokeWidth="2" />
        </svg>
      )
    case 'invent':
      return (
        <svg {...common}>
          <path
            d="M36 10 C24 10 17 20 19 30 C20.5 37 26 39 27 47 H45 C46 39 51.5 37 53 30 C55 20 48 10 36 10Z"
            fill={YEL}
          />
          <path d="M29 53 H43 M31 59 H41" />
          <path d="M31 40 L33.5 31 L38 38 L40.5 30" stroke={RED} strokeWidth="2.2" />
          <path d="M36 2 V-1 M11 12 L15 16 M61 12 L57 16 M6 31 H12 M60 31 H66" strokeWidth="2.2" />
          <path d={gearPath({ cx: 63, cy: 58, ro: 11, ri: 8, n: 7 })} fill={ORG} strokeWidth="2.2" />
          <circle cx="63" cy="58" r="3.2" fill="#fff" strokeWidth="2" />
        </svg>
      )
    case 'grow':
      return (
        <svg {...common}>
          <path d="M16 64 C24 52 56 52 64 64Z" fill="#fff" />
          <path d="M40 56 C40 46 40 36 41 26" />
          <path d="M41 36 C30 38 22 32 20 22 C32 20 40 26 41 36Z" fill={YEL} />
          <path d="M41 30 C50 30 58 24 60 14 C48 14 41 20 41 30Z" fill={ORG} />
          <circle cx="29" cy="60" r="1.6" fill={INK} />
          <circle cx="50" cy="61" r="1.6" fill={INK} />
          <path d="M66 36 C70 40 70 46 66 50" strokeWidth="2" stroke={RED} />
          <path d="M14 14 v7 M10.5 17.5 h7" stroke={RED} strokeWidth="2" />
        </svg>
      )
    default:
      return null
  }
}

// ─────────────────────────────────────────────────────────────
// The machine (inline SVG, brand colours, imperfect lines)
// ─────────────────────────────────────────────────────────────

function Machine({ display, funnelRef, svgRef }) {
  const sparkAt = [
    [300, 150],
    [372, 168],
    [330, 128],
    [255, 140],
    [392, 130],
    [214, 150],
  ]
  return (
    <svg
      ref={svgRef}
      className="cm-machine"
      viewBox="0 0 520 470"
      fill="none"
      stroke={INK}
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label="A whimsical hand-drawn curiosity machine with gears, pipes, a funnel and a display"
    >
      {/* imperfect pencil circle behind everything */}
      <path
        className="cm-pencil"
        d="M82 150 C60 250 74 360 150 412 C220 456 330 458 402 412 C468 368 482 250 458 150"
        stroke={YEL}
        strokeWidth="3"
        strokeDasharray="2 9"
        opacity=".9"
      />

      {/* gears sit behind the body so the body overlaps them */}
      <g className="cm-gear cm-gear--a">
        <path d={gearPath(GEAR_A)} fill={ORG} />
        <circle cx={GEAR_A.cx} cy={GEAR_A.cy} r="14" fill="#fff" />
        <circle cx={GEAR_A.cx} cy={GEAR_A.cy} r="4" fill={INK} />
      </g>
      <g className="cm-gear cm-gear--b">
        <path d={gearPath(GEAR_B)} fill={YEL} />
        <circle cx={GEAR_B.cx} cy={GEAR_B.cy} r="11" fill="#fff" />
        <circle cx={GEAR_B.cx} cy={GEAR_B.cy} r="3.5" fill={INK} />
      </g>

      {/* pipes (outer ink + inner orange tube + moving flow overlay) */}
      <g className="cm-pipes">
        <path d="M152 190 C108 190 92 168 92 138 C92 108 118 98 150 98" strokeWidth="15" />
        <path d="M152 190 C108 190 92 168 92 138 C92 108 118 98 150 98" stroke={ORG} strokeWidth="7" />
        <path
          className="cm-flow"
          d="M152 190 C108 190 92 168 92 138 C92 108 118 98 150 98"
          stroke="#fff"
          strokeWidth="3"
          strokeDasharray="5 11"
        />
        <circle cx="156" cy="98" r="11" fill={RED} />
        <path d="M402 214 C440 214 462 200 466 176" strokeWidth="15" />
        <path d="M402 214 C440 214 462 200 466 176" stroke={ORG} strokeWidth="7" />
        <path
          className="cm-flow"
          d="M402 214 C440 214 462 200 466 176"
          stroke="#fff"
          strokeWidth="3"
          strokeDasharray="5 11"
        />
      </g>

      {/* body */}
      <path
        d="M120 190 C200 184 330 188 402 184 C410 240 408 340 404 424 C330 430 200 428 116 424 C112 340 116 250 120 190Z"
        fill="#fff"
      />
      <path d="M122 206 C220 202 320 204 400 200" strokeWidth="2" opacity=".35" />
      {/* feet */}
      <path d="M140 426 L134 452 H168 L164 428" fill={YEL} />
      <path d="M356 428 L352 452 H388 L382 424" fill={YEL} />

      {/* funnel */}
      <path d="M168 112 C216 118 304 118 352 112 L304 186 L216 186Z" fill={YEL} />
      <ellipse ref={funnelRef} className="cm-funnel" cx="260" cy="113" rx="92" ry="11" fill={INK} />
      <path d="M200 140 L226 176" strokeWidth="2" opacity=".4" />

      {/* hand-drawn invitation */}
      <text
        x="260"
        y="52"
        textAnchor="middle"
        className="cm-feed"
        fill={RED}
        stroke="none"
      >
        FEED YOUR CURIOSITY
      </text>
      <path className="cm-feed-arrow" d="M262 64 C250 74 270 82 258 94" stroke={RED} strokeWidth="3" />
      <path className="cm-feed-arrow" d="M249 88 L258 96 L267 87" stroke={RED} strokeWidth="3" />

      {/* display window */}
      <rect x="148" y="214" width="146" height="84" rx="14" fill={INK} />
      <rect x="156" y="222" width="130" height="68" rx="9" fill="var(--crimson-ink)" stroke="none" />
      <g className="cm-display-flash">
        <rect x="156" y="222" width="130" height="68" rx="9" fill={ORG} stroke="none" opacity="0" />
      </g>
      <text x="221" y="272" textAnchor="middle" className="cm-display" fill={ORG} stroke="none">
        {display}
      </text>
      <circle className="cm-led cm-led--r" cx="312" cy="226" r="5.5" fill={RED} strokeWidth="2.4" />
      <circle className="cm-led cm-led--y" cx="312" cy="244" r="5.5" fill={YEL} strokeWidth="2.4" />
      <circle className="cm-led cm-led--s" cx="312" cy="262" r="5.5" fill={ORG} strokeWidth="2.4" />

      {/* knob */}
      <g className="cm-knob-ticks" strokeWidth="2.4">
        <path d="M322 214 l-5 -6 M346 206 v-8 M370 214 l5 -6" />
      </g>
      <g className="cm-knob">
        <circle cx={KNOB.cx} cy={KNOB.cy} r="26" fill={YEL} />
        <path d={`M${KNOB.cx} ${KNOB.cy} L${KNOB.cx} ${KNOB.cy - 20}`} strokeWidth="4.5" />
        <circle cx={KNOB.cx} cy={KNOB.cy} r="4" fill={INK} />
      </g>

      {/* name plate */}
      <rect x="150" y="332" width="220" height="62" rx="9" fill={INK} />
      <text x="260" y="360" textAnchor="middle" className="cm-plate-1" fill={YEL} stroke="none">
        BOMIS
      </text>
      <text x="260" y="381" textAnchor="middle" className="cm-plate-2" fill="#fff" stroke="none">
        CURIOSITY ENGINE
      </text>

      {/* bolts */}
      {[
        [130, 200],
        [394, 196],
        [128, 414],
        [394, 414],
        [160, 342],
        [360, 342],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill={YEL} strokeWidth="2" />
      ))}

      {/* pressure gauge */}
      <circle cx={GAUGE.cx} cy={GAUGE.cy} r="27" fill="#fff" />
      <path d="M448 166 A22 22 0 0 1 484 166" strokeWidth="2" stroke={RED} />
      <g className="cm-needle">
        <path d={`M${GAUGE.cx} ${GAUGE.cy + 4} L${GAUGE.cx - 10} ${GAUGE.cy - 14}`} strokeWidth="3" />
      </g>
      <circle cx={GAUGE.cx} cy={GAUGE.cy + 4} r="3.5" fill={INK} />

      {/* sparks (hidden until the machine is thinking) */}
      <g className="cm-sparks" stroke="none">
        {sparkAt.map(([x, y], i) => (
          <path
            key={i}
            className="cm-spark"
            data-x={x}
            data-y={y}
            fill={i % 3 === 0 ? RED : i % 3 === 1 ? YEL : ORG}
            d={`M${x} ${y - 11} C${x + 1} ${y - 4} ${x + 2} ${y - 1} ${x + 9} ${y} C${x + 2} ${y + 1} ${x + 1} ${y + 4} ${x} ${y + 11} C${x - 1} ${y + 4} ${x - 2} ${y + 1} ${x - 9} ${y} C${x - 2} ${y - 1} ${x - 1} ${y - 4} ${x} ${y - 11}Z`}
          />
        ))}
      </g>
    </svg>
  )
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

// `ctaHref`: where the closing "Explore Life at BOMIS" link goes.
export default function CuriosityMachine({ ctaHref = '/about' }) {
  const rootRef = useRef(null)
  const stageRef = useRef(null)
  const svgRef = useRef(null)
  const funnelRef = useRef(null)
  const flyerRef = useRef(null)
  const outputRef = useRef(null)
  const questionRef = useRef(null)
  const answerRef = useRef(null)
  const figureRef = useRef(null)
  const revealRef = useRef(null)
  const imgRef = useRef(null)
  const showBtnRef = useRef(null)
  const againBtnRef = useRef(null)
  const objectRefs = useRef({})
  const geomRef = useRef(null)
  const tlRef = useRef(null)
  const lastPickedRef = useRef(null)

  // idle → travel → process → question → answer
  const [phase, setPhase] = useState('idle')
  const [selectedId, setSelectedId] = useState(null)
  const [message, setMessage] = useState('')
  const [imgState, setImgState] = useState('loading') // loading | loaded | failed

  const selected = OBJECTS.find((o) => o.id === selectedId) || null
  const selectedIndex = selected ? OBJECTS.indexOf(selected) : -1
  const busy = phase === 'travel' || phase === 'process'

  const display = phase === 'process' || phase === 'travel' ? '…' : phase === 'idle' ? '?' : '!'

  const q = (sel) => svgRef.current && svgRef.current.querySelectorAll(sel)

  // ── Select an object ──
  const handlePick = (id) => {
    if (phase !== 'idle') return
    const reduce = prefersReducedMotion()
    const stage = stageRef.current
    const art = objectRefs.current[id] && objectRefs.current[id].querySelector('.cm-obj__art')
    const funnel = funnelRef.current

    lastPickedRef.current = id

    // Fetch this category's picture now (the machine takes ~3s to think),
    // so it is ready the moment the answer is revealed.
    const discovery = DISCOVERY_IMAGES[id]
    setImgState('loading')
    if (discovery && typeof Image !== 'undefined') {
      const pre = new Image()
      pre.src = discovery.src
    }

    if (!reduce && stage && art && funnel) {
      // On stacked (tablet/mobile) layouts make sure the machine is on screen.
      if (window.innerWidth < 960 && svgRef.current) {
        svgRef.current.scrollIntoView({ block: 'nearest' })
      }
      const s = stage.getBoundingClientRect()
      const a = art.getBoundingClientRect()
      const f = funnel.getBoundingClientRect()
      geomRef.current = {
        left: a.left - s.left,
        top: a.top - s.top,
        size: a.width,
        dx: f.left + f.width / 2 - (a.left + a.width / 2),
        dy: f.top + f.height / 2 - (a.top + a.height / 2),
      }
      setSelectedId(id)
      setPhase('travel')
    } else {
      geomRef.current = null
      setSelectedId(id)
      setPhase('process')
    }
    setMessage('Curiosity loading…')
  }

  // ── TRAVEL: object arcs into the funnel ──
  useLayoutEffect(() => {
    if (phase !== 'travel') return undefined
    const flyer = flyerRef.current
    const g = geomRef.current
    if (!flyer || !g) {
      setPhase('process')
      return undefined
    }
    const funnel = q('.cm-funnel')
    const tl = gsap.timeline({ onComplete: () => setPhase('process') })
    tl.fromTo(flyer, { scale: 1 }, { scale: 1.18, duration: 0.2, ease: 'back.out(3)' })
      .to(flyer, { x: g.dx, duration: 0.95, ease: 'power1.inOut' }, 0.2)
      .to(flyer, { y: -34, duration: 0.3, ease: 'power2.out' }, 0.2)
      .to(flyer, { y: g.dy, duration: 0.65, ease: 'power2.in' }, 0.5)
      .to(flyer, { rotation: 200, duration: 0.95, ease: 'power1.inOut' }, 0.2)
      .to(flyer, { scale: 0.3, duration: 0.3, ease: 'power2.in' }, 0.85)
      .to(flyer, { opacity: 0, duration: 0.15 }, 1.0)
    if (funnel && funnel.length) {
      tl.to(funnel, { scaleY: 1.5, svgOrigin: '260 113', duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.inOut' }, 1.0)
    }
    tlRef.current = tl
    return () => tl.kill()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  // ── PROCESS: the machine wakes up for ~1.8s ──
  useLayoutEffect(() => {
    if (phase !== 'process') return undefined

    if (prefersReducedMotion() || !svgRef.current) {
      const t1 = setTimeout(() => setMessage("Hmm... let's think…"), 250)
      const t2 = setTimeout(() => setPhase('question'), 800)
      return () => {
        clearTimeout(t1)
        clearTimeout(t2)
      }
    }

    const gearA = q('.cm-gear--a')
    const gearB = q('.cm-gear--b')
    const knob = q('.cm-knob')
    const needle = q('.cm-needle')
    const flow = q('.cm-flow')
    const sparks = q('.cm-spark')
    const body = rootRef.current && rootRef.current.querySelector('.cm-body-wrap')
    const flash = q('.cm-display-flash rect')
    const leds = q('.cm-led')

    gsap.set(sparks, { opacity: 0, scale: 0, transformOrigin: '50% 50%' })

    const tl = gsap.timeline({
      onComplete: () => setPhase('question'),
    })

    tl.call(() => setMessage('Curiosity loading…'), null, 0)
      .call(() => setMessage("Hmm... let's think…"), null, 0.9)
      // gears + knob + gauge
      .to(gearA, { rotation: 360, svgOrigin: `${GEAR_A.cx} ${GEAR_A.cy}`, duration: 1.9, ease: 'power1.inOut' }, 0)
      .to(gearB, { rotation: -360, svgOrigin: `${GEAR_B.cx} ${GEAR_B.cy}`, duration: 1.9, ease: 'power1.inOut' }, 0)
      .to(knob, { rotation: 140, svgOrigin: `${KNOB.cx} ${KNOB.cy}`, duration: 1.1, ease: 'back.out(1.4)' }, 0.1)
      .fromTo(
        needle,
        { rotation: -35, svgOrigin: `${GAUGE.cx} ${GAUGE.cy + 4}` },
        { rotation: 55, svgOrigin: `${GAUGE.cx} ${GAUGE.cy + 4}`, duration: 1.4, ease: 'elastic.out(1,0.5)' },
        0.1,
      )
      // pipes pulse
      .to(flow, { strokeDashoffset: -96, duration: 1.9, ease: 'none' }, 0)
      // a gentle, small shake
      .to(body, { x: 2, rotation: 0.35, transformOrigin: '50% 90%', duration: 0.07, repeat: 9, yoyo: true, ease: 'sine.inOut' }, 0.3)
      .to(body, { x: 0, rotation: 0, duration: 0.2 }, '>')
      // display flicker + LEDs
      .to(flash, { opacity: 0.55, duration: 0.12, repeat: 5, yoyo: true, ease: 'none' }, 0.2)
      .fromTo(leds, { opacity: 0.25 }, { opacity: 1, duration: 0.18, stagger: { each: 0.1, repeat: 3, yoyo: true } }, 0.2)
      // sparks
      .to(sparks, { opacity: 1, scale: 1, duration: 0.25, stagger: 0.14, ease: 'back.out(2.5)' }, 0.5)
      .to(sparks, { opacity: 0, scale: 0.4, y: -8, duration: 0.35, stagger: 0.1 }, 1.35)

    tlRef.current = tl
    return () => {
      tl.kill()
      gsap.set([flow, sparks, body, flash, leds].filter(Boolean), { clearProps: 'all' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  // ── QUESTION reveal ──
  useLayoutEffect(() => {
    if (phase !== 'question') return undefined
    const el = questionRef.current
    if (!prefersReducedMotion() && el) {
      gsap.fromTo(el, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', clearProps: 'transform,opacity' })
    }
    if (outputRef.current) {
      outputRef.current.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    }
    if (showBtnRef.current) showBtnRef.current.focus({ preventScroll: true })
    return undefined
  }, [phase])

  // ── ANSWER reveal ──
  useLayoutEffect(() => {
    if (phase !== 'answer') return undefined
    const el = answerRef.current
    if (!prefersReducedMotion() && el) {
      gsap.fromTo(
        el,
        { y: 18, opacity: 0, clipPath: 'inset(0 0 100% 0)' },
        { y: 0, opacity: 1, clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: 'power3.out', clearProps: 'transform,opacity,clipPath' },
      )
    }
    const fig = figureRef.current
    if (!prefersReducedMotion() && fig) {
      gsap.fromTo(
        fig,
        { opacity: 0, scale: 0.92, y: 10 },
        { opacity: 1, scale: 1, y: 0, duration: 0.85, ease: 'power3.out', delay: 0.08, clearProps: 'transform,opacity' },
      )
    }
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setImgState('loaded')
    }
    if (againBtnRef.current) againBtnRef.current.focus({ preventScroll: true })
    if (revealRef.current) {
      revealRef.current.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    }
    return undefined
  }, [phase])

  useEffect(
    () => () => {
      if (tlRef.current) tlRef.current.kill()
    },
    [],
  )

  // ── TRY ANOTHER: settle the machine, return to idle ──
  const handleReset = () => {
    if (tlRef.current) tlRef.current.kill()
    const reduce = prefersReducedMotion()
    const knob = q('.cm-knob')
    const needle = q('.cm-needle')
    const gears = q('.cm-gear')
    if (!reduce) {
      gsap.to(knob, { rotation: 0, svgOrigin: `${KNOB.cx} ${KNOB.cy}`, duration: 0.7, ease: 'power3.out' })
      gsap.to(needle, { rotation: 0, svgOrigin: `${GAUGE.cx} ${GAUGE.cy + 4}`, duration: 0.7, ease: 'power3.out' })
    } else {
      gsap.set([knob, needle, gears].filter(Boolean), { clearProps: 'all' })
    }
    const back = lastPickedRef.current
    setPhase('idle')
    setSelectedId(null)
    setMessage('')
    // return focus to the object that was just used
    requestAnimationFrame(() => {
      const btn = back && objectRefs.current[back]
      if (btn) btn.focus({ preventScroll: true })
    })
  }

  const handleShow = () => setPhase('answer')

  const announcement =
    phase === 'travel' || phase === 'process'
      ? message
      : phase === 'question' && selected
        ? `Curious question number ${selectedIndex + 1}: ${selected.question}`
        : phase === 'answer' && selected
          ? `Answer: ${selected.answer}`
          : ''

  return (
    <section
      className={`cm${busy ? ' cm--busy' : ''}`}
      ref={rootRef}
      aria-labelledby="cm-title"
      data-phase={phase}
    >
      <div className="cm__inner">
        {/* ── intro ── */}
        <header className="cm__head">
          <p className="cm__eyebrow">THE CURIOSITY MACHINE</p>
          <h2 id="cm-title" className="cm__title">
            Every curious mind belongs somewhere.
          </h2>
          <p className="cm__copy">Pick what excites you. Feed the machine. Discover how curiosity comes alive at BOMIS.</p>
          <p className="cm__aside">For curious kids. And grown-ups who haven&rsquo;t stopped being curious.</p>
        </header>

        {/* ── the workbench scene ── */}
        <div className="cm-stage" ref={stageRef}>
          {/* faint workbench annotations (desktop only) */}
          <p className="cm-note cm-note--a" aria-hidden="true">why? why? why?</p>
          <p className="cm-note cm-note--b" aria-hidden="true">what if…?</p>
          <p className="cm-note cm-note--c" aria-hidden="true">idea → ?</p>
          <p className="cm-note cm-note--d" aria-hidden="true">ask · wonder · discover</p>
          <svg className="cm-doodle cm-doodle--star" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <path d="M20 3 C20.8 12 21 19.2 30 20 C21 20.8 20.8 28 20 37 C19.2 28 19 20.8 10 20 C19 19.2 19.2 12 20 3Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
          </svg>

          <div className="cm-machine-wrap">
            <div className="cm-body-wrap">
              <Machine display={display} funnelRef={funnelRef} svgRef={svgRef} />
            </div>
          </div>

          <div className="cm-objects" role="group" aria-label="Pick something that makes you curious">
            {OBJECTS.map((o) => {
              const pos = SCENE[o.id]
              const isSel = selectedId === o.id
              return (
                <button
                  key={o.id}
                  type="button"
                  ref={(el) => {
                    objectRefs.current[o.id] = el
                  }}
                  className={`cm-obj${isSel ? ' is-selected' : ''}${isSel && phase !== 'idle' ? ' is-away' : ''}${
                    busy || phase === 'question' || phase === 'answer' ? ' is-locked' : ''
                  }`}
                  style={{
                    '--x': `${pos.left}%`,
                    '--y': `${pos.top}%`,
                    '--tilt': `${pos.tilt}deg`,
                    '--dur': `${pos.dur}s`,
                    '--delay': `${pos.delay}s`,
                  }}
                  aria-pressed={isSel}
                  aria-disabled={phase !== 'idle'}
                  onClick={() => handlePick(o.id)}
                >
                  <span className="cm-obj__art">
                    <ObjectArt id={o.id} />
                  </span>
                  <svg className="cm-obj__ring" viewBox="0 0 100 100" aria-hidden="true">
                    <path d="M50 6 C76 4 96 26 94 52 C92 78 70 96 46 94 C22 92 5 72 7 46 C9 22 28 8 50 6Z" />
                  </svg>
                  <span className="cm-obj__label">{o.label}</span>
                </button>
              )
            })}
          </div>

          {phase === 'travel' && geomRef.current && selected && (
            <div
              ref={flyerRef}
              className="cm-flyer"
              style={{ left: geomRef.current.left, top: geomRef.current.top, width: geomRef.current.size, height: geomRef.current.size }}
              aria-hidden="true"
            >
              <ObjectArt id={selected.id} />
            </div>
          )}
        </div>

        {/* ── output: hint → status → question → answer ── */}
        <div className="cm-output" ref={outputRef}>
          <div className="cm-sr" role="status" aria-live="polite">
            {announcement}
          </div>

          {phase === 'idle' && (
            <p className="cm-hint">
              <span>Pick an object to feed the machine</span>
            </p>
          )}

          {busy && (
            <p className="cm-status" aria-hidden="true">
              {message}
            </p>
          )}

          {(phase === 'question' || phase === 'answer') && selected && (
            <div className="cm-reveal" ref={revealRef}>
              <div ref={questionRef} className="cm-question-block">
                <div className="cm-qmeta">
                  <span className="cm-qicon" aria-hidden="true">
                    <ObjectArt id={selected.id} />
                  </span>
                  <span className="cm-qtext">
                    {/* <span className="cm-qlabel">CURIOUS QUESTION #{String(selectedIndex + 1).padStart(2, '0')}</span> */}
                    <span className="cm-qtheme">{selected.theme}</span>
                  </span>
                </div>
                <h3 className="cm-question">&ldquo;{selected.question}&rdquo;</h3>

                {phase === 'question' && (
                  <button type="button" className="cm-btn cm-btn--primary" ref={showBtnRef} onClick={handleShow}>
                    <span>SHOW ME WHY</span>
                    <svg viewBox="0 0 20 16" fill="none" aria-hidden="true">
                      <path d="M1 8 L18 8 M11 1 L18 8 L11 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                )}
              </div>

              {phase === 'answer' && (
                <div className="cm-answer-block">
                  <div className={`cm-discovery${DISCOVERY_IMAGES[selected.id] && imgState !== 'failed' ? ' has-image' : ''}`}>
                    {DISCOVERY_IMAGES[selected.id] && imgState !== 'failed' && (
                      <figure ref={figureRef} className="cm-disc">
                        <div className="cm-disc__frame">
                          <img
                            ref={imgRef}
                            className={`cm-disc__img${imgState === 'loaded' ? ' is-loaded' : ''}`}
                            src={DISCOVERY_IMAGES[selected.id].src}
                            alt={DISCOVERY_IMAGES[selected.id].alt}
                            width="800"
                            height="600"
                            loading="eager"
                            decoding="async"
                            onLoad={() => setImgState('loaded')}
                            onError={() => setImgState('failed')}
                          />
                          {/* <span className="cm-disc__tag" aria-hidden="true">
                            <span className="cm-disc__icon">
                              <ObjectArt id={selected.id} />
                            </span>
                            {selected.label}
                          </span> */}
                        </div>
                        {SHOW_PLACEHOLDER_CAPTION && DISCOVERY_IMAGES[selected.id].placeholder && (
                          <figcaption className="cm-disc__caption">Placeholder image</figcaption>
                        )}
                      </figure>
                    )}
                    <div ref={answerRef} className="cm-answer">
                      <p>{selected.answer}</p>
                    </div>
                  </div>
                  <div className="cm-after">
                    <p className="cm-curiouser">Curiouser now?</p>
                    <button type="button" className="cm-btn cm-btn--ghost" ref={againBtnRef} onClick={handleReset}>
                      TRY ANOTHER
                    </button>
                  </div>
                  <div className="cm-bomis">
                    <p className="cm-bomis__1">Big discoveries begin with little questions.</p>
                    <a className="cm-link" href={ctaHref}>
                      <span>Explore Life at BOMIS</span>
                      <svg viewBox="0 0 20 16" fill="none" aria-hidden="true">
                        <path d="M1 8 L18 8 M11 1 L18 8 L11 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
