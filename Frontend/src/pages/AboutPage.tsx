import React from 'react'
import { Sparkles, AlertCircle, FileCheck2, Cpu } from 'lucide-react'

export const AboutPage: React.FC = () => {
  return (
    <div style={{ padding: '50px 0' }}>
      <div className="container" style={{ maxWidth: '900px' }}>
        <div style={{ marginBottom: '36px', textAlign: 'center' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '4px 12px',
            backgroundColor: 'rgba(47, 107, 154, 0.12)',
            borderRadius: '9999px',
            color: 'var(--color-primary-blue)',
            fontSize: '0.825rem',
            fontWeight: 700,
            marginBottom: '12px',
          }}>
            <FileCheck2 size={16} />
            Academic Research Project
          </div>
          <h1 style={{ marginBottom: '14px', fontSize: '2.4rem' }}>About the Research Project</h1>
          <p style={{ fontSize: '1.1rem' }}>
            Designing a privacy-aware collaborative intelligence framework for cardiovascular disease prediction with explainability and generative AI synthesis.
          </p>
        </div>

        {/* Section 1: The Problem */}
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3 style={{ marginBottom: '12px', color: 'var(--color-heading-navy)' }}>
            1. The Healthcare Analytics Dilemma
          </h3>
          <p style={{ marginBottom: '14px' }}>
            Cardiovascular diseases remain the leading cause of mortality worldwide. While deep learning models offer powerful predictive capability for early cardiac risk detection, training accurate models typically requires massive, diverse patient datasets.
          </p>
          <p>
            However, healthcare institutions are strictly regulated by patient privacy standards (such as HIPAA, GDPR, and national health data policies). Hospitals cannot easily aggregate or pool sensitive Electronic Health Records (EHR) into centralized cloud databases due to privacy risks and institutional liability.
          </p>
        </div>

        {/* Section 2: Why Federated Learning */}
        <div className="card" style={{ marginBottom: '24px' }}>
          <div className="flex items-center gap-3" style={{ marginBottom: '12px' }}>
            <Cpu size={22} color="var(--color-primary-blue)" />
            <h3 style={{ color: 'var(--color-heading-navy)' }}>
              2. Why Federated Learning?
            </h3>
          </div>
          <p style={{ marginBottom: '14px' }}>
            Federated Learning (FL) resolves this data siloing challenge by bringing the computation to the data rather than bringing the data to the computation. In our framework:
          </p>
          <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px', color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
            <li>
              <strong>Decentralized Training:</strong> Each hospital node trains an Artificial Neural Network (ANN) locally on its own private patient dataset.
            </li>
            <li>
              <strong>Gradient / Weight Exchange:</strong> Only model weights and local sample counts are submitted to the central aggregation server. Raw patient records never leave the hospital premises.
            </li>
            <li>
              <strong>Federated Averaging (FedAvg):</strong> The aggregation service computes the weighted average of client weights to create an updated global model, which is then redistributed for the next round.
            </li>
          </ul>
        </div>

        {/* Section 3: Explainable AI & GenAI */}
        <div className="card" style={{ marginBottom: '24px' }}>
          <div className="flex items-center gap-3" style={{ marginBottom: '12px' }}>
            <Sparkles size={22} color="var(--color-accent-teal)" />
            <h3 style={{ color: 'var(--color-heading-navy)' }}>
              3. Explainability (SHAP) & Generative AI (Gemini)
            </h3>
          </div>
          <p style={{ marginBottom: '14px' }}>
            A common limitation of neural networks in clinical environments is the "black-box" nature of their predictions. A doctor cannot trust an unexplainable risk score.
          </p>
          <p style={{ marginBottom: '14px' }}>
            To bridge this trust gap, our framework pairs two cutting-edge technologies:
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div style={{ backgroundColor: 'var(--color-light-neutral)', padding: '16px', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
              <h4 style={{ marginBottom: '8px', fontSize: '1rem', color: 'var(--color-text-main)' }}>SHAP Local Explanations</h4>
              <p className="text-sm">
                Computes Shapley values for each individual patient prediction, revealing exactly which clinical measurements (e.g. ST_Slope, Oldpeak, FastingBS) increased or decreased the calculated risk score.
              </p>
            </div>
            <div style={{ backgroundColor: 'var(--color-light-neutral)', padding: '16px', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
              <h4 style={{ marginBottom: '8px', fontSize: '1rem', color: 'var(--color-text-main)' }}>Google Gemini Synthesis</h4>
              <p className="text-sm">
                Converts complex mathematical SHAP vectors and probabilities into structured, professional medical narratives using <code>gemini-3.5-flash-lite</code> with strict safety guardrails.
              </p>
            </div>
          </div>
        </div>

        {/* Section 4: Current Limitations & Scope */}
        <div className="card" style={{ borderLeft: '4px solid var(--color-warning)' }}>
          <div className="flex items-center gap-3" style={{ marginBottom: '12px' }}>
            <AlertCircle size={22} color="var(--color-warning)" />
            <h3 style={{ color: 'var(--color-primary-navy)' }}>
              4. Research Prototype Scope & Limitations
            </h3>
          </div>
          <p style={{ marginBottom: '12px', fontSize: '0.925rem' }}>
            It is critical to understand the boundaries of this academic research prototype:
          </p>
          <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            <li>
              <strong>Simulation Environment:</strong> The current multi-hospital workflow is evaluated via simulated client partitions on the benchmark 918-patient cardiac cohort. It is not currently deployed across multi-cloud production clusters.
            </li>
            <li>
              <strong>Privacy Boundaries:</strong> While FedAvg avoids direct sharing of raw records, FedAvg alone does not provide formal differential privacy guarantees against weight-inversion attacks without additional cryptographic mechanisms.
            </li>
            <li>
              <strong>Non-Clinical Diagnosis:</strong> The model output probability is an algorithmic score, not a calibrated medical prognosis. It must not be used as a standalone diagnostic tool without physician verification.
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
