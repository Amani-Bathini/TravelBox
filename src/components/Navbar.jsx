import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export default function Navbar() {
  const { currentUser, isAdmin, isCustomer, logout } = useAuth();
  const { cartCount, wishlistIds, settings } = useStore();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cartPop, setCartPop] = useState(false);
  const dropdownRef = useRef(null);
  const prevCartCount = useRef(cartCount);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (cartCount !== prevCartCount.current) {
      setCartPop(true);
      prevCartCount.current = cartCount;
      const t = setTimeout(() => setCartPop(false), 380);
      return () => clearTimeout(t);
    }
  }, [cartCount]);

  useEffect(() => {
    const onOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, []);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    setDropdownOpen(false);
    navigate('/');
  };

  const closeAll = () => {
    setMobileOpen(false);
    setDropdownOpen(false);
  };

  return (
    <header className="tb-navbar-wrap">
      <nav className={`navbar navbar-expand-md tb-navbar-glass ${scrolled ? 'scrolled' : ''}`}>
        <div className="container-fluid px-0">
          {/* Left: Logo + Brand */}
          <Link
            to="/"
            className="navbar-brand d-flex align-items-center gap-2 fw-bold font-display m-0"
            onClick={closeAll}
            style={{ color: '#073B46', fontSize: '1.05rem', letterSpacing: '-0.02em' }}
          >
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-3 text-white shadow-sm"
              style={{ width: 32, height: 32, backgroundColor: '#073B46' }}
            >
              <Briefcase size={16} />
            </span>
            <span>
              {settings?.storeName || 'TravelBox'}
            </span>
          </Link>

          {/* Mobile Controls */}
          <div className="d-flex align-items-center gap-2 d-md-none">
            {!isAdmin && (
              <>
                <Link
                  to="/wishlist"
                  className="tb-nav-icon-btn position-relative"
                  aria-label="Wishlist"
                  onClick={closeAll}
                >
                  <Heart size={16} />
                </Link>
                <Link
                  to="/cart"
                  className="tb-nav-icon-btn position-relative"
                  aria-label="Cart"
                  onClick={closeAll}
                >
                  <ShoppingBag size={16} />
                </Link>
              </>
            )}
            <button
              className="tb-nav-icon-btn"
              type="button"
              aria-label="Toggle navigation"
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>

          {/* Center Links + Right Actions */}
          <div
            className={`collapse navbar-collapse ${
              mobileOpen ? 'show mt-3 pt-3 border-top border-dark border-opacity-10' : ''
            }`}
          >
            <ul className="navbar-nav mx-auto align-items-md-center gap-md-2">
              {!currentUser && (
                <li className="nav-item">
                  <NavLink to="/" end className="nav-link tb-nav-link" onClick={closeAll}>
                    Home
                  </NavLink>
                </li>
              )}
              <li className="nav-item">
                <NavLink to="/shop" className="nav-link tb-nav-link" onClick={closeAll}>
                  Shop
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/build-travel-box" className="nav-link tb-nav-link" onClick={closeAll}>
                  Travel Boxes
                </NavLink>
              </li>
              {isCustomer && (
                <li className="nav-item">
                  <NavLink to="/my-orders" className="nav-link tb-nav-link" onClick={closeAll}>
                    My Orders
                  </NavLink>
                </li>
              )}
              {isCustomer && (
                <li className="nav-item d-md-none">
                  <NavLink to="/dashboard" className="nav-link tb-nav-link" onClick={closeAll}>
                    My Account
                  </NavLink>
                </li>
              )}
              {isAdmin && (
                <li className="nav-item">
                  <NavLink to="/admin" className="nav-link tb-nav-link" onClick={closeAll}>
                    Admin Panel
                  </NavLink>
                </li>
              )}
            </ul>

            <div className="d-flex flex-column flex-md-row align-items-md-center gap-2 mt-3 mt-md-0">
              {!isAdmin && (
                <div className="d-none d-md-flex align-items-center gap-2 me-1">
                  <Link
                    to="/wishlist"
                    className="tb-nav-icon-btn position-relative"
                    title="Wishlist"
                    aria-label="Wishlist"
                    onClick={closeAll}
                  >
                    <Heart size={16} />
                  </Link>

                  <Link
                    to="/cart"
                    className="tb-nav-icon-btn position-relative"
                    title="Shopping Cart"
                    aria-label="Shopping Cart"
                    onClick={closeAll}
                  >
                    <ShoppingBag size={16} />
                  </Link>
                </div>
              )}

              {currentUser ? (
                <div className="d-flex flex-column flex-md-row align-items-md-center gap-2">
                  {!isAdmin && (
                    <Link
                      to="/build-travel-box"
                      className="btn tb-nav-cta-btn d-inline-flex align-items-center justify-content-center gap-1"
                      onClick={closeAll}
                    >
                      <Briefcase size={14} />
                      <span>Build Box</span>
                    </Link>
                  )}
                  <div className="position-relative" ref={dropdownRef}>
                    <button
                      type="button"
                      className="btn tb-nav-user-btn d-inline-flex align-items-center gap-2 w-100 justify-content-center"
                      onClick={() => setDropdownOpen((o) => !o)}
                    >
                      {isAdmin ? <LayoutDashboard size={15} /> : <User size={15} />}
                      <span>{currentUser.name.split(' ')[0]}</span>
                      <ChevronDown size={14} />
                    </button>

                    {dropdownOpen && (
                      <div className="tb-dropdown-menu">
                        <div className="px-3 py-2 border-bottom mb-1">
                          <div className="fw-bold small text-truncate">{currentUser.name}</div>
                          <div className="text-secondary text-truncate" style={{ fontSize: '0.75rem' }}>
                            {currentUser.email}
                          </div>
                        </div>

                        {isCustomer && (
                          <>
                            <Link to="/dashboard" className="tb-dropdown-item" onClick={closeAll}>
                              <User size={15} /> My Account
                            </Link>
                            <Link to="/my-orders" className="tb-dropdown-item" onClick={closeAll}>
                              <Package size={15} /> My Orders
                            </Link>
                            <Link to="/wishlist" className="tb-dropdown-item" onClick={closeAll}>
                              <Heart size={15} /> Wishlist ({wishlistIds.length})
                            </Link>
                          </>
                        )}

                        {isAdmin && (
                          <Link to="/admin" className="tb-dropdown-item" onClick={closeAll}>
                            <ShieldCheck size={15} /> Admin Panel
                          </Link>
                        )}

                        <div className="border-top mt-1 pt-1">
                          <button
                            type="button"
                            className="tb-dropdown-item text-danger"
                            onClick={handleLogout}
                          >
                            <LogOut size={15} /> Sign Out
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="d-flex align-items-center gap-2">
                  <Link
                    to="/login"
                    className="nav-link tb-nav-link tb-nav-signin-link px-2"
                    onClick={closeAll}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/build-travel-box"
                    className="btn tb-nav-cta-btn d-inline-flex align-items-center gap-1"
                    onClick={closeAll}
                  >
                    <Briefcase size={14} />
                    <span>Build Box</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
