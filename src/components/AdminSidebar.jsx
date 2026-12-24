import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Box,
  Briefcase,
  ClipboardList,
  FolderKanban,
  LayoutGrid,
  LogOut,
  Menu,
  Plane,
  Settings,
  Store,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminSidebar() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <div className="tb-admin-sidebar-shell">
      {/* Shared SVG ClipPath for True Asymmetrical Organic Sidebar Silhouette on Desktop */}
      <svg
        width="0"
        height="0"
        style={{ position: 'absolute', pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <defs>
          <clipPath id="tbAdminSidebarCurve" clipPathUnits="objectBoundingBox">
            <path d="M 0 0 L 0.72 0 C 0.90 0.015, 0.94 0.10, 0.92 0.24 C 0.89 0.40, 0.86 0.56, 0.90 0.74 C 0.93 0.88, 0.91 0.985, 0.74 1 L 0 1 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Sunlit Golden-Sand Organic Crescent Layer Behind Sidebar Right Curve */}
      <svg
        className="tb-admin-sidebar-gold-svg d-none d-lg-block"
        viewBox="0 0 120 800"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="tbGoldRibbon" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#DFAD67" stopOpacity="0.95" />
            <stop offset="42%" stopColor="#E9C38C" stopOpacity="0.88" />
            <stop offset="78%" stopColor="#F1D5AA" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#F3E2C8" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <path
          d="M 18 0 L 66 0 C 98 18, 108 82, 82 220 C 56 360, 50 510, 74 650 C 90 740, 82 786, 48 800 L 18 800 Z"
          fill="url(#tbGoldRibbon)"
        />
      </svg>

      <aside className="tb-admin-sidebar d-flex flex-column justify-content-between">
        {/* Bottom Desert Mountain & Flight Path Artwork */}
        <svg
          className="tb-admin-sidebar-dunes d-none d-lg-block"
          viewBox="0 0 280 180"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M14 148 C 72 142, 134 114, 186 58"
            stroke="#D7AC70"
            strokeOpacity="0.48"
            strokeWidth="1.5"
            strokeDasharray="3 4"
          />
          <path
            d="M186 42 L205 37 L195 51 L194 58 L188 51 L181 52 L184 47 L179 43 Z"
            fill="#D9823B"
            fillOpacity="0.95"
          />
          <path
            d="M0 132 Q 52 100, 120 124 T 242 110 L 280 118 L 280 180 L 0 180 Z"
            fill="#1D2A1F"
            fillOpacity="0.72"
          />
          <path
            d="M0 148 Q 80 126, 158 144 T 280 134 L 280 180 L 0 180 Z"
            fill="#152017"
            fillOpacity="0.9"
          />
        </svg>

        <div className="position-relative" style={{ zIndex: 2 }}>
          {/* Brand Row + Mobile Menu Button */}
          <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
            <Link
              to="/admin"
              className="tb-admin-brand d-flex align-items-center gap-2 text-decoration-none px-1 py-1"
              onClick={closeMobile}
            >
              <span className="tb-admin-brand-icon">
                <Briefcase size={18} strokeWidth={2} />
              </span>
              <span className="tb-admin-brand-text">
                Travel<span style={{ color: '#D9823B' }}>Box</span> Admin
              </span>
            </Link>

            <button
              type="button"
              className="btn btn-sm d-lg-none text-white border border-white border-opacity-25 rounded-3 px-2 py-1"
              aria-label="Toggle admin menu"
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>

          <div className={`${mobileOpen ? 'd-block' : 'd-none'} d-lg-block`}>
            {/* Signed in as Super Admin */}
            <div className="tb-admin-identity px-1 mb-4">
              <div className="tb-admin-role-label">Signed in as Super Admin</div>
              <div className="d-flex align-items-center gap-2 mt-1">
                <User size={13} style={{ color: '#D7AC70', flexShrink: 0 }} />
                <span className="tb-admin-email text-truncate">{currentUser?.email}</span>
              </div>
            </div>

            {/* Navigation Links */}
            <nav className="d-flex flex-column gap-1">
              <NavLink to="/admin" end className="tb-admin-link" onClick={closeMobile}>
                <LayoutGrid size={17} />
                <span>Overview</span>
              </NavLink>
              <NavLink to="/admin/products" className="tb-admin-link" onClick={closeMobile}>
                <Box size={17} />
                <span>Products</span>
              </NavLink>
              <NavLink to="/admin/categories" className="tb-admin-link" onClick={closeMobile}>
                <FolderKanban size={17} />
                <span>Categories</span>
              </NavLink>
              <NavLink to="/admin/kits" className="tb-admin-link" onClick={closeMobile}>
                <Plane size={17} />
                <span>Travel Kits</span>
              </NavLink>
              <NavLink to="/admin/customers" className="tb-admin-link" onClick={closeMobile}>
                <Users size={17} />
                <span>Customers</span>
              </NavLink>
              <NavLink to="/admin/orders" className="tb-admin-link" onClick={closeMobile}>
                <ClipboardList size={17} />
                <span>Orders</span>
              </NavLink>
              <NavLink to="/admin/settings" className="tb-admin-link" onClick={closeMobile}>
                <Settings size={17} />
                <span>Settings</span>
              </NavLink>
            </nav>

            {/* Mobile Quick Actions */}
            <div className="d-lg-none mt-3 pt-2 border-top border-white border-opacity-25 d-flex gap-2">
              <Link
                to="/"
                className="tb-admin-link tb-admin-link-subtle flex-grow-1 justify-content-center"
                onClick={closeMobile}
              >
                <Store size={15} />
                <span>Storefront</span>
              </Link>
              <button
                type="button"
                className="tb-admin-link tb-admin-link-subtle flex-grow-1 justify-content-center border-0 bg-transparent"
                onClick={handleLogout}
              >
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Bottom Branding + Sleek Utility Links */}
        <div className="position-relative d-none d-lg-block mt-4 pt-2" style={{ zIndex: 2 }}>
          <div className="tb-admin-sidebar-tagline mb-3 px-2 text-center">
            <div>Explore More...</div>
            <div>Book Better...</div>
          </div>

          <div className="d-flex align-items-center justify-content-between gap-1 px-1 pt-2 tb-admin-footer-actions">
            <Link to="/" className="tb-admin-mini-action text-decoration-none">
              <Store size={13} />
              <span>Storefront</span>
            </Link>
            <button
              type="button"
              className="tb-admin-mini-action border-0 bg-transparent"
              onClick={handleLogout}
            >
              <LogOut size={13} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
