import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, LogOut, Settings, Store } from 'lucide-react';
import AdminSidebar from './AdminSidebar';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export default function AdminLayout({ title, subtitle, actions, children }) {
  const { currentUser, logout } = useAuth();
  const { allOrders, products } = useStore();
  const navigate = useNavigate();

  const [bellOpen, setBellOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const controlsRef = useRef(null);

  const pendingCount = allOrders.filter((o) => o.status === 'Pending').length;
  const lowStockCount = products.filter((p) => p.stock <= 10).length;
  const hasNotifications = pendingCount > 0 || lowStockCount > 0;
  const initialLetter = (currentUser?.name?.trim()?.[0] || 'A').toUpperCase();

  useEffect(() => {
    const onOutside = (e) => {
      if (controlsRef.current && !controlsRef.current.contains(e.target)) {
        setBellOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    navigate('/');
  };

  return (
    <div className="tb-admin-shell d-flex flex-column flex-lg-row">
      <AdminSidebar />
      <main className="tb-admin-main flex-grow-1 overflow-auto tb-page-enter">
        <div className="tb-admin-hero-backdrop" aria-hidden="true" />
        <div className="tb-admin-dunes-backdrop" aria-hidden="true" />

        <div className="tb-admin-content position-relative">
          {/* Desert Luxury Header + Top-Right Notification Bell & Super Admin Profile Cluster */}
          <div className="d-flex justify-content-between align-items-start gap-3 mb-4">
            <div className="pt-1">
              <h1 className="tb-admin-title mb-2">{title}</h1>
              <div className="tb-admin-title-bar mb-2" aria-hidden="true" />
              {subtitle && <p className="tb-admin-subtitle mb-0">{subtitle}</p>}
            </div>

            <div className="d-flex align-items-center gap-2 flex-shrink-0" ref={controlsRef}>
              {actions && <div className="d-none d-lg-flex gap-2 align-items-center me-2">{actions}</div>}

              <div className="position-relative">
                <button
                  type="button"
                  className="tb-admin-bell-btn"
                  aria-label="Store notifications"
                  onClick={() => {
                    setBellOpen((o) => !o);
                    setProfileOpen(false);
                  }}
                >
                  <Bell size={18} strokeWidth={2} />
                  {hasNotifications && <span className="tb-admin-bell-dot" />}
                </button>

                {bellOpen && (
                  <div className="tb-admin-popover">
                    <div className="fw-bold small mb-2" style={{ color: '#2A1E17' }}>
                      Store Alerts
                    </div>
                    <Link
                      to="/admin/orders"
                      className="tb-admin-popover-item"
                      onClick={() => setBellOpen(false)}
                    >
                      <span>Pending Orders</span>
                      <span className="tb-admin-count-pill">{pendingCount}</span>
                    </Link>
                    <Link
                      to="/admin/products"
                      className="tb-admin-popover-item"
                      onClick={() => setBellOpen(false)}
                    >
                      <span>Low-Stock Items (≤10)</span>
                      <span className="tb-admin-count-pill">{lowStockCount}</span>
                    </Link>
                  </div>
                )}
              </div>

              <div className="position-relative">
                <button
                  type="button"
                  className="tb-admin-avatar-btn"
                  aria-label="Admin profile menu"
                  onClick={() => {
                    setProfileOpen((o) => !o);
                    setBellOpen(false);
                  }}
                >
                  <span className="tb-admin-avatar-circle">{initialLetter}</span>
                  <ChevronDown size={15} style={{ color: '#2A1E17' }} />
                </button>

                {profileOpen && (
                  <div className="tb-admin-popover">
                    <div className="pb-2 mb-2 border-bottom" style={{ borderColor: '#EBDCCB' }}>
                      <div className="fw-bold small text-truncate" style={{ color: '#2A1E17' }}>
                        {currentUser?.name || 'Super Admin'}
                      </div>
                      <div className="text-truncate" style={{ color: '#6E5849', fontSize: '0.74rem' }}>
                        {currentUser?.email}
                      </div>
                    </div>
                    <Link
                      to="/admin/settings"
                      className="tb-admin-popover-item"
                      onClick={() => setProfileOpen(false)}
                    >
                      <span className="d-inline-flex align-items-center gap-2">
                        <Settings size={14} /> Settings
                      </span>
                    </Link>
                    <Link
                      to="/"
                      className="tb-admin-popover-item"
                      onClick={() => setProfileOpen(false)}
                    >
                      <span className="d-inline-flex align-items-center gap-2">
                        <Store size={14} /> View Storefront
                      </span>
                    </Link>
                    <button
                      type="button"
                      className="tb-admin-popover-item border-0 bg-transparent w-100 text-start text-danger"
                      onClick={handleLogout}
                    >
                      <span className="d-inline-flex align-items-center gap-2">
                        <LogOut size={14} /> Logout
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {actions && <div className="d-flex flex-wrap gap-2 mb-3 d-lg-none">{actions}</div>}

          {children}
        </div>
      </main>
    </div>
  );
}
