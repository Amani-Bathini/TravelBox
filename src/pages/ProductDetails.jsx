import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Box,
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Feather,
  Flame,
  Heart,
  Layers,
  LayoutGrid,
  ListChecks,
  MessageSquareText,
  Minus,
  Plane,
  Plus,
  Scale,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { formatCurrency, handleImgError } from '../utils/formatters';
import { calculateDiscountPercent, getProductPricing } from '../utils/pricing';

function getSpecIcon(specKey) {
  const k = specKey.toLowerCase();
  if (k.includes('capacity') || k.includes('volume')) return Briefcase;
  if (k.includes('dimension') || k.includes('size')) return Box;
  if (k.includes('material') || k.includes('shell')) return Layers;
  if (k.includes('weight')) return Scale;
  if (k.includes('water') || k.includes('lock') || k.includes('weather')) return ShieldCheck;
  return Sparkles;
}

function buildGalleryViews(product) {
  if (Array.isArray(product.images) && product.images.length >= 2) {
    return product.images.slice(0, 4).map((url, idx) => ({
      src: url,
      label: `${product.name} view ${idx + 1}`,
      transform: 'none',
      objectPosition: 'center center',
    }));
  }

  return [
    {
      src: product.image,
      label: `${product.name} studio view`,
      transform: 'none',
      objectPosition: 'center center',
    },
  ];
}

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { products, addToCart, toggleWishlist, wishlistIds, addReview, settings } = useStore();

  const product = products.find((p) => p.id === id);

  const [qty, setQty] = useState(1);
  const [activeThumb, setActiveThumb] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [reviewSort, setReviewSort] = useState('recent');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showReviewsDrawer, setShowReviewsDrawer] = useState(false);
  const [reviewAuthor, setReviewAuthor] = useState(currentUser?.name || '');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    setQty(1);
    setActiveThumb(0);
    setZoomOpen(false);
    setShowReviewForm(false);
    setShowReviewsDrawer(false);
  }, [id]);

  const sortedReviews = useMemo(() => {
    const base = [...(product?.reviews || [])];
    if (reviewSort === 'highest') {
      return base.sort((a, b) => b.rating - a.rating);
    }
    if (reviewSort === 'lowest') {
      return base.sort((a, b) => a.rating - b.rating);
    }
    return base.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  }, [product?.reviews, reviewSort]);

  const ratingBars = useMemo(() => {
    if (!product) return [];
    const avg = Number(product.rating || 4.8);
    const baseWeights =
      avg >= 4.7
        ? { 5: 82, 4: 10, 3: 5, 2: 2, 1: 1 }
        : avg >= 4.4
        ? { 5: 68, 4: 20, 3: 7, 2: 3, 1: 2 }
        : { 5: 54, 4: 26, 3: 12, 2: 5, 1: 3 };
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      pct: baseWeights[star],
    }));
  }, [product]);

  if (!product) {
    return (
      <section className="tb-pd-page">
        <div className="container-fluid px-3 px-md-4 px-xl-5 py-5 text-center">
          <div className="tb-pd-card p-5 mx-auto" style={{ maxWidth: 520 }}>
            <h1 className="h4 fw-bold mb-2" style={{ color: '#172B2D' }}>
              Product Not Found
            </h1>
            <p className="small mb-4" style={{ color: '#788184' }}>
              This travel item may have been removed or renamed.
            </p>
            <Link to="/shop" className="btn tb-pd-cart-btn px-4">
              Back to Shop
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const galleryViews = buildGalleryViews(product);
  const currentView = galleryViews[activeThumb] || galleryViews[0];
  const isWishlisted = wishlistIds.includes(product.id);
  const outOfStock = product.stock <= 0;
  const freeThreshold = Number(settings?.freeShippingThreshold ?? 1999);
  const {
    sellingPrice,
    mrp,
    hasDiscount,
    discountPercent: discountPct,
  } = getProductPricing(product);

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 4);

  const specsEntries = Object.entries(product.specifications || {});
  const displaySpecs =
    specsEntries.length > 0
      ? specsEntries.slice(0, 5)
      : [
          ['Brand', product.brand || 'TravelBox'],
          ['Category', product.category],
          ['Travel Ready', 'Carry-On Compliant'],
          ['Rating', `${product.rating} / 5.0`],
          ['Availability', outOfStock ? 'Restocking' : `${product.stock} Units`],
        ];

  const handleWishlist = () => {
    const res = toggleWishlist(product.id);
    if (res?.requireAuth) {
      navigate('/login');
    }
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    setReviewError('');
    if (!reviewAuthor.trim() || !reviewComment.trim()) {
      setReviewError('Please enter your name and review comment.');
      return;
    }
    addReview(product.id, {
      author: reviewAuthor,
      rating: reviewRating,
      comment: reviewComment,
    });
    setReviewComment('');
    setReviewRating(5);
    setShowReviewForm(false);
    setShowReviewsDrawer(true);
  };

  return (
    <section className="tb-pd-page">
      <div className="container-fluid tb-pd-container position-relative" style={{ zIndex: 1 }}>
        {/* Hero Product Details Row */}
        <div className="row g-4 g-xl-5 align-items-start mb-4 pb-lg-1">
          {/* Left Side: Product Image Gallery */}
          <div className="col-lg-6">
            <div className="tb-pd-gallery-stage">
              {(product.badge || product.featured) && (
                <span className="tb-pd-badge-bestseller">
                  <Star size={12} fill="#F4B400" stroke="#F4B400" />
                  <span>{product.badge || 'Best Seller'}</span>
                </span>
              )}

              <button
                type="button"
                className="tb-pd-zoom-btn"
                aria-label="Zoom product image"
                onClick={() => setZoomOpen(true)}
              >
                <ZoomIn size={17} />
              </button>

              <button
                type="button"
                className="tb-pd-arrow-btn tb-pd-arrow-prev"
                aria-label="Previous image"
                onClick={() =>
                  setActiveThumb((prev) => (prev - 1 + galleryViews.length) % galleryViews.length)
                }
              >
                <ChevronLeft size={18} />
              </button>

              <button
                type="button"
                className="tb-pd-arrow-btn tb-pd-arrow-next"
                aria-label="Next image"
                onClick={() => setActiveThumb((prev) => (prev + 1) % galleryViews.length)}
              >
                <ChevronRight size={18} />
              </button>

              <div className="tb-pd-main-img-wrap">
                <img
                  src={currentView.src}
                  alt={currentView.label}
                  className="tb-pd-main-img"
                  style={{
                    transform: currentView.transform,
                    objectPosition: currentView.objectPosition,
                  }}
                  onError={handleImgError}
                />
              </div>
            </div>

            {/* 4 Thumbnails */}
            <div className="tb-pd-thumbs-row mt-3">
              {galleryViews.map((thumb, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Select view ${idx + 1}`}
                  className={`tb-pd-thumb-btn ${activeThumb === idx ? 'active' : ''}`}
                  onClick={() => setActiveThumb(idx)}
                >
                  <img
                    src={thumb.src}
                    alt={thumb.label}
                    className="tb-pd-thumb-img"
                    style={{
                      transform: thumb.transform,
                      objectPosition: thumb.objectPosition,
                    }}
                    onError={handleImgError}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Right Side: Product Info & Purchase Controls */}
          <div className="col-lg-6">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              <Link
                to={`/shop?category=${encodeURIComponent(product.category)}`}
                className="tb-pd-cat-pill text-decoration-none"
              >
                {product.category}
              </Link>
              {product.trending && (
                <span className="tb-pd-trending-pill">
                  <Flame size={12} /> Trending
                </span>
              )}
            </div>

            <h1 className="tb-pd-title mb-2">{product.name}</h1>

            <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
              <span className="d-inline-flex align-items-center gap-1 fw-bold tb-pd-rating-summary">
                <Star size={16} fill="#F4B400" stroke="#F4B400" />
                <span>{product.rating}</span>
                <span className="fw-normal small tb-pd-rating-count">
                  ({product.reviewCount} reviews)
                </span>
              </span>

              <span className="tb-pd-meta-divider">|</span>

              {outOfStock ? (
                <span className="badge text-bg-danger rounded-pill px-3 py-1">Out of Stock</span>
              ) : (
                <span className="tb-pd-stock-pill">
                  <CheckCircle2 size={14} /> {product.stock} in stock
                </span>
              )}
            </div>

            <div className="d-flex flex-wrap align-items-center gap-3 mb-2">
              <span className="tb-pd-price">{formatCurrency(sellingPrice)}</span>
              {hasDiscount && (
                <>
                  <span className="tb-pd-old-price">{formatCurrency(mrp)}</span>
                  {discountPct > 0 && (
                    <span className="tb-pd-save-badge">Save {discountPct}%</span>
                  )}
                </>
              )}
            </div>

            <div className="d-flex align-items-center gap-2 small fw-medium mb-3 tb-pd-delivery-line">
              <Truck size={16} style={{ color: '#5EEAD4' }} />
              <span>Delivery in 3–5 business days</span>
            </div>

            <p className="tb-pd-desc mb-3">{product.description}</p>

            {/* 3 Product Highlights */}
            <div className="tb-pd-highlights mb-4">
              <div className="tb-pd-highlight-item">
                <span className="tb-pd-highlight-icon">
                  <Feather size={17} />
                </span>
                <div>
                  <div className="tb-pd-highlight-title">Lightweight</div>
                  {product.specifications?.Weight && (
                    <div className="tb-pd-highlight-sub">({product.specifications.Weight})</div>
                  )}
                </div>
              </div>

              <div className="tb-pd-highlight-item">
                <span className="tb-pd-highlight-icon">
                  <ShieldCheck size={17} />
                </span>
                <div>
                  <div className="tb-pd-highlight-title">Water Resistant</div>
                </div>
              </div>

              <div className="tb-pd-highlight-item">
                <span className="tb-pd-highlight-icon">
                  <Plane size={17} />
                </span>
                <div>
                  <div className="tb-pd-highlight-title">Perfect for Travel</div>
                </div>
              </div>
            </div>

            {/* Purchase Controls */}
            <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
              <div className="tb-pd-qty-box">
                <button
                  type="button"
                  className="tb-pd-qty-btn"
                  disabled={qty <= 1 || outOfStock}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={15} />
                </button>
                <span className="tb-pd-qty-val">{qty}</span>
                <button
                  type="button"
                  className="tb-pd-qty-btn"
                  disabled={qty >= product.stock || outOfStock}
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                >
                  <Plus size={15} />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                className="btn tb-pd-cart-btn flex-grow-1 d-inline-flex align-items-center justify-content-center gap-2"
                onClick={() => addToCart(product, qty)}
              >
                <ShoppingBag size={18} />
                <span>{outOfStock ? 'Currently Sold Out' : 'Add to Cart'}</span>
              </button>

              <button
                type="button"
                className={`btn tb-pd-wishlist-btn d-inline-flex align-items-center justify-content-center gap-2 ${
                  isWishlisted ? 'active' : ''
                }`}
                onClick={handleWishlist}
              >
                <Heart size={17} fill={isWishlisted ? 'currentColor' : 'none'} />
                <span>{isWishlisted ? 'Saved' : 'Add to Wishlist'}</span>
              </button>
            </div>

            {/* Free Shipping Notification Strip */}
            <div className="tb-pd-shipping-banner">
              <CheckCircle2 size={16} style={{ color: '#239B72', flexShrink: 0 }} />
              <span>Free shipping on orders over {formatCurrency(freeThreshold)}</span>
            </div>
            {product.sourceUrl && (
              <div className="mt-2 small" style={{ color: 'rgba(248, 247, 243, 0.72)' }}>
                Verified INR price ·{' '}
                <a
                  href={product.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-decoration-underline"
                  style={{ color: '#5EEAD4' }}
                >
                  Official Retailer Listing
                </a>
                {product.priceVerifiedDate ? ` (${product.priceVerifiedDate})` : ''}
              </div>
            )}
          </div>
        </div>

        {/* Specifications + Customer Reviews Side by Side */}
        <div className="row g-4 mb-5 align-items-stretch">
          {/* Specifications Card */}
          <div className="col-lg-6">
            <div className="tb-pd-card p-4 h-100 d-flex flex-column justify-content-between">
              <div className="d-flex align-items-center gap-2 mb-3">
                <ListChecks size={19} style={{ color: '#073F46' }} />
                <h2 className="h5 fw-bold mb-0" style={{ color: '#172B2D' }}>
                  Specifications
                </h2>
              </div>

              <div className="tb-pd-specs-grid my-auto py-2">
                {displaySpecs.map(([key, value]) => {
                  const SpecIcon = getSpecIcon(key);
                  const cleanLabel = key.replace(/([A-Z])/g, ' $1').trim();
                  return (
                    <div key={key} className="tb-pd-spec-item">
                      <span className="tb-pd-spec-icon">
                        <SpecIcon size={20} strokeWidth={1.7} />
                      </span>
                      <div className="tb-pd-spec-label">{cleanLabel}</div>
                      <div className="tb-pd-spec-value">{value}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Customer Reviews Card */}
          <div className="col-lg-6">
            <div className="tb-pd-card p-4 h-100">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h2 className="h5 fw-bold mb-0 d-flex align-items-center gap-2" style={{ color: '#172B2D' }}>
                  <MessageSquareText size={19} style={{ color: '#073F46' }} />
                  <span>
                    Customer Reviews ({product.reviewCount || sortedReviews.length})
                  </span>
                </h2>

                <div className="d-flex align-items-center gap-2">
                  <span className="small" style={{ color: '#788184' }}>
                    Sort by:
                  </span>
                  <select
                    className="form-select form-select-sm tb-pd-sort-select"
                    value={reviewSort}
                    onChange={(e) => setReviewSort(e.target.value)}
                    aria-label="Sort reviews"
                  >
                    <option value="recent">Most Recent</option>
                    <option value="highest">Highest Rated</option>
                    <option value="lowest">Lowest Rated</option>
                  </select>
                </div>
              </div>

              <div className="row g-3 align-items-center">
                <div className="col-sm-3 text-center">
                  <div className="tb-pd-rating-big">{product.rating}</div>
                  <div className="d-flex justify-content-center gap-1 my-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} size={14} fill="#F4B400" stroke="#F4B400" />
                    ))}
                  </div>
                  <div style={{ color: '#788184', fontSize: '0.75rem' }}>
                    Based on {product.reviewCount} reviews
                  </div>
                </div>

                <div className="col-sm-6">
                  <div className="d-flex flex-column gap-1">
                    {ratingBars.map((row) => (
                      <div key={row.star} className="d-flex align-items-center gap-2 small">
                        <span
                          className="d-inline-flex align-items-center gap-1 fw-semibold"
                          style={{ width: 26, color: '#172B2D', fontSize: '0.76rem' }}
                        >
                          {row.star}
                          <Star size={11} fill="#F4B400" stroke="#F4B400" />
                        </span>
                        <div className="tb-pd-rating-track flex-grow-1">
                          <div
                            className="tb-pd-rating-fill"
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                        <span style={{ width: 32, textAlign: 'right', color: '#788184', fontSize: '0.75rem' }}>
                          {row.pct}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="col-sm-3 d-flex flex-column gap-2 justify-content-sm-end">
                  <button
                    type="button"
                    className="btn tb-pd-write-btn w-100"
                    onClick={() => setShowReviewForm((prev) => !prev)}
                  >
                    {showReviewForm ? 'Close Form' : 'Write a Review'}
                  </button>
                  {sortedReviews.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
                      style={{ color: '#073F46', fontSize: '0.74rem' }}
                      onClick={() => setShowReviewsDrawer((prev) => !prev)}
                    >
                      {showReviewsDrawer
                        ? 'Hide Comments'
                        : `Read Comments (${sortedReviews.length})`}
                    </button>
                  )}
                </div>
              </div>

              {showReviewForm && (
                <form
                  onSubmit={handleReviewSubmit}
                  className="mt-3 pt-3 border-top"
                  style={{ borderColor: '#E7E8E3' }}
                >
                  {reviewError && <div className="alert alert-danger small py-2 mb-2">{reviewError}</div>}
                  <div className="row g-2 mb-2">
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold mb-1">Your Name</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={reviewAuthor}
                        onChange={(e) => setReviewAuthor(e.target.value)}
                        placeholder="Alex M."
                        required
                      />
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold mb-1">Rating</label>
                      <select
                        className="form-select form-select-sm"
                        value={reviewRating}
                        onChange={(e) => setReviewRating(Number(e.target.value))}
                      >
                        <option value={5}>5 Stars — Outstanding</option>
                        <option value={4}>4 Stars — Very Good</option>
                        <option value={3}>3 Stars — Good</option>
                        <option value={2}>2 Stars — Fair</option>
                        <option value={1}>1 Star — Needs Improvement</option>
                      </select>
                    </div>
                  </div>
                  <div className="mb-2">
                    <label className="form-label small fw-semibold mb-1">Your Experience</label>
                    <textarea
                      rows={2}
                      className="form-control form-control-sm"
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="How did this perform on your trip?"
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-sm tb-pd-write-btn px-3">
                    Submit Review
                  </button>
                </form>
              )}

              {showReviewsDrawer && sortedReviews.length > 0 && (
                <div className="tb-pd-reviews-list mt-3 pt-3 border-top" style={{ borderColor: '#E7E8E3' }}>
                  {sortedReviews.map((rev) => (
                    <div key={rev.id} className="tb-pd-review-item">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span className="fw-semibold small" style={{ color: '#172B2D' }}>
                          {rev.author}
                        </span>
                        <span style={{ color: '#788184', fontSize: '0.74rem' }}>{rev.date}</span>
                      </div>
                      <div className="d-flex gap-1 mb-1">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} size={12} fill="#F4B400" stroke="#F4B400" />
                        ))}
                      </div>
                      <p className="small mb-0" style={{ color: '#788184' }}>
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Products (4 Mint-Green Compact Cards) */}
        {relatedProducts.length > 0 && (
          <section className="pb-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h5 fw-bold mb-0 d-flex align-items-center gap-2 tb-pd-section-title">
                <LayoutGrid size={19} style={{ color: '#F47735' }} />
                <span>Related {product.category}</span>
              </h2>
              <Link
                to={`/shop?category=${encodeURIComponent(product.category)}`}
                className="small fw-semibold d-inline-flex align-items-center gap-1 text-decoration-none tb-pd-viewall-link"
              >
                <span>View All</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="row g-3">
              {relatedProducts.map((rel) => {
                const relWishlisted = wishlistIds.includes(rel.id);
                const relBadge = rel.badge || (rel.trending ? 'Trending' : null);
                const isOrangeBadge = relBadge === 'Sale' || relBadge === 'Trending';
                return (
                  <div key={rel.id} className="col-12 col-sm-6 col-lg-3">
                    <div className="tb-pd-related-card h-100 d-flex flex-column justify-content-between">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        {relBadge ? (
                          <span
                            className={`tb-pd-rel-badge ${
                              isOrangeBadge ? 'tb-pd-rel-badge-orange' : 'tb-pd-rel-badge-teal'
                            }`}
                          >
                            {relBadge}
                          </span>
                        ) : (
                          <span />
                        )}
                        <button
                          type="button"
                          className={`tb-pd-rel-heart ${relWishlisted ? 'active' : ''}`}
                          aria-label={`Toggle wishlist for ${rel.name}`}
                          onClick={() => {
                            const res = toggleWishlist(rel.id);
                            if (res?.requireAuth) navigate('/login');
                          }}
                        >
                          <Heart size={15} fill={relWishlisted ? 'currentColor' : 'none'} />
                        </button>
                      </div>

                      <div className="d-flex align-items-center gap-3">
                        <Link to={`/product/${rel.id}`} className="tb-pd-rel-img-wrap flex-shrink-0">
                          <img
                            src={rel.image}
                            alt={rel.name}
                            className="tb-pd-rel-img"
                            onError={handleImgError}
                          />
                        </Link>

                        <div className="min-w-0 flex-grow-1">
                          <Link
                            to={`/product/${rel.id}`}
                            className="tb-pd-rel-title d-block text-decoration-none mb-2"
                          >
                            {rel.name}
                          </Link>

                          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                            {(() => {
                              const relPricing = getProductPricing(rel);
                              return (
                                <div>
                                  <span className="fw-bold small" style={{ color: '#172B2D' }}>
                                    {formatCurrency(relPricing.sellingPrice)}
                                  </span>
                                  {relPricing.hasDiscount && (
                                    <span
                                      className="ms-1 text-decoration-line-through"
                                      style={{ color: '#788184', fontSize: '0.73rem' }}
                                    >
                                      {formatCurrency(relPricing.mrp)}
                                    </span>
                                  )}
                                </div>
                              );
                            })()}

                            <button
                              type="button"
                              disabled={rel.stock <= 0}
                              className="btn tb-pd-rel-cart-btn"
                              onClick={() => addToCart(rel, 1)}
                            >
                              Add to Cart
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Image Zoom Lightbox Modal */}
      {zoomOpen && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(12, 34, 38, 0.72)', zIndex: 1080 }}
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="modal-dialog modal-lg modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
              <div className="modal-header border-0 py-2 px-3">
                <span className="small fw-semibold" style={{ color: '#172B2D' }}>
                  {product.name}
                </span>
                <button
                  type="button"
                  className="btn btn-sm rounded-circle border-0"
                  aria-label="Close zoom modal"
                  onClick={() => setZoomOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>
              <div className="modal-body p-3 bg-white text-center">
                <img
                  src={currentView.src}
                  alt={currentView.label}
                  className="img-fluid rounded-3"
                  style={{ maxHeight: '72vh', objectFit: 'contain' }}
                  onError={handleImgError}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
