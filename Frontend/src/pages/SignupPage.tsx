import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { UserPlus, Lock, Mail, User, Building2, AlertCircle, ArrowRight, Stethoscope } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { api } from '../api/client'

export const SignupPage: React.FC = () => {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState<'doctor' | 'hospital_admin'>('doctor')
  const [hospitalId, setHospitalId] = useState<number | ''>(1)
  const [hospitals, setHospitals] = useState<{ id: number; name: string; code: string; location?: string }[]>([
    { id: 1, name: 'Metropolitan Health Network', code: 'HOSP_METRO' },
    { id: 2, name: 'St. Jude Cardiac Center', code: 'HOSP_STJUDE' },
    { id: 3, name: 'Apex Cardiac Research Center', code: 'HOSP_APEX' },
  ])
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { register } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    let isMounted = true
    api.getRegistrationHospitals()
      .then(data => {
        if (isMounted && data && data.length > 0) {
          setHospitals(data)
          setHospitalId(prev => (prev === '' ? data[0].id : prev))
        }
      })
      .catch(() => {
        // Fallback default list if backend endpoint is temporarily unavailable
        if (isMounted) {
          setHospitals([
            { id: 1, name: 'Metropolitan Health Network', code: 'HOSP_METRO' },
            { id: 2, name: 'St. Jude Cardiac Center', code: 'HOSP_STJUDE' },
            { id: 3, name: 'Apex Cardiac Research Center', code: 'HOSP_APEX' },
          ])
          setHospitalId(prev => (prev === '' ? 1 : prev))
        }
      })
    return () => {
      isMounted = false
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setIsSubmitting(true)

    try {
      const user = await register({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
        role,
        hospital_id: hospitalId ? Number(hospitalId) : 1,
      })

      if (user.role === 'doctor') {
        navigate('/doctor', { replace: true })
      } else if (user.role === 'hospital_admin') {
        navigate('/hospital-admin', { replace: true })
      } else {
        navigate('/', { replace: true })
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please check details and try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div style={{ padding: '60px 0' }}>
      <div className="container" style={{ maxWidth: '520px' }}>
        <div className="card" style={{ padding: '36px' }}>
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '12px',
              backgroundColor: 'var(--color-pill-bg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px auto',
              color: 'var(--color-accent-teal)',
            }}>
              <UserPlus size={28} />
            </div>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '8px' }}>Create an Account</h2>
            <p className="text-sm">
              Register as a healthcare professional to access collaborative analytics.
            </p>
          </div>

          {error && (
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              padding: '12px 14px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--color-danger-bg)',
              border: '1px solid var(--color-danger)',
              color: 'var(--color-danger)',
              fontSize: '0.85rem',
              marginBottom: '20px',
            }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="fullName">
                Full Name
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="fullName"
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '38px' }}
                  placeholder="e.g. Dr. Sarah Jenkins"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <User size={18} color="var(--color-text-muted)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Institutional Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="email"
                  type="email"
                  className="form-input"
                  style={{ paddingLeft: '38px' }}
                  placeholder="name@hospital.local"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Mail size={18} color="var(--color-text-muted)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
              </div>
            </div>

            {/* Professional Role Selection */}
            <div className="form-group">
              <label className="form-label">
                Professional Role
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('doctor')}
                  className="btn btn-sm"
                  style={{
                    backgroundColor: role === 'doctor' ? 'var(--color-btn-primary-bg)' : 'transparent',
                    color: role === 'doctor' ? 'var(--color-btn-primary-text)' : 'var(--color-text-main)',
                    border: '1px solid',
                    borderColor: role === 'doctor' ? 'var(--color-btn-primary-bg)' : 'var(--color-border)',
                    padding: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    fontWeight: 600,
                  }}
                >
                  <Stethoscope size={16} />
                  <span>Clinician / Doctor</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('hospital_admin')}
                  className="btn btn-sm"
                  style={{
                    backgroundColor: role === 'hospital_admin' ? 'var(--color-btn-primary-bg)' : 'transparent',
                    color: role === 'hospital_admin' ? 'var(--color-btn-primary-text)' : 'var(--color-text-main)',
                    border: '1px solid',
                    borderColor: role === 'hospital_admin' ? 'var(--color-btn-primary-bg)' : 'var(--color-border)',
                    padding: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    fontWeight: 600,
                  }}
                >
                  <Building2 size={16} />
                  <span>Hospital Admin</span>
                </button>
              </div>
            </div>

            {/* Affiliated Hospital Institution - ALWAYS VISIBLE for both Doctor and Hospital Admin */}
            <div className="form-group">
              <label className="form-label" htmlFor="hospital">
                Affiliated Hospital Institution
              </label>
              <div style={{ position: 'relative' }}>
                <select
                  id="hospital"
                  className="form-select"
                  style={{ paddingLeft: '38px' }}
                  value={hospitalId}
                  onChange={(e) => setHospitalId(e.target.value ? Number(e.target.value) : '')}
                  required
                >
                  {hospitals.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.code})
                    </option>
                  ))}
                </select>
                <Building2 size={18} color="var(--color-text-muted)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                Select your assigned healthcare facility for collaborative analytics and patient record scope.
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 form-group">
              <div>
                <label className="form-label" htmlFor="password">
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="password"
                    type="password"
                    className="form-input"
                    style={{ paddingLeft: '38px' }}
                    placeholder="Min 6 chars"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <Lock size={18} color="var(--color-text-muted)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                </div>
              </div>

              <div>
                <label className="form-label" htmlFor="confirmPassword">
                  Confirm Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="confirmPassword"
                    type="password"
                    className="form-input"
                    style={{ paddingLeft: '38px' }}
                    placeholder="Repeat password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  <Lock size={18} color="var(--color-text-muted)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', fontSize: '1rem', marginTop: '8px' }}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Registering Account...' : 'Complete Registration'}
              <ArrowRight size={18} />
            </button>
          </form>

          <div style={{
            marginTop: '24px',
            paddingTop: '20px',
            borderTop: '1px solid var(--color-border)',
            textAlign: 'center',
            fontSize: '0.9rem',
          }}>
            <span style={{ color: 'var(--color-text-muted)' }}>Already registered? </span>
            <Link to="/login" style={{ color: 'var(--color-primary-blue)', fontWeight: 600, textDecoration: 'none' }}>
              Sign In to Portal
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
