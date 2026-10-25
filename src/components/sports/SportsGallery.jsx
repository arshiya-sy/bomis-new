// ─────────────────────────────────────────────────────────────
// THE PLAYVERSE GALLERY (/sports, second section)
// Two full-width rows of real campus sports photos drifting in
// opposite directions on an infinite CSS loop. Hover pauses,
// click opens a lightbox. Reduced motion → manual horizontal scroll.
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useRef, useState } from 'react'
import './SportsGallery.css'

const ph = (file, small, large, width, height, sport, alt) => ({
  src: `/images/sports/${file}-${large}.webp`,
  srcSet: small ? `/images/sports/${file}-${small}.webp ${small}w, /images/sports/${file}-${large}.webp ${large}w` : undefined,
  width,
  height,
  sport,
  alt,
})

// Every photo is the school's own (public/images/sports).
const PHOTOS = [
  ph('swimming-wide', 960, 1600, 1600, 1067, 'Swimming', 'The indoor, semi-Olympic-size swimming pool at BOMIS KR Puram'),
  ph('football', 600, 960, 960, 1200, 'Football', 'The artificial-turf football field at BOMIS KR Puram'),
  ph('cricket', 640, 1200, 1200, 750, 'Cricket', 'The cricket practice nets at BOMIS KR Puram'),
  ph('swimming-kids', 720, 1280, 1280, 780, 'Swimming', 'Students learning to swim in the school pool'),
  ph('pickleball', 520, 900, 900, 900, 'Pickleball', 'Pickleball courts at BOMIS KR Puram'),
  ph('skating', 640, 1100, 1100, 733, 'Skating', 'Students skating on the BOMIS KR Puram sports court'),
  ph('badminton', 520, 900, 900, 1050, 'Indoor Badminton', 'The indoor badminton courts at BOMIS KR Puram'),
  ph('court-kids', 720, 1280, 1280, 848, 'Basketball', 'Students playing on the basketball court'),
  ph('football-action', 720, 1280, 1280, 853, 'Football', 'Students playing football on the turf'),
  ph('basketball', 560, 900, 900, 900, 'Basketball', 'A basketball hoop on the BOMIS KR Puram campus'),
  ph('swimming-laps', 720, 1280, 1280, 690, 'Swimming', 'A student swimming laps in the school pool'),
  ph('swimming-tall', null, 720, 720, 900, 'Swimming', 'Lanes of the indoor swimming pool'),
]

// [photo index, tile aspect ratio (width / row height), object-position]
const ROW_A = [
  [0, 1.5, '50% 50%'],
  [1, 0.8, '50% 60%'],
  [2, 1.6, '50% 55%'],
  [3, 1.55, '50% 50%'],
  [4, 1.0, '50% 50%'],
  [5, 1.5, '40% 50%'],
  [6, 1.0, '50% 50%'],
  [7, 1.45, '50% 50%'],
]
const ROW_B = [
  [8, 1.5, '50% 50%'],
  [9, 0.85, '45% 50%'],
  [10, 1.75, '50% 50%'],
  [6, 1.3, '50% 70%'],
  [5, 1.0, '30% 50%'],
  [11, 0.8, '50% 50%'],
  [2, 1.1, '70% 50%'],
  [4, 1.45, '50% 60%'],
]

function Row({ tiles, dir, onOpen, ready }) {
  const seq = (copy) =>
    tiles.map(([i, ratio, pos], k) => {
      const p = PHOTOS[i]
      return (
        <li className="pvg-tile" key={`${copy}-${k}`} style={{ '--r': ratio }}>
          <button
            type="button"
            className="pvg-tile__btn"
            onClick={(e) => onOpen(i, e.currentTarget)}
            tabIndex={copy ? -1 : 0}
            aria-label={copy ? undefined : `Enlarge photo: ${p.sport}`}
          >
            {ready && <img src={p.src} srcSet={p.srcSet} sizes="(max-width: 700px) 320px, 640px" alt={copy ? '' : p.alt} width={p.width} height={p.height} decoding="async" style={{ objectPosition: pos }} draggable="false" />}
            <span className="pvg-tile__tag" aria-hidden="true">
              {p.sport}
            </span>
          </button>
        </li>
      )
    })
  return (
    <div className={`pvg-row pvg-row--${dir}`}>
      <div className="pvg-track">
        <ul className="pvg-group">{seq(0)}</ul>
        {/* identical copy so the loop has no seam (hidden from assistive tech) */}
        <ul className="pvg-group pvg-group--copy" aria-hidden="true">
          {seq(1)}
        </ul>
      </div>
    </div>
  )
}

