import { useEffect, useState } from 'react'
import './AdmissionsModal.css'

export default function AdmissionsModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    grade: 'K1',
    message: '',
  })

  useEffect(() => {
    if (!isOpen) return

    // Prevent the page/video from scrolling behind the modal.
    document.body.style.overflow = 'hidden'

    // Allow Escape key to close the modal.
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleEscape)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    // Same basic behaviour as the previous website:
    // prepare an email for the admissions team.
    const subject = `Admission Enquiry - ${formData.name}`

    const body = `
Parent's Name: ${formData.name}
Grade Applying For: ${formData.grade}
Contact Number: ${formData.phone}
Email Address: ${formData.email}

Message:
${formData.message}
    `.trim()

    const mailtoUrl =
      `mailto:admissions.krpuram@birlaopenminds.com` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`

    window.location.href = mailtoUrl
  }

  return (
    <div
      className="admissions-overlay"
      onClick={onClose}
    >
      <div
        className="admissions-modal"
        onClick={(event) => event.stopPropagation()}
      >
        {/* LEFT SIDE */}
        <div className="admissions-info">
          <div>
            <span className="admissions-eyebrow">
              ADMISSIONS 2027–2028
            </span>

            <h2>
              Begin their
              <br />
              journey with us.
            </h2>

            <p className="admissions-description">
              Have a question about admissions? Share your details
              and our admissions team will help you with the next steps.
            </p>
          </div>

          <div className="admissions-contact">
            <div>
              <span>EMAIL</span>
              <a href="mailto:admissions.krpuram@birlaopenminds.com">
                admissions.krpuram@birlaopenminds.com
              </a>
            </div>

            <div>
              <span>PHONE</span>
              <a href="tel:+918105466633">
                +91 81054 66633
              </a>
            </div>

            <div>
              <span>OFFICE HOURS</span>
              <p>
                Monday – Saturday
                <br />
                8:30 AM – 4:30 PM
              </p>
            </div>

            <div>
              <span>LOCATION</span>
              <p>
                No. 50/1, Hebron Enclave Road,
                <br />
                Kithagnur Main Road, Margondanahalli,
                <br />
                Bengaluru, Karnataka 560036
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="admissions-form-section">
          <button
            type="button"
            className="admissions-close"
            onClick={onClose}
            aria-label="Close admissions form"
          >
            ×
          </button>

          <div className="admissions-form-heading">
            <span>ENQUIRE NOW</span>
            <h3>Admissions Enquiry</h3>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="admissions-field">
              <label htmlFor="parentName">
                Parent's Name
              </label>

              <input
                id="parentName"
                name="name"
                type="text"
                placeholder="Enter your name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="admissions-row">
              <div className="admissions-field">
                <label htmlFor="email">
                  Email Address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="admissions-field">
                <label htmlFor="phone">
                  Contact Number
                </label>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="+91 99999 99999"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="admissions-field">
              <label htmlFor="grade">
                Grade Applying For
              </label>

              <select
                id="grade"
                name="grade"
                value={formData.grade}
                onChange={handleChange}
              >
                <option value="K1">K1</option>
                <option value="K2">K2</option>

                {Array.from({ length: 10 }, (_, index) => {
                  const grade = index + 1

                  return (
                    <option
                      key={grade}
                      value={`Grade ${grade}`}
                    >
                      Grade {grade}
                    </option>
                  )
                })}
              </select>
            </div>

            <div className="admissions-field">
              <label htmlFor="message">
                Message
              </label>

              <textarea
                id="message"
                name="message"
                rows="4"
                placeholder="Tell us how we can help you..."
                value={formData.message}
                onChange={handleChange}
                required
              />
            </div>

            <button
              type="submit"
              className="admissions-submit"
            >
              <span>SUBMIT ENQUIRY</span>
              <span>→</span>
            </button>
          </form>

          <p className="admissions-note">
            Our admissions team will get in touch with you shortly.
          </p>
        </div>
      </div>
    </div>
  )
}