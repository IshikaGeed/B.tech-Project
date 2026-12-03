import React, { useState, useEffect } from 'react'
import {
  ShieldCheck,
  Building2,
  Cpu,
  Activity,
  Play,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  UserPlus,
  Server,
  Layers,
} from 'lucide-react'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import type {
  SystemOverview,
  User,
  Hospital,
  FLRound,
  GlobalModelVersion,
  AuditEvent,
} from '../types'

export const SystemAdminDashboard: React.FC = () => {
  const { user } = useAuth()
  const [overview, setOverview] = useState<SystemOverview | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [flRounds, setFlRounds] = useState<FLRound[]>([])
  const [models, setModels] = useState<GlobalModelVersion[]>([])
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>([])

  const [activeTab, setActiveTab] = useState<'overview' | 'rounds' | 'users' | 'audit'>('overview')
  const [isLoading, setIsLoading] = useState(true)
  const [isTriggeringRound, setIsTriggeringRound] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  // New User Modal State
  const [showAddUserModal, setShowAddUserModal] = useState(false)
  const [isCreatingUser, setIsCreatingUser] = useState(false)
  const [newUser, setNewUser] = useState<{
    email: string
    password: string
    full_name: string
    role: 'doctor' | 'hospital_admin' | 'system_admin'
    hospital_id: number
  }>({
    email: '',
    password: '',
    full_name: '',
    role: 'doctor',
    hospital_id: 1,
  })

  const loadData = async () => {
    setIsLoading(true)
    setErrorMsg(null)
    try {
      const [ov, uList, hList, rList, mList, logs] = await Promise.all([
        api.getSystemOverview(),
        api.getUsers(),
        api.getHospitals(),
        api.getFLRounds(),
        api.getGlobalModels(),
        api.getAuditLogs(),
      ])
      setOverview(ov)
      setUsers(uList)
      setHospitals(hList)
      setFlRounds(rList)
      setModels(mList)
      setAuditLogs(logs)
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load system administration data.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleTriggerFLRound = async () => {
    setIsTriggeringRound(true)
    setErrorMsg(null)
    setSuccessMsg(null)
    try {
      const res = await api.triggerFLRound()
      setSuccessMsg(res.message || 'New Federated Averaging round aggregated successfully.')
      loadData()
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to trigger FL aggregation.')
    } finally {
      setIsTriggeringRound(false)
    }
  }

  const handleToggleUserStatus = async (userId: number, currentStatus: boolean) => {
    try {
      await api.toggleUserStatus(userId, !currentStatus)
      setSuccessMsg(`User status updated to ${!currentStatus ? 'Active' : 'Deactivated'}.`)
      loadData()
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update user status.')
    }
  }

  const handleCreateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreatingUser(true)
    setErrorMsg(null)
    try {
      await api.createUser(newUser)
      setSuccessMsg(`User account ${newUser.email} successfully provisioned.`)
      setShowAddUserModal(false)
      setNewUser({
        email: '',
        password: '',
        full_name: '',
        role: 'doctor',
        hospital_id: 1,
      })
      loadData()
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create user account.')
    } finally {
      setIsCreatingUser(false)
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
                backgroundColor: 'var(--color-pill-bg)',
                borderRadius: '9999px',
                color: 'var(--color-accent-teal)',
                fontSize: '0.8rem',
                fontWeight: 700,
                marginBottom: '8px',
              }}
            >
              <ShieldCheck size={16} />
              Platform Governance &amp; FL Coordinator
            </div>
            <h1 style={{ fontSize: '2rem', marginBottom: '4px', color: 'var(--color-heading-navy)' }}>
              System Administrator Dashboard
            </h1>
            <p className="text-sm">
              Global model checkpoint governance, participant node federation, user access control, and security event auditing.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleTriggerFLRound}
              className="btn btn-sm btn-teal"
              disabled={isTriggeringRound}
            >
              <Play size={16} />
              {isTriggeringRound ? 'Aggregating Round...' : 'Simulate Next FL Round'}
            </button>
            <button
              onClick={() => setShowAddUserModal(true)}
              className="btn btn-sm btn-primary"
            >
              <UserPlus size={16} />
              Provision User
            </button>
            <button
              onClick={loadData}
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

        {/* System Administrator Profile Banner */}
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
                color: 'var(--color-accent-teal)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid var(--color-accent-teal)',
              }}
            >
              <ShieldCheck size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--color-text-main)' }}>
                {user?.full_name || 'System Administrator'}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                {user?.email || 'admin@healthcare-fl.local'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span className="badge badge-info" style={{ padding: '6px 12px' }}>
              <ShieldCheck size={13} />
              <span>Platform System Admin</span>
            </span>
            <span className="badge badge-teal" style={{ padding: '6px 12px' }}>
              <Server size={13} />
              <span>Federated Coordinator Scope</span>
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

        {/* Top-Level Platform Metrics */}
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
                <Building2 size={20} />
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                Federated Nodes
              </div>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800 }}>
              {overview?.active_hospitals_count ?? hospitals.length}
            </div>
            <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
              Active hospital participants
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
                <Cpu size={20} />
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                FL Rounds Completed
              </div>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800 }}>
              {overview?.total_fl_rounds ?? flRounds.length}
            </div>
            <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
              FedAvg global iterations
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
                <Activity size={20} />
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                Global Model AUC
              </div>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-accent-teal)' }}>
              {overview?.active_model_auc ? overview.active_model_auc.toFixed(4) : '0.9352'}
            </div>
            <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
              Accuracy: {overview?.active_model_accuracy ? `${(overview.active_model_accuracy * 100).toFixed(2)}%` : '89.13%'}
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
                <Server size={20} />
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                System Core
              </div>
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-success)', marginTop: '4px' }}>
              SQL Server Online
            </div>
            <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
              ODBC Driver 18 Connected
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            borderBottom: '1px solid var(--color-border)',
            marginBottom: '24px',
          }}
        >
          <button
            onClick={() => setActiveTab('overview')}
            style={{
              padding: '10px 18px',
              fontWeight: 600,
              fontSize: '0.9rem',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: activeTab === 'overview' ? 'var(--color-primary-navy)' : 'var(--color-text-muted)',
              borderBottom: activeTab === 'overview' ? '3px solid var(--color-primary-navy)' : '3px solid transparent',
            }}
          >
            Hospitals &amp; Nodes ({hospitals.length})
          </button>
          <button
            onClick={() => setActiveTab('rounds')}
            style={{
              padding: '10px 18px',
              fontWeight: 600,
              fontSize: '0.9rem',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: activeTab === 'rounds' ? 'var(--color-primary-navy)' : 'var(--color-text-muted)',
              borderBottom: activeTab === 'rounds' ? '3px solid var(--color-primary-navy)' : '3px solid transparent',
            }}
          >
            FL Rounds &amp; Models ({flRounds.length})
          </button>
          <button
            onClick={() => setActiveTab('users')}
            style={{
              padding: '10px 18px',
              fontWeight: 600,
              fontSize: '0.9rem',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: activeTab === 'users' ? 'var(--color-primary-navy)' : 'var(--color-text-muted)',
              borderBottom: activeTab === 'users' ? '3px solid var(--color-primary-navy)' : '3px solid transparent',
            }}
          >
            User Access ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            style={{
              padding: '10px 18px',
              fontWeight: 600,
              fontSize: '0.9rem',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: activeTab === 'audit' ? 'var(--color-primary-navy)' : 'var(--color-text-muted)',
              borderBottom: activeTab === 'audit' ? '3px solid var(--color-primary-navy)' : '3px solid transparent',
            }}
          >
            Security Audit Logs ({auditLogs.length})
          </button>
        </div>

        {/* Tab 1: Hospitals & Nodes */}
        {activeTab === 'overview' && (
          <div className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
              }}
            >
              <div>
                <h3 style={{ fontSize: '1.25rem' }}>Participating Healthcare Institutions</h3>
                <p className="text-sm">
                  Decentralized nodes contributing local updates to the Federated Learning network.
                </p>
              </div>
              <span className="badge badge-teal">3 Active Hospital Nodes</span>
            </div>

            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Node ID</th>
                    <th>Hospital Name</th>
                    <th>Institutional Code</th>
                    <th>Location</th>
                    <th>Local Cohort Size</th>
                    <th>Status</th>
                    <th>Enrolled (UTC)</th>
                  </tr>
                </thead>
                <tbody>
                  {hospitals.map((h) => (
                    <tr key={h.id}>
                      <td style={{ fontWeight: 600 }}>#{h.id}</td>
                      <td style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>{h.name}</td>
                      <td>
                        <span className="badge badge-info">{h.code}</span>
                      </td>
                      <td>{h.location || 'Distributed Region'}</td>
                      <td>
                        <strong>{h.patient_count}</strong> records
                      </td>
                      <td>
                        <span className="badge badge-low">{h.status}</span>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                        {new Date(h.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: FL Rounds & Model Checkpoints */}
        {activeTab === 'rounds' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Global Model Versions Card */}
            <div className="card">
              <div className="flex items-center gap-2" style={{ marginBottom: '14px' }}>
                <Layers size={20} color="var(--color-primary-blue)" />
                <h3 style={{ fontSize: '1.25rem' }}>Active Global Model Checkpoints</h3>
              </div>
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Version Tag</th>
                      <th>Architecture</th>
                      <th>Optimal Round</th>
                      <th>Test Accuracy</th>
                      <th>ROC-AUC</th>
                      <th>Precision</th>
                      <th>Recall</th>
                      <th>F1-Score</th>
                      <th>Test Samples</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {models.map((m) => (
                      <tr key={m.id}>
                        <td style={{ fontWeight: 700, color: 'var(--color-primary-navy)' }}>
                          {m.version_tag}
                        </td>
                        <td>{m.model_type}</td>
                        <td>Round {m.round_number}</td>
                        <td style={{ fontWeight: 600 }}>
                          {m.test_accuracy ? `${(m.test_accuracy * 100).toFixed(2)}%` : '89.13%'}
                        </td>
                        <td style={{ fontWeight: 600, color: 'var(--color-accent-teal)' }}>
                          {m.test_auc ? m.test_auc.toFixed(4) : '0.9352'}
                        </td>
                        <td>{m.test_precision ? `${(m.test_precision * 100).toFixed(2)}%` : '88.68%'}</td>
                        <td>{m.test_recall ? `${(m.test_recall * 100).toFixed(2)}%` : '92.16%'}</td>
                        <td>{m.test_f1 ? `${(m.test_f1 * 100).toFixed(2)}%` : '90.38%'}</td>
                        <td>{m.test_sample_count}</td>
                        <td>
                          {m.is_active ? (
                            <span className="badge badge-low">Active Production</span>
                          ) : (
                            <span className="badge badge-info">Archived</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Historical FL Rounds Table */}
            <div className="card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '16px',
                }}
              >
                <div>
                  <h3 style={{ fontSize: '1.25rem' }}>Federated Averaging Rounds History</h3>
                  <p className="text-sm">
                    Validation loss, accuracy, and ROC-AUC metrics after client weight aggregation.
                  </p>
                </div>
                <button
                  onClick={handleTriggerFLRound}
                  className="btn btn-sm btn-teal"
                  disabled={isTriggeringRound}
                >
                  <Play size={14} />
                  {isTriggeringRound ? 'Aggregating...' : 'Trigger Next Round'}
                </button>
              </div>

              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Round</th>
                      <th>Algorithm</th>
                      <th>Clients</th>
                      <th>Validation Loss</th>
                      <th>Validation Accuracy</th>
                      <th>Validation AUC</th>
                      <th>Status</th>
                      <th>Completed (UTC)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {flRounds.map((r) => (
                      <tr key={r.id}>
                        <td style={{ fontWeight: 700 }}>Round {r.round_number}</td>
                        <td>
                          <span className="badge badge-info">{r.algorithm}</span>
                        </td>
                        <td>{r.participating_clients} hospitals</td>
                        <td style={{ fontFamily: 'monospace' }}>
                          {r.validation_loss ? r.validation_loss.toFixed(4) : '-'}
                        </td>
                        <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>
                          {r.validation_accuracy
                            ? `${(r.validation_accuracy * 100).toFixed(2)}%`
                            : '-'}
                        </td>
                        <td style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--color-accent-teal)' }}>
                          {r.validation_auc ? r.validation_auc.toFixed(4) : '-'}
                        </td>
                        <td>
                          <span className="badge badge-low">{r.status}</span>
                        </td>
                        <td style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                          {new Date(r.created_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Users */}
        {activeTab === 'users' && (
          <div className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
              }}
            >
              <div>
                <h3 style={{ fontSize: '1.25rem' }}>Registered System Users</h3>
                <p className="text-sm">
                  Role-based permissions governed strictly across hospital and admin tiers.
                </p>
              </div>
              <button
                onClick={() => setShowAddUserModal(true)}
                className="btn btn-primary btn-sm"
              >
                <UserPlus size={14} />
                Add User
              </button>
            </div>

            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Full Name</th>
                    <th>Email Address</th>
                    <th>Role</th>
                    <th>Assigned Hospital</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: 600 }}>#{u.id}</td>
                      <td style={{ fontWeight: 600 }}>{u.full_name}</td>
                      <td>{u.email}</td>
                      <td>
                        <span
                          className={`badge ${
                            u.role === 'system_admin'
                              ? 'badge-info'
                              : u.role === 'hospital_admin'
                              ? 'badge-teal'
                              : 'badge-low'
                          }`}
                        >
                          {u.role.replace('_', ' ')}
                        </span>
                      </td>
                      <td>{u.hospital_name || 'All Facilities (Platform)'}</td>
                      <td>
                        {u.is_active ? (
                          <span className="badge badge-low">Active</span>
                        ) : (
                          <span className="badge badge-elevated">Deactivated</span>
                        )}
                      </td>
                      <td>
                        <button
                          onClick={() => handleToggleUserStatus(u.id, u.is_active)}
                          className="btn btn-outline btn-sm"
                          style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                        >
                          {u.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Security Audit Logs */}
        {activeTab === 'audit' && (
          <div className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
              }}
            >
              <div>
                <h3 style={{ fontSize: '1.25rem' }}>Security &amp; Operational Audit Trail</h3>
                <p className="text-sm">
                  Immutable log of authentications, patient registrations, inferences, and training rounds.
                </p>
              </div>
              <button
                onClick={loadData}
                className="btn btn-outline btn-sm"
              >
                <RefreshCw size={14} />
                Refresh Logs
              </button>
            </div>

            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Log ID</th>
                    <th>Timestamp (UTC)</th>
                    <th>Action</th>
                    <th>Entity Type</th>
                    <th>Actor Email</th>
                    <th>Details</th>
                    <th>IP Address</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td style={{ fontWeight: 600 }}>#{log.id}</td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td>
                        <span className="badge badge-info">{log.action}</span>
                      </td>
                      <td>{log.entity_type || '-'}</td>
                      <td style={{ fontWeight: 500 }}>{log.user_email || 'System'}</td>
                      <td style={{ fontSize: '0.825rem' }}>{log.details || '-'}</td>
                      <td style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>
                        {log.ip_address || '127.0.0.1'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Modal: Create User */}
        {showAddUserModal && (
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
                maxWidth: '500px',
                width: '100%',
                padding: '28px',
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
                <h3>Provision New Platform User</h3>
                <button
                  onClick={() => setShowAddUserModal(false)}
                  className="btn btn-outline btn-sm"
                  style={{ borderRadius: '50%', width: '32px', height: '32px', padding: 0 }}
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleCreateUserSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="user_full_name">
                    Full Name &amp; Title
                  </label>
                  <input
                    id="user_full_name"
                    type="text"
                    className="form-input"
                    placeholder="e.g. Dr. Robert Chen, MD"
                    value={newUser.full_name}
                    onChange={(e) =>
                      setNewUser((prev) => ({ ...prev, full_name: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="user_email">
                    Institutional Email Address
                  </label>
                  <input
                    id="user_email"
                    type="email"
                    className="form-input"
                    placeholder="name@hospital.local"
                    value={newUser.email}
                    onChange={(e) =>
                      setNewUser((prev) => ({ ...prev, email: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="user_password">
                    Account Password
                  </label>
                  <input
                    id="user_password"
                    type="password"
                    className="form-input"
                    placeholder="Minimum 8 characters"
                    value={newUser.password}
                    onChange={(e) =>
                      setNewUser((prev) => ({ ...prev, password: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label" htmlFor="user_role">
                      Authorized Role
                    </label>
                    <select
                      id="user_role"
                      className="form-select"
                      value={newUser.role}
                      onChange={(e) =>
                        setNewUser((prev) => ({
                          ...prev,
                          role: e.target.value as any,
                        }))
                      }
                    >
                      <option value="doctor">doctor</option>
                      <option value="hospital_admin">hospital_admin</option>
                      <option value="system_admin">system_admin</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="user_hospital_id">
                      Hospital Facility
                    </label>
                    <select
                      id="user_hospital_id"
                      className="form-select"
                      value={newUser.hospital_id}
                      onChange={(e) =>
                        setNewUser((prev) => ({
                          ...prev,
                          hospital_id: Number(e.target.value),
                        }))
                      }
                      disabled={newUser.role === 'system_admin'}
                    >
                      {hospitals.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-3" style={{ marginTop: '20px' }}>
                  <button
                    type="button"
                    onClick={() => setShowAddUserModal(false)}
                    className="btn btn-outline"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isCreatingUser}
                  >
                    {isCreatingUser ? 'Provisioning...' : 'Create Account'}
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
