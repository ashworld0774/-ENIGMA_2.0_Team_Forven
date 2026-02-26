import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { getAQIInfo } from '../utils/aqiHelper'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import './MapSection.css'

// Fix default marker icon
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

export default function MapSection({ lat, lon, aqi, cityName }) {
  const info = getAQIInfo(aqi)

  return (
    <div className="map-card">
      <div className="map-header">
        <h3>Your Location</h3>
        <span className="map-coords">
          {lat?.toFixed(4)}, {lon?.toFixed(4)}
        </span>
      </div>
      <div className="map-wrapper">
        <MapContainer
          center={[lat, lon]}
          zoom={13}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={[lat, lon]}>
            <Popup>
              <div style={{ textAlign: 'center' }}>
                <strong>{cityName || 'Your Location'}</strong><br />
                <span style={{ color: info.color, fontWeight: 700, fontSize: '1.1rem' }}>
                  AQI: {aqi ?? 'N/A'}
                </span><br />
                <span style={{ fontSize: '0.85rem', color: '#666' }}>{info.level}</span>
              </div>
            </Popup>
          </Marker>
        </MapContainer>
      </div>
    </div>
  )
}