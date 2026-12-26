import { useState } from 'react'
import './LearningJourney.css'

// The five academic stages at BOMIS KR Puram. To replace a photograph, export
// a 1:2 portrait crop as /images/journey/<image>-360.webp and
// <image>-<fullWidth>.webp.
const STAGES = [
  {
    word: 'one',
    name: 'Early Years',
    grades: 'K1 – K2',
    body: 'The first years of school, with a strong focus on early literacy, numeracy and life skills.',
    image: 'early-years',
    fullWidth: 720,
    alt: 'A young student holding up her handprint drawing in the art room',
  },
  {
    word: 'two',
    name: 'Foundational',
    grades: 'Grades 1 – 2',
    body: 'Completing the NEP’s Foundational Stage, with experiences matched to each child’s age.',
    image: 'foundational',
    fullWidth: 720,
    alt: 'Two smiling boys waving during a classroom activity',
  },
  {
    word: 'three',
    name: 'Preparatory',
    grades: 'Grades 3 – 5',
    body: 'Academic learning integrated with the arts, sports and STEAM.',
    image: 'preparatory',
    fullWidth: 420,
    alt: 'A student in a yellow sports uniform in the computer lab',
  },
  {
    word: 'four',
    name: 'Middle School',
    grades: 'Grades 6 – 8',
    body: 'Coding, robotics and performing arts give students the freedom to explore their interests.',
    image: 'middle-school',
    fullWidth: 720,
    alt: 'A student playing the keyboard in the music room',
  },
  {
    word: 'five',
    name: 'Secondary',
    grades: 'Grades 9 – 10',
    body: 'The CBSE curriculum, with informed choices shaped by earlier exploration.',
    image: 'secondary',
    fullWidth: 460,
    alt: 'Two students in blazers working together in the science lab',
  },
]

function LearningJourney() {
  const [open, setOpen] = useState(-1)

  return (
    <section id="academics" className="journey-section" aria-labelledby="journey-heading">
      <header className="journey-header">
        <span className="journey-eyebrow">K1 TO GRADE 10</span>
        <h2 className="journey-heading" id="journey-heading">The Learning Journey</h2>
      </header>

      <ol className="journey-panels" role="list">
        {STAGES.map((stage, i) => (
          <li
            key={stage.name}
            className={`journey-panel journey-panel--${i + 1}${open === i ? ' is-open' : ''}`}
          >
            <div className="journey-main">
              <span className="journey-number" aria-hidden="true">
                <span className="journey-numeral">{i + 1}</span>
                <span className="journey-word">{stage.word}</span>
              </span>

              <span className="journey-photo">
                <img
                  src={`/images/journey/${stage.image}-${stage.fullWidth}.webp`}
                  srcSet={`/images/journey/${stage.image}-360.webp 360w, /images/journey/${stage.image}-${stage.fullWidth}.webp ${stage.fullWidth}w`}
                  sizes="(max-width: 1023px) clamp(126px, 25vw, 200px), clamp(124px, 12.2vw, 208px)"
                  width="360"
                  height="720"
                  alt={stage.alt}
                  loading="lazy"
                />
              </span>

              <h3 className="journey-name">{stage.name}</h3>
              <p className="journey-grades">{stage.grades}</p>
            </div>

            <div className="journey-detail" id={`journey-detail-${i + 1}`}>
              <span className="journey-detail__grades" aria-hidden="true">{stage.grades}</span>
              <p>{stage.body}</p>
            </div>

            {/* Covers the whole panel on desktop. On smaller screens every
                description is already visible, so there is nothing to open. */}
            <button
              type="button"
              className="journey-toggle"
              aria-expanded={open === i}
              aria-controls={`journey-detail-${i + 1}`}
              aria-label={`About ${stage.name}, ${stage.grades}`}
              onClick={() => setOpen(open === i ? -1 : i)}
            />
          </li>
        ))}
      </ol>
    </section>
  )
}

export default LearningJourney
