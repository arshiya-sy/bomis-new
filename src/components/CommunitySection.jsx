import { useRef, useState } from 'react'
import './CommunitySection.css'

// `video` is the school's own recording on Cloudinary. `backup` is the original
// upload, which the browser tries only if the recording cannot be reached (its
// storage has been refusing requests). The thumbnails are stills from the
// recordings.
const ORIGINALS = 'https://9rewliac2b6cpcaq.public.blob.vercel-storage.com'
const RECORDINGS = 'https://res.cloudinary.com/dspezarxg/video/upload/q_auto,w_720'

const testimonials = [
  {
    name: 'Mrs. Vijayashree',
    relation: 'Parent of Charvi 9A',
    video: `${RECORDINGS}/v1786178509/IMG_4743_jax7et.mp4`,
    backup: `${ORIGINALS}/testimonial-1.mp4`,
    still: 'vijayashree',
  },
  {
    name: 'Mrs. Sanchita',
    relation: 'Parent of Tanishi 8A (Sports Captain)',
    video: `${RECORDINGS}/v1786178478/IMG_4744_mexbsp.mp4`,
    backup: `${ORIGINALS}/testimonial-2.mp4`,
    still: 'sanchita',
  },
  {
    name: 'Mrs. Smitasru',
    relation: 'Parent of Kian Raj 5A',
    video: `${RECORDINGS}/v1786178483/IMG_4742_joyter.mp4`,
    backup: `${ORIGINALS}/testimonial-3.mp4`,
    still: 'smitasru',
  },
]

function Testimonial({ name, relation, video, backup, still }) {
  const videoRef = useRef(null)
  const [state, setState] = useState('idle') // idle, playing or unavailable
  const picture = `/images/testimonials/${still}`

  const start = () => {
    const el = videoRef.current
    if (state === 'unavailable') el.load()
    setState('playing')
    el.focus()
    // A refusal here is reported by onError on the last source.
    el.play().catch(() => {})
  }

  // Only one parent speaks at a time.
  const pauseOthers = (e) => {
    e.currentTarget
      .closest('.community-list')
      .querySelectorAll('video')
      .forEach((el) => el !== e.currentTarget && el.pause())
  }

  return (
    <li className="community-item">
      <div className="community-frame">
        <video
          ref={videoRef}
          className="community-video"
          preload="none"
          playsInline
          controls={state === 'playing'}
          tabIndex={state === 'playing' ? 0 : -1}
          aria-label={`${name}, ${relation}`}
          onPlay={pauseOthers}
          onEnded={() => setState('idle')}
        >
          <source src={video} type="video/mp4" />
          <source src={backup} type="video/mp4" onError={() => setState('unavailable')} />
        </video>

        {state !== 'playing' && (
          <button
            className="community-poster"
            type="button"
            onClick={start}
            aria-label={`Play testimonial from ${name}`}
          >
            <img
              src={`${picture}-720.webp`}
              srcSet={`${picture}-480.webp 480w, ${picture}-720.webp 720w`}
              sizes="(max-width: 600px) 78vw, 30vw"
              width="720"
              height="720"
              alt=""
              loading="lazy"
              decoding="async"
            />
            <span className="community-play" aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="currentColor">
                <path d="M6 3.5v13l11-6.5z" />
              </svg>
            </span>
          </button>
        )}
      </div>

      <h3 className="community-name">{name}</h3>
      <p className="community-relation">{relation}</p>
      <p className="community-status" role="status">
        {state === 'unavailable' && 'This video is unavailable right now. Please try again later.'}
      </p>
    </li>
  )
}

function CommunitySection() {
  return (
    <section className="community-section" aria-labelledby="community-heading">
      <div className="community-container">
        <p className="community-eyebrow">PARENT VOICES</p>
        <h2 className="community-heading" id="community-heading">
          Hear from Our Community.
        </h2>

        <ul className="community-list" role="list">
          {testimonials.map((testimonial) => (
            <Testimonial key={testimonial.name} {...testimonial} />
          ))}
        </ul>
      </div>
    </section>
  )
}

export default CommunitySection
