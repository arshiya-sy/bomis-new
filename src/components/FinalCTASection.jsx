import { useState } from 'react'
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

// ─────────────────────────────────────────────────────────────
// HAND-DRAWN DOODLES & LINE ICONS
// Static, no animation — same imperfect-stroke language as the
// doodles already used in LegacySection.
// ─────────────────────────────────────────────────────────────

function DoodleHeart(props) {
  return (
    <svg viewBox="0 0 40 34" fill="none" {...props}>
      <path
        d="M20 31 C6 21.5 2 14 4.5 8 C6.8 2.6 14 1.5 19.6 8.4 C25.6 1 33 2.4 35.3 8 C37.8 14 34 21.5 20 31Z"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

function DoodleBook(props) {
  return (
    <svg viewBox="0 0 54 40" fill="none" {...props}>
      <path
        d="M27 8 C22 4.5 14 3.5 4 5 L4 33 C14 31.5 22 32.5 27 36"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M27 8 C32 4.5 40 3.5 50 5 L50 33 C40 31.5 32 32.5 27 36"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M27 8 L27 36"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

function DoodleSparkle(props) {
  return (
    <svg viewBox="0 0 30 30" fill="none" {...props}>
      <path
        d="M15 2 C15.6 9 16 13.4 23 15 C16 16.6 15.6 21 15 28 C14.4 21 14 16.6 7 15 C14 13.4 14.4 9 15 2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

function DoodleClasp(props) {
  // A small hand-drawn "linked" squiggle standing in for two hands
  // meeting — echoes the reference without a literal illustration.
  return (
    <svg viewBox="0 0 60 34" fill="none" {...props}>
      <path
        d="M4 24 C10 10 18 6 24 14 C28 20 22 24 26 17 C31 8 42 6 48 15 C52 21 50 27 44 28"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24 14 C25.5 17.5 25.5 20 24 23"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  )
}

const DoodleConnectorArrow = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 100 90"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Curly hand-drawn line */}
    <path
      d="M18 8
         C58 4 77 20 68 40
         C61 55 40 48 43 33
         C46 20 72 23 78 48
         C82 63 75 72 65 78"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Arrow head pointing downward */}
    <path
      d="M55 69 L65 79 L70 65"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

function IconPin(props) {
  return (
    <svg viewBox="0 0 24 28" fill="none" {...props}>
      <path
        d="M12 26 C12 26 21 16.4 21 10.5 C21 5.8 16.97 2 12 2 C7.03 2 3 5.8 3 10.5 C3 16.4 12 26 12 26Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="10.5" r="3.1" stroke="currentColor" strokeWidth="1.9" />
    </svg>
  )
}

function IconPhone(props) {
  return (
    <svg viewBox="0 0 26 26" fill="none" {...props}>
      <path
        d="M5.5 3.5 C4.5 3.5 3.8 4.3 4 5.3 C4.7 9 6.4 12.4 9 15 C11.6 17.6 15 19.3 18.7 20 C19.7 20.2 20.5 19.5 20.5 18.5 L20.5 15.7 C20.5 15 20 14.4 19.3 14.2 L16.1 13.3 C15.5 13.1 14.9 13.3 14.5 13.8 L13.3 15.2 C11.1 14 9.6 12.5 8.4 10.3 L9.8 9.1 C10.3 8.7 10.5 8.1 10.3 7.5 L9.4 4.3 C9.2 3.6 8.6 3.1 7.9 3.1 L5.5 3.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

function IconProspectus(props) {
  return (
    <svg viewBox="0 0 24 26" fill="none" {...props}>
      <path
        d="M5 2.5 L15 2.5 L20 7.5 L20 23.5 L5 23.5 Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M15 2.5 L15 7.5 L20 7.5" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M8.5 13 L16.5 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M8.5 17 L16.5 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function IconApplyArrow(props) {
  return (
    <svg viewBox="0 0 20 16" fill="none" {...props}>
      <path d="M1 8 L18 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M11 1 L18 8 L11 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// Irregular, hand-cut scallop outline for the letter paper, defined in
// objectBoundingBox units (0–1) so the clip-path scales with the element
// instead of being pinned to fixed pixels.
const LETTER_CLIP_PATH_D =
  'M 0.0120,0.0120 Q 0.0662,0.0017 0.1172,0.0120 Q 0.1747,-0.0007 0.2216,0.0120 ' +
  'Q 0.2831,-0.0061 0.3341,0.0120 Q 0.3916,0.0010 0.4425,0.0120 Q 0.5000,0.0016 0.5510,0.0120 ' +
  'Q 0.6084,-0.0041 0.6535,0.0120 Q 0.7169,-0.0004 0.7557,0.0120 Q 0.8253,-0.0045 0.8763,0.0120 ' +
  'Q 0.9338,-0.0051 0.9789,0.0120 Q 0.9874,0.0564 0.9797,0.0981 Q 0.9951,0.1451 0.9805,0.1868 ' +
  'Q 0.9905,0.2338 0.9813,0.2739 Q 0.9932,0.3225 0.9822,0.3642 Q 0.9916,0.4113 0.9829,0.4448 ' +
  'Q 0.9975,0.5000 0.9838,0.5417 Q 0.9996,0.5887 0.9847,0.6304 Q 1.0028,0.6775 0.9855,0.7192 ' +
  'Q 0.9995,0.7662 0.9863,0.8073 Q 1.0009,0.8549 0.9871,0.8966 Q 1.0014,0.9436 0.9880,0.9853 ' +
  'Q 0.9338,0.9960 0.8828,0.9856 Q 0.8253,0.9993 0.7799,0.9859 Q 0.7169,0.9989 0.6763,0.9862 ' +
  'Q 0.6084,0.9997 0.5672,0.9865 Q 0.5000,1.0010 0.4490,0.9868 Q 0.3915,0.9995 0.3415,0.9871 ' +
  'Q 0.2831,1.0085 0.2365,0.9874 Q 0.1747,1.0049 0.1237,0.9877 Q 0.0662,1.0066 0.0227,0.9880 ' +
  'Q 0.0104,0.9436 0.0218,0.9082 Q 0.0068,0.8549 0.0208,0.8132 Q 0.0054,0.7662 0.0198,0.7245 ' +
  'Q 0.0035,0.6774 0.0188,0.6357 Q 0.0100,0.5887 0.0179,0.5516 Q 0.0067,0.5000 0.0169,0.4605 ' +
  'Q -0.0011,0.4113 0.0160,0.3746 Q 0.0043,0.3225 0.0149,0.2808 Q 0.0025,0.2338 0.0140,0.1921 ' +
  'Q 0.0009,0.1451 0.0130,0.1034 Q 0.0020,0.0564 0.0121,0.0183 Z'

// ─────────────────────────────────────────────────────────────
// LETTER TO PARENTS (left side)
// ─────────────────────────────────────────────────────────────

function LetterToParents() {
  return (
    <div className="fcta-letter-scene" aria-hidden="true">
      {/* Reusable clip-path definition, rendered once, invisible. */}
      <svg width="0" height="0" className="fcta-clip-defs">
        <defs>
          <clipPath id="fctaLetterClip" clipPathUnits="objectBoundingBox">
            <path d={LETTER_CLIP_PATH_D} />
          </clipPath>
        </defs>
      </svg>

      <div className="fcta-envelope">
        <div className="fcta-envelope__flap" />
      </div>

      <div className="fcta-paper">
        <DoodleHeart className="fcta-doodle fcta-doodle--heart" />
        <DoodleBook className="fcta-doodle fcta-doodle--book" />
        <DoodleSparkle className="fcta-doodle fcta-doodle--sparkle" />

        <h3 className="fcta-letter-title">
          A Letter To
          <br />
          The Parents
        </h3>

        <div className="fcta-letter-body">
          <p>Every big dream begins with someone who believes in it.</p>
          <p>
            Thank you for trusting us with your child&rsquo;s curiosity,
            confidence and future.
          </p>
          <p>
            Together, let&rsquo;s give them the space to learn, explore and
            become who they are meant to be.
          </p>
        </div>

        <div className="fcta-letter-signoff">
          <DoodleClasp className="fcta-doodle fcta-doodle--clasp" />
          <p className="fcta-letter-signoff__text">
            We&rsquo;re in this
            <br />
            <span>with you.</span>
          </p>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// FINAL CTA SECTION (default export)
// ─────────────────────────────────────────────────────────────

export default function FinalCTASection() {
  const [admissionsOpen, setAdmissionsOpen] = useState(false)

  return (
    <section className="fcta-section" aria-labelledby="fcta-heading">
      <div className="fcta-container">
        <div className="fcta-col fcta-col--letter">
          <LetterToParents />
        </div>

        <div className="fcta-connector" aria-hidden="true">
          {/* <DoodleConnectorArrow className="fcta-connector__arrow" /> */}
          <span className="fcta-connector__text">their story starts here</span>
        </div>

        <div className="fcta-col fcta-col--info">
          <span className="fcta-eyebrow">YOUR CHILD&rsquo;S NEXT CHAPTER</span>

          <h2 id="fcta-heading" className="fcta-heading">
            Ready to Empower
            <br />
            Your Child&rsquo;s Future?
          </h2>

          <p className="fcta-location">
            <IconPin className="fcta-location__icon" aria-hidden="true" />
            Located in KR Puram &ndash; The Heart of East Bangalore
          </p>

          <p className="fcta-benefits">
            EASY CONNECTIVITY&nbsp;&nbsp;&bull;&nbsp;&nbsp;SAFE, GREEN CAMPUS&nbsp;&nbsp;&bull;&nbsp;&nbsp;EXPERT EDUCATORS
          </p>

          <div className="fcta-actions">
            <a
              className="fcta-action"
              href={PHONE_TEL}
              aria-label={`Call the admissions office at ${PHONE_DISPLAY}`}
            >
              <span className="fcta-action__icon">
                <IconPhone aria-hidden="true" />
              </span>
              <span className="fcta-action__label">Call Us</span>
            </a>

            <a
              className="fcta-action"
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Find us on Google Maps"
            >
              <span className="fcta-action__icon">
                <IconPin aria-hidden="true" />
              </span>
              <span className="fcta-action__label">Find Us</span>
            </a>

            <button
              type="button"
              className="fcta-action"
              onClick={() => setAdmissionsOpen(true)}
              aria-label="Request the school prospectus"
            >
              <span className="fcta-action__icon">
                <IconProspectus aria-hidden="true" />
              </span>
              <span className="fcta-action__label">Prospectus</span>
            </button>
          </div>

          <button
            type="button"
            className="fcta-apply"
            onClick={() => setAdmissionsOpen(true)}
          >
            <span>Apply Online Now</span>
            <IconApplyArrow className="fcta-apply__arrow" aria-hidden="true" />
          </button>
        </div>
      </div>

      <AdmissionsModal
        isOpen={admissionsOpen}
        onClose={() => setAdmissionsOpen(false)}
      />
    </section>
  )
}
