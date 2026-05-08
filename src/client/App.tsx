import { useState, useEffect } from 'react'
import OnboardingScreen from './components/OnboardingScreen'
import LoginScreen from './components/LoginScreen'

function App() {
  const [showLogin, setShowLogin] = useState(false)
  const [fadeOut, setFadeOut] = useState(false)

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setFadeOut(true)
    }, 2000)

    const switchTimer = setTimeout(() => {
      setShowLogin(true)
    }, 2500)

    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(switchTimer)
    }
  }, [])

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {!showLogin && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: fadeOut ? 0 : 1,
            transition: 'opacity 0.5s ease-out',
          }}
        >
          <OnboardingScreen />
        </div>
      )}
      {showLogin && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 1,
            animation: 'fadeIn 0.5s ease-in',
          }}
        >
          <LoginScreen />
        </div>
      )}
    </div>
  )
}

export default App
