import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
})

// Attach token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('atmosync_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auth
export const registerUser = (data) => api.post('/auth/register', data)
export const loginUser = (data) => api.post('/auth/login', data)
export const getProfile = () => api.get('/auth/profile')

// Environment
export const getAQIData = (lat, lon) => api.get(`/environment/aqi/${lat}/${lon}`)
export const getCityAQI = (city) => api.get(`/environment/city/${city}`)

export default api