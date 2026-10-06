import './DayAtBomis.css'

const BASE = '/images/day-at-bomis'

// Four unique images per column. `ratio` is width / height (portrait-leaning,
// varied) and is applied as an explicit aspect-ratio so space is reserved
// before the image loads. Alt text describes the activity — adjust it to match
// each final photograph.
const columns = [
  {
    id: 'one',
    images: [
      { file: '01.jpg', ratio: '2 / 3', alt: 'Students working together on a project in the classroom' },
      { file: '02.jpg', ratio: '4 / 5', alt: 'A student concentrating during a hands-on learning activity' },
      { file: '03.jpg', ratio: '5 / 7', alt: 'Children exploring ideas in a creative space' },
      { file: '04.jpg', ratio: '5 / 8', alt: 'A teacher guiding students through a lesson' },
    ],
  },
  {
    id: 'two',
    images: [
      { file: '05.jpg', ratio: '3 / 4', alt: 'Students taking part in a sports session on the school grounds' },
      { file: '06.jpg', ratio: '2 / 3', alt: 'Friends sharing a moment together during the school day' },
      { file: '07.jpg', ratio: '4 / 5', alt: 'A group of students collaborating on a class activity' },
      { file: '08.jpg', ratio: '5 / 7', alt: 'Students performing at a school event' },
    ],
  },
  {
    id: 'three',
    images: [
      { file: '09.jpg', ratio: '5 / 7', alt: 'Children experimenting during a science activity' },
      { file: '10.jpg', ratio: '3 / 4', alt: 'Students enjoying an art and craft session' },
      { file: '11.jpg', ratio: '5 / 8', alt: 'A student reading in the school library' },
      { file: '12.jpg', ratio: '4 / 5', alt: 'Students celebrating together at a school gathering' },
    ],
  },
]

function ImageSet({ images, duplicate }) {
  return (
    <div
      className="dab-set"
      // The duplicate set only exists to make the loop seamless, so it is
      // hidden from assistive technology.
      aria-hidden={duplicate ? 'true' : undefined}
    >
      {images.map((img) => (
        <figure
          className="dab-photo"
          key={img.file}
          style={{ aspectRatio: img.ratio }}
        >
          <img
            src={`${BASE}/${img.file}`}
            alt={duplicate ? '' : img.alt}
            loading="lazy"
            decoding="async"
            draggable="false"
          />
        </figure>
      ))}
    </div>
  )
}

function DayAtBomis() {
  return (
    <section className="dab-section" aria-labelledby="dab-heading">
      <div className="dab-content">
        <div className="dab-content-inner">
          <p className="dab-eyebrow">LIFE AT BOMIS</p>

          <h2 className="dab-heading" id="dab-heading">
            <span className="dab-line">Glimpse Into</span>
            <span className="dab-line dab-line--accent">A Day at BOMIS</span>
          </h2>

          <div className="dab-accent" aria-hidden="true" />

          <p className="dab-copy">
            Step inside Birla Open Minds International School, KR Puram, where
            every day brings new opportunities to learn, create, collaborate
            and grow. From classrooms and creative spaces to sports and shared
            moments, discover a school experience designed around the whole
            child.
          </p>
        </div>
      </div>

      <div className="dab-gallery">
        {columns.map((col) => (
          <div className={`dab-column dab-column--${col.id}`} key={col.id}>
            <div className="dab-track">
              <ImageSet images={col.images} />
              <ImageSet images={col.images} duplicate />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default DayAtBomis
