import React from 'react'
import { Link } from 'react-router-dom'
import { Activity, ShieldAlert, Mail } from 'lucide-react'

export const Footer: React.FC = () => {
  return (
    <footer style={{
      backgroundColor: 'var(--color-card-bg)',
      borderTop: '1px solid var(--color-border)',
      marginTop: '60px',
      padding: '48px 0 24px 0'
    }}>
      <div className="container">
        <div className="grid grid-cols-4 gap-8" style={{ marginBottom: '40px' }}>
          {/* Column 1: Project Identity */}
          <div style={{ gridColumn: 'span 2' }}>
            <div className="flex items-center gap-2" style={{ marginBottom: '12px' }}>
              <div style={{
                backgroundColor: '#142D4E',
                color: '#FFFFFF',
                padding: '6px',
                borderRadius: '6px',
                display: 'inline-flex'
              }}>
                <Activity size={18} color="#2DD4BF" />
              </div>
              <span style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--color-heading-navy)' }}>
                FedHealth <span style={{ color: 'var(--color-accent-teal)' }}>XAI</span>
              </span>
            </div>
            <p className="text-sm" style={{ maxWidth: '480px', marginBottom: '16px' }}>
              Cloud-Based Federated Learning Framework for Secure and Explainable Healthcare Analytics Using Generative AI.
              Facilitating collaborative cardiovascular risk prediction while preserving institutional data privacy.
            </p>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '6px',
              backgroundColor: 'var(--color-light-neutral)',
              fontSize: '0.75rem',
              fontWeight: 600,
              color: 'var(--color-text-muted)'
            }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-accent-teal)' }}></span>
              B.Tech Computer Science & Engineering Final Project
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div>
            <h4 style={{ fontSize: '0.95rem', marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Navigation
            </h4>
            <div className="flex flex-col gap-2" style={{ fontSize: '0.875rem' }}>
              <Link to="/" style={{ color: 'var(--color-text-muted)', textDecoration: 'none' }}>Home</Link>
              <Link to="/how-it-works" style={{ color: 'var(--color-text-muted)', textDecoration: 'none' }}>How It Works</Link>
              <Link to="/about" style={{ color: 'var(--color-text-muted)', textDecoration: 'none' }}>About Us</Link>
              <Link to="/team" style={{ color: 'var(--color-text-muted)', textDecoration: 'none' }}>Our Team</Link>
              <Link to="/login" style={{ color: 'var(--color-text-muted)', textDecoration: 'none' }}>Portal Login</Link>
            </div>
          </div>

          {/* Column 3: Team Contacts */}
          <div>
            <h4 style={{ fontSize: '0.95rem', marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Research Team
            </h4>
            <div className="flex flex-col gap-2" style={{ fontSize: '0.85rem' }}>
              <div>
                <div style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>Ishika Ishwar Geed</div>
                <a href="mailto:ishikageed@gmail.com" style={{ color: 'var(--color-primary-blue)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Mail size={12} /> ishikageed@gmail.com
                </a>
              </div>
              <div style={{ marginTop: '4px' }}>
                <div style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>Purva Tagde</div>
                <a href="mailto:purvatagde@gmail.com" style={{ color: 'var(--color-primary-blue)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Mail size={12} /> purvatagde@gmail.com
                </a>
              </div>
              <div style={{ marginTop: '4px' }}>
                <div style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>Shreyasi Gidmare</div>
                <a href="mailto:shreyasigidmare@gmail.com" style={{ color: 'var(--color-primary-blue)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Mail size={12} /> shreyasigidmare@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Disclaimer Bar */}
        <div style={{
          borderTop: '1px solid var(--color-border)',
          paddingTop: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px'
        }}>
          <div className="disclaimer-banner flex items-center gap-3">
            <ShieldAlert size={20} color="var(--color-warning)" style={{ flexShrink: 0 }} />
            <div>
              <strong>Academic Research Disclaimer:</strong> This system is a computer science academic research prototype demonstrating Federated Learning, SHAP explainability, and Generative AI. It is strictly not intended, licensed, or certified for clinical diagnosis, patient management, or medical decision-making.
            </div>
          </div>
          <div className="flex justify-between items-center text-xs" style={{ color: 'var(--color-text-muted)', paddingTop: '6px' }}>
            <div>
              © 2026 Federated Healthcare Analytics Framework. Academic Research Implementation.
            </div>
            <div>
              Model Version: v1.0-round14-best | Federated Averaging (FedAvg)
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
