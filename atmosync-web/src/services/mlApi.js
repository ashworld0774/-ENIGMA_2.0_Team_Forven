import axios from 'axios'

const mlApi = axios.create({
  baseURL: '/ml',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' }
})

// ── Lung Score Prediction ──
export const predictLungScore = (data) => mlApi.post('/predict', data)

// ── Disease Risk Estimation ──
export const estimateDiseaseRisk = (data) => mlApi.post('/disease-risk', data)

// ── Future Risk Projection ──
export const projectFutureRisk = (data) => mlApi.post('/future-risk', data)

// ── Health Check ──
export const mlHealthCheck = () => mlApi.get('/health')

export default mlApi