import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Droplets,
  Flame,
  Luggage,
  MapPin,
  Moon,
  PackageCheck,
  Plane,
  Rocket,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Sun,
  Truck,
} from 'lucide-react';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import { Reveal } from '../components/UIPrimitives';
import { useStore } from '../context/StoreContext';
import { TESTIMONIALS } from '../data/initialData';
import { formatCurrency, handleImgError } from '../utils/formatters';

const EXPLORE_DESTINATIONS = [
  {
    title: 'Tropical Islands',
    subtitle: 'Reef-safe sun care, quick-dry towels & dry bags',
    image: 'https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=900&q=80',
    to: '/build-travel-box?kitId=kit-beach',
    tag: 'Beach',
  },
  {
    title: 'Alpine Summits',
    subtitle: 'Trail water filters, headlamps & thermal layers',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80',
    to: '/build-travel-box?kitId=kit-mountain',
    tag: 'Mountains',
  },
  {
    title: 'Global Capitals',
    subtitle: '65W world adapters, RFID wallets & flight comfort',
    image: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=900&q=80',
    to: '/build-travel-box?kitId=kit-intl',
    tag: 'International',
  },
  {
    title: 'Open-Road Expeditions',
    subtitle: 'Weatherproof duffels, power banks & first aid',
    image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=900&q=80',
    to: '/build-travel-box',
    tag: 'Adventure',
  },
];

const CATEGORY_STYLE_META = {
  'cat-backpacks': {
    badge: 'Popular',
    badgeBg: 'linear-gradient(135deg, #ff7a3d, #e85826)',
    BadgeIcon: Flame,
    iconBg: '#fff0e6',
    iconColor: '#e86a33',
    Icon: Luggage,
  },
  'cat-cabin': {
    badge: 'Best Seller',
    badgeBg: 'linear-gradient(135deg, #22c55e, #15803d)',
    BadgeIcon: Award,
    iconBg: '#e8f9ee',
    iconColor: '#16a34a',
    Icon: Luggage,
  },
  'cat-checkin': {
    badge: 'Long Haul',
    badgeBg: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
    BadgeIcon: Plane,
    iconBg: '#eaf3ff',
    iconColor: '#2563eb',
    Icon: Luggage,
  },
  'cat-duffels': {
    badge: 'Weekend',
    badgeBg: 'linear-gradient(135deg, #f59e0b, #d97706)',
    BadgeIcon: Star,
    iconBg: '#fef6e6',
    iconColor: '#d97706',
    Icon: Compass,
  },
  'cat-laptop': {
    badge: 'Workcation',
    badgeBg: 'linear-gradient(135deg, #0ea5e9, #0369a1)',
    BadgeIcon: Sparkles,
    iconBg: '#e6f5fd',
    iconColor: '#0284c7',
    Icon: Smartphone,
  },
  'cat-cubes': {
    badge: 'Trending',
    badgeBg: 'linear-gradient(135deg, #8b5cf6, #6d28d9)',
    BadgeIcon: Star,
    iconBg: '#f1ebff',
    iconColor: '#7c3aed',
    Icon: Box,
  },
  'cat-toiletry': {
    badge: 'TSA Ready',
    badgeBg: 'linear-gradient(135deg, #14b8a6, #0f766e)',
    BadgeIcon: Droplets,
    iconBg: '#e6faf7',
    iconColor: '#0d9488',
    Icon: Droplets,
  },
  'cat-passport': {
    badge: 'Essential',
    badgeBg: 'linear-gradient(135deg, #f472b6, #db2777)',
    BadgeIcon: ShieldCheck,
    iconBg: '#fcebf4',
    iconColor: '#db2777',
    Icon: ShieldCheck,
  },
  'cat-pillows': {
    badge: 'Top Rated',
    badgeBg: 'linear-gradient(135deg, #10b981, #047857)',
    BadgeIcon: Star,
    iconBg: '#e7f9f2',
    iconColor: '#059669',
    Icon: Moon,
  },
  'cat-locks': {
    badge: 'TSA Lock',
    badgeBg: 'linear-gradient(135deg, #0ea5e9, #0369a1)',
    BadgeIcon: ShieldCheck,
    iconBg: '#e6f5fd',
    iconColor: '#0284c7',
    Icon: ShieldCheck,
  },
  'cat-pouches': {
    badge: 'Organizer',
    badgeBg: 'linear-gradient(135deg, #8b5cf6, #6d28d9)',
    BadgeIcon: Sparkles,
    iconBg: '#f1ebff',
    iconColor: '#7c3aed',
    Icon: Box,
  },
  'cat-accessories': {
    badge: 'Gear Up',
    badgeBg: 'linear-gradient(135deg, #ff7a3d, #e85826)',
    BadgeIcon: Sun,
    iconBg: '#fff0e6',
    iconColor: '#e86a33',
    Icon: Compass,
  },
  'cat-electronics': {
    badge: 'Smart Power',
    badgeBg: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
    BadgeIcon: Sparkles,
    iconBg: '#eaf3ff',
    iconColor: '#2563eb',
    Icon: Smartphone,
  },
};

