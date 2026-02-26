import { getAQIInfo } from '../utils/aqiHelper'
import './AQIGauge.css'

export default function AQIGauge({ value }) {
  const info = getAQIInfo(value)
  const percent = value ? Math.min((value / 500) * 100, 100) : 0

  return (
    <div className="aqi-gauge-card" style={{ borderTopColor: info.color }}>
      <div className="aqi-gauge-header">
        <h3>Air Quality Index</h3>
        <span className="aqi-badge" style={{ background: info.bg, color: info.color }}>
          {info.level}
        </span>
      </div>

      <div className="aqi-gauge-body">
        <div className="aqi-circle" style={{ borderColor: info.color }}>
          <span className="aqi-number" style={{ color: info.color }}>
            {value ?? '—'}
          </span>
          <span className="aqi-unit">AQI</span>
        </div>
        <div className="aqi-info">
          <span className="aqi-emoji">{info.emoji}</span>
          <p className="aqi-desc">{info.desc}</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="aqi-bar-wrap">
        <div className="aqi-bar-bg">
          <div className="aqi-bar-gradient"></div>
          {value && (
            <div className="aqi-bar-pointer" style={{ left: `${percent}%` }}></div>
          )}
        </div>
        <div className="aqi-bar-labels">
          <span>0</span>
          <span>50</span>
          <span>100</span>
          <span>200</span>
          <span>300</span>
          <span>500</span>
        </div>
      </div>
    </div>
  )
}