function Lightbox({ index, onClose, onStep }) {
  const p = PHOTOS[index]
  const closeRef = useRef(null)

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true })
    const root = document.getElementById('root')
    const prev = root ? root.style.overflow : ''
    if (root) root.style.overflow = 'hidden'
    return () => {
      if (root) root.style.overflow = prev
    }
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      } else if (e.key === 'ArrowRight') onStep(1)
      else if (e.key === 'ArrowLeft') onStep(-1)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose, onStep])

  return (
    <div className="pvg-lb" role="dialog" aria-modal="true" aria-label={`Photo: ${p.sport}`} onClick={onClose}>
      <figure className="pvg-lb__fig" onClick={(e) => e.stopPropagation()}>
        <img key={index} src={p.src} alt={p.alt} width={p.width} height={p.height} />
        <figcaption className="pvg-lb__cap">
          <span className="pvg-lb__sport">{p.sport}</span>
          <span className="pvg-lb__alt">{p.alt}</span>
          <span className="pvg-lb__count">
            {index + 1} / {PHOTOS.length}
          </span>
        </figcaption>
      </figure>
      <button type="button" className="pvg-lb__btn pvg-lb__btn--prev" onClick={(e) => (e.stopPropagation(), onStep(-1))} aria-label="Previous photo">
        ←
      </button>
      <button type="button" className="pvg-lb__btn pvg-lb__btn--next" onClick={(e) => (e.stopPropagation(), onStep(1))} aria-label="Next photo">
        →
      </button>
      <button type="button" className="pvg-lb__close" onClick={onClose} aria-label="Close photo" ref={closeRef}>
        <span aria-hidden="true">×</span>
      </button>
    </div>
  )
}

export default function SportsGallery() {
  const [open, setOpen] = useState(null)
  const [ready, setReady] = useState(false)
  const triggerRef = useRef(null)
  const sectionRef = useRef(null)

  // Load the photos once the gallery is near the viewport. (Native lazy-loading
  // is unreliable inside a moving track, so photos would pop in late.)
  useEffect(() => {
    const el = sectionRef.current
    if (!el || !('IntersectionObserver' in window)) {
      setReady(true)
      return undefined
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setReady(true)
          io.disconnect()
        }
      },
      { rootMargin: '800px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const openPhoto = useCallback((i, el) => {
    triggerRef.current = el
    setOpen(i)
  }, [])
  const close = useCallback(() => {
    setOpen(null)
    triggerRef.current?.focus({ preventScroll: true })
  }, [])
  const step = useCallback((d) => setOpen((i) => (i + d + PHOTOS.length) % PHOTOS.length), [])

  return (
    <section className="pvg" aria-labelledby="pvg-title" ref={sectionRef}>
      <div className="pvg-head">
        <h2 className="pvg-title" id="pvg-title">
          EVERY GAME HAS A <span>STORY.</span>
        </h2>
        <p className="pvg-note">
          Here&rsquo;s where the magic happens!
          <svg className="pvg-note__arrow" viewBox="0 0 60 40" aria-hidden="true" focusable="false">
            <path d="M4 8c16 0 30 6 36 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M32 27l8 7 4-10" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </p>
      </div>

      <div className="pvg-rows">
        <Row tiles={ROW_A} dir="left" onOpen={openPhoto} ready={ready} />
        <Row tiles={ROW_B} dir="right" onOpen={openPhoto} ready={ready} />
      </div>

      {open !== null && <Lightbox index={open} onClose={close} onStep={step} />}
    </section>
  )
}
