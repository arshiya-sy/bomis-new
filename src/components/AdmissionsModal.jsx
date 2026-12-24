import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './AdmissionsModal.css'

// Enquiries are saved to Google Sheets by the server function api/enquiry.js.
const ENQUIRY_ENDPOINT = '/api/enquiry'

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  grade: 'K1',
  message: '',
}

function newSubmissionId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

export default function AdmissionsModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState(EMPTY_FORM)
  // idle → sending → sent | error
  const [status, setStatus] = useState('idle')
  const [errorText, setErrorText] = useState('')
  const [reference, setReference] = useState('')
  const honeypotRef = useRef(null)
  // Reused while the same details are retried, so a retry never adds a second row.
  const submissionRef = useRef({ id: null, key: '' })

  // Each time the pop-up opens after a successful enquiry, start with a fresh form.
  useEffect(() => {
    if (isOpen && status === 'sent') {
      setFormData(EMPTY_FORM)
      setStatus('idle')
      setReference('')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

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

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (status === 'sending') return

    // The GitHub Pages preview has no server, so the details are not sent anywhere.
    if (import.meta.env.MODE === 'github-pages') {
      setStatus('error')
      setErrorText('This is a preview of our website, so enquiries can’t be sent from here. Please call us on +91 81054 66633.')
      return
    }

    const key = JSON.stringify(formData)
    if (!submissionRef.current.id || submissionRef.current.key !== key) {
      submissionRef.current = { id: newSubmissionId(), key }
    }

    setStatus('sending')
    setErrorText('')

    let result
    try {
      const response = await fetch(ENQUIRY_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          submissionId: submissionRef.current.id,
          website: honeypotRef.current ? honeypotRef.current.value : '',
          page_url: window.location.href,
          referrer: document.referrer || '',
        }),
      })
      const data = await response.json().catch(() => null)
      result = response.ok && data && data.ok === true ? data : { ok: false, code: (data && data.code) || 'http_error', errors: data && data.errors }
    } catch {
      result = { ok: false, code: 'network' }
    }

    if (result.ok) {
      setReference(result.reference || '')
      setStatus('sent')
      submissionRef.current = { id: null, key: '' }
      return
    }

    setStatus('error')
    if (result.code === 'validation' && result.errors) {
      setErrorText(Object.values(result.errors)[0])
    } else if (result.code === 'rate_limited') {
      setErrorText('Too many attempts. Please wait a few minutes, or call us on +91 81054 66633.')
    } else {
      setErrorText("Sorry, we couldn't send your enquiry. Please try again, or call us on +91 81054 66633.")
    }
  }

  // Rendered straight into <body> (a portal), so no page section can sit on top
  // of the pop-up or switch off clicks inside it (e.g. the homepage hero).
  return createPortal(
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

          {status === 'sent' ? (
            <div className="admissions-success" role="status" aria-live="polite">
              <span className="admissions-success__icon" aria-hidden="true">✓</span>
              <h4>Thank you! Your enquiry has been sent.</h4>
              <p>
                Our admissions team will get in touch with you shortly.
                {reference && (
                  <>
                    <br />
                    Your reference: <strong>{reference}</strong>
                  </>
                )}
              </p>
              <button type="button" className="admissions-submit" onClick={onClose}>
                <span>CLOSE</span>
                <span>→</span>
              </button>
            </div>
          ) : (
          <form onSubmit={handleSubmit}>
            {/* Spam trap: hidden from people, filled in only by bots. */}
            <div className="admissions-hp" aria-hidden="true">
              <label>
                Website
                <input ref={honeypotRef} name="website" type="text" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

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

            {status === 'error' && (
              <p className="admissions-error" role="alert">
                {errorText}
              </p>
            )}

            <button
              type="submit"
              className="admissions-submit"
              disabled={status === 'sending'}
              aria-busy={status === 'sending'}
            >
              <span>{status === 'sending' ? 'SENDING…' : 'SUBMIT ENQUIRY'}</span>
              <span>→</span>
            </button>
          </form>
          )}

          {status !== 'sent' && (
            <p className="admissions-note">
              Our admissions team will get in touch with you shortly.
            </p>
          )}
        </div>
      </div>
    </div>
  , document.body)
}
