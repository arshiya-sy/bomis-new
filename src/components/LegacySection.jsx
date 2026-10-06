import './LegacySection.css'

// ─────────────────────────────────────────────────────────────
// HAND-DRAWN DOODLES
// Static doodles — no GSAP, no refs, no animations
// ─────────────────────────────────────────────────────────────

function DoodleSparkle(props) {
  return (
    <svg viewBox="0 0 40 40" fill="none" {...props}>
      <path
        d="M20 3 C20.8 12 21 19.2 30 20 C21 20.8 20.8 28 20 37 C19.2 28 19 20.8 10 20 C19 19.2 19.2 12 20 3Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

function DoodleUnderline(props) {
  return (
    <svg viewBox="0 0 220 26" fill="none" {...props}>
      <path
        d="M4 16 C40 8 76 22 112 12 C148 3 184 18 216 9"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function DoodleQuoteMark(props) {
  return (
    <svg viewBox="0 0 90 70" fill="none" {...props}>
      <path
        d="M6 40 C2 24 12 9 30 4 C31.5 3.6 33 5 32 6.6 C27 14.5 24.5 20 25 26 C33 25 39 31 38 39.5 C37 48 29 53.5 20.5 52.5 C11 51.3 6.5 46 6 40Z"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      <path
        d="M50 40 C46 24 56 9 74 4 C75.5 3.6 77 5 76 6.6 C71 14.5 68.5 20 69 26 C77 25 83 31 82 39.5 C81 48 73 53.5 64.5 52.5 C55 51.3 50.5 46 50 40Z"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

function DoodleCurvedArrow(props) {
  return (
    <svg viewBox="0 0 64 56" fill="none" {...props}>
      <path
        d="M6 6 C10 26 20 40 42 44"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      <path
        d="M32 40 L43 45 L40 33"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}


// ─────────────────────────────────────────────────────────────
// LEGACY SECTION
// ─────────────────────────────────────────────────────────────

export default function LegacySection() {
  return (
    <section className="legacy-section">
      <div className="legacy-container">

        {/* ─────────────────────────────
            LEFT — Legacy & History
        ───────────────────────────── */}

        <div className="legacy-col legacy-col--left">

          <div className="legacy-eyebrow">
            THE BIRLA LEGACY
          </div>


          <div className="legacy-heading-wrap">

            <DoodleSparkle
              className="legacy-doodle legacy-doodle--sparkle"
              aria-hidden="true"
            />

            <h2 className="legacy-heading">
              Our Legacy &amp; History
            </h2>

            <DoodleUnderline
              className="legacy-doodle legacy-doodle--underline"
              aria-hidden="true"
            />

          </div>


          <p className="legacy-subhead">
            Excellence, trust, and innovation passed down through generations
            of academic leadership.
          </p>


          <p className="legacy-para">
            Birla Open Minds International School, KR Puram, is part of the
            illustrious Birla Education ecosystem, an institution synonymous
            with excellence, trust, and innovation in education. Our legacy
            is built on the vision of creating schools that combine academic
            rigor with creative exploration, Indian values with global
            perspective, and structure with flexibility.
          </p>


          <div
            className="legacy-divider"
            aria-hidden="true"
          >
            <span className="legacy-divider__line" />

            <span className="legacy-divider__dots">
              <span />
              <span />
              <span />
            </span>

            <span className="legacy-divider__line" />
          </div>


          <p className="legacy-para">
            Since our inception, we have grown into one of Bangalore&rsquo;s
            most sought-after schools, attracting families who value holistic
            development, progressive teaching methods, and a strong sense of
            community. Our school is more than just a place of learning, it
            is a place of belonging, transformation, and lifelong memories.
          </p>

        </div>


        {/* ─────────────────────────────
            RIGHT — Executive Voices
        ───────────────────────────── */}

        <div className="legacy-col legacy-col--right">

          <div className="legacy-eyebrow">
            EXECUTIVE VOICES
          </div>


          <p className="legacy-right-subhead">
            Messages from our Vice Chairperson
          </p>


          <div className="legacy-photo-wrap">

            <figure className="legacy-photo">
              <img
                src="/images/vice-chairperson.jpg"
                alt="T.R. Bhanu Prabha, Vice Chairperson"
              />
            </figure>


            <DoodleCurvedArrow
              className="legacy-doodle legacy-doodle--arrow"
              aria-hidden="true"
            />

          </div>


          <div className="legacy-quote-block">

            <DoodleQuoteMark
              className="legacy-doodle legacy-doodle--quote"
              aria-hidden="true"
            />

            <p className="legacy-quote">
              Empowering future-ready global leaders through persistent
              academic rigor and creative innovation.
            </p>

          </div>


          <div className="legacy-attribution">

            <div className="legacy-name">
              T.R. Bhanu Prabha
            </div>

            <div className="legacy-role">
              VICE CHAIRPERSON
            </div>

          </div>

        </div>

      </div>
    </section>
  )
}