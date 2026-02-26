import './PollutantGrid.css'

const POLLUTANT_INFO = {
  pm25: { name: 'PM2.5', color: '#EF4444' },
  pm10: { name: 'PM10', color: '#F97316' },
  no2: { name: 'NO₂', color: '#8B5CF6' },
  o3: { name: 'O₃', color: '#3B82F6' },
  so2: { name: 'SO₂', color: '#EAB308' },
  co: { name: 'CO', color: '#10B981' },
}

export default function PollutantGrid({ data }) {
  if (!data) return null

  const items = Object.entries(data).filter(([, val]) => val != null)
  if (items.length === 0) return null

  return (
    <div className="pollutant-card">
      <h3 className="pollutant-title">Pollutant Breakdown</h3>
      <div className="pollutant-grid">
        {items.map(([key, val]) => {
          const info = POLLUTANT_INFO[key] || { name: key.toUpperCase(), color: '#64748B' }
          return (
            <div className="pollutant-item" key={key}>
              <div className="pollutant-dot" style={{ background: info.color }}></div>
              <span className="pollutant-name">{info.name}</span>
              <span className="pollutant-value">{val}</span>
              <span className="pollutant-unit">µg/m³</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}