import React, { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { Shield, Lock, Mail, AlertCircle, ArrowRight, UserCheck, Stethoscope, Building2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showDemo, setShowDemo] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const user = await login(email, password)
      const from = (location.state as any)?.from?.pathname
      if (from) {
        navigate(from, { replace: true })
      } else {
        if (user.role === 'doctor') navigate('/doctor', { replace: true })
        else if (user.role === 'hospital_admin') navigate('/hospital-admin', { replace: true })
        else if (user.role === 'system_admin') navigate('/admin', { replace: true })
        else navigate('/', { replace: true })
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify credentials.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const fillCredentials = (roleEmail: string, rolePass: string) => {
    setEmail(roleEmail)
    setPassword(rolePass)
    setError(null)
  }

  return (
    <div style={{ padding: '60px 0' }}>
      <div className="container" style={{ maxWidth: '500px' }}>
        <div className="card" style={{ padding: '36px' }}>
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '12px',
              backgroundColor: 'var(--color-pill-bg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px auto',
              color: 'var(--color-primary-blue)',
            }}>
              <Shield size={28} />
            </div>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '8px' }}>Portal Sign In</h2>
            <p className="text-sm">
              Secure role-based access for healthcare clinicians and administrators.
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

            <div className="form-group" style={{ marginBottom: '24px' }}>
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="password"
                  type="password"
                  className="form-input"
                  style={{ paddingLeft: '38px' }}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <Lock size={18} color="var(--color-text-muted)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', fontSize: '1rem' }}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Authenticating Session...' : 'Sign In to Workspace'}
              <ArrowRight size={18} />
            </button>
          </form>

          {/* New User Registration Link */}
          <div style={{
            marginTop: '24px',
            paddingTop: '20px',
            borderTop: '1px solid var(--color-border)',
            textAlign: 'center',
            fontSize: '0.9rem',
          }}>
            <span style={{ color: 'var(--color-text-muted)' }}>New to the portal? </span>
            <Link to="/signup" style={{ color: 'var(--color-accent-teal)', fontWeight: 600, textDecoration: 'none' }}>
              Create an Account / Register
            </Link>
          </div>

          {/* Quick Credential Presets toggle */}
          <div style={{ marginTop: '16px', textAlign: 'center' }}>
            <button
              type="button"
              onClick={() => setShowDemo(!showDemo)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-text-muted)',
                fontSize: '0.75rem',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              {showDemo ? 'Hide Quick Demo Accounts' : 'Need Quick Demo Accounts?'}
            </button>

            {showDemo && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
                <button
                  type="button"
                  onClick={() => fillCredentials('doctor@metrohealth.local', 'DoctorPass_2026!')}
                  className="btn btn-outline btn-sm"
                  style={{ width: '100%', justifyContent: 'flex-start', padding: '8px 12px' }}
                >
                  <Stethoscope size={16} color="var(--color-accent-teal)" />
                  <div style={{ textAlign: 'left', flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.825rem' }}>Doctor / Clinician</div>
                    <div style={{ fontSize: '0.725rem', color: 'var(--color-text-muted)' }}>doctor@metrohealth.local</div>
                  </div>
                  <span className="badge badge-teal" style={{ fontSize: '0.65rem' }}>Fill</span>
                </button>

                <button
                  type="button"
                  onClick={() => fillCredentials('hosp.admin@metrohealth.local', 'HospAdminPass_2026!')}
                  className="btn btn-outline btn-sm"
                  style={{ width: '100%', justifyContent: 'flex-start', padding: '8px 12px' }}
                >
                  <Building2 size={16} color="var(--color-primary-blue)" />
                  <div style={{ textAlign: 'left', flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.825rem' }}>Hospital Admin</div>
                    <div style={{ fontSize: '0.725rem', color: 'var(--color-text-muted)' }}>hosp.admin@metrohealth.local</div>
                  </div>
                  <span className="badge badge-info" style={{ fontSize: '0.65rem' }}>Fill</span>
                </button>

                <button
                  type="button"
                  onClick={() => fillCredentials('admin@healthcare-fl.local', 'SystemAdminPass_2026!')}
                  className="btn btn-outline btn-sm"
                  style={{ width: '100%', justifyContent: 'flex-start', padding: '8px 12px' }}
                >
                  <UserCheck size={16} color="var(--color-primary-blue)" />
                  <div style={{ textAlign: 'left', flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.825rem' }}>System Administrator</div>
                    <div style={{ fontSize: '0.725rem', color: 'var(--color-text-muted)' }}>admin@healthcare-fl.local</div>
                  </div>
                  <span className="badge badge-info" style={{ fontSize: '0.65rem' }}>Fill</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
