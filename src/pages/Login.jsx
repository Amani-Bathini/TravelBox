import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const REMEMBERED_EMAIL_KEY = 'travelbox_remembered_email';

export default function Login() {
  const { login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showForgotHelp, setShowForgotHelp] = useState(false);
  const [showDemoAccess, setShowDemoAccess] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(REMEMBERED_EMAIL_KEY);
      if (saved) {
        setEmail(saved);
        setRememberMe(true);
      }
    } catch {
      // Ignore storage read issues
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
    if (!emailValid) {
      setError('Please enter a valid email address.');
      return;
    }

    const res = login(trimmedEmail, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }

    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBERED_EMAIL_KEY, trimmedEmail);
      } else {
        localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }
    } catch {
      // Ignore storage write issues
    }

    notify(`Welcome back, ${res.user.name}!`);
    if (res.user.role === 'admin') {
      navigate('/admin', { replace: true });
    } else {
      const redirectTo = location.state?.from || '/dashboard';
      navigate(redirectTo, { replace: true });
    }
  };

  const handleForgotPassword = () => {
    setError('');
    setShowForgotHelp((prev) => !prev);
    if (!showForgotHelp) {
      setInfoMessage(
        'Frontend demo mode: use Quick Demo Access below or create a new customer account to sign in immediately.'
      );
    } else {
      setInfoMessage('');
    }
  };

  const fillDemoCustomer = () => {
    setEmail('maya.lin@example.com');
    setPassword('Travel@123');
    setError('');
    setInfoMessage('');
  };

  const fillDemoAdmin = () => {
    setEmail('admin@travelbox.com');
    setPassword('Admin@123');
    setError('');
    setInfoMessage('');
  };

  return (
    <section className="tb-login-page">
      <div className="tb-login-bg-scrim" aria-hidden="true" />

      <div className="tb-login-inner">
        <div className="row align-items-center g-4 w-100 m-0">
          {/* Mobile Compact Travel Visual Preview (Desktop shows left full airport composition natively) */}
          <div className="col-12 d-lg-none px-0">
            <div className="tb-login-mobile-visual">
              <img
                src="/images/login-airport-bg.jpg"
                alt="Airport sunset terminal with turquoise suitcase, straw hat, camera, passport and Travel More neon sign"
                className="tb-login-mobile-img"
              />
            </div>
          </div>

          {/* Left Desktop Spacer keeping suitcase, neon sign, camera & passport completely unobstructed */}
          <div className="d-none d-lg-block col-lg-6 col-xl-7" aria-hidden="true" />

          {/* Right Translucent Glassmorphism Login Card */}
          <div className="col-12 col-md-9 col-lg-6 col-xl-5 mx-auto ms-lg-auto px-0 px-sm-2">
            <div className="tb-login-card-wrap">
              {/* Decorative Floating Airplane + Dotted Flight Path at Top-Right */}
              <svg
                className="tb-login-card-plane"
                viewBox="0 0 180 76"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M12 18 C 44 48, 86 14, 114 36 C 132 50, 102 64, 98 46 C 94 28, 134 26, 156 18"
                  stroke="#07576A"
                  strokeOpacity="0.45"
                  strokeWidth="1.6"
                  strokeDasharray="4 5"
                />
                <path
                  d="M153 12 L173 9 L161 23 L160 31 L153 23 L144 24 L148 18 L142 13 Z"
                  fill="#07576A"
                />
              </svg>

              <div className="tb-login-glass-card">
                <div className="text-center mb-3">
                  <div className="tb-login-logo-box mx-auto mb-2">
                    <Briefcase size={22} strokeWidth={2} />
                  </div>

                  <h1 className="tb-login-heading mb-1">
                    <span className="tb-login-heading-teal">Welcome </span>
                    <span className="tb-login-heading-orange">Back!</span>
                  </h1>

                  <p className="tb-login-subtitle mb-1">
                    Sign in to TravelBox and continue your journey.
                  </p>

                  <svg
                    className="tb-login-squiggle"
                    viewBox="0 0 124 12"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 7 Q 10 1, 18 7 T 34 7 T 50 7 T 66 7 T 82 7 T 98 7 T 114 7 T 122 6"
                      stroke="#E96C36"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                {error && (
                  <div
                    className="alert alert-danger d-flex align-items-center gap-2 small py-2 mb-3 rounded-3"
                    role="alert"
                  >
                    <AlertCircle size={16} className="flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {infoMessage && (
                  <div
                    className="alert d-flex align-items-start gap-2 small py-2 mb-3 rounded-3"
                    style={{
                      backgroundColor: 'rgba(255, 241, 237, 0.92)',
                      color: '#07576A',
                      border: '1px solid rgba(233, 108, 54, 0.35)',
                    }}
                    role="status"
                  >
                    <CheckCircle2 size={16} className="flex-shrink-0 mt-1" style={{ color: '#E96C36' }} />
                    <span>{infoMessage}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                  {/* Email Address */}
                  <div className="mb-2">
                    <label
                      htmlFor="login-email"
                      className="form-label tb-login-label d-inline-flex align-items-center gap-2"
                    >
                      <Mail size={14} style={{ color: '#5eead4' }} />
                      <span>Email Address</span>
                    </label>
                    <div className="position-relative">
                      <Mail
                        size={16}
                        className="tb-login-input-icon"
                        aria-hidden="true"
                      />
                      <input
                        id="login-email"
                        type="email"
                        className="form-control tb-login-input"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="mb-2">
                    <label
                      htmlFor="login-password"
                      className="form-label tb-login-label d-inline-flex align-items-center gap-2"
                    >
                      <Lock size={14} style={{ color: '#5eead4' }} />
                      <span>Password</span>
                    </label>
                    <div className="position-relative">
                      <Lock
                        size={16}
                        className="tb-login-input-icon"
                        aria-hidden="true"
                      />
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        className="form-control tb-login-input tb-login-input-pass"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                      />
                      <button
                        type="button"
                        className="tb-login-eye-btn"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        title={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Remember Me + Forgot Password */}
                  <div className="d-flex align-items-center justify-content-between gap-2 mb-3 mt-1">
                    <div className="form-check m-0">
                      <input
                        id="login-remember"
                        type="checkbox"
                        className="form-check-input tb-login-checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                      />
                      <label
                        htmlFor="login-remember"
                        className="form-check-label tb-login-remember-label"
                      >
                        Remember Me
                      </label>
                    </div>

                    <button
                      type="button"
                      className="btn btn-link p-0 tb-login-forgot-link"
                      onClick={handleForgotPassword}
                    >
                      Forgot Password?
                    </button>
                  </div>

                  {/* Full-width Pill Dark Teal Sign In Button */}
                  <button
                    type="submit"
                    className="btn tb-login-submit-btn w-100 d-inline-flex align-items-center justify-content-center gap-2 mb-2"
                  >
                    <LogIn size={17} />
                    <span>Sign In</span>
                  </button>
                </form>

                <div className="text-center tb-login-register-line">
                  <span style={{ color: '#cbd5e1', fontWeight: 500 }}>New to TravelBox? </span>
                  <Link to="/register" className="tb-login-register-link">
                    Create a customer account
                  </Link>
                </div>

                {/* Discreet Toggleable Demo Access preserving existing demo credentials */}
                <div className="text-center mt-2 pt-2 border-top border-light border-opacity-25">
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
                    style={{ color: '#5eead4', fontSize: '0.76rem' }}
                    onClick={() => setShowDemoAccess((prev) => !prev)}
                  >
                    {showDemoAccess ? 'Hide Quick Demo Credentials' : 'Quick Demo Credentials'}
                  </button>

                  {showDemoAccess && (
                    <div className="d-flex flex-wrap justify-content-center gap-2 mt-2">
                      <button
                        type="button"
                        className="btn btn-sm d-inline-flex align-items-center gap-1 rounded-pill px-3"
                        style={{
                          backgroundColor: '#14191e',
                          color: '#ffffff',
                          border: '1px solid rgba(255, 255, 255, 0.22)',
                          fontSize: '0.76rem',
                          fontWeight: 600,
                        }}
                        onClick={fillDemoCustomer}
                      >
                        <UserCheck size={13} /> Demo Customer
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm d-inline-flex align-items-center gap-1 rounded-pill px-3"
                        style={{
                          backgroundColor: '#14191e',
                          color: '#ffffff',
                          border: '1px solid rgba(255, 255, 255, 0.22)',
                          fontSize: '0.76rem',
                          fontWeight: 600,
                        }}
                        onClick={fillDemoAdmin}
                      >
                        <ShieldCheck size={13} /> Super Admin
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
