import { useEffect, useRef, useState } from 'react'
import AdmissionsModal from './AdmissionsModal.jsx'
import './SiteHeader.css'

// The one navigation bar for Home, About and Sports.
//
//   overlay        Home: starts transparent over the hero video, then turns
//                  burgundy. Without it the bar is burgundy from the start.
//   current        href of the page being shown, for the active-page line.
//   onAdmissions   opens the page's own enquiry form. Without it the header
//                  brings its own (the same AdmissionsModal).
//
// The bar reserves its full height (or none, on Home), so becoming compact
// never moves the page.

export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Sports', href: '/sports' },
  // The last homepage section: see useContactLink in FinalCTASection.jsx.
  { label: 'Contact Us', href: '/#contact' },
]

export default function SiteHeader({ current, overlay = false, onAdmissions }) {
  const wrapRef = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [compact, setCompact] = useState(false)
  const [enquiryOpen, setEnquiryOpen] = useState(false)

  useEffect(() => {
    const wrap = wrapRef.current
    const headline = overlay ? document.querySelector('.hero-heading') : null
    const update = () => {
      const { top, bottom } = wrap.getBoundingClientRect()
      const stuck = top < 1
      if (overlay) {
        // Burgundy as the hero's white headline reaches the bar.
        setCompact(stuck && (!headline || headline.getBoundingClientRect().top < 96))
      } else {
        // Compact once enough of the page has passed underneath to fill the space.
        const next = wrap.nextElementSibling
        setCompact(stuck && !!next && next.getBoundingClientRect().top < bottom - 36)
      }
    }
    update()
    // Capture: #root scrolls, not the window, and scroll events do not bubble.
    const options = { capture: true, passive: true }
    document.addEventListener('scroll', update, options)
    window.addEventListener('resize', update)
    return () => {
      document.removeEventListener('scroll', update, options)
      window.removeEventListener('resize', update)
    }
  }, [overlay])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const openAdmissions = () => {
    setMenuOpen(false)
    if (onAdmissions) onAdmissions()
    else setEnquiryOpen(true)
  }

  const state = [
    'site-header',
    overlay && 'site-header--overlay',
    (!overlay || compact || menuOpen) && 'is-solid',
    compact && 'is-compact',
    menuOpen && 'is-open',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={state} ref={wrapRef}>
      <header className={`site-bar${overlay ? ' hero-anim' : ''}`}>
        <a className="site-brand" href="/" aria-label="Birla Open Minds International School, KR Puram: home">
          <span className="site-brand__logo">
            <img src="/images/bomis-logo.png" alt="" width="1080" height="1080" />
          </span>
          <span className="site-brand__text">
            <span className="site-brand__name">Birla Open Minds</span>
            <span className="site-brand__sub">International School · KR Puram</span>
          </span>
        </a>

        <nav id="site-menu" className="site-menu" aria-label="Primary">
          <ul>
            {NAV_LINKS.map((item) => (
              <li key={item.label}>
                <a
                  className="site-menu__link"
                  href={item.href}
                  aria-current={item.href === current ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
          <button type="button" className="site-cta site-cta--menu" onClick={openAdmissions} aria-haspopup="dialog">
            Admissions
          </button>
        </nav>

        <button type="button" className="site-cta site-cta--bar" onClick={openAdmissions} aria-haspopup="dialog">
          Admissions
        </button>

        <button
          type="button"
          className="site-burger"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      {!onAdmissions && <AdmissionsModal isOpen={enquiryOpen} onClose={() => setEnquiryOpen(false)} />}
    </div>
  )
}
