import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Check, Eye, Flame, Heart, ShoppingBag, ShoppingCart, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { calculateDiscountPercent, getProductPricing } from '../utils/pricing';
import { formatCurrency, handleImgError } from '../utils/formatters';

export default function ProductCard({ product, index = 0, variant = 'default' }) {
  const { addToCart, wishlistIds, toggleWishlist } = useStore();
  const navigate = useNavigate();
  const [justAdded, setJustAdded] = useState(false);

  const isWishlisted = wishlistIds.includes(product.id);
  const outOfStock = product.stock <= 0;
  const { sellingPrice, mrp, hasDiscount, discountPercent: discountPct } = getProductPricing(product);

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = toggleWishlist(product.id);
    if (res?.requireAuth) {
      navigate('/login');
    }
  };

  const handleAdd = () => {
    const ok = addToCart(product, 1);
    if (ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1100);
    }
  };

  if (variant === 'featured') {
    return (
      <article
        className="tb-feat-card tb-stagger-card"
        style={{ '--tb-delay': `${Math.min(index, 8) * 65}ms` }}
      >
        <div className="tb-feat-img-box">
          <Link to={`/product/${product.id}`} className="d-block h-100 w-100">
            <img
              src={product.image}
              alt={product.name}
              className="tb-feat-img"
              loading="lazy"
              onError={handleImgError}
            />
          </Link>

          <button
            type="button"
            className={`tb-wishlist-btn shadow-sm ${isWishlisted ? 'active' : ''}`}
            onClick={handleWishlistClick}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          >
            <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>

          <div className="position-absolute top-0 start-0 m-2 d-flex flex-column align-items-start gap-1">
            {product.trending && (
              <span
                className="badge rounded-pill d-inline-flex align-items-center gap-1 shadow-sm"
                style={{
                  background: 'linear-gradient(135deg, #ff7a3d, #e85826)',
                  color: '#ffffff',
                  fontSize: '0.68rem',
                  padding: '0.3rem 0.6rem',
                }}
              >
                <Flame size={11} /> Trending
              </span>
            )}
            {discountPct > 0 && (
              <span
                className="badge rounded-pill shadow-sm"
                style={{
                  backgroundColor: '#174e4f',
                  color: '#ffffff',
                  fontSize: '0.68rem',
                  padding: '0.28rem 0.58rem',
                }}
              >
                Save {discountPct}%
              </span>
            )}
          </div>
        </div>

        <div className="p-3 d-flex flex-column flex-grow-1">
          <div
            className="d-inline-flex align-items-center gap-1 text-secondary mb-1"
            style={{ fontSize: '0.73rem', fontWeight: 500 }}
          >
            <Briefcase size={12} style={{ color: '#3b6a78' }} />
            <span>{product.category}</span>
          </div>

          <Link
            to={`/product/${product.id}`}
            className="fw-bold text-truncate mb-1"
            style={{ fontSize: '0.96rem', color: '#0b2e3c' }}
            title={product.name}
          >
            {product.name}
          </Link>

          <div className="d-flex align-items-center gap-1 mb-2" style={{ fontSize: '0.77rem' }}>
            <Star size={13} fill="#f4b400" stroke="#f4b400" />
            <span className="fw-bold text-dark">{product.rating}</span>
            <span className="text-secondary">({product.reviewCount} reviews)</span>
          </div>

          <div className="mt-auto pt-2 border-top d-flex align-items-center justify-content-between gap-2">
            <div className="d-flex align-items-baseline gap-2 flex-wrap">
              {hasDiscount && (
                <span className="text-secondary text-decoration-line-through" style={{ fontSize: '0.78rem' }}>
                  {formatCurrency(mrp)}
                </span>
              )}
              <span className="fw-bold" style={{ fontSize: '1.05rem', color: '#e86a33' }}>
                {formatCurrency(sellingPrice)}
              </span>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              className={`tb-feat-cart-circle ${justAdded ? 'is-added' : ''}`}
              onClick={handleAdd}
              aria-label={outOfStock ? 'Out of stock' : justAdded ? 'Added to cart' : 'Add to cart'}
              title={outOfStock ? 'Sold Out' : justAdded ? 'Added!' : 'Add to cart'}
            >
              {justAdded ? <Check size={16} /> : <ShoppingCart size={16} />}
            </button>
          </div>
        </div>
      </article>
    );
  }

  const statusBadge =
    product.badge ||
    (product.trending ? 'Trending' : discountPct > 0 ? 'Sale' : null);

  return (
    <article
      className="tb-shop-card tb-card-hover tb-stagger-card h-100 d-flex flex-column"
      style={{ '--tb-delay': `${Math.min(index, 11) * 40}ms` }}
    >
      <div className="tb-shop-card-img-wrap">
        <Link to={`/product/${product.id}`} className="d-block h-100 w-100">
          <img
            src={product.image}
            alt={product.name}
            className="tb-shop-card-img"
            loading="lazy"
            onError={handleImgError}
          />
        </Link>

        <button
          type="button"
          className={`tb-wishlist-btn shadow-sm ${isWishlisted ? 'active' : ''}`}
          onClick={handleWishlistClick}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>

        <div className="position-absolute top-0 start-0 m-2 d-flex flex-wrap gap-1 pe-5">
          {statusBadge && (
            <span
              className={`tb-shop-status-badge tb-shop-status-${statusBadge
                .toLowerCase()
                .replace(/\s+/g, '-')}`}
            >
              {statusBadge === 'Trending' && <Flame size={11} className="me-1" />}
              {statusBadge}
            </span>
          )}
          {discountPct > 0 && (
            <span className="tb-shop-discount-badge">-{discountPct}%</span>
          )}
          {product.priceVerified === false && (
            <span className="badge rounded-pill bg-warning text-dark">Review Price</span>
          )}
        </div>

        <div className="tb-product-quickbar">
          <Link
            to={`/product/${product.id}`}
            className="btn btn-light btn-sm w-100 fw-semibold shadow-sm d-inline-flex align-items-center justify-content-center gap-1"
            style={{ color: '#073B46', borderRadius: '10px' }}
          >
            <Eye size={14} /> Quick View
          </Link>
        </div>
      </div>

      <div className="tb-shop-card-body d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
          <span className="tb-shop-cat-badge">{product.category}</span>
          <span className="tb-shop-rating-pill flex-shrink-0">
            <Star size={12} fill="#f4b400" stroke="#f4b400" />
            <span>{product.rating}</span>
            <span className="opacity-75 fw-normal">({product.reviewCount})</span>
          </span>
        </div>

        <div className="tb-shop-meta-row mb-1">
          <span>{product.brand || 'TravelBox'}</span>
          <span className={`tb-shop-stock-pill ${outOfStock ? 'out' : ''}`}>
            {outOfStock ? 'Out of Stock' : 'In Stock'}
          </span>
        </div>

        <Link
          to={`/product/${product.id}`}
          className="tb-shop-card-title tb-line-clamp-2 mb-1"
        >
          {product.name}
        </Link>

        <p className="tb-shop-card-desc tb-line-clamp-2 mb-3 flex-grow-1">
          {product.description}
        </p>

        <div className="tb-shop-card-footer d-flex align-items-center justify-content-between gap-2 pt-3">
          <div className="d-flex align-items-baseline flex-wrap gap-1">
            <span className="tb-shop-card-price">{formatCurrency(product.price)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="tb-shop-card-original">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            className={`btn btn-sm tb-shop-add-btn d-inline-flex align-items-center justify-content-center gap-1 ${
              outOfStock ? 'disabled-stock' : justAdded ? 'added' : ''
            }`}
            onClick={handleAdd}
          >
            {justAdded ? <Check size={14} /> : <ShoppingBag size={14} />}
            <span>{outOfStock ? 'Sold Out' : justAdded ? 'Added' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
