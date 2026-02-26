import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-left">
          <div className="footer-logo">
            <div className="logo-icon"><span>A</span></div>
            <span>Atmosync</span>
          </div>
          <p className="footer-desc">
            Real-time air quality monitoring and pollution analysis platform.
          </p>
        </div>
        <div className="footer-right">
          <p>© {new Date().getFullYear()} Atmosync. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}