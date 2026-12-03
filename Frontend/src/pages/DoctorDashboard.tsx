import React, { useState, useEffect } from 'react'
import {
  Stethoscope,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  BarChart3,
  Clock,
  History,
  Info,
  RefreshCw,
  Send,
  Building2,
} from 'lucide-react'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import type {
  ClinicalFeatures,
  PredictionResult,
  PredictionHistoryItem,
} from '../types'

const INITIAL_FORM: ClinicalFeatures = {
  patient_identifier: '',
  age: 54,
  sex: 'M',
  chest_pain_type: 'ASY',
  resting_bp: 140,
  cholesterol: 240,
  fasting_bs: 0,
  resting_ecg: 'Normal',
  max_hr: 135,
  exercise_angina: 'Y',
  oldpeak: 1.5,
  st_slope: 'Flat',
}

const SAMPLE_ELEVATED: ClinicalFeatures = {
  patient_identifier: 'PAT-ELEV-904',
  age: 62,
  sex: 'M',
  chest_pain_type: 'ASY',
  resting_bp: 160,
  cholesterol: 285,
  fasting_bs: 1,
  resting_ecg: 'LVH',
  max_hr: 115,
  exercise_angina: 'Y',
  oldpeak: 2.8,
  st_slope: 'Flat',
}

const SAMPLE_LOW: ClinicalFeatures = {
  patient_identifier: 'PAT-LOW-102',
  age: 38,
  sex: 'F',
  chest_pain_type: 'ATA',
  resting_bp: 118,
  cholesterol: 195,
  fasting_bs: 0,
  resting_ecg: 'Normal',
  max_hr: 172,
  exercise_angina: 'N',
  oldpeak: 0.0,
  st_slope: 'Up',
}

