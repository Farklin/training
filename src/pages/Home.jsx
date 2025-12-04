import { useState, useEffect } from 'react'
import Dashboard from '../components/Dashboard'
import '../styles/ios.css'

function Home() {
  const [installPrompt, setInstallPrompt] = useState(null)
  const [isInstalled, setIsInstalled] = useState(false)

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault()
      setInstallPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', handler)

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true)
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handler)
    }
  }, [])

  const handleInstallClick = async () => {
    if (!installPrompt) return

    installPrompt.prompt()
    const { outcome } = await installPrompt.userChoice
    console.log(`User response to the install prompt: ${outcome}`)
    setInstallPrompt(null)
  }

  return (
    <div className="ios-page">
      <div className="ios-header">
        <h1>Дашборд</h1>
      </div>
      <div className="ios-content">
        {installPrompt && !isInstalled && (
          <button className="ios-button ios-button-primary" onClick={handleInstallClick} style={{ width: '100%', marginBottom: '1rem' }}>
            Установить приложение
          </button>
        )}
        {isInstalled && (
          <div className="ios-badge ios-badge-primary" style={{ marginBottom: '1rem', display: 'inline-block' }}>
            ✓ Приложение установлено
          </div>
        )}
        
        <Dashboard />
      </div>
    </div>
  )
}

export default Home
