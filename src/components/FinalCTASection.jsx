import { useEffect, useRef, useState } from 'react'
import AdmissionsModal from './AdmissionsModal.jsx'
import './FinalCTASection.css'

// ─────────────────────────────────────────────────────────────
// REAL CONTACT DETAILS — copied as-is from AdmissionsModal.jsx.
// Nothing here is invented; if the school's number/address/email
// ever changes, update it in AdmissionsModal.jsx and mirror it here.
// ─────────────────────────────────────────────────────────────

const PHONE_DISPLAY = '+91 81054 66633'
const PHONE_TEL = 'tel:+918105466633'

const ADDRESS =
  'No. 50/1, Hebron Enclave Road, Kithagnur Main Road, ' +
  'Margondanahalli, Bengaluru, Karnataka 560036'

const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  ADDRESS,
)}`

const line = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

const IconPhone = () => (
  <svg viewBox="0 0 24 24" {...line}>
    <path d="M6.6 3.5 9 4.1l1.2 4-1.9 1.6a13 13 0 0 0 6 6l1.6-1.9 4 1.2.6 2.4c.2 1-.4 2.1-1.5 2.1C11 19.5 4.5 13 4.5 5c0-1.1 1.1-1.7 2.1-1.5Z" />
  </svg>
)

const IconPin = () => (
  <svg viewBox="0 0 24 24" {...line}>
    <path d="M12 21.5s7-6.5 7-11.7a7 7 0 1 0-14 0c0 5.2 7 11.7 7 11.7Z" />
    <circle cx="12" cy="9.8" r="2.5" />
  </svg>
)

const IconProspectus = () => (
  <svg viewBox="0 0 24 24" {...line}>
    <path d="M6 3h8.5L19 7.5V21H6ZM14.5 3v4.5H19M9.5 12.5h6M9.5 16.5h6" />
  </svg>
)

const IconArrow = () => (
  <svg viewBox="0 0 24 16" {...line}>
    <path d="M1.5 8h20M15.5 2l6 6-6 6" />
  </svg>
)

export default function FinalCTASection() {
  const [admissionsOpen, setAdmissionsOpen] = useState(false)
  const inviteRef = useRef(null)

  // One quiet entrance: the photo uncovers and the text settles. Without
  // JavaScript, or with reduced motion, everything is simply visible.
  useEffect(() => {
    const el = inviteRef.current
    if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return undefined
    el.classList.add('is-waiting')
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        el.classList.remove('is-waiting')
        observer.disconnect()
      },
      { rootMargin: '0px 0px -18% 0px' },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      el.classList.remove('is-waiting')
    }
  }, [])

  const openAdmissions = () => setAdmissionsOpen(true)

  return (
    <section className="fcta-section" aria-labelledby="fcta-heading">
      <div className="fcta-invite" ref={inviteRef}>
        <div className="fcta-photo">
          <img
            src="/images/admissions/reading-1800.webp"
            srcSet="/images/admissions/reading-960.webp 960w, /images/admissions/reading-1800.webp 1800w"
            sizes="(max-width: 767px) 140vw, 74vw"
            width="1800"
            height="1200"
            alt="A BOMIS student absorbed in a picture book with her classmates in the school library"
            loading="lazy"
            decoding="async"
          />
        </div>

        <div className="fcta-text">
          <p className="fcta-eyebrow">Your child&rsquo;s next chapter</p>
          <h2 id="fcta-heading" className="fcta-heading">
            Their future begins here.
          </h2>

          <div className="fcta-letter">
            <p className="fcta-letter__lead">
              Every big dream begins with someone who believes in it.
            </p>
            <p>
              Thank you for trusting us with your child&rsquo;s curiosity, confidence and future.
              Together, let&rsquo;s give them the space to learn, explore and become who they are
              meant to be. We&rsquo;re in this with you.
            </p>
          </div>

          <h3 className="fcta-ready">Ready to empower your child&rsquo;s future?</h3>
          <button type="button" className="fcta-apply" onClick={openAdmissions}>
            <span>Apply Online Now</span>
            <IconArrow />
          </button>
        </div>
      </div>

      <div className="fcta-details">
        <div className="fcta-place">
          <p className="fcta-place__name">Located in KR Puram &ndash; The Heart of East Bangalore</p>
          <p className="fcta-place__note">
            Easy connectivity, a safe, green campus and expert educators.
          </p>
        </div>

        <div className="fcta-links">
          <a
            className="fcta-link"
            href={PHONE_TEL}
            aria-label={`Call us: the admissions office, ${PHONE_DISPLAY}`}
          >
            <IconPhone />
            <span>Call Us</span>
          </a>
          <a
            className="fcta-link"
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Find us on Google Maps"
          >
            <IconPin />
            <span>Find Us</span>
          </a>
          <button
            type="button"
            className="fcta-link"
            onClick={openAdmissions}
            aria-label="Prospectus: request the school prospectus"
          >
            <IconProspectus />
            <span>Prospectus</span>
          </button>
        </div>
      </div>

      <AdmissionsModal isOpen={admissionsOpen} onClose={() => setAdmissionsOpen(false)} />
    </section>
  )
}
