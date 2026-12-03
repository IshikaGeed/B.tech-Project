import React from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Building2,
  Stethoscope,
  BarChart3,
  Cpu,
} from 'lucide-react'

export const LandingPage: React.FC = () => {
  return (
    <div>
      {/* Hero Section */}
      <section style={{
        padding: '70px 0 60px 0',
        background: 'linear-gradient(180deg, var(--color-card-bg) 0%, var(--color-soft-bg) 100%)',
        borderBottom: '1px solid var(--color-border)',
      }}>
        <div className="container">
          <div style={{ maxWidth: '820px', margin: '0 auto', textAlign: 'center' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              backgroundColor: 'rgba(42, 157, 143, 0.12)',
              borderRadius: '9999px',
              color: 'var(--color-accent-teal)',
              fontSize: '0.85rem',
              fontWeight: 700,
              marginBottom: '20px',
            }}>
              <ShieldCheck size={16} />
              Privacy-Preserving Federated Healthcare Intelligence
            </div>

            <h1 style={{
              fontSize: '2.6rem',
              letterSpacing: '-0.03em',
              marginBottom: '20px',
              color: 'var(--color-heading-navy)',
              lineHeight: 1.2,
            }}>
              Collaborative Cardiovascular Analytics with SHAP and Generative AI
            </h1>

            <p style={{
              fontSize: '1.15rem',
              lineHeight: 1.6,
              color: 'var(--color-text-muted)',
              marginBottom: '32px',
            }}>
              Train predictive Artificial Neural Networks across independent healthcare institutions without exchanging sensitive patient records. Powered by Federated Averaging (FedAvg), granular SHAP feature attribution, and Google Gemini clinical explanations.
            </p>

            <div className="flex justify-center gap-4 flex-wrap">
              <Link to="/login" className="btn btn-primary" style={{ padding: '12px 26px', fontSize: '1rem' }}>
                Access Secure Portal
                <ArrowRight size={18} />
              </Link>
              <Link to="/how-it-works" className="btn btn-outline" style={{ padding: '12px 24px', fontSize: '1rem' }}>
                Explore FL Architecture
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Performance Metrics Banner */}
      <section style={{ padding: '36px 0', backgroundColor: 'var(--color-card-bg)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="container">
          <div className="grid grid-cols-4 gap-6 text-center">
            <div>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--color-primary-blue)', letterSpacing: '-0.02em' }}>
                89.13%
              </div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                Test Classification Accuracy
              </div>
            </div>
            <div>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--color-accent-teal)', letterSpacing: '-0.02em' }}>
                0.9352
              </div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                Test ROC-AUC Score
              </div>
            </div>
            <div>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--color-heading-navy)', letterSpacing: '-0.02em' }}>
                20 Rounds
              </div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                FedAvg Global Training Cycles
              </div>
            </div>
            <div>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--color-text-main)', letterSpacing: '-0.02em' }}>
                184 Samples
              </div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                Independent Verified Test Set
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Architectural Pillars */}
      <section style={{ padding: '60px 0' }}>
        <div className="container">
          <div className="text-center" style={{ marginBottom: '44px' }}>
            <h2 style={{ marginBottom: '12px' }}>Three Pillars of the Framework</h2>
            <p style={{ maxWidth: '640px', margin: '0 auto' }}>
              Integrating collaborative machine learning, mathematical model transparency, and modern natural-language clinical synthesis.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-6">
            {/* Pillar 1: Federated Learning */}
            <div className="card">
              <div style={{
                backgroundColor: 'rgba(47, 107, 154, 0.12)',
                color: 'var(--color-primary-blue)',
                padding: '12px',
                borderRadius: '10px',
                display: 'inline-flex',
                marginBottom: '16px',
              }}>
                <Cpu size={24} />
              </div>
              <h3 style={{ marginBottom: '10px' }}>Federated Averaging (FedAvg)</h3>
              <p className="text-sm" style={{ marginBottom: '16px' }}>
                Hospitals train deep neural models on local patient cohorts without transmitting raw EHR data. Weighted gradient averaging produces a synchronized global model.
              </p>
              <ul style={{ fontSize: '0.825rem', color: 'var(--color-text-muted)', paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <li>On-premise client model fitting</li>
                <li>Zero centralized patient data exposure</li>
                <li>Global model version distribution</li>
              </ul>
            </div>

            {/* Pillar 2: SHAP Explainability */}
            <div className="card">
              <div style={{
                backgroundColor: 'rgba(42, 157, 143, 0.12)',
                color: 'var(--color-accent-teal)',
                padding: '12px',
                borderRadius: '10px',
                display: 'inline-flex',
                marginBottom: '16px',
              }}>
                <BarChart3 size={24} />
              </div>
              <h3 style={{ marginBottom: '10px' }}>SHAP Explainable AI</h3>
              <p className="text-sm" style={{ marginBottom: '16px' }}>
                Individual predictions are decomposed into feature contributions using KernelExplainer, pinpointing clinical variables like ST_Slope, Oldpeak, and FastingBS.
              </p>
              <ul style={{ fontSize: '0.825rem', color: 'var(--color-text-muted)', paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <li>Local sample feature attribution</li>
                <li>Directional risk indicators</li>
                <li>Objective model decision auditing</li>
              </ul>
            </div>

            {/* Pillar 3: Generative AI Reporting */}
            <div className="card">
              <div style={{
                backgroundColor: 'var(--color-pill-bg)',
                color: 'var(--color-accent-teal)',
                padding: '12px',
                borderRadius: '10px',
                display: 'inline-flex',
                marginBottom: '16px',
              }}>
                <Sparkles size={24} />
              </div>
              <h3 style={{ marginBottom: '10px' }}>Google Gemini Synthesis</h3>
              <p className="text-sm" style={{ marginBottom: '16px' }}>
                Translates model probabilities and mathematical SHAP values into structured, contextual medical narrative summaries for attending clinicians.
              </p>
              <ul style={{ fontSize: '0.825rem', color: 'var(--color-text-muted)', paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <li>gemini-3.5-flash-lite integration</li>
                <li>Automated risk factor narration</li>
                <li>Strict clinical research guardrails</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Role-Based Ecosystem */}
      <section style={{ padding: '60px 0', backgroundColor: 'var(--color-card-bg)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="container">
          <div className="text-center" style={{ marginBottom: '44px' }}>
            <h2 style={{ marginBottom: '12px' }}>Role-Based Operational Architecture</h2>
            <p style={{ maxWidth: '640px', margin: '0 auto' }}>
              Tailored workspaces engineered for institutional governance, clinical evaluation, and system management.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-6">
            <div className="card" style={{ borderTop: '4px solid var(--color-primary-blue)' }}>
              <div className="flex items-center gap-3" style={{ marginBottom: '12px' }}>
                <Building2 size={20} color="var(--color-primary-blue)" />
                <h4>Hospital Admin</h4>
              </div>
              <p className="text-sm" style={{ marginBottom: '14px' }}>
                Manages hospital institutional profiles, oversees authorized local patient datasets, initiates on-premise model training, and tracks participation in global FL rounds.
              </p>
              <div className="badge badge-info text-xs">Isolated Data Scope</div>
            </div>

            <div className="card" style={{ borderTop: '4px solid var(--color-accent-teal)' }}>
              <div className="flex items-center gap-3" style={{ marginBottom: '12px' }}>
                <Stethoscope size={20} color="var(--color-accent-teal)" />
                <h4>Doctor / Clinician</h4>
              </div>
              <p className="text-sm" style={{ marginBottom: '14px' }}>
                Inputs patient clinical measurements into validated forms, receives instantaneous risk classification, inspects local SHAP feature bars, and reviews Gemini reports.
              </p>
              <div className="badge badge-teal text-xs">Diagnostic Workspace</div>
            </div>

            <div className="card" style={{ borderTop: '4px solid var(--color-heading-navy)' }}>
              <div className="flex items-center gap-3" style={{ marginBottom: '12px' }}>
                <ShieldCheck size={20} color="var(--color-heading-navy)" />
                <h4>System Admin</h4>
              </div>
              <p className="text-sm" style={{ marginBottom: '14px' }}>
                Monitors global system health, governs user credentials, manages hospital node registrations, reviews FL round aggregation metrics, and audits security events.
              </p>
              <div className="badge badge-info text-xs">Platform Governance</div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section style={{ padding: '60px 0', textAlign: 'center' }}>
        <div className="container">
          <div className="card" style={{
            maxWidth: '720px',
            margin: '0 auto',
            padding: '44px',
            backgroundColor: 'var(--color-card-bg)',
            border: '2px solid var(--color-border)',
          }}>
            <h2 style={{ marginBottom: '14px' }}>Ready to Inspect the Framework?</h2>
            <p style={{ marginBottom: '24px' }}>
              Log in with role-based credentials or review the research methodology and team background.
            </p>
            <div className="flex justify-center gap-4 flex-wrap">
              <Link to="/login" className="btn btn-primary">
                Portal Login
              </Link>
              <Link to="/team" className="btn btn-outline">
                Meet the Research Team
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
