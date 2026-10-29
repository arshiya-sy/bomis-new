import { lazy, Suspense, useCallback, useState } from 'react'
import VideoIntro from './components/VideoIntro.jsx'
import HeroUI from './components/HeroUI.jsx'
import PurposeSection from './components/PurposeSection.jsx'
import NEPSection from './components/NEPSection.jsx'
import DayAtBomis from './components/DayAtBomis.jsx'
import CuriositySection from './components/CuriositySection.jsx'
import CBSESection from './components/CBSESection'
import CommunitySection from './components/CommunitySection'
import LegacySection from './components/LegacySection'
import InfrastructureSection from './components/InfrastructureSection'
import SportsSection from './components/SportsSection.jsx'
import FinalCTASection from './components/FinalCTASection'
import InstagramSection from './components/InstagramSection'
import AboutPage from './components/AboutPage.jsx'
import CuriosityMachine from './components/CuriosityMachine.jsx'
// /sports (THE PLAYVERSE) is code-split: three.js only loads on that page.
const SportsPage = lazy(() => import('./components/sports/SportsPage.jsx'))
import './App.css'

// Minimal path-based routing (no router library in this project). Each page
// is its own document load, so the homepage intro only ever plays on `/`.
function getRoute() {
  return window.location.pathname.replace(/\/+$/, '').toLowerCase() || '/'
}

function App() {
  const [introDone, setIntroDone] = useState(false)

  // IMPORTANT: this must keep a stable identity (useCallback with []).
  // VideoIntro's GSAP effect depends on `onComplete`; a new function on each
  // render would revert and restart the intro timeline when App re-renders
  // (which now happens once, when the intro finishes).
  const handleIntroComplete = useCallback(() => {
    // Fires once the intro has fully resolved into the fullscreen video.
    console.log('Intro complete')
    setIntroDone(true)
  }, [])

  // /about renders the About page instead of the homepage (and its intro).
  if (getRoute() === '/about') {
    return <AboutPage />
  }

  // /sports renders THE PLAYVERSE (lazy-loaded).
  if (getRoute() === '/sports') {
    return (
      <Suspense fallback={<div style={{ minHeight: '100vh', background: '#fffaf0' }} aria-busy="true" />}>
        <SportsPage />
      </Suspense>
    )
  }

  // No storage of any kind: a reload remounts everything, so the intro
  // replays every time and the hero UI is hidden again until it finishes.
  return ( /
    <div className="app-root">
      <div className="hero-shell">
        <VideoIntro onComplete={handleIntroComplete} />
        {<HeroUI />}
      </div>

      {introDone && <PurposeSection />}
      {introDone && <DayAtBomis />}
      {introDone && <CuriositySection />}
      {introDone && <CBSESection />}
      {introDone && <NEPSection />}
      {introDone && <CuriosityMachine/>}
      {introDone && <InfrastructureSection />}
      {introDone && <SportsSection />}
      {introDone && <CommunitySection />}
      {introDone && <LegacySection />}
      {introDone && <InstagramSection />}
      {introDone && <FinalCTASection />}
      
    </div>
  )
}

export default App
