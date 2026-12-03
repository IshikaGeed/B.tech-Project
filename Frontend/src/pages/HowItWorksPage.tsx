import React from 'react'
import {
  GitMerge,
  Cpu,
  Send,
  Download,
  Stethoscope,
  BarChart3,
  Sparkles,
} from 'lucide-react'

export const HowItWorksPage: React.FC = () => {
  return (
    <div style={{ padding: '60px 0' }}>
      <div className="container" style={{ maxWidth: '960px' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '4px 14px',
            backgroundColor: 'rgba(47, 107, 154, 0.12)',
            borderRadius: '9999px',
            color: 'var(--color-primary-blue)',
            fontSize: '0.85rem',
            fontWeight: 700,
            marginBottom: '14px',
          }}>
            <GitMerge size={16} />
            System Architecture & Methodology
          </div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '16px', letterSpacing: '-0.02em' }}>
            How Federated Healthcare Analytics Works
          </h1>
          <p style={{ maxWidth: '680px', margin: '0 auto', fontSize: '1.05rem' }}>
            A walkthrough of decentralized Artificial Neural Network training, central FedAvg aggregation, SHAP local explainability, and Generative AI synthesis.
          </p>
        </div>

        {/* Phase 1: Federated Training Cycle */}
        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-btn-primary-bg)',
              color: 'var(--color-btn-primary-text)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.9rem',
              fontWeight: 700,
            }}>
              A
            </span>
            The Federated Learning Lifecycle (FedAvg)
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Step 1 */}
            <div className="card flex items-start gap-4">
              <div style={{
                backgroundColor: 'rgba(47, 107, 154, 0.12)',
                color: 'var(--color-primary-blue)',
                padding: '12px',
                borderRadius: '8px',
                flexShrink: 0,
              }}>
                <Download size={22} />
              </div>
              <div>
                <h4 style={{ marginBottom: '6px' }}>Step 1: Global Model Distribution</h4>
                <p className="text-sm">
                  The central FL coordinator broadcasts the current global model parameter weights to all participating hospital nodes (e.g., Metropolitan Health, St. Jude, Apex Cardiac).
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="card flex items-start gap-4">
              <div style={{
                backgroundColor: 'rgba(42, 157, 143, 0.12)',
                color: 'var(--color-accent-teal)',
                padding: '12px',
                borderRadius: '8px',
                flexShrink: 0,
              }}>
                <Cpu size={22} />
              </div>
              <div>
                <h4 style={{ marginBottom: '6px' }}>Step 2: Local On-Premise Training</h4>
                <p className="text-sm">
                  Each hospital trains the neural network locally on its private cohort using 3 local epochs and batch size 32. <strong>Patient records never leave the hospital’s secure storage.</strong>
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="card flex items-start gap-4">
              <div style={{
                backgroundColor: 'var(--color-pill-bg)',
                color: 'var(--color-accent-teal)',
                padding: '12px',
                borderRadius: '8px',
                flexShrink: 0,
              }}>
                <Send size={22} />
              </div>
              <div>
                <h4 style={{ marginBottom: '6px' }}>Step 3: Encrypted Model Weight Submission</h4>
                <p className="text-sm">
                  Hospital nodes compute weight gradients ($W_k$) and transmit only parameter tensors and local sample counts ($n_k$) back to the central server.
                </p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="card flex items-start gap-4">
              <div style={{
                backgroundColor: 'rgba(16, 185, 129, 0.12)',
                color: 'var(--color-success)',
                padding: '12px',
                borderRadius: '8px',
                flexShrink: 0,
              }}>
                <GitMerge size={22} />
              </div>
              <div>
                <h4 style={{ marginBottom: '6px' }}>Step 4: Federated Averaging Aggregation</h4>
                <p className="text-sm" style={{ marginBottom: '10px' }}>
                  The server computes a weighted sample average across all client weight submissions:
                </p>
                <div style={{
                  backgroundColor: 'var(--color-light-neutral)',
                  padding: '10px 16px',
                  borderRadius: '6px',
                  fontFamily: 'ui-monospace, monospace',
                  fontSize: '0.9rem',
                  display: 'inline-block',
                  border: '1px solid var(--color-border)',
                }}>
                  W_global(t+1) = &Sigma; (n_k / N) &times; W_k(t)
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Phase 2: Clinical Prediction & Explanation Pipeline */}
        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-accent-teal)',
              color: '#fff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.9rem',
            }}>
              B
            </span>
            Clinical Inference & Explainability Pipeline
          </h2>

          <div className="grid grid-cols-3 gap-6">
            <div className="card">
              <div className="flex items-center gap-2" style={{ marginBottom: '12px' }}>
                <Stethoscope size={20} color="var(--color-primary-blue)" />
                <h4>1. Clinical Form</h4>
              </div>
              <p className="text-sm">
                Doctor inputs 11 clinical features (Age, Blood Pressure, Cholesterol, ST_Slope, etc.). Features pass through the validated ColumnTransformer into 20 standardized dimensions.
              </p>
            </div>

            <div className="card">
              <div className="flex items-center gap-2" style={{ marginBottom: '12px' }}>
                <BarChart3 size={20} color="var(--color-accent-teal)" />
                <h4>2. SHAP Attribution</h4>
              </div>
              <p className="text-sm">
                KernelExplainer calculates Shapley values for the specific patient vector in ~1.1s, identifying which variables drove the model output towards elevated or reduced risk.
              </p>
            </div>

            <div className="card">
              <div className="flex items-center gap-2" style={{ marginBottom: '12px' }}>
                <Sparkles size={20} color="var(--color-accent-teal)" />
                <h4>3. Gemini Narrative</h4>
              </div>
              <p className="text-sm">
                Google Gemini synthesizes the probability and top SHAP factors into a structured medical explanation adhering strictly to clinical safety and non-causation boundaries.
              </p>
            </div>
          </div>
        </div>

        {/* Local Simulation vs Future Distributed Deployment */}
        <div className="card" style={{ backgroundColor: 'var(--color-card-bg)', border: '1px solid var(--color-border)' }}>
          <h3 style={{ marginBottom: '12px', color: 'var(--color-primary-navy)' }}>
            Distinguishing Local Simulation from Distributed Deployment
          </h3>
          <p className="text-sm" style={{ marginBottom: '12px' }}>
            In this academic prototype, the 3 hospital nodes (Metropolitan, St. Jude, and Apex) and 20 FL rounds are executed using an algorithmic partition simulation on local datasets to validate convergence and metric integrity (89.13% test accuracy, 0.9352 AUC).
          </p>
          <p className="text-sm">
            In an enterprise multi-cloud deployment, these nodes would run on geographically isolated Kubernetes clusters communicating via mutual TLS (mTLS) and secure gRPC channels with central parameter coordination.
          </p>
        </div>
      </div>
    </div>
  )
}
