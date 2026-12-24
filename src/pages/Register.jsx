import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Briefcase,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const { register } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const res = register(form);
    if (!res.ok) {
      setError(res.error);
      return;
    }

    notify('Account created! Welcome to TravelBox.');
    navigate('/dashboard', { replace: true });
  };

  return (
    <section className="tb-login-page">
      <div className="tb-login-bg-scrim" aria-hidden="true" />

      <div className="tb-login-inner">
        <div className="row align-items-center g-3 w-100 m-0">
          {/* Mobile Compact Travel Visual Preview */}
          <div className="col-12 d-lg-none px-0">
            <div className="tb-login-mobile-visual">
              <img
                src="/images/login-airport-bg.jpg"
                alt="Airport sunset terminal with turquoise suitcase, straw hat, camera, passport and Travel More neon sign"
                className="tb-login-mobile-img"
              />
            </div>
          </div>

          {/* Left Desktop Spacer keeping airport suitcase & sunset composition visible */}
          <div className="d-none d-lg-block col-lg-5 col-xl-6" aria-hidden="true" />

          {/* Right Translucent Glassmorphism Create Account Card */}
          <div className="col-12 col-md-10 col-lg-7 col-xl-6 mx-auto ms-lg-auto px-0 px-sm-2">
            <div className="tb-login-card-wrap tb-register-card-wrap">
              {/* Decorative Floating Airplane + Dotted Flight Path */}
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
                    <span className="tb-login-heading-teal">Create </span>
                    <span className="tb-login-heading-orange">Account</span>
                  </h1>

                  <p className="tb-login-subtitle mb-1">
                    Save custom travel boxes, manage wishlists, and track orders.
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
                    className="alert alert-danger d-flex align-items-center gap-2 small py-2 mb-2 rounded-3"
                    role="alert"
                  >
                    <AlertCircle size={16} className="flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                  <div className="row g-2">
                    <div className="col-sm-6">
                      <label
                        htmlFor="register-name"
                        className="form-label tb-login-label d-inline-flex align-items-center gap-1"
                      >
                        <User size={13} style={{ color: '#5eead4' }} />
                        <span>Full Name *</span>
                      </label>
                      <div className="position-relative">
                        <User size={15} className="tb-login-input-icon" aria-hidden="true" />
                        <input
                          id="register-name"
                          type="text"
                          className="form-control tb-login-input"
                          placeholder="Alex Rivera"
                          value={form.name}
                          onChange={(e) => handleChange('name', e.target.value)}
                          autoComplete="name"
                          required
                        />
                      </div>
                    </div>

                    <div className="col-sm-6">
                      <label
                        htmlFor="register-email"
                        className="form-label tb-login-label d-inline-flex align-items-center gap-1"
                      >
                        <Mail size={13} style={{ color: '#5eead4' }} />
                        <span>Email Address *</span>
                      </label>
                      <div className="position-relative">
                        <Mail size={15} className="tb-login-input-icon" aria-hidden="true" />
                        <input
                          id="register-email"
                          type="email"
                          className="form-control tb-login-input"
                          placeholder="you@example.com"
                          value={form.email}
                          onChange={(e) => handleChange('email', e.target.value)}
                          autoComplete="email"
                          required
                        />
                      </div>
                    </div>

                    <div className="col-sm-6">
                      <label
                        htmlFor="register-password"
                        className="form-label tb-login-label d-inline-flex align-items-center gap-1"
                      >
                        <Lock size={13} style={{ color: '#5eead4' }} />
                        <span>Password *</span>
                      </label>
                      <div className="position-relative">
                        <Lock size={15} className="tb-login-input-icon" aria-hidden="true" />
                        <input
                          id="register-password"
                          type={showPassword ? 'text' : 'password'}
                          className="form-control tb-login-input tb-login-input-pass"
                          placeholder="Min 6 characters"
                          value={form.password}
                          onChange={(e) => handleChange('password', e.target.value)}
                          autoComplete="new-password"
                          required
                        />
                        <button
                          type="button"
                          className="tb-login-eye-btn"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </div>

                    <div className="col-sm-6">
                      <label
                        htmlFor="register-confirm"
                        className="form-label tb-login-label d-inline-flex align-items-center gap-1"
                      >
                        <Lock size={13} style={{ color: '#5eead4' }} />
                        <span>Confirm Password *</span>
                      </label>
                      <div className="position-relative">
                        <Lock size={15} className="tb-login-input-icon" aria-hidden="true" />
                        <input
                          id="register-confirm"
                          type={showConfirmPassword ? 'text' : 'password'}
                          className="form-control tb-login-input tb-login-input-pass"
                          placeholder="Repeat password"
                          value={form.confirmPassword}
                          onChange={(e) => handleChange('confirmPassword', e.target.value)}
                          autoComplete="new-password"
                          required
                        />
                        <button
                          type="button"
                          className="tb-login-eye-btn"
                          onClick={() => setShowConfirmPassword((prev) => !prev)}
                          aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                        >
                          {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </div>

                    <div className="col-sm-6">
                      <label
                        htmlFor="register-phone"
                        className="form-label tb-login-label d-inline-flex align-items-center gap-1"
                      >
                        <Phone size={13} style={{ color: '#5eead4' }} />
                        <span>Phone (Optional)</span>
                      </label>
                      <div className="position-relative">
                        <Phone size={15} className="tb-login-input-icon" aria-hidden="true" />
                        <input
                          id="register-phone"
                          type="tel"
                          className="form-control tb-login-input"
                          placeholder="+1 (555) 123-4567"
                          value={form.phone}
                          onChange={(e) => handleChange('phone', e.target.value)}
                          autoComplete="tel"
                        />
                      </div>
                    </div>

                    <div className="col-sm-6">
                      <label
                        htmlFor="register-city"
                        className="form-label tb-login-label d-inline-flex align-items-center gap-1"
                      >
                        <MapPin size={13} style={{ color: '#5eead4' }} />
                        <span>Shipping City (Optional)</span>
                      </label>
                      <div className="position-relative">
                        <MapPin size={15} className="tb-login-input-icon" aria-hidden="true" />
                        <input
                          id="register-city"
                          type="text"
                          className="form-control tb-login-input"
                          placeholder="Seattle, WA"
                          value={form.address}
                          onChange={(e) => handleChange('address', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn tb-login-submit-btn w-100 d-inline-flex align-items-center justify-content-center gap-2 mt-3 mb-2"
                  >
                    <UserPlus size={17} />
                    <span>Create Customer Account</span>
                  </button>
                </form>

                <div className="text-center tb-login-register-line">
                  <span style={{ color: '#cbd5e1', fontWeight: 500 }}>Already have an account? </span>
                  <Link to="/login" className="tb-login-register-link">
                    Sign in here
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
