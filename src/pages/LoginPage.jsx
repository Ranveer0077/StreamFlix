import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function LoginPage() {
  const { user, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('user@streamflix.com');
  const [password, setPassword] = useState('password123');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    document.title = 'Sign In - StreamFlix';
    if (user) {
      navigate('/profile');
    }
  }, [user, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');

    const res = login(email, password);
    if (res.success) {
      showToast(`Welcome back, ${res.user.name}!`, 'success');
      navigate('/profile');
    } else {
      setErrorMessage(res.error || 'Invalid credentials.');
    }
  };

  return (
    <main className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Sign in to your StreamFlix account</p>
        </div>

        {/* Demo Credentials Callout */}
        <div
          style={{
            background: 'rgba(139, 92, 246, 0.12)',
            border: '1px solid var(--border-accent)',
            padding: '0.8rem 1rem',
            borderRadius: 'var(--radius-md)',
            marginBottom: '1.5rem',
            fontSize: 'var(--font-size-xs)',
            color: 'var(--text-secondary)'
          }}
        >
          <strong style={{ color: 'var(--accent-purple)', display: 'block', marginBottom: '0.2rem' }}>
            Demo Account Credentials:
          </strong>
          Email: <code style={{ color: '#fff' }}>user@streamflix.com</code>
          <br />
          Password: <code style={{ color: '#fff' }}>password123</code>
        </div>

        {errorMessage && (
          <div
            id="login-error-alert"
            style={{
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: 'var(--color-danger)',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              fontSize: 'var(--font-size-sm)',
              marginBottom: '1.25rem'
            }}
          >
            {errorMessage}
          </div>
        )}

        <form id="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">
              Email Address
            </label>
            <input
              type="email"
              id="login-email"
              className="form-input"
              placeholder="user@streamflix.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">
              Password
            </label>
            <input
              type="password"
              id="login-password"
              className="form-input"
              placeholder="••••••••"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '1rem', padding: '0.8rem' }}
          >
            Sign In
          </button>
        </form>

        <div
          style={{
            textAlign: 'center',
            marginTop: '1.5rem',
            fontSize: 'var(--font-size-sm)',
            color: 'var(--text-secondary)'
          }}
        >
          New to StreamFlix?{' '}
          <Link to="/signup" style={{ color: 'var(--accent-purple)', fontWeight: 700 }}>
            Create an account
          </Link>
        </div>
      </div>
    </main>
  );
}
