import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import client from '../../api/client';
import ApplicationPendingPage from './ApplicationPendingPage';

export default function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Customer with pending application state
  const [pendingApp, setPendingApp] = useState(null);

  // If already logged in, redirect based on role
  if (isAuthenticated && user) {
    if (['admin', 'superadmin', 'super_admin', 'super-admin', 'super admin'].includes(user.role?.toLowerCase())) return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'vendor') return <Navigate to="/vendor/dashboard" replace />;
  }

  // Show pending application page
  if (pendingApp) {
    return (
      <ApplicationPendingPage
        status={pendingApp.status}
        storeName={pendingApp.storeName}
      />
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login(email.trim(), password);
      const userRole = loggedInUser.role?.toLowerCase();

      if (['admin', 'superadmin', 'super_admin', 'super-admin', 'super admin'].includes(userRole)) {
        navigate('/admin/dashboard', { replace: true });
      } else if (userRole === 'vendor') {
        navigate('/vendor/dashboard', { replace: true });
      } else if (userRole === 'customer') {
        // Customer trying to log in — check if they have a pending vendor application
        try {
          const { data } = await client.get('/vendor-applications/me');
          if (data.data && data.data.status === 'pending') {
            setPendingApp({ status: 'pending', storeName: data.data.storeName });
          } else if (data.data && data.data.status === 'rejected') {
            setPendingApp({ status: 'rejected', storeName: data.data.storeName });
          } else {
            setError('Only admin and vendor accounts can access this portal. Please apply as a vendor first.');
          }
        } catch {
          setError('Only admin and vendor accounts can access this portal.');
        }
        // Clear tokens — customers can't use the portal
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Login failed. Please check your credentials.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-card">
        {/* ── Active Admin-style dark header bar ── */}
        <div className="auth-card-header">
          <h2>UK Marketplace — Admin Portal Login</h2>
        </div>

        <div className="auth-card-body">
          {error && (
            <div className="auth-error">
              <AlertCircle size={14} />
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-form-row">
              <label className="form-label" htmlFor="login-email">
                Email*
              </label>
              <input
                id="login-email"
                className="form-input"
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                autoFocus
              />
            </div>

            <div className="auth-form-row">
              <label className="form-label" htmlFor="login-password">
                Password*
              </label>
              <div style={{ position: 'relative', flex: 1, display: 'flex' }}>
                <input
                  id="login-password"
                  className="form-input"
                  style={{ width: '100%', paddingRight: '40px' }}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--gray-500)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 0
                  }}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="auth-form-actions">
              <label className="form-checkbox">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember me
              </label>
            </div>

            <div className="auth-form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
                id="login-submit-btn"
              >
                {submitting ? (
                  <>
                    <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2, borderTopColor: '#fff' }} />
                    Signing in…
                  </>
                ) : (
                  'Login'
                )}
              </button>
            </div>
          </form>
        </div>

        <div className="auth-info">
          Want to become a vendor?{' '}
          <Link to="/signup" style={{ color: 'var(--color-text-brand)', fontWeight: 'var(--weight-semibold)' }}>
            Apply Here
          </Link>
        </div>
      </div>
    </div>
  );
}
