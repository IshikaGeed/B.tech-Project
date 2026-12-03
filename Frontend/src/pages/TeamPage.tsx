import React from 'react'
import { Mail, Building2, GraduationCap, Award, Users } from 'lucide-react'

interface TeamMember {
  name: string
  email: string
  avatarInitials: string
  role: string
  hospitalAffiliation: string
  academicDepartment: string
  contribution: string
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'Ishika Ishwar Geed',
    email: 'ishikageed@gmail.com',
    avatarInitials: 'IG',
    role: 'Lead Researcher & Federated Learning Engineer',
    hospitalAffiliation: 'Metropolitan Health Network (HOSP_METRO)',
    academicDepartment: 'Department of Computer Science & Engineering',
    contribution: 'Federated Averaging (FedAvg) aggregation pipelines, client training partitions, and coordination security.',
  },
  {
    name: 'Purva Tagde',
    email: 'purvatagde@gmail.com',
    avatarInitials: 'PT',
    role: 'Explainable AI & Machine Learning Researcher',
    hospitalAffiliation: 'St. Jude Cardiac Center (HOSP_STJUDE)',
    academicDepartment: 'Department of Computer Science & Engineering',
    contribution: 'Artificial Neural Network training optimization, local KernelExplainer SHAP attribution, and feature importance analysis.',
  },
  {
    name: 'Shreyasi Gidmare',
    email: 'shreyasigidmare@gmail.com',
    avatarInitials: 'SG',
    role: 'Generative AI & Clinical Decision Systems Researcher',
    hospitalAffiliation: 'Apex Cardiac Research Center (HOSP_APEX)',
    academicDepartment: 'Department of Computer Science & Engineering',
    contribution: 'Google Gemini clinical reporting integration, prompt engineering with safety guardrails, and user experience design.',
  },
]

export const TeamPage: React.FC = () => {
  return (
    <div style={{ padding: '60px 0' }}>
      <div className="container" style={{ maxWidth: '1100px' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            backgroundColor: 'var(--color-pill-bg)',
            borderRadius: '9999px',
            color: 'var(--color-accent-teal)',
            fontSize: '0.85rem',
            fontWeight: 700,
            marginBottom: '14px',
          }}>
            <Users size={16} />
            Research Project Authors
          </div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '14px', letterSpacing: '-0.02em', color: 'var(--color-heading-navy)' }}>
            Our Project Team
          </h1>
          <p style={{ maxWidth: '680px', margin: '0 auto', fontSize: '1.05rem', color: 'var(--color-text-muted)' }}>
            Final-year B.Tech Computer Science and Engineering researchers developing the Cloud-Based Federated Learning Framework for Secure and Explainable Healthcare Analytics Using Generative AI.
          </p>
        </div>

        {/* Team Cards Grid */}
        <div className="grid grid-cols-3 gap-8">
          {TEAM_MEMBERS.map((member, index) => (
            <div
              key={index}
              className="card text-center"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '36px 24px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-card-bg)',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              {/* Clean, professional initials avatar */}
              <div
                style={{
                  width: '100px',
                  height: '100px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #142D4E 0%, #2F6B9A 100%)',
                  border: '3px solid var(--color-accent-teal)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '20px',
                  boxShadow: 'var(--shadow-md)',
                  color: '#FFFFFF',
                  fontSize: '1.8rem',
                  fontWeight: 800,
                  letterSpacing: '0.05em',
                }}
              >
                {member.avatarInitials}
              </div>

              {/* Name */}
              <h3 style={{ fontSize: '1.3rem', marginBottom: '8px', color: 'var(--color-text-main)', fontWeight: 700 }}>
                {member.name}
              </h3>

              {/* Role badge */}
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 12px',
                  borderRadius: '9999px',
                  backgroundColor: 'var(--color-pill-bg)',
                  color: 'var(--color-accent-teal)',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  marginBottom: '16px',
                  lineHeight: 1.4,
                }}
              >
                <Award size={13} style={{ flexShrink: 0 }} />
                <span>{member.role}</span>
              </div>

              {/* Institutional & Hospital Affiliation Section - Displayed together */}
              <div
                style={{
                  width: '100%',
                  backgroundColor: 'var(--color-light-neutral)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '14px',
                  marginBottom: '16px',
                  textAlign: 'left',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                  <Building2 size={15} color="var(--color-primary-blue)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', fontWeight: 700 }}>
                      Affiliated Hospital Node
                    </div>
                    <div style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--color-text-main)' }}>
                      {member.hospitalAffiliation}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                  <GraduationCap size={15} color="var(--color-accent-teal)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', fontWeight: 700 }}>
                      Academic Department
                    </div>
                    <div style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--color-text-main)' }}>
                      {member.academicDepartment}
                    </div>
                  </div>
                </div>
              </div>

              {/* Research Scope */}
              <p className="text-sm" style={{ marginBottom: '20px', textAlign: 'left', lineHeight: 1.5, fontSize: '0.825rem', color: 'var(--color-text-muted)' }}>
                {member.contribution}
              </p>

              {/* Direct Mailto Link */}
              <div style={{ marginTop: 'auto', width: '100%' }}>
                <a
                  href={`mailto:${member.email}`}
                  className="btn btn-outline btn-sm"
                  style={{
                    width: '100%',
                    justifyContent: 'center',
                    gap: '6px',
                    borderColor: 'var(--color-border)',
                    padding: '8px 12px',
                    color: 'var(--color-text-main)',
                  }}
                >
                  <Mail size={14} color="var(--color-primary-blue)" />
                  <span style={{ fontSize: '0.825rem' }}>{member.email}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
