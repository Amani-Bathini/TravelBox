import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Calendar,
  Check,
  ChevronRight,
  Compass,
  MapPin,
  Minus,
  PackagePlus,
  Plane,
  Plus,
  RefreshCw,
  Settings,
  ShoppingBag,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { TravelLoader } from '../components/UIPrimitives';
import { useStore } from '../context/StoreContext';
import {
  DESTINATIONS,
  DURATIONS,
  TRAVEL_TYPES,
  generateTravelBoxRecommendations,
} from '../utils/boxBuilderRules';
import { formatCurrency, handleImgError } from '../utils/formatters';
import { calculateCustomBoxTotals, calculateLineTotal } from '../utils/pricing';

export default function TravelBoxBuilder() {
  const { products, kits, addCustomBoxToCart, settings } = useStore();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [destination, setDestination] = useState('International');
  const [duration, setDuration] = useState('6-10 days');
  const [travelType, setTravelType] = useState('Solo');
  const [boxName, setBoxName] = useState('My Custom International Travel Box');
  const [boxItems, setBoxItems] = useState([]);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategory, setCatalogCategory] = useState('All');

  // If navigated with ?kitId=..., preload that kit into Step 4/5 customization
  useEffect(() => {
    const kitId = searchParams.get('kitId');
    if (kitId && kits.length > 0 && products.length > 0) {
      const kit = kits.find((k) => k.id === kitId);
      if (kit) {
        setDestination(kit.destination || 'International');
        setDuration(kit.duration || '3-5 days');
        setTravelType(kit.travelType || 'Solo');
        setBoxName(`${kit.name} (Custom)`);
        const loaded = (kit.items || [])
          .map((entry) => {
            const prod = products.find((p) => p.id === entry.productId);
            return prod
              ? {
                  product: prod,
                  quantity: Math.min(entry.quantity, Math.max(1, prod.stock)),
                  reason: 'Included in curated travel kit',
                }
              : null;
          })
          .filter(Boolean);
        setBoxItems(loaded);
        setStep(4);
      }
    }
  }, [searchParams, kits, products]);

  const handleGenerateBox = () => {
    setIsGenerating(true);
    setStep(4);
    setTimeout(() => {
      const recommended = generateTravelBoxRecommendations(products, {
        destination,
        duration,
        travelType,
      });
      setBoxItems(recommended);
      setBoxName(`${destination} · ${duration} (${travelType}) Box`);
      setIsGenerating(false);
    }, 420);
  };

  const updateItemQty = (productId, delta) => {
    setBoxItems((prev) =>
      prev
        .map((entry) => {
          if (entry.product.id !== productId) return entry;
          const nextQty = entry.quantity + delta;
          if (nextQty <= 0) return null;
          return { ...entry, quantity: Math.min(entry.product.stock, nextQty) };
        })
        .filter(Boolean)
    );
  };

  const removeItem = (productId) => {
    setBoxItems((prev) => prev.filter((entry) => entry.product.id !== productId));
  };

  const addProductToBox = (product) => {
    if (product.stock <= 0) return;
    setBoxItems((prev) => {
      const exists = prev.find((e) => e.product.id === product.id);
      if (exists) {
        return prev.map((e) =>
          e.product.id === product.id
            ? { ...e, quantity: Math.min(product.stock, e.quantity + 1) }
            : e
        );
      }
      return [
        ...prev,
        { product, quantity: 1, reason: 'Added manually by you' },
      ];
    });
  };

  const discountRate = Number(settings?.customBoxDiscountPercent ?? 5);
  const {
    rawSubtotal,
    discountAmount: bundleDiscount,
    total: finalBoxTotal,
  } = calculateCustomBoxTotals(boxItems, discountRate);
  const totalUnits = boxItems.reduce((s, e) => s + e.quantity, 0);

  const availableToAdd = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (p.stock <= 0) return false;
      if (catalogCategory !== 'All' && p.category !== catalogCategory) return false;
      if (q && !`${p.name} ${p.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, catalogSearch, catalogCategory]);

  const categoriesList = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  );

  const handleAddCompleteBoxToCart = () => {
    const ok = addCustomBoxToCart({
      name: boxName.trim() || `${destination} Travel Box`,
      meta: {
        destination,
        duration,
        travelType,
        discountPercent: boxItems.length >= 3 ? discountRate : 0,
      },
      items: boxItems,
      totalPrice: finalBoxTotal,
    });
    if (ok) {
      navigate('/cart');
    }
  };

  return (
    <div className="tb-builder-page-wrap">
      <div className="tb-builder-inner">
        <div className="tb-builder-hero-intro">
          <h1 className="tb-builder-hero-title font-display mb-0">
            Build Your Personalized{' '}
            <span className="tb-builder-hero-mint">Travel Box</span>
          </h1>
        </div>

        {/* Step Indicator */}
        <div className="tb-builder-stepper">
          {[
            { num: 1, label: '1. Destination', Icon: MapPin },
            { num: 2, label: '2. Duration', Icon: Plane },
            { num: 3, label: '3. Travel Type', Icon: Briefcase },
            { num: 4, label: '4. Customize & Add Box', Icon: Settings },
          ].map((s) => {
            const isActive = step === s.num;
            const isCompleted = step > s.num;
            const StepIcon = s.Icon;
            return (
              <button
                key={s.num}
                type="button"
                className={`tb-step-pill ${isActive ? 'active' : isCompleted ? 'completed' : ''}`}
                onClick={() => {
                  if (s.num < 4 || boxItems.length > 0) setStep(s.num);
                }}
              >
                {isCompleted ? <Check size={14} /> : <StepIcon size={14} />}
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>

        {/* Step 1: Destination */}
        {step === 1 && (
          <div key="step-1" className="tb-page-enter tb-builder-step-card">
            <svg
              className="tb-builder-card-decor"
              viewBox="0 0 240 110"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M15 88 Q 105 25 208 40"
                stroke="#073B46"
                strokeOpacity="0.22"
                strokeWidth="1.5"
                strokeDasharray="4 5"
              />
              <path
                d="M198 30 L216 36 L202 42 L204 49 L196 41 L186 44 L190 37 L183 31 Z"
                fill="#073B46"
                fillOpacity="0.28"
              />
            </svg>

            <div className="d-flex align-items-center gap-3 mb-3 position-relative" style={{ zIndex: 1 }}>
              <div className="tb-builder-step-icon-badge">
                <MapPin size={22} />
              </div>
              <div>
                <h2 className="h4 fw-bold mb-1">Step 1: Where are you heading?</h2>
                <p className="mb-0 small tb-builder-step-sub">
                  We tailor weather, terrain, and border-crossing essentials based on your destination.
                </p>
              </div>
            </div>

            <div className="row g-3 mb-3 align-items-stretch position-relative" style={{ zIndex: 1 }}>
              {DESTINATIONS.map((dest) => (
                <div key={dest.id} className="col-12 col-sm-6 col-lg-4">
                  <div
                    role="button"
                    tabIndex={0}
                    className={`tb-option-card tb-option-row ${destination === dest.id ? 'selected' : ''}`}
                    onClick={() => setDestination(dest.id)}
                    onKeyDown={(e) => e.key === 'Enter' && setDestination(dest.id)}
                  >
                    <div className="tb-option-icon-circle fs-5">{dest.emoji}</div>
                    <div className="tb-option-text">
                      <div className="fw-bold" style={{ fontSize: '0.95rem', lineHeight: 1.25 }}>
                        {dest.label}
                      </div>
                      <div className="small tb-option-sub">{dest.subtitle}</div>
                    </div>
                    <ChevronRight size={17} className="opacity-75 flex-shrink-0" />
                  </div>
                </div>
              ))}
            </div>

            <div className="d-flex justify-content-end position-relative" style={{ zIndex: 1 }}>
              <button
                type="button"
                className="btn btn-tb-primary d-inline-flex align-items-center gap-2 px-4 py-2 rounded-3"
                onClick={() => setStep(2)}
              >
                Next: Trip Duration <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Duration */}
        {step === 2 && (
          <div key="step-2" className="tb-page-enter tb-builder-step-card">
            <svg
              className="tb-builder-card-decor"
              viewBox="0 0 240 110"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M15 88 Q 105 25 208 40"
                stroke="#073B46"
                strokeOpacity="0.22"
                strokeWidth="1.5"
                strokeDasharray="4 5"
              />
              <path
                d="M198 30 L216 36 L202 42 L204 49 L196 41 L186 44 L190 37 L183 31 Z"
                fill="#073B46"
                fillOpacity="0.28"
              />
            </svg>

            <div className="d-flex align-items-center gap-3 mb-3 position-relative" style={{ zIndex: 1 }}>
              <div className="tb-builder-step-icon-badge">
                <MapPin size={22} />
              </div>
              <div>
                <h2 className="h4 fw-bold mb-1">Step 2: How long is your trip?</h2>
                <p className="mb-0 small tb-builder-step-sub">
                  Trip duration determines luggage sizing, compression volume, and power capacity.
                </p>
              </div>
            </div>

            <div className="row g-3 mb-3 align-items-stretch position-relative" style={{ zIndex: 1 }}>
              {DURATIONS.map((dur) => (
                <div key={dur.id} className="col-12 col-sm-6">
                  <div
                    role="button"
                    tabIndex={0}
                    className={`tb-option-card tb-option-row ${duration === dur.id ? 'selected' : ''}`}
                    onClick={() => setDuration(dur.id)}
                    onKeyDown={(e) => e.key === 'Enter' && setDuration(dur.id)}
                  >
                    <div className="tb-option-icon-circle">
                      <Calendar size={18} />
                    </div>
                    <div className="tb-option-text">
                      <div className="fw-bold" style={{ fontSize: '1.02rem' }}>
                        {dur.label}
                      </div>
                      <div className="small tb-option-sub">{dur.subtitle}</div>
                    </div>
                    <ChevronRight size={17} className="opacity-75 flex-shrink-0" />
                  </div>
                </div>
              ))}
            </div>

            <div className="d-flex flex-wrap justify-content-between gap-2 position-relative" style={{ zIndex: 1 }}>
              <button
                type="button"
                className="btn btn-tb-outline d-inline-flex align-items-center gap-2 px-3 py-2 rounded-3"
                onClick={() => setStep(1)}
              >
                <ArrowLeft size={16} /> Back
              </button>
              <button
                type="button"
                className="btn btn-tb-primary d-inline-flex align-items-center gap-2 px-4 py-2 rounded-3"
                onClick={() => setStep(3)}
              >
                Next: Travel Type <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Travel Type */}
        {step === 3 && (
          <div key="step-3" className="tb-page-enter tb-builder-step-card">
            <svg
              className="tb-builder-card-decor"
              viewBox="0 0 240 110"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M15 88 Q 105 25 208 40"
                stroke="#073B46"
                strokeOpacity="0.22"
                strokeWidth="1.5"
                strokeDasharray="4 5"
              />
              <path
                d="M198 30 L216 36 L202 42 L204 49 L196 41 L186 44 L190 37 L183 31 Z"
                fill="#073B46"
                fillOpacity="0.28"
              />
            </svg>

            <div className="d-flex align-items-center gap-3 mb-3 position-relative" style={{ zIndex: 1 }}>
              <div className="tb-builder-step-icon-badge">
                <Users size={22} />
              </div>
              <div>
                <h2 className="h4 fw-bold mb-1">Step 3: Who is traveling?</h2>
                <p className="mb-0 small tb-builder-step-sub">
                  We adjust quantities, comfort items, and organization gear to match your group.
                </p>
              </div>
            </div>

            <div className="row g-3 mb-3 align-items-stretch position-relative" style={{ zIndex: 1 }}>
              {TRAVEL_TYPES.map((t) => (
                <div key={t.id} className="col-12 col-sm-6">
                  <div
                    role="button"
                    tabIndex={0}
                    className={`tb-option-card tb-option-row ${travelType === t.id ? 'selected' : ''}`}
                    onClick={() => setTravelType(t.id)}
                    onKeyDown={(e) => e.key === 'Enter' && setTravelType(t.id)}
                  >
                    <div className="tb-option-icon-circle">
                      <Users size={18} />
                    </div>
                    <div className="tb-option-text">
                      <div className="fw-bold" style={{ fontSize: '1.02rem' }}>
                        {t.label}
                      </div>
                      <div className="small tb-option-sub">{t.subtitle}</div>
                    </div>
                    <ChevronRight size={17} className="opacity-75 flex-shrink-0" />
                  </div>
                </div>
              ))}
            </div>

            <div className="d-flex flex-wrap justify-content-between gap-2 position-relative" style={{ zIndex: 1 }}>
              <button
                type="button"
                className="btn btn-tb-outline d-inline-flex align-items-center gap-2 px-3 py-2 rounded-3"
                onClick={() => setStep(2)}
              >
                <ArrowLeft size={16} /> Back
              </button>
              <button
                type="button"
                className="btn btn-tb-accent d-inline-flex align-items-center gap-2 px-4 py-2 rounded-3"
                onClick={handleGenerateBox}
              >
                <Sparkles size={17} /> Generate My Travel Box
              </button>
            </div>
          </div>
        )}

        {/* Step 4 & 5: Suggested Essentials & Full Customization */}
        {step === 4 && isGenerating && (
          <div className="tb-builder-step-card text-center">
            <TravelLoader label={`Curating your ${destination} (${duration}) Travel Box...`} />
          </div>
        )}
      {step === 4 && !isGenerating && (
        <div key="step-4" className="row g-4 tb-page-enter tb-builder-step4-wrap">
          <div className="col-lg-8">
            <div className="tb-card p-4 mb-4">
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-3">
                <div>
                  <div className="d-flex flex-wrap gap-2 mb-2">
                    <span className="tb-badge-category">{destination}</span>
                    <span className="tb-badge-teal">{duration}</span>
                    <span className="tb-badge-accent">{travelType}</span>
                  </div>
                  <h2 className="h4 fw-bold mb-0">Your Suggested Essentials</h2>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-tb-outline d-inline-flex align-items-center gap-1"
                  onClick={handleGenerateBox}
                >
                  <RefreshCw size={14} /> Regenerate Defaults
                </button>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Custom Box Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={boxName}
                  onChange={(e) => setBoxName(e.target.value)}
                  placeholder="e.g., Tokyo Autumn Solo Box"
                />
              </div>

              {boxItems.length === 0 ? (
                <div className="text-center py-4 border rounded-3 bg-light">
                  <p className="text-secondary small mb-2">
                    Your box currently has no items. Add products from the catalog below or regenerate recommendations.
                  </p>
                  <button
                    type="button"
                    className="btn btn-sm btn-tb-primary"
                    onClick={handleGenerateBox}
                  >
                    Restore Recommended Items
                  </button>
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {boxItems.map(({ product, quantity, reason }) => (
                    <div
                      key={product.id}
                      className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 p-3 border rounded-3 bg-white"
                    >
                      <div className="d-flex align-items-center gap-3">
                        <div className="tb-studio-thumb flex-shrink-0" style={{ width: 68, height: 68 }}>
                          <img
                            src={product.image}
                            alt={product.name}
                            onError={handleImgError}
                          />
                        </div>
                        <div>
                          <div className="fw-bold small">{product.name}</div>
                          <div className="text-secondary" style={{ fontSize: '0.78rem' }}>
                            {product.category} · {reason}
                          </div>
                          <div className="fw-semibold small mt-1" style={{ color: 'var(--tb-primary)' }}>
                            {formatCurrency(product.price)} each
                          </div>
                        </div>
                      </div>

                      <div className="d-flex align-items-center justify-content-between justify-content-sm-end gap-3">
                        <div className="d-inline-flex align-items-center border rounded-3">
                          <button
                            type="button"
                            className="btn btn-sm border-0 px-2"
                            onClick={() => updateItemQty(product.id, -1)}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="px-2 small fw-bold">{quantity}</span>
                          <button
                            type="button"
                            className="btn btn-sm border-0 px-2"
                            disabled={quantity >= product.stock}
                            onClick={() => updateItemQty(product.id, 1)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <div className="fw-bold small text-end" style={{ minWidth: 72 }}>
                          {formatCurrency(calculateLineTotal(product.price, quantity))}
                        </div>

                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger border-0"
                          onClick={() => removeItem(product.id)}
                          title="Remove from box"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add Additional Products Panel */}
            <div className="tb-card p-4">
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3">
                <h3 className="h5 fw-bold mb-0 d-inline-flex align-items-center gap-2">
                  <PackagePlus size={18} style={{ color: 'var(--tb-accent)' }} />
                  Add More Essentials to Your Box
                </h3>
                <div className="d-flex gap-2">
                  <select
                    className="form-select form-select-sm"
                    value={catalogCategory}
                    onChange={(e) => setCatalogCategory(e.target.value)}
                  >
                    {categoriesList.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="search"
                    className="form-control form-control-sm"
                    placeholder="Search gear..."
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="row g-3" style={{ maxHeight: 380, overflowY: 'auto' }}>
                {availableToAdd.map((prod) => {
                  const inBox = boxItems.find((e) => e.product.id === prod.id);
                  return (
                    <div key={prod.id} className="col-md-6">
                      <div className="border rounded-3 p-2 d-flex align-items-center justify-content-between gap-2 h-100">
                        <div className="d-flex align-items-center gap-2 overflow-hidden">
                          <div className="tb-studio-thumb flex-shrink-0" style={{ width: 48, height: 48 }}>
                            <img
                              src={prod.image}
                              alt={prod.name}
                              onError={handleImgError}
                            />
                          </div>
                          <div className="overflow-hidden">
                            <div className="small fw-semibold text-truncate">{prod.name}</div>
                            <div className="small text-secondary">
                              {formatCurrency(prod.price)}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          className={`btn btn-sm flex-shrink-0 ${
                            inBox ? 'btn-tb-outline' : 'btn-tb-primary'
                          }`}
                          onClick={() => addProductToBox(prod)}
                        >
                          {inBox ? `+1 (${inBox.quantity})` : '+ Add'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Box Summary Sidebar */}
          <div className="col-lg-4">
            <div className="tb-card p-4 sticky-lg-top" style={{ top: 86 }}>
              <h3 className="h5 fw-bold mb-3">Travel Box Summary</h3>

              <div className="p-3 rounded-3 mb-3" style={{ backgroundColor: 'var(--tb-surface-alt)' }}>
                <div className="small text-secondary">Trip Profile</div>
                <div className="fw-semibold small">
                  {destination} · {duration} · {travelType}
                </div>
              </div>

              <div className="d-flex justify-content-between small mb-2">
                <span className="text-secondary">Unique Products</span>
                <span className="fw-semibold">{boxItems.length}</span>
              </div>
              <div className="d-flex justify-content-between small mb-2">
                <span className="text-secondary">Total Units</span>
                <span className="fw-semibold">{totalUnits}</span>
              </div>
              <div className="d-flex justify-content-between small mb-2">
                <span className="text-secondary">Items Subtotal</span>
                <span className="fw-semibold">{formatCurrency(rawSubtotal)}</span>
              </div>
              {bundleDiscount > 0 && (
                <div className="d-flex justify-content-between small mb-2 text-success">
                  <span>Smart Box Bundle Savings ({discountRate}%)</span>
                  <span className="fw-semibold">-{formatCurrency(bundleDiscount)}</span>
                </div>
              )}

              <hr />

              <div className="d-flex justify-content-between align-items-baseline mb-4">
                <span className="fw-bold">Box Total</span>
                <span className="h4 fw-bold mb-0" style={{ color: 'var(--tb-primary)' }}>
                  {formatCurrency(finalBoxTotal)}
                </span>
              </div>

              <button
                type="button"
                disabled={boxItems.length === 0}
                className="btn btn-tb-accent w-100 py-2 d-inline-flex align-items-center justify-content-center gap-2 mb-2"
                onClick={handleAddCompleteBoxToCart}
              >
                <ShoppingBag size={18} /> Add Complete Box to Cart
              </button>

              <button
                type="button"
                className="btn btn-tb-outline w-100 btn-sm"
                onClick={() => setStep(1)}
              >
                Change Trip Preferences
              </button>
            </div>
          </div>
        </div>
      )}
      </div>

      {/* Bottom Coastal Wave Explore Band */}
      <section className="tb-builder-bottom-band">
        <svg
          className="tb-builder-bottom-wave"
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,44 C260,8 520,66 860,30 C1120,2 1310,48 1440,22 L1440,70 L0,70 Z"
            fill="#0b4b53"
          />
        </svg>
        <div className="tb-builder-bottom-body">
          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3">
              <div className="tb-builder-compass-watermark d-none d-sm-flex">
                <Compass size={38} />
              </div>
              <div>
                <h2 className="h3 fw-bold text-white mb-1 font-display">
                  Explore Our{' '}
                  <span className="tb-builder-hero-mint">Travel Essentials</span>
                </h2>
                <p className="small mb-0" style={{ color: '#cde6e4' }}>
                  Gear up for your next adventure with the best travel accessories.
                </p>
              </div>
            </div>

            <Link
              to="/shop"
              className="btn tb-builder-explore-btn d-inline-flex align-items-center gap-2 align-self-start align-self-md-center"
            >
              <span>View All Products</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
