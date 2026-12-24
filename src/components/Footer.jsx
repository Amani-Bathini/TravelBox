import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  Compass,
  Facebook,
  Instagram,
  Mail,
  ShieldCheck,
  Twitter,
  Youtube,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatCurrency } from '../utils/formatters';

export default function Footer() {
  const { settings, subscribeNewsletter } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (subscribeNewsletter(newsletterEmail)) {
      setNewsletterEmail('');
    }
  };

  return (
    <footer className="mt-auto tb-footer-themed">
      {/* Subtle Curved Top Transition */}
      <svg
        className="tb-footer-top-wave"
        viewBox="0 0 1440 36"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 0 Q 720 36 1440 0 L 1440 36 L 0 36 Z"
          fill="#073f46"
        />
      </svg>

      <div className="tb-footer-glow" />
      <div className="container-fluid px-3 px-md-4 px-xl-5 py-5 position-relative" style={{ zIndex: 1 }}>
        <div className="row g-4">
          {/* Column 1: Brand */}
          <div className="col-lg-3 col-md-6">
            <Link
              to="/"
              className="d-inline-flex align-items-center gap-2 fw-bold font-display fs-4 text-white mb-3 text-decoration-none"
            >
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-3 text-white"
                style={{ width: 36, height: 36, backgroundColor: '#F47735' }}
              >
                <Briefcase size={18} />
              </span>
              <span>
                Travel<span style={{ color: '#F47735' }}>Box</span>
              </span>
            </Link>
            <p className="small mb-3" style={{ color: 'rgba(255, 255, 255, 0.78)', maxWidth: 300 }}>
              Smart travel essentials and personalized travel kits engineered so you never land without what matters.
            </p>
            <div className="d-flex align-items-center gap-2">
              <a href="#top" className="tb-footer-social-btn" aria-label="Facebook">
                <Facebook size={14} />
              </a>
              <a href="#top" className="tb-footer-social-btn" aria-label="Instagram">
                <Instagram size={14} />
              </a>
              <a href="#top" className="tb-footer-social-btn" aria-label="YouTube">
                <Youtube size={14} />
              </a>
              <a href="#top" className="tb-footer-social-btn" aria-label="Twitter">
                <Twitter size={14} />
              </a>
            </div>
          </div>

          {/* Column 2: Shop */}
          <div className="col-6 col-lg-2 col-md-6">
            <h6 className="fw-bold text-white mb-3">Shop</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
              <li><Link to="/shop" className="tb-footer-link">All Essentials</Link></li>
              <li><Link to="/shop?category=Travel+Bags" className="tb-footer-link">Travel Bags</Link></li>
              <li><Link to="/shop?category=Packing+Organizers" className="tb-footer-link">Packing Organizers</Link></li>
              <li><Link to="/shop?category=Travel+Gadgets" className="tb-footer-link">Travel Gadgets</Link></li>
            </ul>
          </div>

          {/* Column 3: Smart Kits & Account */}
          <div className="col-6 col-lg-2 col-md-6">
            <h6 className="fw-bold text-white mb-3">Smart Kits &amp; Account</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
              <li>
                <Link to="/build-travel-box" className="tb-footer-link">
                  <Compass size={13} /> Build Your Travel Box
                </Link>
              </li>
              <li><Link to="/wishlist" className="tb-footer-link">Saved Wishlist</Link></li>
              <li><Link to="/cart" className="tb-footer-link">Shopping Cart</Link></li>
              <li><Link to="/dashboard" className="tb-footer-link">My Account</Link></li>
              <li><Link to="/my-orders" className="tb-footer-link">My Orders</Link></li>
            </ul>
          </div>

          {/* Column 4: Traveler Guarantee */}
          <div className="col-lg-2 col-md-6">
            <h6 className="fw-bold text-white mb-3">Traveler Guarantee</h6>
            <div className="d-flex flex-column gap-2 small" style={{ color: 'rgba(255, 255, 255, 0.82)', fontSize: '0.8rem' }}>
              <span className="d-inline-flex align-items-center gap-2">
                <ShieldCheck size={14} style={{ color: '#5eead4', flexShrink: 0 }} /> Built for Every Flight
              </span>
              <span className="d-inline-flex align-items-center gap-2">
                <CheckCircle2 size={14} style={{ color: '#5eead4', flexShrink: 0 }} /> Cabin &amp; TSA Compliant Gear
              </span>
              <span className="d-inline-flex align-items-center gap-2">
                <CheckCircle2 size={14} style={{ color: '#5eead4', flexShrink: 0 }} /> Automatic Kit Bundle Savings
              </span>
              <span className="d-inline-flex align-items-center gap-2">
                <CheckCircle2 size={14} style={{ color: '#5eead4', flexShrink: 0 }} /> Free Shipping Over {formatCurrency(settings?.freeShippingThreshold ?? 1999)}
              </span>
            </div>
          </div>

          {/* Column 5: Newsletter */}
          <div className="col-lg-3 col-md-12">
            <h6 className="fw-bold text-white mb-2 d-flex align-items-center gap-2">
              <Mail size={16} style={{ color: '#5eead4' }} /> Subscribe to our Newsletter
            </h6>
            <p className="small mb-3" style={{ color: 'rgba(255, 255, 255, 0.76)', fontSize: '0.8rem' }}>
              Get travel tips, exclusive deals and more.
            </p>
            <form onSubmit={handleSubscribe} className="d-flex gap-2">
              <input
                type="email"
                className="form-control tb-footer-newsletter-input"
                placeholder="Your email address"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                required
              />
              <button type="submit" className="btn tb-footer-newsletter-btn flex-shrink-0">
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <hr className="my-4 border-white border-opacity-10" />

        <div
          className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3 small"
          style={{ color: 'rgba(255, 255, 255, 0.75)' }}
        >
          <span>© {new Date().getFullYear()} {settings?.storeName || 'TravelBox'}. All rights reserved.</span>
          <div className="d-flex flex-wrap align-items-center gap-3">
            <Link to="/shop" className="tb-footer-link">Privacy Policy</Link>
            <Link to="/shop" className="tb-footer-link">Terms &amp; Conditions</Link>
            <Link to="/dashboard" className="tb-footer-link">Help</Link>
            <div className="d-inline-flex align-items-center gap-1 ms-md-2">
              <span className="tb-pay-pill">VISA</span>
              <span className="tb-pay-pill">MC</span>
              <span className="tb-pay-pill">PayPal</span>
              <span className="tb-pay-pill">Apple Pay</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
