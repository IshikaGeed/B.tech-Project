import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Activity, Sun, Moon, LogOut, User as UserIcon, Shield, Building2, Menu, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
    setMobileMenuOpen(false)
  }

  const getDashboardPath = () => {
    if (!user) return '/login'
    if (user.role === 'doctor') return '/doctor'
    if (user.role === 'hospital_admin') return '/hospital-admin'
    if (user.role === 'system_admin') return '/admin'
    return '/'
  }

  const formatRole = (role: string) => {
    if (role === 'doctor') return 'Doctor'
    if (role === 'hospital_admin') return 'Hospital Admin'
    if (role === 'system_admin') return 'System Admin'
    return role.replace('_', ' ')
  }

  const isActive = (path: string) => location.pathname === path

  return (
    <header style={{
      backgroundColor: 'var(--color-card-bg)',
      borderBottom: '1px solid var(--color-border)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      boxShadow: 'var(--shadow-sm)',
    }}>
      <div
        className="container flex items-center justify-between"
        style={{ minHeight: '70px', maxWidth: '1320px', padding: '10px 24px', gap: '20px' }}
      >
        {/* Brand */}
        <Link to="/" className="flex items-center gap-3" style={{ textDecoration: 'none', color: 'inherit', flexShrink: 0 }}>
          <div style={{
            backgroundColor: '#142D4E',
            color: '#FFFFFF',
            padding: '8px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Activity size={22} color="#2DD4BF" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--color-heading-navy)', letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
              FedHealth <span style={{ color: 'var(--color-accent-teal)' }}>XAI</span>
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>
              Secure & Explainable Healthcare Analytics
            </div>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="flex items-center gap-5" style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <div className="flex items-center gap-5" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <Link
              to="/"
              style={{
                textDecoration: 'none',
                color: isActive('/') ? 'var(--color-accent-teal)' : 'var(--color-text-main)',
                fontWeight: 600,
                fontSize: '0.9rem',
                borderBottom: isActive('/') ? '2px solid var(--color-accent-teal)' : '2px solid transparent',
                paddingBottom: '2px',
                whiteSpace: 'nowrap',
              }}
            >
              Home
            </Link>
            <Link
              to="/how-it-works"
              style={{
                textDecoration: 'none',
                color: isActive('/how-it-works') ? 'var(--color-accent-teal)' : 'var(--color-text-main)',
                fontWeight: 600,
                fontSize: '0.9rem',
                borderBottom: isActive('/how-it-works') ? '2px solid var(--color-accent-teal)' : '2px solid transparent',
                paddingBottom: '2px',
                whiteSpace: 'nowrap',
              }}
            >
              How It Works
            </Link>
            <Link
              to="/about"
              style={{
                textDecoration: 'none',
                color: isActive('/about') ? 'var(--color-accent-teal)' : 'var(--color-text-main)',
                fontWeight: 600,
                fontSize: '0.9rem',
                borderBottom: isActive('/about') ? '2px solid var(--color-accent-teal)' : '2px solid transparent',
                paddingBottom: '2px',
                whiteSpace: 'nowrap',
              }}
            >
              About
            </Link>
            <Link
              to="/team"
              style={{
                textDecoration: 'none',
                color: isActive('/team') ? 'var(--color-accent-teal)' : 'var(--color-text-main)',
                fontWeight: 600,
                fontSize: '0.9rem',
                borderBottom: isActive('/team') ? '2px solid var(--color-accent-teal)' : '2px solid transparent',
                paddingBottom: '2px',
                whiteSpace: 'nowrap',
              }}
            >
              Our Team
            </Link>
          </div>

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle light/dark theme"
            style={{
              background: 'var(--color-light-neutral)',
              border: '1px solid var(--color-border)',
              borderRadius: '50%',
              width: '38px',
              height: '38px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--color-text-main)',
              flexShrink: 0,
            }}
          >
            {theme === 'dark' ? <Sun size={18} color="#FBBF24" /> : <Moon size={18} color="#475569" />}
          </button>

          {/* User Auth Section */}
          {isAuthenticated && user ? (
            <div className="flex items-center gap-3" style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
              <Link to={getDashboardPath()} className="btn btn-sm btn-primary" style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
                <Shield size={14} />
                Dashboard
              </Link>

              {/* Doctor / User profile card with Hospital Affiliation displayed together */}
              <div style={{
                fontSize: '0.825rem',
                backgroundColor: 'var(--color-light-neutral)',
                padding: '6px 12px',
                borderRadius: '8px',
                border: '1px solid var(--color-border)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                maxWidth: '280px',
                minWidth: 0,
              }}>
                <UserIcon size={14} color="var(--color-primary-blue)" style={{ flexShrink: 0 }} />
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{
                      fontWeight: 700,
                      color: 'var(--color-text-main)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}>
                      {user.full_name}
                    </span>
                    <span style={{
                      fontSize: '0.65rem',
                      textTransform: 'uppercase',
                      color: 'var(--color-accent-teal)',
                      fontWeight: 700,
                      backgroundColor: 'var(--color-pill-bg)',
                      padding: '1px 6px',
                      borderRadius: '4px',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}>
                      {formatRole(user.role)}
                    </span>
                  </div>
                  {user.hospital_name && (
                    <div style={{
                      fontSize: '0.7rem',
                      color: 'var(--color-text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}>
                      <Building2 size={11} color="var(--color-primary-blue)" style={{ flexShrink: 0 }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.hospital_name}</span>
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="btn btn-sm btn-outline"
                style={{ padding: '6px 10px', flexShrink: 0 }}
                title="Log out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn btn-sm btn-outline">
                Sign In
              </Link>
              <Link to="/signup" className="btn btn-sm btn-primary">
                Register
              </Link>
            </div>
          )}

          {/* Mobile hamburger menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            className="btn btn-outline btn-sm"
            style={{ display: 'none', padding: '6px 8px' }}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>
      </div>

      {/* Mobile Drawer (visible if menu opened) */}
      {mobileMenuOpen && (
        <div style={{
          backgroundColor: 'var(--color-card-bg)',
          borderTop: '1px solid var(--color-border)',
          padding: '16px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}>
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            style={{ color: 'var(--color-text-main)', textDecoration: 'none', fontWeight: 600, padding: '8px 0' }}
          >
            Home
          </Link>
          <Link
            to="/how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            style={{ color: 'var(--color-text-main)', textDecoration: 'none', fontWeight: 600, padding: '8px 0' }}
          >
            How It Works
          </Link>
          <Link
            to="/about"
            onClick={() => setMobileMenuOpen(false)}
            style={{ color: 'var(--color-text-main)', textDecoration: 'none', fontWeight: 600, padding: '8px 0' }}
          >
            About
          </Link>
          <Link
            to="/team"
            onClick={() => setMobileMenuOpen(false)}
            style={{ color: 'var(--color-text-main)', textDecoration: 'none', fontWeight: 600, padding: '8px 0' }}
          >
            Our Team
          </Link>
          {isAuthenticated && (
            <Link
              to={getDashboardPath()}
              onClick={() => setMobileMenuOpen(false)}
              className="btn btn-primary btn-sm"
              style={{ width: '100%', marginTop: '8px' }}
            >
              Go to Dashboard
            </Link>
          )}
        </div>
      )}
    </header>
  )
}
