import { useCallback, useEffect, useRef, useState } from 'react'
import './InfrastructureSection.css'

// One facility per slide. To swap a photograph, replace the transparent cutout
// in public/images/infrastructure/ and update `size` and `alt`. Each figure's
// position and word size live in InfrastructureSection.css, keyed by `image`.
const FACILITIES = [
  {
    id: 'smart-classrooms',
    word: 'THINK',
    label: 'Interactive Learning',
    title: 'Smart Tech-Enabled Classrooms',
    description:
      'Our classrooms go beyond chalk and talk - they’re equipped with cutting-edge ' +
      'technology that makes learning immersive, interactive, and impactful. With ' +
      'smart boards, digital tools, and adaptive content, we empower students to ' +
      'think critically and learn joyfully in a future-ready environment.',
    image: 'classrooms',
    size: [839, 1500],
    alt: 'A BOMIS student in uniform speaking to her class',
  },
  {
    id: 'science-labs',
    word: 'DISCOVER',
    label: 'Hands-on Science',
    title: 'Interactive Science & Innovation Labs',
    description:
      'Here, curiosity sparks discovery. Our modern science and innovation labs are ' +
      'hands-on spaces where students explore concepts through experiments, design ' +
      'their own projects, and ignite a lifelong love for inquiry, problem-solving, ' +
      'and creative thinking.',
    image: 'science',
    size: [541, 503],
    alt: 'Two students in blazers mixing solutions in the science lab',
  },
  {
    id: 'performing-arts',
    word: 'EXPRESS',
    label: 'Creative Arts',
    title: 'Performing Arts Studios & Music Labs',
    description:
      'Expression is celebrated at BOMIS. From drama and dance to vocals and ' +
      'instruments, our fully equipped studios and music labs nurture artistic ' +
      'talents, boost confidence, and let students find their unique voice on ' +
      'stage and beyond.',
    image: 'arts',
    size: [590, 1500],
    alt: 'A classical dancer in a pink silk costume on the BOMIS stage',
  },
  {
    id: 'sports-complex',
    word: 'MOVE',
    label: 'Athletics & Play',
    title: 'Indoor & Outdoor Sports Complex',
    description:
      'Whether it’s sprinting on the field or strategizing on the court, our sports ' +
      'complex fosters fitness, teamwork, and resilience. With professional ' +
      'facilities for multiple sports, every child gets the chance to move, play, ' +
      'and shine.',
    image: 'sports',
    size: [883, 1500],
    alt: 'A student footballer in a red BOMIS jersey in motion',
  },
  {
    id: 'it-labs',
    word: 'CODE',
    label: 'Digital Fluency',
    title: 'IT Labs',
    description:
      'Our state-of-the-art IT Labs introduce students to the world of technology ' +
      'through hands-on learning in coding, digital tools, and responsible internet ' +
      'use. Designed to build 21st-century skills, they inspire innovation, ' +
      'creativity, and tech fluency from an early age.',
    image: 'it',
    size: [1407, 1294],
    alt: 'Students working at computers in the IT lab',
  },
  {
    id: 'library',
    word: 'IMAGINE',
    label: 'Quiet Research',
    title: 'Library',
    description:
      'Our vibrant library is a treasure trove of stories, knowledge, and ' +
      'imagination. With a rich collection of books across genres and levels, it ' +
      'cultivates reading habits, research skills, and a lifelong love for ' +
      'learning in a calm, inviting space.',
    image: 'library',
    size: [550, 1030],
    alt: 'A young student holding a paper craft in the library',
  },
  {
    id: 'yoga-steam',
    word: 'CREATE',
    label: 'STEAM Learning',
    title: 'STEAM Studios',
    description:
      'Our state-of-the-art STEAM studios are designed to inspire imagination and ' +
      'innovation. Through hands-on projects integrating Science, Technology, ' +
      'Engineering, Arts, and Mathematics, students learn to design, experiment, ' +
      'and solve complex real-world problems creatively.',
    image: 'steam',
    size: [1438, 1500],
    alt: 'Two young students holding up their own drawings',
  },
  {
    id: 'parent-partnership',
    word: 'TOGETHER',
    label: 'Cooperative Care',
    title: 'Parent-School Partnership',
    description:
      'We believe that education is a triangle of collaboration between the ' +
      'student, school, and family. With regular updates, parent orientations, ' +
      'digital dashboards, and real-time feedback, you’re always involved in your ' +
      'child’s journey.',
    image: 'parents',
    size: [861, 980],
    alt: 'Parents and a child talking with BOMIS teachers',
  },
]

