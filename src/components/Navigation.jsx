import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import './Navigation.css'

function Navigation() {
  const location = useLocation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const isActive = (path) => {
    return location.pathname === path ? 'active' : ''
  }

  const handleLinkClick = () => {
    setIsMenuOpen(false)
  }

  const handleOverlayClick = () => {
    setIsMenuOpen(false)
  }

  return (
    <>
      <nav className="navigation">
        <div className="nav-container">
          <button 
            className="nav-burger"
            onClick={() => setIsMenuOpen(true)}
            aria-label="Открыть меню"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
          <Link to="/" className="nav-logo" onClick={handleLinkClick}>
            Trening PWA
          </Link>
        </div>
      </nav>

      {/* Overlay */}
      {isMenuOpen && (
        <div className="nav-overlay" onClick={handleOverlayClick}></div>
      )}

      {/* Sidebar Menu */}
      <div className={`nav-sidebar ${isMenuOpen ? 'nav-sidebar-open' : ''}`}>
        <div className="nav-sidebar-header">
          <h2>Меню</h2>
          <button 
            className="nav-close"
            onClick={() => setIsMenuOpen(false)}
            aria-label="Закрыть меню"
          >
            ✕
          </button>
        </div>
        <ul className="nav-sidebar-menu">
          <li>
            <Link 
              to="/" 
              className={`nav-sidebar-link ${isActive('/')}`}
              onClick={handleLinkClick}
            >
              Главная
            </Link>
          </li>
          <li>
            <Link 
              to="/about" 
              className={`nav-sidebar-link ${isActive('/about')}`}
              onClick={handleLinkClick}
            >
              О нас
            </Link>
          </li>
          <li>
            <Link 
              to="/contact" 
              className={`nav-sidebar-link ${isActive('/contact')}`}
              onClick={handleLinkClick}
            >
              Контакты
            </Link>
          </li>
          <li>
            <Link 
              to="/training-list" 
              className={`nav-sidebar-link ${isActive('/training-list')}`}
              onClick={handleLinkClick}
            >
              Список тренировок
            </Link>
          </li>
          <li>
            <Link 
              to="/exercises-list" 
              className={`nav-sidebar-link ${isActive('/exercises-list')}`}
              onClick={handleLinkClick}
            >
              Упражнения
            </Link>
          </li>
        </ul>
      </div>
    </>
  )
}

export default Navigation
