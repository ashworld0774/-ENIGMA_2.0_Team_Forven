import { Link } from 'react-router-dom'
import { FiMapPin, FiWind, FiActivity, FiShield } from 'react-icons/fi'
import './Landing.css'

export default function Landing() {
  return (
    <div className="landing">
      {/* Hero */}
      <section className="hero">
        <div className="hero-container">
          <div className="hero-content">
            <div className="hero-badge">🌍 Real-time Monitoring</div>
            <h1 className="hero-title">
              Know the air
              <span className="hero-highlight"> you breathe</span>
            </h1>
            <p className="hero-desc">
              Atmosync provides real-time air quality monitoring, weather data,
              and AI-powered pollution analysis — all in one platform.
            </p>
            <div className="hero-actions">
              <Link to="/register" className="btn-primary">
                Get Started Free
              </Link>
              <Link to="/login" className="btn-secondary">
                Sign In →
              </Link>
            </div>
            <div className="hero-stats">
              <div className="stat">
                <strong>10K+</strong>
                <span>Cities Covered</span>
              </div>
              <div className="stat-divider"></div>
              <div className="stat">
                <strong>Real-time</strong>
                <span>AQI Updates</span>
              </div>
              <div className="stat-divider"></div>
              <div className="stat">
                <strong>AI</strong>
                <span>Predictions</span>
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-card">
              <div className="hc-header">
                <span className="hc-dot green"></span>
                <span className="hc-label">Live AQI</span>
              </div>
              <div className="hc-aqi">42</div>
              <div className="hc-status good">Good</div>
              <div className="hc-bar">
                <div className="hc-bar-fill" style={{width:'18%'}}></div>
              </div>
              <p className="hc-msg">Air quality is excellent today</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="features-container">
          <h2 className="section-title">Everything you need</h2>
          <p className="section-desc">
            Monitor air quality, check weather, and get AI-powered insights.
          </p>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon blue"><FiMapPin /></div>
              <h3>Location Tracking</h3>
              <p>Auto-detect your location and show local AQI data in real-time.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon green"><FiWind /></div>
              <h3>Air Quality Index</h3>
              <p>Detailed AQI with pollutant breakdown — PM2.5, PM10, NO₂, O₃ & more.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon purple"><FiActivity /></div>
              <h3>ML Predictions</h3>
              <p>AI-powered pollution analysis and future air quality predictions.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon orange"><FiShield /></div>
              <h3>Health Alerts</h3>
              <p>Get health recommendations based on current air quality levels.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}