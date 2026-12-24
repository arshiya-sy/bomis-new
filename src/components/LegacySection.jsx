import './LegacySection.css'

export default function LegacySection() {
  return (
    <section className="legacy-section" aria-labelledby="legacy-heading">
      <div className="legacy-container">

        {/* Legacy and history */}
        <div className="legacy-history">
          <p className="legacy-eyebrow">THE BIRLA LEGACY</p>

          <h2 className="legacy-heading" id="legacy-heading">
            Our Legacy &amp; History
          </h2>

          <p className="legacy-lead">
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

          <p className="legacy-para">
            Since our inception, we have grown into one of Bangalore&rsquo;s
            most sought-after schools, attracting families who value holistic
            development, progressive teaching methods, and a strong sense of
            community. Our school is more than just a place of learning, it
            is a place of belonging, transformation, and lifelong memories.
          </p>
        </div>

        {/* Vice Chairperson */}
        <div className="legacy-message">
          <h3 className="legacy-label">A Message from Our Vice Chairperson</h3>

          <img
            className="legacy-portrait"
            src="/images/vice-chairperson.jpg"
            alt="T.R. Bhanu Prabha, Vice Chairperson"
            width="1028"
            height="1099"
            loading="lazy"
            decoding="async"
          />

          <figure className="legacy-quote">
            <blockquote>
              <p>
                Empowering future-ready global leaders through persistent
                academic rigor and creative innovation.
              </p>
            </blockquote>
            <figcaption>
              <span className="legacy-name">T.R. Bhanu Prabha</span>
              <span className="legacy-role">Vice Chairperson</span>
            </figcaption>
          </figure>
        </div>

      </div>
    </section>
  )
}
