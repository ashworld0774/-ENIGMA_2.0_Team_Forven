import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiMenu, FiX, FiLogOut, FiUser, FiHome } from 'react-icons/fi'
import './Navbar.css'

export default function Navbar() {
  const { isLoggedIn, user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
    setMenuOpen(false)
  }

  return (
    <nav className="navbar">
      <div className="nav-container">
        {/* Logo */}
        <Link to={isLoggedIn ? '/dashboard' : '/'} className="nav-logo">
          <div className="logo-icon">
            <span>A</span>
          </div>
          <span className="logo-text">Atmosync</span>
        </Link>

        {/* Desktop Nav */}
        <div className={`nav-links ${menuOpen ? 'active' : ''}`}>
          {isLoggedIn ? (
            <>
              <Link
                to="/dashboard"
                className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                <FiHome size={16} />
                Dashboard
              </Link>
              <Link
                to="/ml-module"
                className={`nav-link ${location.pathname === '/ml-module' ? 'active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                🤖 ML Module
              </Link>
              <div className="nav-user">
                <FiUser size={14} />
                <span>{user?.name}</span>
              </div>
              <button className="nav-logout" onClick={handleLogout}>
                <FiLogOut size={15} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="nav-link"
                onClick={() => setMenuOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="nav-cta"
                onClick={() => setMenuOpen(false)}
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button className="nav-toggle" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
      </div>
    </nav>
  )
}