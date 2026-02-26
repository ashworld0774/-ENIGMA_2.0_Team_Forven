import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getAQIData } from '../services/api'
import { getAQIInfo, BEST_CITIES } from '../utils/aqiHelper'
import AQIGauge from '../components/AQIGauge'
import WeatherCard from '../components/WeatherCard'
import PollutantGrid from '../components/PollutantGrid'
import MapSection from '../components/MapSection'
import { FiRefreshCw } from 'react-icons/fi'
import './Dashboard.css'

export default function Dashboard() {
  const { user } = useAuth()
  const [location, setLocation] = useState(null)
  const [envData, setEnvData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    setError('')

    try {
      // Get location
      if (!navigator.geolocation) {
        setError('Geolocation not supported by your browser')
        setLoading(false)
        return
      }

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const coords = { lat: pos.coords.latitude, lon: pos.coords.longitude }
          setLocation(coords)

          try {
            const res = await getAQIData(coords.lat, coords.lon)
            setEnvData(res.data.data)
            setLastUpdated(new Date())
          } catch (apiErr) {
            setError('Failed to fetch environment data')
          }
          setLoading(false)
        },
        (geoErr) => {
          setError('Location access denied. Please enable location in browser settings.')
          setLoading(false)
        },
        { enableHighAccuracy: true, timeout: 15000 }
      )
    } catch (err) {
      setError('Something went wrong')
      setLoading(false)
    }
  }

  const aqiValue = envData?.aqi?.value || null
  const aqiInfo = getAQIInfo(aqiValue)

  if (loading) {
    return (
      <div className="dash-loading">
        <div className="spinner-lg"></div>
        <h3>Loading environment data...</h3>
        <p>Getting your location & fetching AQI</p>
      </div>
    )
  }

  return (
    <div className="dashboard">
      <div className="dash-container">
        {/* Header */}
        <div className="dash-header">
          <div>
            <h1>Welcome, {user?.name || 'User'}</h1>
            <p className="dash-subtitle">
              📍 {envData?.weather?.cityName || user?.city || 'Your Location'}
              {lastUpdated && (
                <span className="dash-time">
                  {' '}· Updated {lastUpdated.toLocaleTimeString()}
                </span>
              )}
            </p>
          </div>
          <button className="dash-refresh" onClick={fetchData} title="Refresh">
            <FiRefreshCw size={18} />
            Refresh
          </button>
        </div>

        {error && <div className="toast-error">{error}</div>}

        {/* Map + AQI Row */}
        <div className="dash-grid-main">
          {location && (
            <MapSection
              lat={location.lat}
              lon={location.lon}
              aqi={aqiValue}
              cityName={envData?.weather?.cityName}
            />
          )}
          <AQIGauge value={aqiValue} />
        </div>

        {/* Weather + Pollutants */}
        <div className="dash-grid-secondary">
          <WeatherCard data={envData?.weather} />
          <PollutantGrid data={envData?.aqi?.pollutants} />
        </div>

        {/* Station Info */}
        {envData?.aqi?.station && (
          <div className="station-card">
            <span className="station-dot"></span>
            Monitoring Station: <strong>{envData.aqi.station}</strong>
            {envData.aqi.dominantPollutant && envData.aqi.dominantPollutant !== 'N/A' && (
              <span className="station-tag">
                Dominant: {envData.aqi.dominantPollutant.toUpperCase()}
              </span>
            )}
          </div>
        )}

        {/* Best Cities Comparison */}
        <div className="comparison-card">
          <h3>World's Cleanest Cities — AQI Comparison</h3>
          <div className="comparison-table">
            <div className="comp-header">
              <span>City</span>
              <span>AQI</span>
            </div>
            {BEST_CITIES.map((city, i) => (
              <div className="comp-row" key={i}>
                <span>{city.flag} {city.name}</span>
                <span className="comp-aqi good">{city.aqi}</span>
              </div>
            ))}
            {aqiValue && (
              <div className="comp-row your-row">
                <span>📍 Your Location</span>
                <span className="comp-aqi" style={{ background: aqiInfo.bg, color: aqiInfo.color }}>
                  {aqiValue}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ML Module CTA */}
        <Link to="/ml-module" className="ml-cta">
          <div className="ml-cta-content">
            <span className="ml-cta-icon">🤖</span>
            <div>
              <h3>ML Prediction Module</h3>
              <p>AI-powered pollution analysis and forecasting →</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  )
}