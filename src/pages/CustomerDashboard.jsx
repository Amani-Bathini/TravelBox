import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Heart,
  Pencil,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Truck,
  User,
  Wallet,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import {
  formatCurrency,
  formatDate,
  handleImgError,
} from '../utils/formatters';

function getDashboardStatusStyle(status) {
  switch (status) {
    case 'Delivered':
      return {
        bg: '#DCFCE7',
        color: '#166534',
        Icon: CheckCircle2,
      };
    case 'Confirmed':
      return {
        bg: '#DBEAFE',
        color: '#1D4ED8',
        Icon: CheckCircle2,
      };
    case 'Shipped':
      return {
        bg: '#E0E7FF',
        color: '#4338CA',
        Icon: Truck,
      };
    case 'Cancelled':
      return {
        bg: '#FEE2E2',
        color: '#B91C1C',
        Icon: XCircle,
      };
    default:
      return {
        bg: '#FEF3C7',
        color: '#B45309',
        Icon: Clock,
      };
  }
}

export default function CustomerDashboard() {
  const { currentUser, updateProfile } = useAuth();
  const { customerOrders, wishlistProducts, cartCount } = useStore();
  const { notify } = useToast();
  const nameInputRef = useRef(null);

  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    address: currentUser?.address || '',
    newPassword: '',
  });

  const totalSpent = customerOrders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  const recentOrders = customerOrders.slice(0, 4);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) {
      notify('Name cannot be empty.', 'error');
      return;
    }
    if (profileForm.newPassword && profileForm.newPassword.length < 6) {
      notify('New password must be at least 6 characters.', 'error');
      return;
    }
    const res = updateProfile(profileForm);
    if (res.ok) {
      notify('Profile updated successfully.');
      setProfileForm((prev) => ({ ...prev, newPassword: '' }));
    }
  };

  const handleFocusEditProfile = () => {
    nameInputRef.current?.focus();
    nameInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const stats = [
    {
      label: 'Total Orders',
      value: customerOrders.length,
      to: '/my-orders',
      iconBg: '#E2F5EB',
      iconColor: '#0F5B46',
      Icon: ShoppingBag,
    },
    {
      label: 'Total Spent',
      value: formatCurrency(totalSpent),
      to: '/my-orders',
      iconBg: '#E1F4F1',
      iconColor: '#07576A',
      Icon: Wallet,
    },
    {
      label: 'Saved Wishlist',
      value: wishlistProducts.length,
      to: '/wishlist',
      iconBg: '#FFF0E4',
      iconColor: '#E96C36',
      Icon: Heart,
    },
    {
      label: 'Items in Cart',
      value: cartCount,
      to: '/cart',
      iconBg: '#EFEAFE',
      iconColor: '#4338CA',
      Icon: ShoppingCart,
    },
  ];

  return (
    <section className="tb-dashboard-page">
      <div className="container-fluid tb-dash-container">
        {/* Welcome Header */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
          <div>
            <h1 className="tb-dash-title mb-1">Welcome back, {currentUser?.name}</h1>
            <p className="tb-dash-subtitle mb-0">
              Manage your travel orders, saved gear, and account preferences.
            </p>
          </div>
          <Link
            to="/build-travel-box"
            className="btn tb-dash-cta-btn d-inline-flex align-items-center gap-2 align-self-start align-self-md-auto"
          >
            <Sparkles size={16} />
            <span>Build New Travel Box</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* 4 Metric Cards */}
        <div className="row g-3 mb-4">
          {stats.map((stat) => {
            const StatIcon = stat.Icon;
            return (
              <div key={stat.label} className="col-6 col-xl-3">
                <Link to={stat.to} className="tb-dash-stat-card text-decoration-none">
                  <div className="d-flex align-items-center gap-3 min-w-0">
                    <div
                      className="tb-dash-stat-icon flex-shrink-0"
                      style={{ backgroundColor: stat.iconBg, color: stat.iconColor }}
                    >
                      <StatIcon size={20} strokeWidth={2} />
                    </div>
                    <div className="min-w-0">
                      <div className="tb-dash-stat-label">{stat.label}</div>
                      <div className="tb-dash-stat-value text-truncate">{stat.value}</div>
                    </div>
                  </div>
                  <ArrowRight size={16} className="tb-dash-stat-arrow flex-shrink-0" />
                </Link>
              </div>
            );
          })}
        </div>

        {/* Main 2-Column Dashboard Panels */}
        <div className="row g-4 align-items-start">
          {/* Left Column: Recent Orders + Wishlist Summary */}
          <div className="col-lg-7">
            <div className="tb-dash-panel mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="tb-dash-panel-title d-flex align-items-center gap-2 mb-0">
                  <ShoppingCart size={19} style={{ color: '#073B46' }} />
                  <span>Recent Orders</span>
                </h2>
                <Link
                  to="/my-orders"
                  className="tb-dash-link d-inline-flex align-items-center gap-1"
                >
                  <span>View All Orders</span>
                  <ArrowRight size={14} />
                </Link>
              </div>

              {recentOrders.length === 0 ? (
                <div className="text-center py-4">
                  <p className="text-secondary small mb-3">You have not placed any orders yet.</p>
                  <Link to="/shop" className="btn btn-sm tb-dash-save-btn px-4">
                    Start Shopping
                  </Link>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table tb-dash-table align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th className="text-end">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentOrders.map((ord) => {
                        const badge = getDashboardStatusStyle(ord.status);
                        const StatusIcon = badge.Icon;
                        return (
                          <tr key={ord.id}>
                            <td className="fw-semibold" style={{ color: '#073B46' }}>
                              {ord.id}
                            </td>
                            <td style={{ color: '#3B525A' }}>{formatDate(ord.createdAt)}</td>
                            <td>
                              <span
                                className="tb-dash-status-pill"
                                style={{ backgroundColor: badge.bg, color: badge.color }}
                              >
                                <StatusIcon size={13} />
                                <span>{ord.status}</span>
                              </span>
                            </td>
                            <td className="text-end fw-bold" style={{ color: '#073B46' }}>
                              {formatCurrency(ord.total)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="tb-dash-panel">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="tb-dash-panel-title d-flex align-items-center gap-2 mb-0">
                  <Heart size={18} style={{ color: '#E96C36' }} />
                  <span>Wishlist Summary</span>
                </h2>
                <Link
                  to="/wishlist"
                  className="tb-dash-link d-inline-flex align-items-center gap-1"
                >
                  <span>Manage Wishlist</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
              {wishlistProducts.length === 0 ? (
                <p className="text-secondary small mb-0">
                  No items saved in your wishlist yet.
                </p>
              ) : (
                <div className="row g-3">
                  {wishlistProducts.slice(0, 4).map((p) => (
                    <div key={p.id} className="col-sm-6">
                      <Link
                        to={`/product/${p.id}`}
                        className="tb-dash-wish-item d-flex align-items-center gap-2 text-decoration-none"
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          className="rounded-2 object-fit-cover flex-shrink-0"
                          style={{ width: 46, height: 46 }}
                          onError={handleImgError}
                        />
                        <div className="overflow-hidden">
                          <div className="small fw-semibold text-truncate" style={{ color: '#073B46' }}>
                            {p.name}
                          </div>
                          <div className="small" style={{ color: '#526A73' }}>
                            {formatCurrency(p.price)}
                          </div>
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Profile & Account Settings */}
          <div className="col-lg-5">
            <div className="tb-dash-panel">
              <h2 className="tb-dash-panel-title d-flex align-items-center gap-2 mb-3">
                <Settings size={19} style={{ color: '#073B46' }} />
                <span>Profile & Account Settings</span>
              </h2>

              <div className="tb-dash-profile-banner d-flex align-items-center justify-content-between gap-2 mb-3">
                <div className="d-flex align-items-center gap-3 min-w-0">
                  <div className="tb-dash-avatar flex-shrink-0">
                    <User size={21} strokeWidth={1.9} />
                  </div>
                  <div className="min-w-0">
                    <div className="fw-bold text-truncate" style={{ color: '#073B46', fontSize: '0.96rem' }}>
                      {currentUser?.name}
                    </div>
                    <div className="text-truncate" style={{ color: '#4A626B', fontSize: '0.79rem' }}>
                      {currentUser?.email}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm tb-dash-edit-pill flex-shrink-0 d-inline-flex align-items-center gap-1"
                  onClick={handleFocusEditProfile}
                >
                  <Pencil size={12} />
                  <span>Edit Profile</span>
                </button>
              </div>

              <form onSubmit={handleSaveProfile}>
                <div className="mb-2">
                  <label className="form-label tb-dash-field-label">Full Name</label>
                  <input
                    ref={nameInputRef}
                    type="text"
                    className="form-control tb-dash-input"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="row g-2 mb-2">
                  <div className="col-sm-6">
                    <label className="form-label tb-dash-field-label">Phone Number</label>
                    <input
                      type="tel"
                      className="form-control tb-dash-input"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                  <div className="col-sm-6">
                    <label className="form-label tb-dash-field-label">Default Address</label>
                    <input
                      type="text"
                      className="form-control tb-dash-input"
                      value={profileForm.address}
                      onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
                      placeholder="City, State"
                    />
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label tb-dash-field-label">New Password (optional)</label>
                  <input
                    type="password"
                    className="form-control tb-dash-input"
                    placeholder="Leave blank to keep current password"
                    value={profileForm.newPassword}
                    onChange={(e) => setProfileForm((p) => ({ ...p, newPassword: e.target.value }))}
                  />
                </div>
                <button type="submit" className="btn tb-dash-save-btn w-100">
                  Save Profile Changes
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Signature Script Tagline */}
        <div className="tb-dash-tagline mt-4">
          Explore More. Travel Better.
        </div>
      </div>
    </section>
  );
}
