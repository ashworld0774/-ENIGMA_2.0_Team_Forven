import { FiThermometer, FiDroplet, FiWind, FiBarChart2 } from 'react-icons/fi'
import './WeatherCard.css'

export default function WeatherCard({ data }) {
  if (!data) return null

  return (
    <div className="weather-card">
      <h3 className="weather-title">Weather Conditions</h3>
      <p className="weather-city">{data.cityName}</p>

      <div className="weather-grid">
        <div className="weather-item">
          <FiThermometer className="weather-icon temp" />
          <span className="weather-value">{data.temp}°C</span>
          <span className="weather-label">Temperature</span>
        </div>
        <div className="weather-item">
          <FiDroplet className="weather-icon humid" />
          <span className="weather-value">{data.humidity}%</span>
          <span className="weather-label">Humidity</span>
        </div>
        <div className="weather-item">
          <FiWind className="weather-icon wind" />
          <span className="weather-value">{data.windSpeed} m/s</span>
          <span className="weather-label">Wind</span>
        </div>
        <div className="weather-item">
          <FiBarChart2 className="weather-icon press" />
          <span className="weather-value">{data.pressure}</span>
          <span className="weather-label">hPa</span>
        </div>
      </div>

      {data.description && (
        <p className="weather-desc">
          {data.description.charAt(0).toUpperCase() + data.description.slice(1)}
        </p>
      )}
    </div>
  )
}