export default function Home() {
  const { categories, products, subscribeNewsletter, settings } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  const featuredProducts = products.filter((p) => p.featured).slice(0, 4);
  const smartKitPreviewIds = ['prd-01', 'prd-16', 'prd-06', 'prd-11'];
  const smartKitPreviewItems = smartKitPreviewIds
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (subscribeNewsletter(newsletterEmail)) {
      setNewsletterEmail('');
    }
  };

  const nextTestimonial = () => {
    setActiveTestimonial((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const prevTestimonial = () => {
    setActiveTestimonial((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const orderedTestimonials = [
    TESTIMONIALS[activeTestimonial % TESTIMONIALS.length],
    TESTIMONIALS[(activeTestimonial + 1) % TESTIMONIALS.length],
    TESTIMONIALS[(activeTestimonial + 2) % TESTIMONIALS.length],
  ];

  return (
    <div className="w-100 overflow-hidden">
      {/* 1. Full-Width Tropical Hero Banner */}
      <section className="tb-hero-full">
        <div className="tb-hero-bg-layer">
          <img
            src="https://images.unsplash.com/photo-1753029995957-f973b37fd0e3?auto=format&fit=crop&w=1800&q=80"
            alt="Tropical white sand beach and turquoise ocean horizon"
            className="tb-hero-bg-img"
            onError={handleImgError}
          />
        </div>
        <div className="tb-hero-blur-glow tb-hero-blur-coral" />
        <div className="tb-hero-blur-glow tb-hero-blur-teal" />
        <div className="tb-hero-overlay" />

        <div className="tb-inner py-3 py-lg-4">
          <div className="row align-items-center g-4 g-xl-5">
            <div className="col-lg-6">
              <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3 tb-glass-card">
                <Sun size={15} style={{ color: '#ffb74d' }} />
                <span className="small fw-semibold text-white">
                  Smart Travel Essentials & Custom Packing Kits
                </span>
              </div>

              <h1 className="tb-hero-headline mb-3">
                Your Next Adventure Starts Here.
              </h1>

              <p className="tb-hero-sub mb-4" style={{ maxWidth: 520 }}>
                Carry-on ready gear and custom Travel Boxes built for every destination.
              </p>

              <div className="mb-4" style={{ maxWidth: 540 }}>
                <SearchBar
                  size="lg"
                  placeholder="Search carry-ons, adapters, packing cubes..."
                />
              </div>

              <div className="d-flex flex-wrap gap-3 tb-hero-actions">
                <Link
                  to="/shop"
                  className="btn btn-tb-accent btn-lg px-4 rounded-pill d-inline-flex align-items-center gap-2 tb-icon-nudge"
                >
                  Shop Now <ArrowRight size={18} />
                </Link>
                <Link
                  to="/build-travel-box"
                  className="btn btn-light btn-lg px-4 rounded-pill fw-semibold d-inline-flex align-items-center gap-2"
                >
                  <Sparkles size={18} style={{ color: 'var(--tb-accent)' }} />
                  Build Your Travel Box
                </Link>
              </div>
            </div>

            {/* Clean Hero Photo - Full Uncropped View */}
            <div className="col-lg-6 d-none d-lg-block">
              <div className="tb-glass-card p-2 overflow-hidden">
                <img
                  src="/images/hero-adventure.jpg"
                  alt="Traveler overlooking turquoise coastal bay at sunset with airplane"
                  className="w-100 rounded-4"
                  style={{
                    aspectRatio: '16 / 9',
                    width: '100%',
                    height: 'auto',
                    objectFit: 'contain',
                    display: 'block',
                  }}
                  onError={handleImgError}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width Trust Strip */}
      <section className="w-100 bg-white border-bottom py-3">
        <div className="tb-inner">
          <div className="row g-3 text-center text-md-start">
            <div className="col-md-4">
              <div className="d-flex align-items-center justify-content-center justify-content-md-start gap-3">
                <span className="tb-badge-teal p-2 rounded-3">
                  <Truck size={20} />
                </span>
                <div>
                  <div className="fw-semibold small">Free Express Shipping</div>
                  <div className="text-secondary" style={{ fontSize: '0.8rem' }}>
                    Orders & custom kits over {formatCurrency(settings?.freeShippingThreshold ?? 1999)}
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="d-flex align-items-center justify-content-center justify-content-md-start gap-3">
                <span className="tb-badge-category p-2 rounded-3">
                  <PackageCheck size={20} />
                </span>
                <div>
                  <div className="fw-semibold small">TSA & IATA Cabin Approved</div>
                  <div className="text-secondary" style={{ fontSize: '0.8rem' }}>
                    Sized for seamless international transit
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="d-flex align-items-center justify-content-center justify-content-md-start gap-3">
                <span
                  className="p-2 rounded-3"
                  style={{ backgroundColor: 'var(--tb-accent-soft)', color: 'var(--tb-accent)' }}
                >
                  <ShieldCheck size={20} />
                </span>
                <div>
                  <div className="fw-semibold small">Bundle & Save Up to 12%</div>
                  <div className="text-secondary" style={{ fontSize: '0.8rem' }}>
                    Automatic savings on Travel Boxes
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Popular Travel Categories (Scenic Blurred Sky Backdrop + Glassmorphism Cards) */}
      <section className="tb-cat-scenic-section">
        <div className="tb-cat-scenic-bg" />
        <div className="tb-cat-scenic-overlay" />

        {/* Subtle Floating Travel Decorations */}
        <svg
          className="tb-cat-decor-flight d-none d-md-block"
          viewBox="0 0 360 90"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 64 C 65 20, 115 80, 165 44 C 215 8, 265 65, 330 22"
            stroke="#ffffff"
            strokeWidth="2.2"
            strokeDasharray="6 6"
            strokeLinecap="round"
          />
          <g transform="translate(158, 28) rotate(-18)">
            <path
              d="M2 12 L24 6 L14 14 L18 22 L11 16 L4 18 Z"
              fill="#ffffff"
              stroke="#0b3c49"
              strokeWidth="1"
            />
          </g>
        </svg>

        <svg
          className="tb-cat-decor-stamp d-none d-lg-block"
          viewBox="0 0 160 120"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="58" cy="58" r="46" stroke="#0b3c49" strokeWidth="2.5" strokeDasharray="4 3" />
          <circle cx="58" cy="58" r="36" stroke="#0b3c49" strokeWidth="1.4" />
          <text x="58" y="48" textAnchor="middle" fill="#0b3c49" fontSize="11" fontWeight="700">
            TRAVEL
          </text>
          <text x="58" y="63" textAnchor="middle" fill="#0b3c49" fontSize="12" fontWeight="800">
            MORE
          </text>
          <path d="M98 42 Q125 36 150 44 M102 56 Q128 50 152 58 M98 70 Q125 64 150 72" stroke="#0b3c49" strokeWidth="2" strokeLinecap="round" />
        </svg>

        <div className="tb-inner">
          <Reveal>
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
              <div>
                <span className="tb-cat-glass-pill rounded-pill px-3 py-1 small fw-semibold d-inline-flex align-items-center gap-2 mb-2">
                  <Compass size={14} style={{ color: '#0b3c49' }} />
                  Browse Collections
                </span>
                <h2 className="h2 fw-bold mb-1" style={{ color: '#0b2e3c' }}>
                  Popular Travel <span className="tb-script-accent">Categories</span>
                </h2>
                <p className="small mb-0" style={{ color: '#33535e' }}>
                  Purpose-built travel gear organized for every stage of your journey
                </p>
              </div>
              <Link
                to="/shop"
                className="tb-cat-glass-pill rounded-pill px-4 py-2 small fw-semibold d-inline-flex align-items-center gap-2 tb-icon-nudge align-self-start align-self-md-end"
              >
                <span>Explore all categories</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="row g-3 g-md-4">
              {categories.slice(0, 9).map((cat, idx) => {
                const meta = CATEGORY_STYLE_META[cat.id] || {
                  badge: 'Featured',
                  badgeBg: 'linear-gradient(135deg, #0b3c49, #1a936f)',
                  BadgeIcon: Sparkles,
                  iconBg: '#e7f1f3',
                  iconColor: '#0b3c49',
                  Icon: Plane,
                };
                const CatIcon = meta.Icon;
                const BadgeIcon = meta.BadgeIcon;
                return (
                  <div key={cat.id} className="col-12 col-sm-6 col-lg-4">
                    <Link
                      to={`/shop?category=${encodeURIComponent(cat.name)}`}
                      className="tb-cat-modern-card tb-stagger-card d-flex flex-column h-100"
                      style={{ '--tb-delay': `${idx * 55}ms` }}
                    >
                      <div className="tb-cat-modern-img-wrap">
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="tb-cat-modern-img"
                          onError={handleImgError}
                        />
                        <span
                          className="tb-cat-float-badge"
                          style={{ background: meta.badgeBg }}
                        >
                          <BadgeIcon size={11} />
                          <span>{meta.badge}</span>
                        </span>
                      </div>

                      <div className="p-3 d-flex align-items-center justify-content-between gap-2 flex-grow-1">
                        <div className="d-flex align-items-center gap-2 overflow-hidden">
                          <span
                            className="tb-cat-icon-circle"
                            style={{ backgroundColor: meta.iconBg, color: meta.iconColor }}
                          >
                            <CatIcon size={18} />
                          </span>
                          <div className="overflow-hidden">
                            <div className="fw-bold small text-truncate" style={{ color: '#0b2e3c' }}>
                              {cat.name}
                            </div>
                            <div
                              className="text-secondary tb-line-clamp-2"
                              style={{ fontSize: '0.75rem', lineHeight: 1.35 }}
                            >
                              {cat.description}
                            </div>
                          </div>
                        </div>

                        <span className="tb-cat-arrow-circle">
                          <ArrowRight size={14} />
                        </span>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. Featured Travel Products (Full-Width Compact 4-Col Grid) */}
      <section className="tb-featured-section">
        <div className="tb-featured-sky-wash" />

        {/* Subtle decorative plane trail (left) and landmark skyline (right) */}
        <svg
          className="tb-featured-decor-left d-none d-lg-block"
          viewBox="0 0 200 70"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M10 50 Q60 15 110 42 T185 18"
            stroke="#5b7c8a"
            strokeWidth="1.6"
            strokeDasharray="4 4"
          />
          <g transform="translate(88, 12) rotate(-14)">
            <path d="M2 10 L20 5 L12 12 L15 18 L9 13 L3 15 Z" fill="#0b2e3c" />
          </g>
        </svg>

        <svg
          className="tb-featured-decor-right d-none d-lg-block"
          viewBox="0 0 240 90"
          fill="none"
          aria-hidden="true"
        >
          {/* Minimalist landmark silhouettes & destination pin */}
          <path
            d="M16 26 C16 19 26 19 26 26 C26 32 21 38 21 38 C21 38 16 32 16 26 Z"
            fill="#e86a33"
          />
          <circle cx="21" cy="25.5" r="2.2" fill="#ffffff" />
          <path
            d="M46 82 L54 22 L62 82 M49 62 H59 M51 44 H57"
            stroke="#3d6170"
            strokeWidth="1.8"
          />
          <rect x="92" y="34" width="16" height="48" stroke="#3d6170" strokeWidth="1.6" />
          <path d="M92 34 L100 18 L108 34" stroke="#3d6170" strokeWidth="1.6" />
          <path
            d="M136 82 V50 H202 V82 M150 50 V82 M166 50 V82 M182 50 V82 M136 64 H202"
            stroke="#3d6170"
            strokeWidth="1.6"
          />
        </svg>

        <div className="position-relative w-100" style={{ zIndex: 2 }}>
          <Reveal>
            <div className="text-center mb-3">
              <div className="d-inline-flex align-items-center gap-2 mb-2">
                <span className="tb-editors-line" />
                <span className="tb-editors-pill">
                  <Star size={12} fill="#e86a33" stroke="#e86a33" /> Editor’s Picks
                </span>
                <span className="tb-editors-line tb-editors-line-right" />
              </div>

              <h2 className="h2 fw-bold mb-1" style={{ color: '#0b2e3c' }}>
                Featured <span className="tb-script-accent">Travel</span> Products
              </h2>
              <p className="small mb-0" style={{ color: '#45626d' }}>
                Gear up for your next adventure with our top travel essentials
              </p>
            </div>

            <div className="d-flex justify-content-end mb-3">
              <Link to="/shop" className="tb-featured-catalog-btn tb-icon-nudge">
                <span>Shop Full Catalog</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="tb-featured-grid">
              {featuredProducts.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={idx}
                  variant="featured"
                />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. Explore Destinations (Deep Animated Ocean Gradient + Blurred Backdrop) */}
      <section className="tb-full-section tb-bg-ocean-deep">
        <div
          className="tb-section-blur-bg"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=80')",
          }}
        />
        <div className="tb-inner">
          <Reveal>
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-end gap-2 mb-4">
              <div>
                <span className="tb-badge-accent mb-2 d-inline-block">Pack by Terrain</span>
                <h2 className="h3 fw-bold text-white mb-1">Explore Destinations</h2>
                <p className="text-white-50 small mb-0">
                  Choose your environment to preview tailored gear and starter kits
                </p>
              </div>
              <Link
                to="/build-travel-box"
                className="small fw-semibold text-white d-inline-flex align-items-center gap-1 tb-icon-nudge"
              >
                Open Kit Builder <ArrowRight size={15} />
              </Link>
            </div>

            <div className="row g-4">
              {EXPLORE_DESTINATIONS.map((dest) => (
                <div key={dest.title} className="col-sm-6 col-lg-3">
                  <Link to={dest.to} className="tb-dest-card" style={{ minHeight: 270 }}>
                    <img src={dest.image} alt={dest.title} onError={handleImgError} />
                    <div className="tb-dest-content w-100">
                      <span className="tb-badge-accent mb-2 d-inline-flex align-items-center gap-1">
                        <MapPin size={11} /> {dest.tag}
                      </span>
                      <h3 className="h5 fw-bold text-white mb-1">{dest.title}</h3>
                      <p className="text-white-50 small mb-0">{dest.subtitle}</p>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. Build Your Travel Box (Exact Scenic Sunset Background) */}
      <section className="tb-builder-scenic-section">
        <div className="tb-builder-scenic-bg" />
        <div className="tb-builder-scenic-overlay" />

        <div className="position-relative w-100" style={{ zIndex: 2 }}>
          <Reveal>
            <div className="tb-builder-columns">
              {/* Left Column: Generated Smart Kit Card */}
              <div className="tb-builder-col-left">
                <div className="tb-builder-glass-card position-relative">
                  <div className="d-flex justify-content-between align-items-start gap-2 pb-2 mb-2">
                    <div>
                      <div
                        className="fw-semibold d-inline-flex align-items-center gap-1 mb-1"
                        style={{ color: '#1a936f', fontSize: '0.72rem' }}
                      >
                        <Sparkles size={13} /> Generated Smart Kit
                      </div>
                      <div className="tb-smart-kit-title">
                        International · 6–10 Days · Solo
                      </div>
                    </div>
                    <span className="tb-smart-save-pill shadow-sm">
                      Save {settings?.customBoxDiscountPercent ?? 5}%
                    </span>
                  </div>

                  <div className="tb-smart-rows-list">
                    {smartKitPreviewItems.map((item) => (
                      <Link
                        key={item.id}
                        to={`/product/${item.id}`}
                        className="tb-smart-item-row text-decoration-none"
                      >
                        <div className="d-flex align-items-center gap-2 overflow-hidden">
                          <div className="tb-smart-item-thumb">
                            <img
                              src={item.image}
                              alt={item.name}
                              onError={handleImgError}
                            />
                          </div>
                          <span
                            className="fw-semibold text-truncate"
                            style={{ color: '#0b2e3c', fontSize: '0.76rem' }}
                          >
                            {item.name}
                          </span>
                        </div>
                        <span
                          className="fw-bold flex-shrink-0"
                          style={{ color: '#1a936f', fontSize: '0.76rem' }}
                        >
                          {formatCurrency(item.price)}
                        </span>
                      </Link>
                    ))}
                  </div>

                  <div className="d-flex justify-content-between align-items-center gap-2">
                    <span
                      className="fw-medium d-inline-flex align-items-center gap-1"
                      style={{ color: '#45626d', fontSize: '0.72rem' }}
                    >
                      <Plane size={13} style={{ color: '#45626d' }} /> Ready to add in 1 click!
                    </span>
                    <Link
                      to="/build-travel-box"
                      className="tb-smart-trip-btn tb-icon-nudge"
                    >
                      <span>Try With Your Trip</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Right Column: Signature Smart Feature Content */}
              <div className="tb-builder-col-right">
                <span className="tb-builder-pill-badge shadow-sm">
                  <Compass size={12} /> Signature Smart Feature
                </span>

                <h2 className="tb-builder-heading">
                  Build Your Personalized Travel Box in{' '}
                  <span className="tb-script-accent">3 Easy Steps</span>
                </h2>

                <p className="tb-builder-desc">
                  Choose your destination, trip duration, and travel type.
                  Get a personalized travel kit ready to customize in one click.
                </p>

                <div className="tb-builder-steps">
                  <div className="d-flex align-items-center gap-2 fw-semibold">
                    <CheckCircle2 size={15} style={{ color: '#1a936f', flexShrink: 0 }} />
                    <span>Step 1: Select Destination (Beach, Mountains, City, International, Adventure)</span>
                  </div>
                  <div className="d-flex align-items-center gap-2 fw-semibold">
                    <CheckCircle2 size={15} style={{ color: '#1a936f', flexShrink: 0 }} />
                    <span>Step 2: Choose Duration &amp; Travel Type (Solo, Couple, Family, Business)</span>
                  </div>
                  <div className="d-flex align-items-center gap-2 fw-semibold">
                    <CheckCircle2 size={15} style={{ color: '#1a936f', flexShrink: 0 }} />
                    <span>
                      Step 3: Customize Gear &amp; Save {settings?.customBoxDiscountPercent ?? 5}% Automatically
                    </span>
                  </div>
                </div>

                <Link
                  to="/build-travel-box"
                  className="btn tb-builder-cta-btn d-inline-flex align-items-center gap-2 tb-icon-nudge"
                >
                  <Rocket size={15} />
                  <span>Launch Travel Box Builder</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. Full-Width Animated Promotional Banner */}
      <section className="tb-promo-full">
        <div
          className="tb-section-blur-bg"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1507608616759-54f48f0af4ee?auto=format&fit=crop&w=1400&q=80')",
            opacity: 0.22,
          }}
        />
        <div className="tb-inner">
          <Reveal>
            <div className="row align-items-center g-4">
              <div className="col-lg-8">
                <span className="badge rounded-pill bg-white text-dark fw-semibold px-3 py-2 mb-3">
                  Seasonal Travel Offer
                </span>
                <h2 className="h2 fw-bold text-white mb-2">
                  Save Up to 12% on Curated Travel Kits + Free Express Shipping Over {formatCurrency(settings?.freeShippingThreshold ?? 1999)}
                </h2>
                <p className="text-white opacity-75 mb-0" style={{ maxWidth: 640 }}>
                  Combine luggage, compression organizers, universal chargers, and sleep comfort into one ready-to-fly kit before your next departure.
                </p>
              </div>
              <div className="col-lg-4 text-lg-end">
                <div className="d-flex flex-wrap justify-content-lg-end gap-2">
                  <Link to="/build-travel-box" className="btn btn-light btn-lg fw-semibold">
                    Build My Box
                  </Link>
                  <Link to="/shop" className="btn btn-outline-light btn-lg fw-semibold">
                    Shop Deals
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. Customer Testimonials (Warm Peach-Lavender Surface + Smooth Carousel) */}
      <section className="tb-full-section tb-bg-peach-lavender">
        <div className="tb-inner">
          <Reveal>
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-end gap-3 mb-4">
              <div>
                <span className="tb-badge-accent mb-2 d-inline-block">Verified Journeys</span>
                <h2 className="h3 fw-bold mb-1">Loved by Global Travelers</h2>
                <p className="text-secondary small mb-0">
                  Real stories from customers packing smarter across every continent
                </p>
              </div>

              <div className="d-flex align-items-center gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-tb-outline rounded-circle p-2"
                  onClick={prevTestimonial}
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft size={18} />
                </button>
                <div className="d-flex gap-1 px-1">
                  {TESTIMONIALS.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      aria-label={`Show testimonial ${idx + 1}`}
                      onClick={() => setActiveTestimonial(idx)}
                      className="border-0 rounded-pill"
                      style={{
                        width: activeTestimonial === idx ? 22 : 8,
                        height: 8,
                        backgroundColor:
                          activeTestimonial === idx ? 'var(--tb-accent)' : '#d2c9be',
                        transition: 'all 0.25s ease',
                      }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-tb-outline rounded-circle p-2"
                  onClick={nextTestimonial}
                  aria-label="Next testimonial"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div key={activeTestimonial} className="row g-4 tb-carousel-slide">
              {orderedTestimonials.map((t, idx) => (
                <div key={t.id} className="col-md-4">
                  <div
                    className={`tb-card tb-card-hover p-4 h-100 d-flex flex-column ${idx === 0 ? 'border-warning-subtle shadow' : ''
                      }`}
                  >
                    <div className="d-flex gap-1 mb-3">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} size={15} fill="#f4b400" stroke="#f4b400" />
                      ))}
                    </div>
                    <p className="small text-body flex-grow-1 mb-4">“{t.quote}”</p>
                    <div className="d-flex align-items-center gap-3 pt-3 border-top">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white small"
                        style={{
                          width: 40,
                          height: 40,
                          backgroundColor: idx === 0 ? 'var(--tb-accent)' : 'var(--tb-primary)',
                        }}
                      >
                        {t.avatar}
                      </div>
                      <div>
                        <div className="fw-semibold small">{t.name}</div>
                        <div className="text-secondary" style={{ fontSize: '0.78rem' }}>
                          {t.trip}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 9. Full-Width Newsletter Section (Ocean Gradient + Glassmorphism Form) */}
      <section className="tb-full-section tb-bg-ocean-deep">
        <div
          className="tb-section-blur-bg"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1400&q=80')",
            opacity: 0.24,
          }}
        />
        <div className="tb-inner">
          <Reveal>
            <div className="tb-glass-card p-4 p-lg-5">
              <div className="row align-items-center g-4">
                <div className="col-lg-6">
                  <span className="tb-badge-accent mb-2 d-inline-block">Traveler Dispatch</span>
                  <h2 className="h3 fw-bold text-white mb-2">
                    Get Smarter Packing Checklists & Seasonal Kit Drops
                  </h2>
                  <p className="text-white-50 small mb-0">
                    Join 18,000+ explorers receiving destination packing guides, gear releases, and exclusive subscriber bundle offers.
                  </p>
                </div>
                <div className="col-lg-6">
                  <form onSubmit={handleNewsletter} className="d-flex flex-column flex-sm-row gap-2">
                    <input
                      type="email"
                      className="form-control form-control-lg"
                      placeholder="Enter your email address"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      required
                    />
                    <button type="submit" className="btn btn-tb-accent btn-lg text-nowrap px-4">
                      Subscribe Free
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
