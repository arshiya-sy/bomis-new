import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import './HeroVideo.css'

/**
 * Fullscreen homepage hero video. Plays as soon as the page opens, while the
 * hero UI layered above it (HeroUI) fades in.
 */
export default function HeroVideo() {
  const rootRef = useRef(null)
  const videoRef = useRef(null)

  useEffect(() => {
    videoRef.current?.play()?.catch(() => {
      /* autoplay was blocked; the hero still reads fine on its dark base */
    })
  }, [])

  useEffect(() => {
    // The header sits outside the hero (it stays on screen), so look from the page.
    const page = rootRef.current.closest('.app-root')
    const all = (sel) => page.querySelectorAll(sel)

    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.set(all('.hero-anim'), { autoAlpha: 1 })
        return
      }

      // Marquee + scrims: fade only (they're edge-anchored).
      gsap.to(all('.hero-marquee, .hero-scrim'), {
        duration: 0.9,
        autoAlpha: 1,
        ease: 'power2.out',
      })

      // Nav, heading, CTA: fade + small rise, light stagger.
      gsap.fromTo(
        all('.site-bar, .hero-heading, .hero-cta'),
        { autoAlpha: 0, y: 10 },
        {
          duration: 0.9,
          autoAlpha: 1,
          y: 0,
          ease: 'power3.out',
          stagger: 0.12,
          clearProps: 'transform',
        }
      )
    }, rootRef)

    return () => ctx.revert()
  }, [])

  return (
    <div ref={rootRef} className="hero-video">
      <video
        ref={videoRef}
        className="hero-video__media"
        src="/videos/school-intro.mp4"
        autoPlay
        muted
        playsInline
        loop
        preload="auto"
        aria-hidden="true"
      />
    </div>
  )
}
