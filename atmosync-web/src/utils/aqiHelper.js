export function getAQIInfo(aqi) {
  if (aqi == null) return { level: 'N/A', color: '#94A3B8', bg: '#F1F5F9', emoji: '—', desc: 'Data unavailable' }
  if (aqi <= 50) return { level: 'Good', color: '#10B981', bg: '#ECFDF5', emoji: '😊', desc: 'Air quality is excellent. Enjoy outdoor activities.' }
  if (aqi <= 100) return { level: 'Moderate', color: '#EAB308', bg: '#FEFCE8', emoji: '🙂', desc: 'Acceptable. Sensitive people should limit prolonged outdoor exertion.' }
  if (aqi <= 150) return { level: 'Unhealthy (Sensitive)', color: '#F97316', bg: '#FFF7ED', emoji: '😷', desc: 'Sensitive groups may experience health effects.' }
  if (aqi <= 200) return { level: 'Unhealthy', color: '#EF4444', bg: '#FEF2F2', emoji: '🤢', desc: 'Everyone may begin to experience health effects.' }
  if (aqi <= 300) return { level: 'Very Unhealthy', color: '#8B5CF6', bg: '#F5F3FF', emoji: '⚠️', desc: 'Health alert — serious effects for everyone.' }
  return { level: 'Hazardous', color: '#991B1B', bg: '#FEF2F2', emoji: '☠️', desc: 'Emergency conditions. Avoid all outdoor activity.' }
}

export const BEST_CITIES = [
  { name: 'Zurich, Switzerland', aqi: 18, flag: '🇨🇭' },
  { name: 'Helsinki, Finland', aqi: 22, flag: '🇫🇮' },
  { name: 'Reykjavik, Iceland', aqi: 12, flag: '🇮🇸' },
  { name: 'Wellington, NZ', aqi: 15, flag: '🇳🇿' },
  { name: 'Stockholm, Sweden', aqi: 20, flag: '🇸🇪' },
]