const COUNT = FACILITIES.length
const SWIPE_DISTANCE = 48

// Keeps hyphenated words such as "Tech-Enabled" on one line.
function Title({ text }) {
  return text.split(' ').map((part, i) => (
    <span key={i}>
      {i > 0 && ' '}
      {part.includes('-') ? <span className="infra-nowrap">{part}</span> : part}
    </span>
  ))
}

function Facility({ facility, isOn }) {
  const [width, height] = facility.size
  return (
    <article
      className={`infra-slide infra-slide--${facility.image}${isOn ? ' is-on' : ''}`}
      aria-hidden={!isOn}
    >
      <div className="infra-frame">
        <p className="infra-word" aria-hidden="true">
          {[...facility.word].map((letter, i) => (
            <i key={i} style={{ '--n': i }}>
              {letter}
            </i>
          ))}
        </p>
        <img
          className="infra-figure"
          src={`/images/infrastructure/${facility.image}.webp`}
          width={width}
          height={height}
          alt={facility.alt}
          loading="lazy"
          decoding="async"
        />
        <div className="infra-copy">
          <p className="infra-label">{facility.label}</p>
          <h3 className="infra-title">
            <Title text={facility.title} />
          </h3>
          <p className="infra-desc">{facility.description}</p>
        </div>
      </div>
    </article>
  )
}

export default function InfrastructureSection() {
  const [current, setCurrent] = useState(0)
  const stageRef = useRef(null)
  const inViewRef = useRef(false)
  const dragStart = useRef(null)

  const step = useCallback((by) => setCurrent((c) => (c + by + COUNT) % COUNT), [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting
      },
      { threshold: 0.5 }
    )
    observer.observe(stageRef.current)
    return () => observer.disconnect()
  }, [])

  // Left/right work while the stage is on screen, unless the visitor is using
  // something elsewhere on the page. Up/down work only on the number list.
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      const active = document.activeElement
      const inStage = stageRef.current.contains(active)
      const pageFocused = !active || active === document.body
      if (!inStage && !(pageFocused && inViewRef.current)) return

      let by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
      if (!by && inStage && active.closest('.infra-nav')) by = { ArrowDown: 1, ArrowUp: -1 }[e.key]
      if (!by) return
      e.preventDefault()
      step(by)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [step])

  const onPointerUp = (e) => {
    if (dragStart.current === null) return
    const moved = e.clientX - dragStart.current
    dragStart.current = null
    if (Math.abs(moved) > SWIPE_DISTANCE) step(moved < 0 ? 1 : -1)
  }

  return (
    <section className="infra-section" aria-label="BOMIS campus infrastructure">
      <div className="infra-head">
        <div className="infra-eyebrow">OUR CAMPUS</div>
        <h2 className="infra-heading">Learning powered by infrastructure.</h2>
      </div>

      <div
        className="infra-stage"
        ref={stageRef}
        role="group"
        aria-roledescription="carousel"
        aria-label="BOMIS facilities"
        onPointerDown={(e) => {
          dragStart.current = e.clientX
        }}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          dragStart.current = null
        }}
      >
        {FACILITIES.map((facility, i) => (
          <Facility key={facility.id} facility={facility} isOn={i === current} />
        ))}

        <div className="infra-nav">
          {FACILITIES.map((facility, i) => (
            <button
              key={facility.id}
              type="button"
              aria-label={`${i + 1}. ${facility.title}`}
              aria-current={i === current ? 'true' : undefined}
              onClick={() => setCurrent(i)}
            >
              {String(i + 1).padStart(2, '0')}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="infra-arrow infra-arrow--prev"
          aria-label="Previous facility"
          onClick={() => step(-1)}
        >
          <svg viewBox="0 0 26 16" aria-hidden="true">
            <path d="M25 8H1M8 1 1 8l7 7" />
          </svg>
        </button>
        <button
          type="button"
          className="infra-arrow infra-arrow--next"
          aria-label="Next facility"
          onClick={() => step(1)}
        >
          <svg viewBox="0 0 26 16" aria-hidden="true">
            <path d="M1 8h24M18 1l7 7-7 7" />
          </svg>
        </button>
      </div>

      <p className="infra-visually-hidden" aria-live="polite">
        {FACILITIES[current].title}
      </p>
    </section>
  )
}
