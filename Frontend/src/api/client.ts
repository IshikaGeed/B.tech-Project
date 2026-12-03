import type {
  AuthResponse,
  User,
  ClinicalFeatures,
  PredictionResult,
  PredictionHistoryItem,
  Hospital,
  PatientRecord,
  FLRound,
  GlobalModelVersion,
  SystemOverview,
  AuditEvent,
} from '../types'

const API_BASE = ''

export function getToken(): string | null {
  return localStorage.getItem('fl_auth_token')
}

export function setToken(token: string): void {
  localStorage.setItem('fl_auth_token', token)
}

export function clearToken(): void {
  localStorage.removeItem('fl_auth_token')
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  }

  if (token) {
    ;(headers as Record<string, string>)['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    let errorMsg = `HTTP Error ${response.status}`
    try {
      const errData = await response.json()
      if (errData && errData.detail) {
        errorMsg = typeof errData.detail === 'string' ? errData.detail : JSON.stringify(errData.detail)
      }
    } catch {
      // ignore json parse error
    }
    throw new Error(errorMsg)
  }

  return response.json()
}

export const api = {
  // Auth
  login: (credentials: { email: string; password: string }) =>
    request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  register: (data: {
    email: string
    password: string
    full_name: string
    role?: string
    hospital_id?: number | null
  }) =>
    request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getRegistrationHospitals: () =>
    request<{ id: number; name: string; code: string; location?: string }[]>('/api/auth/hospitals'),

  getMe: () => request<User>('/api/auth/me'),

  // Predictions (Doctor)
  getPredictionStatus: () => request<any>('/api/predictions/status'),

  submitPrediction: (data: ClinicalFeatures) =>
    request<PredictionResult>('/api/predictions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getPredictionHistory: () => request<PredictionHistoryItem[]>('/api/predictions/history'),

  getPredictionDetail: (id: number) => request<PredictionResult>(`/api/predictions/${id}`),

  // Hospitals & Datasets (Hospital Admin)
  getHospitals: () => request<Hospital[]>('/api/hospitals'),

  getHospitalDetail: (id: number) => request<Hospital>(`/api/hospitals/${id}`),

  getHospitalPatients: (id: number) => request<PatientRecord[]>(`/api/hospitals/${id}/patients`),

  addHospitalPatient: (id: number, patient: any) =>
    request<PatientRecord>(`/api/hospitals/${id}/patients`, {
      method: 'POST',
      body: JSON.stringify(patient),
    }),

  triggerLocalTraining: (id: number) =>
    request<any>(`/api/hospitals/${id}/train-local`, {
      method: 'POST',
    }),

  // Federated Learning (System Admin / FL Monitor)
  getFLRounds: () => request<FLRound[]>('/api/federated/rounds'),

  getFLRoundDetail: (roundNum: number) => request<FLRound>(`/api/federated/rounds/${roundNum}`),

  getGlobalModels: () => request<GlobalModelVersion[]>('/api/federated/models'),

  triggerFLRound: () =>
    request<any>('/api/federated/trigger-round', {
      method: 'POST',
    }),

  // System Administration
  getSystemOverview: () => request<SystemOverview>('/api/admin/system-overview'),

  getUsers: () => request<User[]>('/api/admin/users'),

  createUser: (userData: any) =>
    request<User>('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  toggleUserStatus: (userId: number, isActive: boolean) =>
    request<any>(`/api/admin/users/${userId}/status?is_active=${isActive}`, {
      method: 'PUT',
    }),

  getAuditLogs: () => request<AuditEvent[]>('/api/admin/audit-logs'),
}
