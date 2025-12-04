import '../styles/ios.css'

function About() {
  return (
    <div className="ios-page">
      <div className="ios-header">
        <h1>О нас</h1>
      </div>
      <div className="ios-content">
        <div className="ios-card">
          <h2 className="ios-title">О проекте</h2>
          <p className="ios-text">
            Это Progressive Web App, созданное на React с использованием Vite
            и React Router.
          </p>
          <div className="ios-separator"></div>
          <h3 className="ios-title" style={{ fontSize: '1rem', marginTop: '1rem' }}>Технологии</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: '0.5rem 0' }}>
            <li className="ios-text" style={{ padding: '0.5rem 0' }}>• React 18</li>
            <li className="ios-text" style={{ padding: '0.5rem 0' }}>• React Router DOM</li>
            <li className="ios-text" style={{ padding: '0.5rem 0' }}>• Vite</li>
            <li className="ios-text" style={{ padding: '0.5rem 0' }}>• PWA Plugin</li>
            <li className="ios-text" style={{ padding: '0.5rem 0' }}>• Workbox</li>
          </ul>
          <div className="ios-separator"></div>
          <h3 className="ios-title" style={{ fontSize: '1rem', marginTop: '1rem' }}>Возможности</h3>
          <p className="ios-text">
            Приложение поддерживает установку на устройство, работу в офлайн
            режиме и навигацию между страницами.
          </p>
        </div>
      </div>
    </div>
  )
}

export default About

