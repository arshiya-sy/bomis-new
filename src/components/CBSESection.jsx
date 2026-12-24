import './CBSESection.css'

function CBSESection() {
  return (
    <section className="cbse-section">

      {/* Split screen: statement on the left, one photograph on the right */}
      <div className="cbse-split">

        <div className="cbse-lead">
          <span className="cbse-eyebrow">THE BEST OF BOTH WORLDS</span>

          <h2 className="cbse-title">
            <span>A perfect blend of</span>{' '}
            <strong>CBSE Excellence</strong>{' '}
            <span>&amp; Global Perspective.</span>
          </h2>

          <div className="cbse-affiliation">
            <img
              src="/images/cbse-logo.png"
              alt="CBSE"
              width="1773"
              height="2000"
              loading="lazy"
            />
            <p>
              <span>CBSE Affiliated</span>
              <small>Central Board of Secondary Education</small>
            </p>
          </div>
        </div>

        <figure className="cbse-photo">
          <img
            src="/images/cbse/classroom-1600.webp"
            srcSet="/images/cbse/classroom-800.webp 800w, /images/cbse/classroom-1600.webp 1600w"
            sizes="(max-width: 800px) 100vw, 60vw"
            width="1600"
            height="1384"
            alt="Students in BOMIS uniform listening and taking notes during a classroom lesson"
            loading="lazy"
          />
        </figure>

      </div>

      {/* Complementary statement */}
      <div className="cbse-approach">

        <div className="cbse-approach__heading">
          <span className="cbse-eyebrow">OUR APPROACH</span>
          <h3>
            Strong roots.
            <br />
            <span>Wider horizons.</span>
          </h3>
        </div>

        <div className="cbse-approach__body">
          <p className="cbse-intro">
            At BOMIS, we bring together the academic strength and discipline
            of the CBSE curriculum with international exposure that prepares
            students for a global future.
          </p>

          <p className="cbse-description">
            Through rigorous learning, cross-cultural experiences and
            opportunities to think independently, students grow into
            confident, compassionate and culturally aware global citizens.
          </p>
        </div>

      </div>
    </section>
  )
}

export default CBSESection
