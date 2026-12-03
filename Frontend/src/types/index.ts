export type UserRole = 'hospital_admin' | 'doctor' | 'system_admin'

export interface User {
  id: number
  email: string
  full_name: string
  role: UserRole
  hospital_id?: number | null
  hospital_name?: string | null
  is_active: boolean
}

export interface AuthResponse {
  access_token: string
  token_type: string
  user: User
}

export interface ClinicalFeatures {
  age: number
  sex: 'M' | 'F'
  chest_pain_type: 'ASY' | 'ATA' | 'NAP' | 'TA'
  resting_bp: number
  cholesterol: number
  fasting_bs: 0 | 1
  resting_ecg: 'Normal' | 'LVH' | 'ST'
  max_hr: number
  exercise_angina: 'Y' | 'N'
  oldpeak: number
  st_slope: 'Down' | 'Flat' | 'Up'
  patient_identifier?: string
}

export interface ShapContribution {
  feature: string
  feature_value: number
  shap_value: number
  absolute_shap: number
  direction: 'increases_risk' | 'decreases_risk' | 'neutral'
}

export interface PredictionResult {
  report_id?: number
  patient_identifier?: string
  predicted_class: number
  prediction_probability: number
  risk_label: string
  model_version: string
  threshold: number
  shap_features: ShapContribution[]
  genai_explanation?: string
  genai_status: 'success' | 'fallback' | 'disabled'
  clinical_disclaimer: string
  created_at: string
}

export interface PredictionHistoryItem {
  id: number
  patient_identifier?: string
  predicted_class: number
  prediction_probability: number
  model_version: string
  created_at: string
}

export interface Hospital {
  id: number
  name: string
  code: string
  location?: string
  status: string
  contact_email?: string
  patient_count: number
  active_doctors_count?: number
  fl_submissions_count?: number
  current_global_model_version?: string
  created_at: string
}

export interface PatientRecord {
  id: number
  hospital_id: number
  patient_identifier: string
  age: number
  sex: string
  chest_pain_type: string
  resting_bp: number
  cholesterol: number
  fasting_bs: number
  resting_ecg: string
  max_hr: number
  exercise_angina: string
  oldpeak: number
  st_slope: string
  heart_disease?: number | null
  created_at: string
}

export interface ClientSubmission {
  id: number
  client_label: string
  hospital_name?: string
  sample_count: number
  training_loss?: number
  training_accuracy?: number
  status: string
  submitted_at: string
}

export interface FLRound {
  id: number
  round_number: number
  algorithm: string
  status: string
  participating_clients: number
  validation_loss?: number
  validation_accuracy?: number
  validation_auc?: number
  created_at: string
  submissions: ClientSubmission[]
}

export interface GlobalModelVersion {
  id: number
  version_tag: string
  model_type: string
  round_number: number
  test_accuracy?: number
  test_precision?: number
  test_recall?: number
  test_f1?: number
  test_auc?: number
  test_sample_count: number
  is_active: boolean
  created_at: string
}

export interface SystemOverview {
  system_status: string
  active_hospitals_count: number
  total_users_count: number
  doctors_count: number
  hospital_admins_count: number
  total_predictions_count: number
  total_fl_rounds: number
  active_model_version?: string
  active_model_auc?: number
  active_model_accuracy?: number
  database_connected: boolean
  gemini_configured: boolean
}

export interface AuditEvent {
  id: number
  user_id?: number
  user_email?: string
  action: string
  entity_type?: string
  entity_id?: string
  details?: string
  ip_address?: string
  created_at: string
}
