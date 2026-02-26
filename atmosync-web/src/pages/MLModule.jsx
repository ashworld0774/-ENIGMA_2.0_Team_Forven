import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowLeft, FiActivity, FiAlertTriangle, FiTrendingUp, FiChevronDown, FiChevronUp, FiCheck } from 'react-icons/fi'
import { predictLungScore, estimateDiseaseRisk, projectFutureRisk, mlHealthCheck } from '../services/mlApi'
import './MLModule.css'

// ─── TAB NAMES ───
const TABS = [
  { id: 'predict', label: 'Lung Score', icon: <FiActivity /> },
  { id: 'disease', label: 'Disease Risk', icon: <FiAlertTriangle /> },
  { id: 'future', label: 'Future Risk', icon: <FiTrendingUp /> },
]

export default function MLModule() {
  const [activeTab, setActiveTab] = useState('predict')
  const [mlStatus, setMlStatus] = useState(null)

  useEffect(() => {
    mlHealthCheck()
      .then(res => setMlStatus(res.data))
      .catch(() => setMlStatus({ status: 'offline' }))
  }, [])

  return (
    <div className="ml-page">
      <div className="ml-container">
        {/* Back */}
        <Link to="/dashboard" className="ml-back">
          <FiArrowLeft /> Back to Dashboard
        </Link>

        {/* Header */}
        <div className="ml-header">
          <span className="ml-header-icon">🤖</span>
          <div>
            <h1>ML Prediction Module</h1>
            <p>AI-powered respiratory health analysis</p>
          </div>
          {mlStatus && (
            <div className={`ml-status ${mlStatus.status === 'healthy' ? 'online' : 'offline'}`}>
              <span className="status-dot"></span>
              {mlStatus.status === 'healthy' ? 'ML Service Online' : 'ML Service Offline'}
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="ml-tabs">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`ml-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="ml-content">
          {activeTab === 'predict' && <LungScoreTab />}
          {activeTab === 'disease' && <DiseaseRiskTab />}
          {activeTab === 'future' && <FutureRiskTab />}
        </div>
      </div>
    </div>
  )
}


// ═══════════════════════════════════════
// TAB 1: LUNG SCORE PREDICTION
// ═══════════════════════════════════════
function LungScoreTab() {
  const [form, setForm] = useState({
    pm25_history: '45, 52, 38, 61, 55, 42, 49',
    outdoor_hours: '3, 2, 4, 1, 2, 3, 2',
    score_history: '35, 42, 28, 55, 48, 33, 40',
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const parseCSV = (str) => str.split(',').map(s => parseFloat(s.trim())).filter(n => !isNaN(n))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setResult(null)

    const pm25 = parseCSV(form.pm25_history)
    const hours = parseCSV(form.outdoor_hours)
    const scores = parseCSV(form.score_history)

    if (pm25.length === 0 || hours.length === 0 || scores.length === 0) {
      setError('Please enter valid comma-separated numbers in all fields')
      return
    }

    setLoading(true)
    try {
      const res = await predictLungScore({
        pm25_history: pm25,
        outdoor_hours: hours,
        score_history: scores,
      })
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Prediction failed. Is ML service running on port 8000?')
    } finally {
      setLoading(false)
    }
  }

  const getRiskColor = (level) => {
    if (level === 'Low') return '#10B981'
    if (level === 'Moderate') return '#F59E0B'
    return '#EF4444'
  }

  return (
    <div className="tab-content">
      <div className="tab-info-card">
        <h3><FiActivity /> Lung Impact Score Prediction</h3>
        <p>Enter last 7 days of PM2.5 levels, outdoor hours, and previous lung scores. The ML model predicts tomorrow's lung impact score using Ridge Regression.</p>
      </div>

      <form className="ml-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>PM2.5 History <span className="label-hint">(comma-separated, last 7 days)</span></label>
          <input
            type="text"
            value={form.pm25_history}
            onChange={e => setForm({ ...form, pm25_history: e.target.value })}
            placeholder="45, 52, 38, 61, 55, 42, 49"
          />
        </div>

        <div className="form-group">
          <label>Outdoor Hours <span className="label-hint">(comma-separated, last 7 days)</span></label>
          <input
            type="text"
            value={form.outdoor_hours}
            onChange={e => setForm({ ...form, outdoor_hours: e.target.value })}
            placeholder="3, 2, 4, 1, 2, 3, 2"
          />
        </div>

        <div className="form-group">
          <label>Score History <span className="label-hint">(comma-separated, last 7 days)</span></label>
          <input
            type="text"
            value={form.score_history}
            onChange={e => setForm({ ...form, score_history: e.target.value })}
            placeholder="35, 42, 28, 55, 48, 33, 40"
          />
        </div>

        {error && <div className="ml-error">{error}</div>}

        <button type="submit" className="ml-submit" disabled={loading}>
          {loading ? <span className="spinner-sm"></span> : <><FiActivity /> Predict Score</>}
        </button>
      </form>

      {/* Result */}
      {result && (
        <div className="result-card">
          <h3>Prediction Results</h3>

          <div className="result-main">
            <div className="result-circle" style={{ borderColor: getRiskColor(result.risk_level) }}>
              <span className="result-score" style={{ color: getRiskColor(result.risk_level) }}>
                {result.predicted_score}
              </span>
              <span className="result-label">Score</span>
            </div>

            <div className="result-details">
              <div className="result-row">
                <span className="result-key">Risk Level</span>
                <span className="result-badge" style={{ background: getRiskColor(result.risk_level) + '18', color: getRiskColor(result.risk_level) }}>
                  {result.risk_level}
                </span>
              </div>
              <div className="result-row">
                <span className="result-key">Confidence</span>
                <span className="result-value">{(result.confidence * 100).toFixed(0)}%</span>
              </div>
              <div className="result-row">
                <span className="result-key">Predicted PM2.5</span>
                <span className="result-value">{result.predicted_pm25} µg/m³</span>
              </div>
              <div className="result-row">
                <span className="result-key">Trend</span>
                <span className={`result-trend ${result.trend}`}>
                  {result.trend === 'worsening' ? '📈 Worsening' : result.trend === 'improving' ? '📉 Improving' : '➡️ Stable'}
                </span>
              </div>
              <div className="result-row">
                <span className="result-key">Method</span>
                <span className="result-value">{result.method}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


// ═══════════════════════════════════════
// TAB 2: DISEASE RISK ESTIMATION
// ═══════════════════════════════════════
function DiseaseRiskTab() {
  const [form, setForm] = useState({
    age: 35,
    smoking_status: false,
    asthma_history: false,
    daily_outdoor_hours: 3,
    avg_pm25: 65,
    avg_lung_score: 40,
    avg_symptom_score: 25,
    symptom_frequency: 10,
    high_score_days: 5,
    score_trend: 0.5,
    symptom_trend: 0.2,
    bmi: 24,
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showAdvanced, setShowAdvanced] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setResult(null)
    setLoading(true)

    try {
      const payload = {
        ...form,
        age: parseInt(form.age),
        daily_outdoor_hours: parseFloat(form.daily_outdoor_hours),
        avg_pm25: parseFloat(form.avg_pm25),
        avg_lung_score: parseFloat(form.avg_lung_score),
        avg_symptom_score: parseFloat(form.avg_symptom_score),
        symptom_frequency: parseInt(form.symptom_frequency),
        high_score_days: parseInt(form.high_score_days),
        score_trend: parseFloat(form.score_trend),
        symptom_trend: parseFloat(form.symptom_trend),
        bmi: parseFloat(form.bmi),
      }
      const res = await estimateDiseaseRisk(payload)
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Disease risk estimation failed.')
    } finally {
      setLoading(false)
    }
  }

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

  const getLevelColor = (level) => {
    if (level === 'Low') return '#10B981'
    if (level === 'Moderate') return '#F59E0B'
    return '#EF4444'
  }

  return (
    <div className="tab-content">
      <div className="tab-info-card">
        <h3><FiAlertTriangle /> Disease Risk Estimation</h3>
        <p>Uses Gradient Boosting ML model to estimate risk of Asthma flare, COPD progression, and Chronic Bronchitis based on your health profile and environmental exposure.</p>
      </div>

      <form className="ml-form" onSubmit={handleSubmit}>
        {/* Personal Info */}
        <div className="form-section-title">Personal Information</div>
        <div className="form-grid-2">
          <div className="form-group">
            <label>Age</label>
            <input type="number" value={form.age} min="1" max="120"
              onChange={e => update('age', e.target.value)} />
          </div>
          <div className="form-group">
            <label>BMI</label>
            <input type="number" step="0.1" value={form.bmi} min="10" max="60"
              onChange={e => update('bmi', e.target.value)} />
          </div>
        </div>

        <div className="form-grid-2">
          <div className="form-group">
            <label className="toggle-label">
              <input type="checkbox" checked={form.smoking_status}
                onChange={e => update('smoking_status', e.target.checked)} />
              <span className="toggle-slider"></span>
              Active Smoker
            </label>
          </div>
          <div className="form-group">
            <label className="toggle-label">
              <input type="checkbox" checked={form.asthma_history}
                onChange={e => update('asthma_history', e.target.checked)} />
              <span className="toggle-slider"></span>
              Asthma History
            </label>
          </div>
        </div>

        {/* Environment */}
        <div className="form-section-title">Environmental Exposure</div>
        <div className="form-grid-2">
          <div className="form-group">
            <label>Daily Outdoor Hours</label>
            <input type="number" step="0.5" value={form.daily_outdoor_hours} min="0" max="24"
              onChange={e => update('daily_outdoor_hours', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Average PM2.5 (µg/m³)</label>
            <input type="number" step="0.1" value={form.avg_pm25} min="0"
              onChange={e => update('avg_pm25', e.target.value)} />
          </div>
        </div>

        {/* Health Scores */}
        <div className="form-section-title">Health Scores</div>
        <div className="form-grid-2">
          <div className="form-group">
            <label>Avg Lung Score (0–100)</label>
            <input type="number" step="0.1" value={form.avg_lung_score} min="0" max="100"
              onChange={e => update('avg_lung_score', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Avg Symptom Score (0–100)</label>
            <input type="number" step="0.1" value={form.avg_symptom_score} min="0" max="100"
              onChange={e => update('avg_symptom_score', e.target.value)} />
          </div>
        </div>

        {/* Advanced Toggle */}
        <button type="button" className="advanced-toggle" onClick={() => setShowAdvanced(!showAdvanced)}>
          {showAdvanced ? <FiChevronUp /> : <FiChevronDown />}
          Advanced Parameters
        </button>

        {showAdvanced && (
          <div className="advanced-fields">
            <div className="form-grid-2">
              <div className="form-group">
                <label>Symptom Frequency (days/month)</label>
                <input type="number" value={form.symptom_frequency} min="0" max="30"
                  onChange={e => update('symptom_frequency', e.target.value)} />
              </div>
              <div className="form-group">
                <label>High Score Days</label>
                <input type="number" value={form.high_score_days} min="0" max="30"
                  onChange={e => update('high_score_days', e.target.value)} />
              </div>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Score Trend (-3 to +3)</label>
                <input type="number" step="0.1" value={form.score_trend} min="-3" max="3"
                  onChange={e => update('score_trend', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Symptom Trend (-2 to +2)</label>
                <input type="number" step="0.1" value={form.symptom_trend} min="-2" max="2"
                  onChange={e => update('symptom_trend', e.target.value)} />
              </div>
            </div>
          </div>
        )}

        {error && <div className="ml-error">{error}</div>}

        <button type="submit" className="ml-submit disease-btn" disabled={loading}>
          {loading ? <span className="spinner-sm"></span> : <><FiAlertTriangle /> Estimate Disease Risk</>}
        </button>
      </form>

      {/* Result */}
      {result && (
        <div className="result-card">
          <h3>Disease Risk Analysis</h3>

          <div className="disease-grid">
            {/* Asthma */}
            <DiseaseCard
              title="Asthma Flare"
              emoji="🫁"
              data={result.asthmaFlare}
              color={getLevelColor(result.asthmaFlare.level)}
            />
            {/* COPD */}
            <DiseaseCard
              title="COPD Progression"
              emoji="🔬"
              data={result.copdProgression}
              color={getLevelColor(result.copdProgression.level)}
            />
            {/* Bronchitis */}
            <DiseaseCard
              title="Chronic Bronchitis"
              emoji="🩺"
              data={result.chronicBronchitis}
              color={getLevelColor(result.chronicBronchitis.level)}
            />
          </div>

          <div className="disclaimer-box">
            ⚠️ {result.disclaimer}
          </div>
        </div>
      )}
    </div>
  )
}

// Disease Card Sub-component
function DiseaseCard({ title, emoji, data, color }) {
  return (
    <div className="disease-card" style={{ borderTopColor: color }}>
      <div className="disease-card-header">
        <span className="disease-emoji">{emoji}</span>
        <h4>{title}</h4>
      </div>

      {/* Probability Circle */}
      <div className="disease-prob">
        <svg viewBox="0 0 100 100" className="prob-ring">
          <circle cx="50" cy="50" r="42" fill="none" stroke="#E2E8F0" strokeWidth="8" />
          <circle
            cx="50" cy="50" r="42" fill="none" stroke={color} strokeWidth="8"
            strokeDasharray={`${data.probability * 2.64} 264`}
            strokeLinecap="round"
            transform="rotate(-90 50 50)"
          />
        </svg>
        <div className="prob-text">
          <span className="prob-num" style={{ color }}>{data.probability}%</span>
        </div>
      </div>

      <span className="disease-level-badge" style={{ background: color + '15', color }}>
        {data.level} Risk
      </span>

      {/* Factors */}
      <div className="disease-factors">
        <span className="factors-title">Contributing Factors:</span>
        <ul>
          {data.factors.map((f, i) => (
            <li key={i}><FiCheck size={12} /> {f}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}


// ═══════════════════════════════════════
// TAB 3: FUTURE RISK PROJECTION
// ═══════════════════════════════════════
function FutureRiskTab() {
  const [form, setForm] = useState({
    pm25_history: '45, 52, 38, 61, 55, 42, 48, 50, 45, 60, 70, 55, 50, 48',
    score_history: '35, 42, 28, 55, 48, 33, 40, 45, 50, 55, 52, 48, 46, 44',
    symptom_scores: '10, 15, 20, 18, 25, 22, 20',
    outdoor_hours: '3, 2, 4, 1, 2, 3, 2, 3, 4, 2, 1, 3, 2, 3',
    smoking_status: false,
    asthma_history: false,
    age: 35,
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const parseCSV = (str) => str.split(',').map(s => parseFloat(s.trim())).filter(n => !isNaN(n))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setResult(null)

    const pm25 = parseCSV(form.pm25_history)
    const scores = parseCSV(form.score_history)

    if (pm25.length === 0 || scores.length === 0) {
      setError('PM2.5 history and Score history are required')
      return
    }

    setLoading(true)
    try {
      const res = await projectFutureRisk({
        pm25_history: pm25,
        score_history: scores,
        symptom_scores: parseCSV(form.symptom_scores),
        outdoor_hours: parseCSV(form.outdoor_hours),
        smoking_status: form.smoking_status,
        asthma_history: form.asthma_history,
        age: parseInt(form.age),
      })
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Future risk projection failed.')
    } finally {
      setLoading(false)
    }
  }

  const getRiskColor = (risk) => {
    if (risk === 'Low') return '#10B981'
    if (risk === 'Moderate') return '#F59E0B'
    if (risk === 'High') return '#EF4444'
    return '#991B1B'
  }

  return (
    <div className="tab-content">
      <div className="tab-info-card">
        <h3><FiTrendingUp /> Future Risk Projection</h3>
        <p>Analyzes your historical PM2.5 exposure, lung scores, and symptom data to project 30-day and 6-month health risks using trend analysis.</p>
      </div>

      <form className="ml-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>PM2.5 History <span className="label-hint">(14+ days recommended)</span></label>
          <textarea
            value={form.pm25_history}
            onChange={e => setForm({ ...form, pm25_history: e.target.value })}
            placeholder="45, 52, 38, 61, 55, 42, 48..."
            rows={2}
          />
        </div>

        <div className="form-group">
          <label>Score History <span className="label-hint">(14+ days recommended)</span></label>
          <textarea
            value={form.score_history}
            onChange={e => setForm({ ...form, score_history: e.target.value })}
            placeholder="35, 42, 28, 55, 48, 33, 40..."
            rows={2}
          />
        </div>

        <div className="form-group">
          <label>Symptom Scores <span className="label-hint">(optional)</span></label>
          <input
            type="text"
            value={form.symptom_scores}
            onChange={e => setForm({ ...form, symptom_scores: e.target.value })}
            placeholder="10, 15, 20, 18, 25, 22, 20"
          />
        </div>

        <div className="form-group">
          <label>Outdoor Hours <span className="label-hint">(optional)</span></label>
          <input
            type="text"
            value={form.outdoor_hours}
            onChange={e => setForm({ ...form, outdoor_hours: e.target.value })}
            placeholder="3, 2, 4, 1, 2, 3, 2..."
          />
        </div>

        <div className="form-grid-3">
          <div className="form-group">
            <label>Age</label>
            <input type="number" value={form.age} min="1" max="120"
              onChange={e => setForm({ ...form, age: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="toggle-label">
              <input type="checkbox" checked={form.smoking_status}
                onChange={e => setForm({ ...form, smoking_status: e.target.checked })} />
              <span className="toggle-slider"></span>
              Smoker
            </label>
          </div>
          <div className="form-group">
            <label className="toggle-label">
              <input type="checkbox" checked={form.asthma_history}
                onChange={e => setForm({ ...form, asthma_history: e.target.checked })} />
              <span className="toggle-slider"></span>
              Asthma
            </label>
          </div>
        </div>

        {error && <div className="ml-error">{error}</div>}

        <button type="submit" className="ml-submit future-btn" disabled={loading}>
          {loading ? <span className="spinner-sm"></span> : <><FiTrendingUp /> Project Future Risk</>}
        </button>
      </form>

      {/* Result */}
      {result && (
        <div className="result-card">
          <h3>Future Risk Projection</h3>

          <div className="future-grid">
            {/* 30-Day */}
            <div className="future-card">
              <span className="future-period">30-Day Projection</span>
              <div className="future-score" style={{ color: getRiskColor(result.projected_30day_risk) }}>
                {result.projected_30day_score}
              </div>
              <span className="future-badge" style={{ background: getRiskColor(result.projected_30day_risk) + '15', color: getRiskColor(result.projected_30day_risk) }}>
                {result.projected_30day_risk}
              </span>
            </div>

            {/* 6-Month */}
            <div className="future-card">
              <span className="future-period">6-Month Projection</span>
              <div className="future-level-icon">
                {result.projected_6month_risk === 'Low' && '✅'}
                {result.projected_6month_risk === 'Moderate' && '⚠️'}
                {result.projected_6month_risk === 'High' && '🔴'}
                {result.projected_6month_risk === 'Critical' && '🚨'}
              </div>
              <span className="future-badge" style={{ background: getRiskColor(result.projected_6month_risk) + '15', color: getRiskColor(result.projected_6month_risk) }}>
                {result.projected_6month_risk}
              </span>
            </div>
          </div>

          {/* Trends */}
          <div className="trends-row">
            <div className="trend-item">
              <span className="trend-label">Score Trend</span>
              <span className={`trend-value ${result.score_trend}`}>
                {result.score_trend === 'worsening' ? '📈 Worsening' : result.score_trend === 'improving' ? '📉 Improving' : '➡️ Stable'}
              </span>
            </div>
            <div className="trend-item">
              <span className="trend-label">Symptom Trend</span>
              <span className={`trend-value ${result.symptom_trend}`}>
                {result.symptom_trend === 'worsening' ? '📈 Worsening' : result.symptom_trend === 'improving' ? '📉 Improving' : '➡️ Stable'}
              </span>
            </div>
            <div className="trend-item">
              <span className="trend-label">Confidence</span>
              <span className="trend-value">{(result.confidence * 100).toFixed(0)}%</span>
            </div>
          </div>

          {/* Warning Message */}
          <div className={`warning-box ${result.projected_6month_risk.toLowerCase()}`}>
            <strong>⚠️ Health Advisory</strong>
            <p>{result.warning_message}</p>
          </div>
        </div>
      )}
    </div>
  )
}