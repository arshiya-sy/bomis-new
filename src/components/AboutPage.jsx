import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import AdmissionsModal from './AdmissionsModal.jsx'
import SiteHeader from './SiteHeader.jsx'
import './AboutPage.css'
import './AboutSections.css'

// ─────────────────────────────────────────────────────────────
// ABOUT PAGE  (route: /about)
// Header, announcement strip and shared tokens: AboutPage.css (also used by
// the Sports page). Everything below the header: AboutSections.css (abt-).
// ─────────────────────────────────────────────────────────────

const PAGE_TITLE = 'About Us | Birla Open Minds International School KR Puram'
const PAGE_DESCRIPTION =
  'Discover Birla Open Minds International School, KR Puram — a learning environment in Bengaluru focused on curiosity, strong academics, creativity, confidence and holistic development.'

const ANNOUNCEMENT = 'ADMISSIONS OPEN FOR 2027–2028 SESSION'
const MARQUEE_REPEATS = 10

// Real contact details, copied from AdmissionsModal.jsx / FinalCTASection.jsx.
const ADDRESS =
  'No. 50/1, Hebron Enclave Road, Kithagnur Main Road, Margondanahalli, Bengaluru, Karnataka 560036'
const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  ADDRESS,
)}`

const VALUES = [
  { name: 'Curiosity', line: 'Ask better questions.' },
  { name: 'Creativity', line: 'Imagine new possibilities.' },
  { name: 'Confidence', line: 'Find your own voice.' },
  { name: 'Character', line: 'Grow with empathy and purpose.' },
]

const GALLERY = [
  {
    id: 'explore', word: 'Explore', place: 'Group activity', widths: [720, 1500], size: [1500, 858],
    alt: 'Students raising their hands during a group activity on the classroom floor',
  },
  {
    id: 'learn', word: 'Learn', place: 'In the classroom', widths: [640, 1200], size: [1200, 800],
    alt: 'Two students in blazers listening at their desks in a full classroom',
  },
  {
    id: 'create', word: 'Create', place: 'Art room', widths: [640, 1200], size: [1200, 800],
    alt: 'Young students holding up their handprint drawings in the art room',
  },
  {
    id: 'play', word: 'Play', place: 'Basketball court', widths: [640, 1200], size: [1200, 795],
    alt: 'Students in house colours playing on the outdoor basketball court',
  },
  {
    id: 'grow', word: 'Grow', place: 'STEM lab', widths: [640, 1200], size: [1200, 800],
    alt: 'A teacher with students around a table beside the STEM wall',
  },
]

const APPROACH = [
  {
    title: 'Academic foundation',
    text: 'A learning environment designed to build understanding, not simply memorisation.',
  },
  {
    title: 'Holistic development',
    text: 'Opportunities across academics, sports, creativity and collaboration help students discover their strengths.',
  },
  {
    title: 'Future-ready thinking',
    text: 'Students are encouraged to communicate, solve problems, think independently and approach the world with curiosity.',
  },
]

// Opening date, affiliation number: CBSE SARAS record 830988.
// Network founding year: birlaopenminds.com/about.php. Grades: confirmed by the school.
const FACTS = [
  { term: 'Opened', value: 'June 2017' },
  { term: 'Curriculum', value: 'CBSE', note: 'Affiliation no. 830988' },
  { term: 'Grades', value: 'K1 to Grade 10' },
  { term: 'Network', value: 'Birla Open Minds', note: 'Established 2008' },
]

function Photo({ name, widths, size, sizes, alt, eager = false }) {
  const [small, large] = widths
  return (
    <img
      src={`/images/about/${name}-${large}.webp`}
      srcSet={`/images/about/${name}-${small}.webp ${small}w, /images/about/${name}-${large}.webp ${large}w`}
      sizes={sizes}
      width={size[0]}
      height={size[1]}
      alt={alt}
      loading={eager ? undefined : 'lazy'}
      fetchpriority={eager ? 'high' : undefined}
      decoding="async"
    />
  )
}

// Sets <title> + description/OG tags while the About page is mounted and
// restores the previous values on unmount.
function useDocumentMeta(title, description) {
  useEffect(() => {
    const previousTitle = document.title
    document.title = title

    const restore = []
    const setMeta = (attr, key, content) => {
      let tag = document.head.querySelector(`meta[${attr}="${key}"]`)
      const created = !tag
      const previous = tag ? tag.getAttribute('content') : null
      if (!tag) {
        tag = document.createElement('meta')
        tag.setAttribute(attr, key)
        document.head.appendChild(tag)
      }
      tag.setAttribute('content', content)
      restore.push(() => {
        if (created) tag.remove()
        else if (previous !== null) tag.setAttribute('content', previous)
      })
    }

    setMeta('name', 'description', description)
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:type', 'website')

    return () => {
      document.title = previousTitle
      restore.forEach((fn) => fn())
    }
  }, [title, description])
}

function getScroller(el) {
  let node = el?.parentElement
  while (node && node !== document.body && node !== document.documentElement) {
    if (/(auto|scroll|overlay)/.test(getComputedStyle(node).overflowY)) return node
    node = node.parentElement
  }
  return window
}

function AboutHeader() {
  return (
    <header className="about-header">
      <div className="about-marquee" role="region" aria-label="Announcement">
        <p className="about-sr">{ANNOUNCEMENT}</p>
        <div className="about-marquee__track" aria-hidden="true">
          {[0, 1].map((group) => (
            <div className="about-marquee__group" key={group}>
              {Array.from({ length: MARQUEE_REPEATS }, (_, i) => (
                <span className="about-marquee__item" key={i}>
                  {ANNOUNCEMENT}
                  <span className="about-marquee__dot">•</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </header>
  )
}

export default function AboutPage() {
  const rootRef = useRef(null)
  const [admissionsOpen, setAdmissionsOpen] = useState(false)
  const openAdmissions = () => setAdmissionsOpen(true)

  useDocumentMeta(PAGE_TITLE, PAGE_DESCRIPTION)

  // Always open at the top (#root is the scroller on this site).
  useLayoutEffect(() => {
    const scroller = getScroller(rootRef.current)
    if (scroller && scroller !== window) scroller.scrollTop = 0
    else window.scrollTo(0, 0)
  }, [])

  return (
    <div className="about-page" ref={rootRef}>
      <a className="about-skip" href="#about-main">
        Skip to content
      </a>

      <AboutHeader />
      <SiteHeader current="/about" onAdmissions={openAdmissions} />

      <main id="about-main" className="abt">
        {/* 1. Hero */}
        <section className="abt-hero" aria-labelledby="about-title">
          <div className="abt-hero__photo">
            <Photo
              name="guidance"
              widths={[960, 2000]}
              size={[2000, 1147]}
              sizes="100vw"
              alt="A teacher guiding five young students through their drawings at BOMIS KR Puram"
              eager
            />
          </div>
          <div className="abt-hero__panel">
            <p className="abt-eyebrow abt-eyebrow--gold">About BOMIS KR Puram</p>
            <h1 id="about-title" className="abt-hero__title">
              <span className="about-sr">About Birla Open Minds International School, KR Puram. </span>
              Where young minds learn to think bigger.
            </h1>
          </div>
        </section>

        {/* 2. Our story */}
        <section className="abt-story abt-wrap" aria-labelledby="about-story-title">
          <p className="abt-story__intro">
            At Birla Open Minds International School, KR Puram, learning goes beyond the classroom. We
            create an environment where curiosity is encouraged, ideas are explored, and every child is
            empowered to discover who they can become.
          </p>

          <div className="abt-story__grid">
            <div className="abt-story__photo">
              <Photo
                name="library"
                widths={[720, 1400]}
                size={[1400, 770]}
                sizes="(max-width: 899px) 92vw, 56vw"
                alt="Students reading illustrated books together in the BOMIS library"
              />
            </div>
            <div className="abt-story__text">
              <p className="abt-eyebrow">Our story</p>
              <h2 id="about-story-title" className="abt-h2">
                More than a school. A place to discover what you&rsquo;re capable of.
              </h2>
              <p>
                Birla Open Minds International School, KR Puram is built around the belief that education
                should inspire children to question, explore, create and grow.
              </p>
              <p>
                Our learning environment brings together strong academics, creativity, collaboration and
                real-world experiences, helping students develop not only knowledge, but confidence,
                character and curiosity.
              </p>
              <p>
                The school opened in June 2017 as part of the Birla Open Minds network, whose own journey
                in education began in 2008.
              </p>
            </div>
          </div>
        </section>

        {/* 3. Education for life */}
        <section className="abt-values" aria-labelledby="about-beliefs-title">
          <div className="abt-wrap">
            <h2 id="about-beliefs-title" className="abt-h2 abt-values__title">
              Education should prepare children for more than exams.{' '}
              <span>It should prepare them for life.</span>
            </h2>
            <ul className="abt-values__list">
              {VALUES.map((v) => (
                <li key={v.name}>
                  <h3>{v.name}</h3>
                  <p>{v.line}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 4. Learning happens everywhere */}
        <section className="abt-gallery abt-wrap" aria-labelledby="about-exp-title">
          <div className="abt-gallery__head">
            <h2 id="about-exp-title" className="abt-h2">
              Learning happens everywhere.
            </h2>
            <p>
              From classrooms and laboratories to sports, creativity and collaboration, every experience
              is an opportunity to learn.
            </p>
          </div>
          <div className="abt-gallery__grid">
            {GALLERY.map((p) => (
              <figure className={`abt-shot abt-shot--${p.id}`} key={p.id}>
                <div className="abt-shot__frame">
                  <Photo
                    name={p.id}
                    widths={p.widths}
                    size={p.size}
                    sizes={p.id === 'explore' || p.id === 'learn' ? '(max-width: 699px) 92vw, 56vw' : '(max-width: 699px) 46vw, 31vw'}
                    alt={p.alt}
                  />
                </div>
                <figcaption>
                  <strong>{p.word}</strong>
                  <span>{p.place}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* 5. Interlude: closes the gallery */}
        <section className="abt-interlude" aria-labelledby="about-moment-title">
          <div className="abt-interlude__photo">
            <Photo
              name="swim"
              widths={[1000, 2200]}
              size={[2200, 1187]}
              sizes="100vw"
              alt="Three students swimming with kickboards in the school pool"
            />
          </div>
          <div className="abt-interlude__text">
            <h2 id="about-moment-title">Every child brings a different kind of brilliance.</h2>
            <p>Our role is to help them discover it.</p>
          </div>
        </section>

        {/* 6. Our approach */}
        <section className="abt-approach" aria-labelledby="about-approach-title">
          <div className="abt-wrap">
            <p className="abt-eyebrow abt-eyebrow--gold">Our approach</p>
            <h2 id="about-approach-title" className="abt-h2">
              <span>Strong foundations.</span> <span>Curious minds.</span>{' '}
              <span>Future-ready learners.</span>
            </h2>
            <div className="abt-approach__list">
              {APPROACH.map((item) => (
                <article key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 7. At a glance */}
        <section className="abt-facts abt-wrap" aria-labelledby="about-facts-title">
          <h2 id="about-facts-title" className="abt-facts__title">
            The school at a glance
          </h2>
          <dl>
            {FACTS.map((f) => (
              <div key={f.term}>
                <dt>{f.term}</dt>
                <dd>
                  {f.value}
                  {f.note && <span>{f.note}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* 8. Campus tour */}
        <section className="abt-tour" aria-labelledby="about-cta-title">
          <div className="abt-tour__main">
            <div className="abt-tour__photo">
              <Photo
                name="music"
                widths={[900, 1700]}
                size={[1700, 1070]}
                sizes="(max-width: 767px) 100vw, 53vw"
                alt="A student learning the drums with her music teacher"
              />
            </div>
            <div className="abt-tour__text">
              <p className="abt-eyebrow abt-eyebrow--gold">Visit the school</p>
              <h2 id="about-cta-title">Come see learning in action.</h2>
              <p className="abt-tour__copy">
                Visit our campus and discover the BOMIS KR Puram experience for yourself.
              </p>
              <button type="button" className="abt-tour__btn" onClick={openAdmissions} aria-haspopup="dialog">
                Book a campus tour
              </button>
            </div>
          </div>
          <div className="abt-tour__place">
            <address>{ADDRESS}</address>
            <a href={MAPS_URL} target="_blank" rel="noopener noreferrer">
              Get directions
            </a>
          </div>
        </section>
      </main>

      <AdmissionsModal isOpen={admissionsOpen} onClose={() => setAdmissionsOpen(false)} />
    </div>
  )
}
