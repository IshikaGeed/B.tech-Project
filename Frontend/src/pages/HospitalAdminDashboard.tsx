import React, { useState, useEffect } from 'react'
import {
  Building2,
  Users,
  Database,
  Cpu,
  PlusCircle,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  FileSpreadsheet,
} from 'lucide-react'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import type { Hospital, PatientRecord } from '../types'

export const HospitalAdminDashboard: React.FC = () => {
  const { user } = useAuth()
  const hospitalId = user?.hospital_id || 1

  const [hospital, setHospital] = useState<Hospital | null>(null)
  const [patients, setPatients] = useState<PatientRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  // Local Training Simulation State
  const [isTraining, setIsTraining] = useState(false)
  const [trainingResult, setTrainingResult] = useState<any | null>(null)

  // Add Patient Modal State
  const [showAddModal, setShowAddModal] = useState(false)
  const [isAddingPatient, setIsAddingPatient] = useState(false)
  const [newPatient, setNewPatient] = useState({
    patient_identifier: '',
    age: 50,
    sex: 'M',
    chest_pain_type: 'ASY',
    resting_bp: 130,
    cholesterol: 220,
    fasting_bs: 0,
    resting_ecg: 'Normal',
    max_hr: 150,
    exercise_angina: 'N',
    oldpeak: 1.0,
    st_slope: 'Flat',
    heart_disease: 0,
  })

  const loadHospitalData = async () => {
    setIsLoading(true)
    setErrorMsg(null)
    try {
      const [hospData, patientList] = await Promise.all([
        api.getHospitalDetail(hospitalId),
        api.getHospitalPatients(hospitalId),
      ])
      setHospital(hospData)
      setPatients(patientList)
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch hospital records.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadHospitalData()
  }, [hospitalId])

  const handleTriggerTraining = async () => {
    setIsTraining(true)
    setErrorMsg(null)
    setSuccessMsg(null)
    try {
      const res = await api.triggerLocalTraining(hospitalId)
      setTrainingResult(res)
      setSuccessMsg(res.message || 'Local training completed successfully.')
      loadHospitalData()
    } catch (err: any) {
      setErrorMsg(err.message || 'Local training initiation failed.')
    } finally {
      setIsTraining(false)
    }
  }

  const handlePatientInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target
    setNewPatient((prev) => ({
      ...prev,
      [name]:
        type === 'number'
          ? Number(value)
          : name === 'fasting_bs' || name === 'heart_disease'
          ? Number(value)
          : value,
    }))
  }

  const handleAddPatientSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsAddingPatient(true)
    setErrorMsg(null)

    const payload = {
      ...newPatient,
      patient_identifier:
        newPatient.patient_identifier.trim() ||
        `PT-${hospital?.code || 'HOSP'}-${Math.floor(1000 + Math.random() * 9000)}`,
    }

    try {
      await api.addHospitalPatient(hospitalId, payload)
      setSuccessMsg(`Patient record ${payload.patient_identifier} enrolled into on-premise dataset.`)
      setShowAddModal(false)
      loadHospitalData()
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to add patient record.')
    } finally {
      setIsAddingPatient(false)
    }
  }

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container">
        {/* Header */}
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
                backgroundColor: 'rgba(47, 107, 154, 0.12)',
                borderRadius: '9999px',
                color: 'var(--color-primary-blue)',
                fontSize: '0.8rem',
                fontWeight: 700,
                marginBottom: '8px',
              }}
            >
              <Building2 size={16} />
              Hospital Node Administration
            </div>
            <h1 style={{ fontSize: '2rem', marginBottom: '4px' }}>
              {hospital ? hospital.name : 'Hospital Node Management'}
            </h1>
            <p className="text-sm">
              Local clinical cohort governance and on-premise Federated Learning model fitting for institutional node ({hospital?.code || 'Loading...'}).
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setShowAddModal(true)}
              className="btn btn-sm btn-teal"
            >
              <PlusCircle size={16} />
              Enroll Patient Record
            </button>
            <button
              onClick={handleTriggerTraining}
              className="btn btn-sm btn-primary"
              disabled={isTraining}
            >
              <Cpu size={16} />
              {isTraining ? 'Training Local Weights...' : 'Initiate Local Training'}
            </button>
            <button
              onClick={loadHospitalData}
              className="btn btn-sm btn-outline"
              disabled={isLoading}
            >
              <RefreshCw
                size={16}
                style={isLoading ? { animation: 'spin 1s linear infinite' } : {}}
              />
            </button>
          </div>
        </div>

        {/* Administrator Profile & Hospital Affiliation Banner */}
        <div
          className="card"
          style={{
            marginBottom: '24px',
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
                color: 'var(--color-primary-blue)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid var(--color-primary-blue)',
              }}
            >
              <Building2 size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--color-text-main)' }}>
                {user?.full_name || 'Hospital Node Administrator'}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                {user?.email || 'hosp.admin@metrohealth.local'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span className="badge badge-info" style={{ padding: '6px 12px' }}>
              <Building2 size={13} />
              <span>Hospital Administrator</span>
            </span>
            <span className="badge badge-teal" style={{ padding: '6px 12px' }}>
              <Building2 size={13} />
              <span>{hospital?.name || user?.hospital_name || 'Metropolitan Health Network (HOSP_METRO)'}</span>
            </span>
          </div>
        </div>

        {/* Notifications */}
        {errorMsg && (
          <div
            style={{
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--color-danger-bg)',
              border: '1px solid var(--color-danger)',
              color: 'var(--color-danger)',
              fontSize: '0.9rem',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <AlertCircle size={18} />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div
            style={{
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--color-success-bg)',
              border: '1px solid var(--color-success)',
              color: 'var(--color-success)',
              fontSize: '0.9rem',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <CheckCircle2 size={18} />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Institutional Statistics */}
        <div className="grid grid-cols-4 gap-6" style={{ marginBottom: '28px' }}>
          <div className="card">
            <div className="flex items-center gap-3" style={{ marginBottom: '10px' }}>
              <div
                style={{
                  backgroundColor: 'rgba(47, 107, 154, 0.12)',
                  color: 'var(--color-primary-blue)',
                  padding: '8px',
                  borderRadius: '8px',
                }}
              >
                <Database size={20} />
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                Enrolled Cohort
              </div>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800 }}>
              {hospital?.patient_count ?? patients.length}
            </div>
            <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
              On-premise isolated records
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-3" style={{ marginBottom: '10px' }}>
              <div
                style={{
                  backgroundColor: 'rgba(42, 157, 143, 0.12)',
                  color: 'var(--color-accent-teal)',
                  padding: '8px',
                  borderRadius: '8px',
                }}
              >
                <Users size={20} />
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                Authorized Staff
              </div>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800 }}>
              {hospital?.active_doctors_count ?? 1}
            </div>
            <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
              Cardiologists &amp; clinicians
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-3" style={{ marginBottom: '10px' }}>
              <div
                style={{
                  backgroundColor: 'rgba(20, 45, 78, 0.12)',
                  color: 'var(--color-primary-navy)',
                  padding: '8px',
                  borderRadius: '8px',
                }}
              >
                <Cpu size={20} />
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                FL Submissions
              </div>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800 }}>
              {hospital?.fl_submissions_count ?? 20}
            </div>
            <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
              Historical round updates
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-3" style={{ marginBottom: '10px' }}>
              <div
                style={{
                  backgroundColor: 'rgba(16, 185, 129, 0.12)',
                  color: 'var(--color-success)',
                  padding: '8px',
                  borderRadius: '8px',
                }}
              >
                <ShieldCheck size={20} />
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                Privacy Status
              </div>
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-success)', marginTop: '4px' }}>
              Isolated On-Premise
            </div>
            <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
              No raw data transmitted
            </div>
          </div>
        </div>

        {/* Local FL Training Information Card (if executed) */}
        {trainingResult && (
          <div
            className="card"
            style={{
              marginBottom: '28px',
              borderLeft: '4px solid var(--color-accent-teal)',
              backgroundColor: 'var(--color-card-bg)',
            }}
          >
            <div className="flex items-center gap-2" style={{ marginBottom: '12px' }}>
              <Cpu size={20} color="var(--color-accent-teal)" />
              <h3 style={{ fontSize: '1.15rem' }}>Local Model Training Output</h3>
            </div>
            <p className="text-sm" style={{ marginBottom: '14px' }}>
              {trainingResult.message}
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '12px',
                padding: '12px 16px',
                backgroundColor: 'var(--color-light-neutral)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
              }}
            >
              <div>
                <strong>Local Sample Count:</strong> {trainingResult.sample_count}
              </div>
              <div>
                <strong>Local Epochs:</strong> {trainingResult.local_epochs}
              </div>
              <div>
                <strong>Training Loss:</strong> {trainingResult.training_loss}
              </div>
              <div>
                <strong>Training Accuracy:</strong>{' '}
                {(trainingResult.training_accuracy * 100).toFixed(2)}%
              </div>
            </div>
          </div>
        )}

        {/* Patient Records Table */}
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
              <FileSpreadsheet size={20} color="var(--color-primary-blue)" />
              <h3 style={{ fontSize: '1.25rem' }}>On-Premise Patient Records</h3>
            </div>
            <span className="badge badge-info text-xs">
              Strict Hospital Isolation ({hospital?.code || 'LOCAL'})
            </span>
          </div>

          <p className="text-sm" style={{ marginBottom: '16px' }}>
            The patient data below is stored securely in this institution&apos;s isolated partition. During federated learning rounds, only mathematical weight deltas computed over this cohort are submitted for central aggregation.
          </p>

          {patients.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '40px 20px',
                color: 'var(--color-text-muted)',
              }}
            >
              <Database size={36} style={{ marginBottom: '12px', opacity: 0.5 }} />
              <p>No patient records registered yet in this hospital database.</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="btn btn-teal btn-sm"
                style={{ marginTop: '12px' }}
              >
                Enroll First Patient
              </button>
            </div>
          ) : (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Patient Identifier</th>
                    <th>Age / Sex</th>
                    <th>Chest Pain</th>
                    <th>Resting BP</th>
                    <th>Cholesterol</th>
                    <th>Fasting BS</th>
                    <th>Resting ECG</th>
                    <th>Max HR</th>
                    <th>Angina</th>
                    <th>ST Slope</th>
                    <th>Ground Truth</th>
                    <th>Enrolled (UTC)</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map((pt) => (
                    <tr key={pt.id}>
                      <td style={{ fontWeight: 600 }}>{pt.patient_identifier}</td>
                      <td>
                        {pt.age} yrs / {pt.sex}
                      </td>
                      <td>
                        <span className="badge badge-info">{pt.chest_pain_type}</span>
                      </td>
                      <td>{pt.resting_bp} mm Hg</td>
                      <td>{pt.cholesterol} mg/dl</td>
                      <td>{pt.fasting_bs === 1 ? '>120' : 'Normal'}</td>
                      <td>{pt.resting_ecg}</td>
                      <td>{pt.max_hr} bpm</td>
                      <td>{pt.exercise_angina === 'Y' ? 'Yes' : 'No'}</td>
                      <td>{pt.st_slope}</td>
                      <td>
                        {pt.heart_disease !== null && pt.heart_disease !== undefined ? (
                          <span
                            className={`badge ${
                              pt.heart_disease === 1 ? 'badge-elevated' : 'badge-low'
                            }`}
                          >
                            {pt.heart_disease === 1 ? 'Disease (1)' : 'Normal (0)'}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--color-text-muted)' }}>-</span>
                        )}
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                        {new Date(pt.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal: Enroll New Patient */}
        {showAddModal && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 100,
              padding: '20px',
            }}
          >
            <div
              className="card"
              style={{
                maxWidth: '600px',
                width: '100%',
                maxHeight: '90vh',
                overflowY: 'auto',
                padding: '30px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '18px',
                  paddingBottom: '12px',
                  borderBottom: '1px solid var(--color-border)',
                }}
              >
                <h3>Enroll Patient into Local Cohort</h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="btn btn-outline btn-sm"
                  style={{ borderRadius: '50%', width: '32px', height: '32px', padding: 0 }}
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleAddPatientSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="patient_identifier">
                    Patient Reference Code (Optional)
                  </label>
                  <input
                    id="patient_identifier"
                    name="patient_identifier"
                    type="text"
                    className="form-input"
                    placeholder="e.g. PAT-METRO-0912"
                    value={newPatient.patient_identifier}
                    onChange={handlePatientInputChange}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label" htmlFor="add_age">
                      Age
                    </label>
                    <input
                      id="add_age"
                      name="age"
                      type="number"
                      min={18}
                      max={100}
                      className="form-input"
                      value={newPatient.age}
                      onChange={handlePatientInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="add_sex">
                      Sex
                    </label>
                    <select
                      id="add_sex"
                      name="sex"
                      className="form-select"
                      value={newPatient.sex}
                      onChange={handlePatientInputChange}
                    >
                      <option value="M">Male (M)</option>
                      <option value="F">Female (F)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label" htmlFor="add_chest_pain_type">
                      Chest Pain Type
                    </label>
                    <select
                      id="add_chest_pain_type"
                      name="chest_pain_type"
                      className="form-select"
                      value={newPatient.chest_pain_type}
                      onChange={handlePatientInputChange}
                    >
                      <option value="ASY">ASY (Asymptomatic)</option>
                      <option value="ATA">ATA (Atypical Angina)</option>
                      <option value="NAP">NAP (Non-Anginal Pain)</option>
                      <option value="TA">TA (Typical Angina)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="add_resting_bp">
                      Resting BP (mm Hg)
                    </label>
                    <input
                      id="add_resting_bp"
                      name="resting_bp"
                      type="number"
                      className="form-input"
                      value={newPatient.resting_bp}
                      onChange={handlePatientInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label" htmlFor="add_cholesterol">
                      Serum Cholesterol
                    </label>
                    <input
                      id="add_cholesterol"
                      name="cholesterol"
                      type="number"
                      className="form-input"
                      value={newPatient.cholesterol}
                      onChange={handlePatientInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="add_fasting_bs">
                      Fasting Blood Sugar
                    </label>
                    <select
                      id="add_fasting_bs"
                      name="fasting_bs"
                      className="form-select"
                      value={newPatient.fasting_bs}
                      onChange={handlePatientInputChange}
                    >
                      <option value={0}>&le; 120 mg/dl (0)</option>
                      <option value={1}>&gt; 120 mg/dl (1)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label" htmlFor="add_resting_ecg">
                      Resting ECG
                    </label>
                    <select
                      id="add_resting_ecg"
                      name="resting_ecg"
                      className="form-select"
                      value={newPatient.resting_ecg}
                      onChange={handlePatientInputChange}
                    >
                      <option value="Normal">Normal</option>
                      <option value="LVH">LVH</option>
                      <option value="ST">ST</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="add_max_hr">
                      Max HR (bpm)
                    </label>
                    <input
                      id="add_max_hr"
                      name="max_hr"
                      type="number"
                      className="form-input"
                      value={newPatient.max_hr}
                      onChange={handlePatientInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="form-group">
                    <label className="form-label" htmlFor="add_exercise_angina">
                      Exercise Angina
                    </label>
                    <select
                      id="add_exercise_angina"
                      name="exercise_angina"
                      className="form-select"
                      value={newPatient.exercise_angina}
                      onChange={handlePatientInputChange}
                    >
                      <option value="N">No (N)</option>
                      <option value="Y">Yes (Y)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="add_oldpeak">
                      Oldpeak
                    </label>
                    <input
                      id="add_oldpeak"
                      name="oldpeak"
                      type="number"
                      step="0.1"
                      className="form-input"
                      value={newPatient.oldpeak}
                      onChange={handlePatientInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="add_st_slope">
                      ST Slope
                    </label>
                    <select
                      id="add_st_slope"
                      name="st_slope"
                      className="form-select"
                      value={newPatient.st_slope}
                      onChange={handlePatientInputChange}
                    >
                      <option value="Up">Up</option>
                      <option value="Flat">Flat</option>
                      <option value="Down">Down</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="add_heart_disease">
                    Ground-Truth Outcome (for local FL training supervision)
                  </label>
                  <select
                    id="add_heart_disease"
                    name="heart_disease"
                    className="form-select"
                    value={newPatient.heart_disease}
                    onChange={handlePatientInputChange}
                  >
                    <option value={0}>0: Normal / No Heart Disease</option>
                    <option value={1}>1: Heart Disease Present</option>
                  </select>
                </div>

                <div className="flex justify-end gap-3" style={{ marginTop: '20px' }}>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="btn btn-outline"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-teal"
                    disabled={isAddingPatient}
                  >
                    {isAddingPatient ? 'Saving On-Premise...' : 'Enroll Patient Record'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