export const DoctorDashboard: React.FC = () => {
  const { user } = useAuth()
  const [formData, setFormData] = useState<ClinicalFeatures>(INITIAL_FORM)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currentResult, setCurrentResult] = useState<PredictionResult | null>(null)
  const [history, setHistory] = useState<PredictionHistoryItem[]>([])
  const [isLoadingHistory, setIsLoadingHistory] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'form' | 'history'>('form')

  const fetchHistory = async () => {
    setIsLoadingHistory(true)
    try {
      const data = await api.getPredictionHistory()
      setHistory(data)
    } catch (err: any) {
      console.error('Failed to load history:', err)
    } finally {
      setIsLoadingHistory(false)
    }
  }

  useEffect(() => {
    fetchHistory()
  }, [])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === 'number'
          ? Number(value)
          : name === 'fasting_bs'
          ? Number(value)
          : value,
    }))
  }

  const handlePreset = (preset: ClinicalFeatures) => {
    setFormData(preset)
    setErrorMsg(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setErrorMsg(null)

    try {
      const result = await api.submitPrediction(formData)
      setCurrentResult(result)
      fetchHistory()
    } catch (err: any) {
      setErrorMsg(err.message || 'Prediction failed. Please verify input data.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const viewHistoricReport = async (reportId: number) => {
    try {
      const detail = await api.getPredictionDetail(reportId)
      setCurrentResult(detail)
      setActiveTab('form')
    } catch (err: any) {
      setErrorMsg('Could not load historical report: ' + err.message)
    }
  }

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container">
        {/* Header Banner */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '28px',
            flexWrap: 'wrap',
            gap: '16px',
          }}
        >
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 12px',
                backgroundColor: 'var(--color-pill-bg)',
                borderRadius: '9999px',
                color: 'var(--color-accent-teal)',
                fontSize: '0.8rem',
                fontWeight: 700,
                marginBottom: '8px',
              }}
            >
              <Stethoscope size={16} />
              Clinical Decision Support Workspace
            </div>
            <h1 style={{ fontSize: '2rem', marginBottom: '4px', color: 'var(--color-heading-navy)' }}>
              Doctor Diagnostic Portal
            </h1>
            <p className="text-sm">
              Model inference served from Federated Averaging global weights (ANN 20-features) with local SHAP and Google Gemini explanations.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('form')}
              className={`btn btn-sm ${
                activeTab === 'form' ? 'btn-primary' : 'btn-outline'
              }`}
            >
              <Activity size={16} />
              New Assessment
            </button>
            <button
              onClick={() => {
                setActiveTab('history')
                fetchHistory()
              }}
              className={`btn btn-sm ${
                activeTab === 'history' ? 'btn-primary' : 'btn-outline'
              }`}
            >
              <History size={16} />
              Hospital History ({history.length})
            </button>
          </div>
        </div>

        {/* Doctor & Hospital Affiliation Banner - Guarantees both Doctor role and Hospital Institution are prominently visible */}
        <div
          className="card"
          style={{
            marginBottom: '20px',
            padding: '16px 20px',
            backgroundColor: 'var(--color-card-bg)',
            border: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-pill-bg)',
                color: 'var(--color-accent-teal)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid var(--color-accent-teal)',
              }}
            >
              <Stethoscope size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--color-text-main)' }}>
                {user?.full_name || 'Dr. Attending Clinician'}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                {user?.email || 'doctor@metrohealth.local'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span className="badge badge-teal" style={{ padding: '6px 12px' }}>
              <Stethoscope size={13} />
              <span>Clinician / Doctor</span>
            </span>
            <span className="badge badge-info" style={{ padding: '6px 12px' }}>
              <Building2 size={13} />
              <span>{user?.hospital_name || 'Metropolitan Health Network (HOSP_METRO)'}</span>
            </span>
          </div>
        </div>

        {/* Academic Prototype Notice */}
        <div
          className="disclaimer-banner flex items-start gap-3"
          style={{ marginBottom: '28px' }}
        >
          <Info
            size={20}
            color="var(--color-warning)"
            style={{ flexShrink: 0, marginTop: '2px' }}
          />
          <div style={{ fontSize: '0.85rem' }}>
            <strong>Research Prototype Notice:</strong> The calculated prediction probability is an uncalibrated output produced by a simulated Federated Averaging neural network. It provides clinical decision-support insights and feature attribution; it does not replace physician diagnosis or clinical judgment.
          </div>
        </div>

        {errorMsg && (
          <div
            style={{
              padding: '14px 18px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--color-danger-bg)',
              border: '1px solid var(--color-danger)',
              color: 'var(--color-danger)',
              fontSize: '0.9rem',
              marginBottom: '24px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <AlertTriangle size={18} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Tab 1: Form & Results */}
        {activeTab === 'form' && (
          <div className="grid grid-cols-2 gap-8">
            {/* Left Column: Input Form */}
            <div className="card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '16px',
                  paddingBottom: '12px',
                  borderBottom: '1px solid var(--color-border)',
                }}
              >
                <h3 style={{ fontSize: '1.15rem' }}>Patient Clinical Features</h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handlePreset(SAMPLE_ELEVATED)}
                    className="btn btn-sm btn-outline"
                    style={{ fontSize: '0.75rem', padding: '4px 8px' }}
                    title="Load sample values that exhibit elevated risk features"
                  >
                    Preset: Elevated Risk
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePreset(SAMPLE_LOW)}
                    className="btn btn-sm btn-outline"
                    style={{ fontSize: '0.75rem', padding: '4px 8px' }}
                    title="Load sample values that exhibit low risk features"
                  >
                    Preset: Low Risk
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="patient_identifier">
                    Patient Reference ID (Optional)
                  </label>
                  <input
                    id="patient_identifier"
                    name="patient_identifier"
                    type="text"
                    className="form-input"
                    placeholder="e.g. PAT-2026-081"
                    value={formData.patient_identifier || ''}
                    onChange={handleChange}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label" htmlFor="age">
                      Age (years)
                    </label>
                    <input
                      id="age"
                      name="age"
                      type="number"
                      min={18}
                      max={100}
                      className="form-input"
                      value={formData.age}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="sex">
                      Biological Sex
                    </label>
                    <select
                      id="sex"
                      name="sex"
                      className="form-select"
                      value={formData.sex}
                      onChange={handleChange}
                      required
                    >
                      <option value="M">Male (M)</option>
                      <option value="F">Female (F)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label" htmlFor="chest_pain_type">
                      Chest Pain Type
                    </label>
                    <select
                      id="chest_pain_type"
                      name="chest_pain_type"
                      className="form-select"
                      value={formData.chest_pain_type}
                      onChange={handleChange}
                      required
                    >
                      <option value="ASY">ASY (Asymptomatic)</option>
                      <option value="ATA">ATA (Atypical Angina)</option>
                      <option value="NAP">NAP (Non-Anginal Pain)</option>
                      <option value="TA">TA (Typical Angina)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="resting_bp">
                      Resting BP (mm Hg)
                    </label>
                    <input
                      id="resting_bp"
                      name="resting_bp"
                      type="number"
                      min={60}
                      max={250}
                      className="form-input"
                      value={formData.resting_bp}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label" htmlFor="cholesterol">
                      Serum Cholesterol (mg/dl)
                    </label>
                    <input
                      id="cholesterol"
                      name="cholesterol"
                      type="number"
                      min={0}
                      max={600}
                      className="form-input"
                      value={formData.cholesterol}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="fasting_bs">
                      Fasting Blood Sugar &gt; 120 mg/dl
                    </label>
                    <select
                      id="fasting_bs"
                      name="fasting_bs"
                      className="form-select"
                      value={formData.fasting_bs}
                      onChange={handleChange}
                      required
                    >
                      <option value={0}>0: No (&le; 120 mg/dl)</option>
                      <option value={1}>1: Yes (&gt; 120 mg/dl)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label" htmlFor="resting_ecg">
                      Resting ECG
                    </label>
                    <select
                      id="resting_ecg"
                      name="resting_ecg"
                      className="form-select"
                      value={formData.resting_ecg}
                      onChange={handleChange}
                      required
                    >
                      <option value="Normal">Normal</option>
                      <option value="LVH">LVH (Left Ventricular Hypertrophy)</option>
                      <option value="ST">ST (ST-T Wave Abnormality)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="max_hr">
                      Max Heart Rate (bpm)
                    </label>
                    <input
                      id="max_hr"
                      name="max_hr"
                      type="number"
                      min={60}
                      max={220}
                      className="form-input"
                      value={formData.max_hr}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="form-group">
                    <label className="form-label" htmlFor="exercise_angina">
                      Exercise Angina
                    </label>
                    <select
                      id="exercise_angina"
                      name="exercise_angina"
                      className="form-select"
                      value={formData.exercise_angina}
                      onChange={handleChange}
                      required
                    >
                      <option value="N">No (N)</option>
                      <option value="Y">Yes (Y)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="oldpeak">
                      ST Depression (Oldpeak)
                    </label>
                    <input
                      id="oldpeak"
                      name="oldpeak"
                      type="number"
                      step="0.1"
                      min={-3}
                      max={10}
                      className="form-input"
                      value={formData.oldpeak}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="st_slope">
                      ST Slope
                    </label>
                    <select
                      id="st_slope"
                      name="st_slope"
                      className="form-select"
                      value={formData.st_slope}
                      onChange={handleChange}
                      required
                    >
                      <option value="Up">Up</option>
                      <option value="Flat">Flat</option>
                      <option value="Down">Down</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '12px', marginTop: '12px' }}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw
                        size={18}
                        style={{ animation: 'spin 1s linear infinite' }}
                      />
                      Running Model &amp; SHAP Calculation (~1.5s)...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      Generate Assessment &amp; Explanations
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Right Column: Prediction & Explainability Output */}
            <div>
              {currentResult ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {/* Card 1: Score & Classification */}
                  <div className="card">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: '16px',
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: '0.75rem',
                            textTransform: 'uppercase',
                            fontWeight: 700,
                            color: 'var(--color-text-muted)',
                            letterSpacing: '0.05em',
                            marginBottom: '4px',
                          }}
                        >
                          Assessment For: {currentResult.patient_identifier || 'Unspecified Patient'}
                        </div>
                        <h3 style={{ fontSize: '1.4rem' }}>
                          Model Assessment Output
                        </h3>
                      </div>
                      <span
                        className={`badge ${
                          currentResult.predicted_class === 1
                            ? 'badge-elevated'
                            : 'badge-low'
                        }`}
                        style={{ fontSize: '0.85rem', padding: '6px 14px' }}
                      >
                        {currentResult.predicted_class === 1 ? (
                          <>
                            <AlertTriangle size={14} />
                            Elevated Risk
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={14} />
                            Low Risk
                          </>
                        )}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: '12px',
                        padding: '16px',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'var(--color-light-neutral)',
                        border: '1px solid var(--color-border)',
                        marginBottom: '14px',
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: '0.75rem',
                            color: 'var(--color-text-muted)',
                            fontWeight: 600,
                          }}
                        >
                          Calculated Probability
                        </div>
                        <div
                          style={{
                            fontSize: '1.5rem',
                            fontWeight: 800,
                            color:
                              currentResult.predicted_class === 1
                                ? 'var(--color-danger)'
                                : 'var(--color-success)',
                          }}
                        >
                          {(currentResult.prediction_probability * 100).toFixed(1)}%
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                          Score: {currentResult.prediction_probability.toFixed(4)}
                        </div>
                      </div>

                      <div>
                        <div
                          style={{
                            fontSize: '0.75rem',
                            color: 'var(--color-text-muted)',
                            fontWeight: 600,
                          }}
                        >
                          Decision Threshold
                        </div>
                        <div
                          style={{
                            fontSize: '1.5rem',
                            fontWeight: 800,
                            color: 'var(--color-text-main)',
                          }}
                        >
                          {currentResult.threshold || 0.5}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                          Binary boundary
                        </div>
                      </div>

                      <div>
                        <div
                          style={{
                            fontSize: '0.75rem',
                            color: 'var(--color-text-muted)',
                            fontWeight: 600,
                          }}
                        >
                          FL Model Version
                        </div>
                        <div
                          style={{
                            fontSize: '1rem',
                            fontWeight: 700,
                            color: 'var(--color-primary-blue)',
                            marginTop: '4px',
                          }}
                        >
                          {currentResult.model_version}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                          FedAvg checkpoint
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: SHAP Feature Attributions */}
                  <div className="card">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '16px',
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <BarChart3 size={20} color="var(--color-accent-teal)" />
                        <h4 style={{ fontSize: '1.1rem' }}>
                          Local SHAP Feature Attribution
                        </h4>
                      </div>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          color: 'var(--color-text-muted)',
                        }}
                      >
                        KernelExplainer (k=20 background)
                      </span>
                    </div>

                    <p className="text-sm" style={{ marginBottom: '16px' }}>
                      Positive SHAP contributions (red) elevate the calculated risk, while negative contributions (blue) moderate the risk score toward baseline.
                    </p>

                    {currentResult.shap_features &&
                    currentResult.shap_features.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {currentResult.shap_features.map((feat, idx) => {
                          const isPositive = feat.shap_value > 0
                          const maxAbs = Math.max(
                            ...currentResult.shap_features.map((f) =>
                              Math.abs(f.shap_value)
                            ),
                            0.05
                          )
                          const widthPct = Math.min(
                            100,
                            Math.round((Math.abs(feat.shap_value) / maxAbs) * 100)
                          )

                          return (
                            <div key={idx} className="shap-bar-container">
                              <div
                                className="shap-bar-label"
                                title={`${feat.feature} (val: ${feat.feature_value})`}
                              >
                                {feat.feature}
                              </div>
                              <div className="shap-bar-track">
                                <div
                                  className={
                                    isPositive
                                      ? 'shap-bar-fill-positive'
                                      : 'shap-bar-fill-negative'
                                  }
                                  style={{
                                    width: `${widthPct}%`,
                                    marginLeft: isPositive ? 'auto' : '0',
                                  }}
                                ></div>
                              </div>
                              <div
                                className="shap-bar-value"
                                style={{
                                  color: isPositive
                                    ? 'var(--color-danger)'
                                    : 'var(--color-primary-blue)',
                                }}
                              >
                                {feat.shap_value > 0 ? '+' : ''}
                                {feat.shap_value.toFixed(3)}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                        SHAP attribution vector unavailable for this instance.
                      </p>
                    )}
                  </div>

                  {/* Card 3: Generative AI Clinical Summary */}
                  <div className="card">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '14px',
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <Sparkles size={20} color="var(--color-accent-teal)" />
                        <h4 style={{ fontSize: '1.1rem' }}>
                          AI Synthesis Narrative
                        </h4>
                      </div>
                      <span
                        className="badge"
                        style={{
                          backgroundColor:
                            currentResult.genai_status === 'success'
                              ? 'rgba(42, 157, 143, 0.15)'
                              : 'rgba(245, 158, 11, 0.15)',
                          color:
                            currentResult.genai_status === 'success'
                              ? 'var(--color-accent-teal)'
                              : 'var(--color-warning)',
                          fontSize: '0.7rem',
                        }}
                      >
                        {currentResult.genai_status === 'success'
                          ? 'Google Gemini (gemini-3.5-flash-lite)'
                          : 'Deterministic Clinical Fallback'}
                      </span>
                    </div>

                    <div
                      style={{
                        padding: '16px',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'var(--color-light-neutral)',
                        border: '1px solid var(--color-border)',
                        fontSize: '0.9rem',
                        lineHeight: 1.6,
                        whiteSpace: 'pre-wrap',
                        color: 'var(--color-text-main)',
                      }}
                    >
                      {currentResult.genai_explanation ||
                        'No narrative explanation available.'}
                    </div>

                    <div
                      style={{
                        marginTop: '14px',
                        fontSize: '0.75rem',
                        color: 'var(--color-text-muted)',
                        fontStyle: 'italic',
                      }}
                    >
                      {currentResult.clinical_disclaimer}
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className="card text-center"
                  style={{
                    padding: '60px 24px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '380px',
                  }}
                >
                  <Activity
                    size={48}
                    color="var(--color-border)"
                    style={{ marginBottom: '16px' }}
                  />
                  <h3 style={{ marginBottom: '8px' }}>
                    Awaiting Clinical Form Submission
                  </h3>
                  <p
                    className="text-sm"
                    style={{ maxWidth: '360px', margin: '0 auto 20px auto' }}
                  >
                    Enter patient parameters on the left or click a preset to simulate inference, compute SHAP attribution, and generate a synthesized narrative report.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handlePreset(SAMPLE_ELEVATED)}
                      className="btn btn-sm btn-outline"
                    >
                      Load Elevated Risk Preset
                    </button>
                    <button
                      onClick={() => handlePreset(SAMPLE_LOW)}
                      className="btn btn-sm btn-outline"
                    >
                      Load Low Risk Preset
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Hospital History Table */}
        {activeTab === 'history' && (
          <div className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '18px',
              }}
            >
              <div>
                <h3 style={{ fontSize: '1.25rem' }}>Hospital Prediction Records</h3>
                <p className="text-sm">
                  Historical assessments generated at this authorized facility.
                </p>
              </div>
              <button
                onClick={fetchHistory}
                className="btn btn-outline btn-sm"
                disabled={isLoadingHistory}
              >
                <RefreshCw
                  size={14}
                  style={isLoadingHistory ? { animation: 'spin 1s linear infinite' } : {}}
                />
                Refresh
              </button>
            </div>

            {history.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '40px 20px',
                  color: 'var(--color-text-muted)',
                }}
              >
                <Clock size={36} style={{ marginBottom: '12px', opacity: 0.5 }} />
                <p>No historical predictions recorded yet for this facility.</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Report ID</th>
                      <th>Patient Reference</th>
                      <th>Classification</th>
                      <th>Model Probability</th>
                      <th>Model Checkpoint</th>
                      <th>Timestamp (UTC)</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((item) => (
                      <tr key={item.id}>
                        <td style={{ fontWeight: 600 }}>#{item.id}</td>
                        <td>{item.patient_identifier || 'Anonymous'}</td>
                        <td>
                          <span
                            className={`badge ${
                              item.predicted_class === 1
                                ? 'badge-elevated'
                                : 'badge-low'
                            }`}
                          >
                            {item.predicted_class === 1
                              ? 'Elevated Risk'
                              : 'Low Risk'}
                          </span>
                        </td>
                        <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>
                          {(item.prediction_probability * 100).toFixed(1)}%
                        </td>
                        <td>
                          <span className="badge badge-info">{item.model_version}</span>
                        </td>
                        <td style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                          {new Date(item.created_at).toLocaleString()}
                        </td>
                        <td>
                          <button
                            onClick={() => viewHistoricReport(item.id)}
                            className="btn btn-outline btn-sm"
                            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                          >
                            View Analysis
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
