import { useRef, useState } from 'react'
import './CommunitySection.css'

const testimonials = [
    {
      name: 'Mrs. Vijayashree',
      relation: 'Parent of Charvi 9A',
      video: 'https://9rewliac2b6cpcaq.public.blob.vercel-storage.com/testimonial-1.mp4',
    },
    {
      name: 'Mrs. Sanchita',
      relation: 'Parent of Tanishi 8A (Sports Captain)',
      video: 'https://9rewliac2b6cpcaq.public.blob.vercel-storage.com/testimonial-2.mp4',
    },
    {
      name: 'Mrs. Smitasru',
      relation: 'Parent of Kian Raj 5A',
      video: 'https://9rewliac2b6cpcaq.public.blob.vercel-storage.com/testimonial-3.mp4',
    },
  ]

function VideoCard({ testimonial }) {
  const videoRef = useRef(null)
  const [playing, setPlaying] = useState(false)

  const toggleVideo = () => {
    const video = videoRef.current

    if (!video) return

    if (video.paused) {
      video.play()
      setPlaying(true)
    } else {
      video.pause()
      setPlaying(false)
    }
  }

  return (
    <article className="community-item">

      <div
        className="community-video-wrap"
        onClick={toggleVideo}
      >
        <video
  ref={videoRef}
  className="community-video"
  preload="metadata"
  playsInline
  onLoadedMetadata={(e) => {
    e.currentTarget.currentTime = 0.1
  }}
  onPlay={() => setPlaying(true)}
  onPause={() => setPlaying(false)}
  onEnded={() => setPlaying(false)}
>
  <source src={testimonial.video} type="video/mp4" />
</video>

        {!playing && (
          <button
            className="community-play"
            type="button"
            aria-label={`Play testimonial from ${testimonial.name}`}
          >
            <span>▶</span>
          </button>
        )}
      </div>

      {/* NAME BELOW VIDEO */}
      <div className="community-person">
        <h3>{testimonial.name}</h3>
        <p>{testimonial.relation}</p>
      </div>

    </article>
  )
}

function CommunitySection() {
  return (
    <section className="community-section">

      {/* decorative doodles */}
      <div className="community-doodle community-doodle--star">
        ✦
      </div>

      <div className="community-doodle community-doodle--quote">
        “
      </div>

      <div className="community-container">

        <div className="community-heading">
          {/* <span className="community-eyebrow">
            STORIES FROM BOMIS
          </span> */}

          <h2>
            Hear from Our <span> Community.</span>
          </h2>

          {/* <p>
            Real experiences from the families who make our
            school community special.
          </p> */}
        </div>


        <div className="community-grid">
          {testimonials.map((testimonial) => (
            <VideoCard
              key={testimonial.name}
              testimonial={testimonial}
            />
          ))}
        </div>

      </div>
    </section>
  )
}

export default CommunitySection