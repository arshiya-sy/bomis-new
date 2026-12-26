import { lazy, Suspense } from 'react'
import HeroVideo from './components/HeroVideo.jsx'
import HeroUI from './components/HeroUI.jsx'
import SiteHeader from './components/SiteHeader.jsx'
import PurposeSection from './components/PurposeSection.jsx'
import NEPSection from './components/NEPSection.jsx'
import DayAtBomis from './components/DayAtBomis.jsx'
import CuriositySection from './components/CuriositySection.jsx'
import CBSESection from './components/CBSESection'
import LearningJourney from './components/LearningJourney.jsx'
import CommunitySection from './components/CommunitySection'
import LegacySection from './components/LegacySection'
import InfrastructureSection from './components/InfrastructureSection'
import SportsSection from './components/SportsSection.jsx'
import FinalCTASection from './components/FinalCTASection'
import InstagramSection from './components/InstagramSection'
import AboutPage from './components/AboutPage.jsx'
// Hidden for now: uncomment this and <CuriosityMachine /> below to bring it back.
// import CuriosityMachine from './components/CuriosityMachine.jsx'
// /sports (THE PLAYVERSE) is code-split: three.js only loads on that page.
const SportsPage = lazy(() => import('./components/sports/SportsPage.jsx'))
import './App.css'

// Minimal path-based routing (no router library in this project). Each page
// is its own document load.
function getRoute() {
  return window.location.pathname.replace(/\/+$/, '').toLowerCase() || '/'
}

function App() {
  // /about renders the About page instead of the homepage.
  if (getRoute() === '/about') {
    return <AboutPage />
  }

  // /sports renders THE PLAYVERSE (lazy-loaded).
  if (getRoute() === '/sports') {
    return (
      <Suspense fallback={<div style={{ minHeight: '100vh', background: 'var(--color-page)' }} aria-busy="true" />}>
        <SportsPage />
      </Suspense>
    )
  }

  return (
    <div className="app-root">
      <SiteHeader current="/" overlay />
      <div className="hero-shell">
        <HeroVideo />
        <HeroUI />
      </div>

      <PurposeSection />
      <DayAtBomis />
      <CuriositySection />
      <CBSESection />
      <LearningJourney />
      <NEPSection />
      {/* <CuriosityMachine /> */}
      <InfrastructureSection />
      <SportsSection />
      <LegacySection />
      <InstagramSection />
      <CommunitySection />
      <FinalCTASection />
    </div>
  )
}

export default App
