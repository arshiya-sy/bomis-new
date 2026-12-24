import { useEffect, useRef, useState } from 'react'
import './InstagramSection.css'

// Real posts from @bomisbangalore, chosen by hand. They show until the live feed
// is connected, and whenever it cannot be loaded. To change one, add a square
// picture to public/images/instagram and update its details here.
const curatedPosts = [
  {
    id: 'DhFmcdwSL1O',
    type: 'reel',
    image: '/images/instagram/DhFmcdwSL1O.webp',
    link: 'https://www.instagram.com/reel/DhFmcdwSL1O/',
    date: '2026-12-18',
    text: 'Fancy dress & action rhymes with props competition at Bomis',
  },
  {
    id: 'DhDFpHZyLel',
    type: 'reel',
    image: '/images/instagram/DhDFpHZyLel.webp',
    link: 'https://www.instagram.com/reel/DhDFpHZyLel/',
    date: '2026-12-17',
    text: 'Sensory Activity',
  },
  {
    id: 'DhAaWZgSF6u',
    type: 'reel',
    image: '/images/instagram/DhAaWZgSF6u.webp',
    link: 'https://www.instagram.com/reel/DhAaWZgSF6u/',
    date: '2026-12-16',
    text: 'Rainbow day highlights',
  },
  {
    id: 'DgiDcWJyAW0',
    type: 'reel',
    image: '/images/instagram/DgiDcWJyAW0.webp',
    link: 'https://www.instagram.com/reel/DgiDcWJyAW0/',
    date: '2026-12-04',
    text: 'Happy teeth, happier smiles. A special dental camp workshop for our little ones.',
  },
  {
    id: 'DgH4P6aEluf',
    type: 'album',
    image: '/images/instagram/DgH4P6aEluf.webp',
    link: 'https://www.instagram.com/p/DgH4P6aEluf/',
    date: '2026-11-24',
    text: 'At Birla Open Minds, learning goes beyond textbooks.',
  },
]

// Live posts come from /api/instagram (see INSTAGRAM-SETUP.md). The strip needs
// the same number of tiles as above, so its width and speed never change.
const KIND = { photo: 'Photo', album: 'Photo album', reel: 'Reel' }

const describe = (post) => {
  const date = post.date
    ? new Date(post.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    : ''
  const label = [KIND[post.type], date].filter(Boolean).join(', ')
  return `${label}${post.text ? `: ${post.text}` : ''} (opens Instagram in a new tab)`
}

const pictureLoads = (src) =>
  new Promise((resolve) => {
    const img = new Image()
    img.referrerPolicy = 'no-referrer'
    img.onload = () => resolve(true)
    img.onerror = () => resolve(false)
    img.src = src
  })

// Resolves to a full set of posts whose pictures have loaded, or null.
async function loadPosts(signal) {
  // The GitHub Pages preview has no server to ask.
  if (import.meta.env.MODE === 'github-pages') return null

  try {
    const res = await fetch('/api/instagram', { signal })
    const { posts } = res.ok ? await res.json() : {}
    if (!Array.isArray(posts)) return null
    const loaded = await Promise.all(posts.map((post) => pictureLoads(post.image)))
    const usable = posts.filter((_, i) => loaded[i]).slice(0, curatedPosts.length)
    return usable.length === curatedPosts.length ? usable : null
  } catch {
    return null
  }
}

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
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={describe(item)}
      aria-hidden={duplicate ? 'true' : undefined}
      tabIndex={duplicate ? -1 : undefined}
    >
      <img
        src={item.image}
        alt={duplicate ? '' : item.text}
        referrerPolicy={item.image.startsWith('https:') ? 'no-referrer' : undefined}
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

function InstagramGroup({ items, duplicate }) {
  return (
    <div className="instagram-group" aria-hidden={duplicate ? 'true' : undefined}>
      {items.map((item) => (
        <InstagramCard key={`${duplicate ? 'dup-' : ''}${item.id}`} item={item} duplicate={duplicate} />
      ))}
    </div>
  )
}

export default function InstagramSection() {
  const sectionRef = useRef(null)
  const [items, setItems] = useState(curatedPosts)

  // Ask for the live posts only as the visitor gets close to the section.
  useEffect(() => {
    const controller = new AbortController()
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        const posts = await loadPosts(controller.signal)
        if (posts && !controller.signal.aborted) setItems(posts)
      },
      { rootMargin: '1200px 0px' },
    )
    observer.observe(sectionRef.current)

    return () => {
      observer.disconnect()
      controller.abort()
    }
  }, [])

  return (
    <section className="instagram-section" ref={sectionRef} aria-label="Follow us on Instagram">
      <div className="instagram-fixed-icon">
        <InstagramIcon className="instagram-fixed-icon__svg" />
      </div>

      <div className="instagram-marquee-viewport">
        <div className="instagram-track">
          <InstagramGroup items={items} />
          <InstagramGroup items={items} duplicate />
          <InstagramGroup items={items} duplicate />
        </div>
      </div>
    </section>
  )
}
