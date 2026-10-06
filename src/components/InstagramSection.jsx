import './InstagramSection.css'

// Found in the school's existing reference material (the same
// "bomisbangalore" account referenced throughout the provided design
// reference). Verify this is correct and edit if needed — see the note
// at the bottom of this file.
const INSTAGRAM_URL = 'https://www.instagram.com/bomisbangalore?igsh=dG04NDJxYnpjZHpp&utm_source=qr'

const BASE = '/images/day-at-bomis'

// Real school photos already in the project (public/images/day-at-bomis).
// Swap the `file` values for actual Instagram post exports whenever you
// have them — everything else keeps working.
const instagramItems = [
  { file: '03.jpg', alt: 'Children exploring ideas together in a creative space at BOMIS' },
  { file: '06.jpg', alt: 'Friends sharing a happy moment together during the school day' },
  { file: '08.jpg', alt: 'Students performing at a school event' },
  { file: '10.jpg', alt: 'Students enjoying an art and craft session' },
  { file: '12.jpg', alt: 'Students celebrating together at a school gathering' },
]

function InstagramIcon({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="6" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="17.2" cy="6.8" r="1.15" fill="currentColor" stroke="none" />
    </svg>
  )
}

function InstagramCard({ item, duplicate }) {
  return (
    <a
      className="instagram-card"
      href={INSTAGRAM_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Follow Birla Open Minds KR Puram on Instagram"
      aria-hidden={duplicate ? 'true' : undefined}
      tabIndex={duplicate ? -1 : undefined}
    >
      <img
        src={`${BASE}/${item.file}`}
        alt={duplicate ? '' : item.alt}
        loading="lazy"
        decoding="async"
        draggable="false"
      />

      <div className="instagram-card__overlay">
        <InstagramIcon className="instagram-card__icon" />
        <span className="instagram-card__text">
          <span className="instagram-card__text-small">FOLLOW US ON</span>
          <span className="instagram-card__text-large">INSTAGRAM</span>
        </span>
      </div>

      <InstagramIcon className="instagram-card__touch-icon" />
    </a>
  )
}

function InstagramGroup({ duplicate }) {
  return (
    <div className="instagram-group" aria-hidden={duplicate ? 'true' : undefined}>
      {instagramItems.map((item) => (
        <InstagramCard key={`${duplicate ? 'dup-' : ''}${item.file}`} item={item} duplicate={duplicate} />
      ))}
    </div>
  )
}

export default function InstagramSection() {
  return (
    <section className="instagram-section" aria-label="Follow us on Instagram">
      <div className="instagram-fixed-icon">
        <InstagramIcon className="instagram-fixed-icon__svg" />
      </div>

      <div className="instagram-marquee-viewport">
        <div className="instagram-track">
          <InstagramGroup />
          <InstagramGroup duplicate />
        </div>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------
// INSTAGRAM URL — please double-check
// ---------------------------------------------------------------------
// The URL above was pulled from the "bomisbangalore" account referenced
// throughout your design-reference file. If that is not the correct
// live Instagram handle for BOMIS KR Puram, edit the INSTAGRAM_URL
// constant near the top of this file.
