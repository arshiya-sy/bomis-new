import { useEffect, useRef, useState } from 'react'
import './NEPSection.css'

// The six NEP principles. Photographs are BOMIS's own, resized for the web.
const PRINCIPLES = [
  {
    title: 'Skill-Driven',
    tag: 'Not rote-driven',
    body: 'Our classrooms shift the focus from memorization to critical thinking, creativity, communication, and collaboration – empowering learners to question, explore, and innovate.',
    image: 'skill',
    alt: 'Students working together with their teacher at the STEM wall',
  },
  {
    title: 'Personalized Pathways',
    tag: 'Foundational to secondary',
    body: "We follow the NEP's 5+3+3+4 structure, offering age-appropriate experiences from Foundational Stage to Grade 10, with a strong focus on early literacy, numeracy, and life skills.",
    image: 'pathways',
    alt: 'A teacher guiding a small group of young learners at her desk',
  },
  {
    title: 'Multi-Disciplinary',
    tag: 'Holistic learning',
    body: "At BOMIS, students experience academic integration with the arts, sports, and STEAM, embracing NEP's call for a holistic, well-rounded education that caters to all types of learners.",
    image: 'multidisciplinary',
    alt: 'Children holding up their artwork in the art room',
  },
  {
    title: 'Choice-Based Learning',
    tag: 'Vocational exploration',
    body: 'From coding and robotics to performing arts, we offer students the freedom to explore their interests early on, helping them make informed choices in senior grades.',
    image: 'choice',
    alt: 'A student playing the drums with her music teacher',
  },
  {
    title: 'Technology-Enabled',
    tag: 'Future-ready learning',
    body: 'Blended learning, digital assessments, and interactive tools ensure students are AI-aware, tech-savvy, and future-ready – just as NEP 2020 envisions.',
    image: 'technology',
    alt: 'Students working at computers in the school lab',
  },
  {
    title: 'Values & Well-Being',
    tag: 'Character building',
    body: "Our values-based education model nurtures empathy, emotional resilience, and civic responsibility, aligning with NEP's vision of character-building alongside academics.",
    image: 'values',
    alt: 'Smiling students waving together in a shared classroom activity',
  },
]

// Matches the accordion breakpoint in NEPSection.css.
const ACCORDION = '(max-width: 959px)'

function findScroller(el) {
  let node = el.parentElement
  while (node) {
    if (/(auto|scroll)/.test(getComputedStyle(node).overflowY) && node.scrollHeight > node.clientHeight) {
      return node
    }
    node = node.parentElement
  }
  return document.scrollingElement
}

// While one accordion panel closes above and another opens, keep the heading
// the visitor tapped exactly where it was on screen.
function holdInPlace(el) {
  const scroller = findScroller(el)
  const top = el.getBoundingClientRect().top
  const until = performance.now() + 480
  const step = (now) => {
    scroller.scrollTop += el.getBoundingClientRect().top - top
    if (now < until) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

export default function NEPSection() {
  const sectionRef = useRef(null)
  const buttonsRef = useRef([])
  const [active, setActive] = useState(0)
  const [collapsed, setCollapsed] = useState(false) // accordion only
  const [seen, setSeen] = useState(false)

  // One gentle reveal, the first time the section scrolls into view.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setSeen(true)
        observer.disconnect()
      },
      { threshold: 0.12 }
    )
    observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  // The side-by-side layout always shows one principle.
  useEffect(() => {
    const mq = window.matchMedia(ACCORDION)
    const onChange = () => !mq.matches && setCollapsed(false)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const select = (i, el) => {
    const accordion = window.matchMedia(ACCORDION).matches
    if (accordion) holdInPlace(el)
    setCollapsed(accordion && i === active && !collapsed)
    setActive(i)
  }

  const onKeyDown = (e, i) => {
    const last = PRINCIPLES.length - 1
    const next = { ArrowDown: i === last ? 0 : i + 1, ArrowUp: i === 0 ? last : i - 1, Home: 0, End: last }[e.key]
    if (next === undefined) return
    e.preventDefault()
    buttonsRef.current[next].focus()
  }

  return (
    <section
      className={`nep-section${seen ? ' is-seen' : ''}`}
      ref={sectionRef}
      aria-label="BOMIS and NEP 2020"
    >
      <div className="nep-layout">
        <div className="nep-lead">
          <div className="nep-eyebrow">NEP 2020</div>

          <h2 className="nep-heading">
            BOMIS &amp; NEP 2020:{' '}
            <span>Redefining Education for a New India</span>
          </h2>

          <p className="nep-intro">
            At Birla Open Minds International School, Bangalore, we don&rsquo;t just follow NEP
            2020 &ndash; we bring it to life. The National Education Policy 2020 envisions a
            learner-centric, flexible, and skills-driven education system and that&rsquo;s exactly
            what we&rsquo;ve been building for years. We are proud to be one of the frontrunners in
            implementing NEP 2020, nurturing students who are not just academically strong, but
            emotionally intelligent, creatively confident, and globally competitive.
          </p>
        </div>

        {PRINCIPLES.map((item, i) => {
          const open = i === active && !collapsed
          return (
            <div className={`nep-item${open ? ' is-open' : ''}`} key={item.title}>
              <h3 className="nep-item__heading">
                <button
                  type="button"
                  id={`nep-tab-${i}`}
                  aria-expanded={open}
                  aria-controls={`nep-panel-${i}`}
                  ref={(el) => {
                    buttonsRef.current[i] = el
                  }}
                  onClick={(e) => select(i, e.currentTarget)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                >
                  <span className="nep-item__number" aria-hidden="true">
                    {`0${i + 1}`}
                  </span>
                  <span className="nep-item__title">{item.title}</span>
                  <span className="nep-item__sign" aria-hidden="true" />
                </button>
              </h3>

              <div
                className="nep-panel"
                id={`nep-panel-${i}`}
                role="region"
                aria-labelledby={`nep-tab-${i}`}
              >
                <div className="nep-panel__inner">
                  <figure className="nep-photo">
                    <img
                      src={`/images/nep/${item.image}-1400.webp`}
                      srcSet={`/images/nep/${item.image}-720.webp 720w, /images/nep/${item.image}-1400.webp 1400w`}
                      sizes="(max-width: 639px) 92vw, (max-width: 959px) 46vw, 56vw"
                      width="1400"
                      height="933"
                      alt={item.alt}
                      loading="lazy"
                    />
                  </figure>
                  <div className="nep-panel__text">
                    <p className="nep-panel__tag">{item.tag}</p>
                    <p className="nep-panel__body">{item.body}</p>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
