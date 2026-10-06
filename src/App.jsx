import { useCallback, useState } from 'react'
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
import FinalCTASection from './components/FinalCTASection'
import InstagramSection from './components/InstagramSection'
import './App.css'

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

  // No storage of any kind: a reload remounts everything, so the intro
  // replays every time and the hero UI is hidden again until it finishes.
  return (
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
      {introDone && <InfrastructureSection />}
      {introDone && <CommunitySection />}
      {introDone && <LegacySection />}
      {introDone && <InstagramSection />}
      {introDone && <FinalCTASection />}
      
    </div>
  )
}

export default App
