import React from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  Headset,
  Heart,
  LogIn,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
  Truck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { formatCurrency, handleImgError } from '../utils/formatters';
import { getProductPricing } from '../utils/pricing';

export default function Wishlist() {
  const { currentUser, isCustomer } = useAuth();
  const { wishlistProducts, toggleWishlist, moveWishlistToCart } = useStore();

  const renderShowcaseVisual = () => (
    <div className="tb-wishlist-visual-stage">
      <img
        src="/images/wishlist-suitcase-ref.jpg"
        alt="Coral travel suitcase packed with globe, vintage camera, travel photographs, sunhat, and hearts"
        className="tb-wishlist-suitcase-img"
      />
    </div>
  );

  const renderCardDecorations = () => (
    <>
      <span className="tb-wishlist-corner-blob tb-wc-tl" aria-hidden="true" />
      <span className="tb-wishlist-corner-blob tb-wc-br" aria-hidden="true" />
      {/* Subtle pink botanical leaves near card corners */}
      <svg
        className="tb-wishlist-leaf tb-wl-left"
        viewBox="0 0 80 120"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 115 C 16 74, 24 46, 48 14"
          stroke="#EF6558"
          strokeOpacity="0.16"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M22 86 C 4 74, 4 56, 24 58 C 28 70, 26 80, 22 86 Z"
          fill="#EF6558"
          fillOpacity="0.14"
        />
        <path
          d="M28 60 C 48 54, 54 38, 34 36 C 28 46, 26 54, 28 60 Z"
          fill="#EF6558"
          fillOpacity="0.14"
        />
      </svg>
      <svg
        className="tb-wishlist-leaf tb-wl-right"
        viewBox="0 0 80 120"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M68 115 C 62 74, 54 46, 30 14"
          stroke="#EF6558"
          strokeOpacity="0.16"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M58 86 C 76 74, 76 56, 56 58 C 52 70, 54 80, 58 86 Z"
          fill="#EF6558"
          fillOpacity="0.14"
        />
        <path
          d="M50 58 C 30 52, 24 36, 44 34 C 50 44, 52 52, 50 58 Z"
          fill="#EF6558"
          fillOpacity="0.14"
        />
      </svg>
    </>
  );

  const renderTrustBenefits = () => (
    <section className="tb-wishlist-trust-wrap" aria-label="Customer Trust Benefits">
      <div className="tb-wishlist-trust-card">
        <div className="tb-wishlist-trust-item">
          <span className="tb-wishlist-trust-icon">
            <Truck size={26} strokeWidth={2} />
          </span>
          <div>
            <div className="tb-wishlist-trust-title">Free Shipping</div>
            <div className="tb-wishlist-trust-sub">On all orders</div>
          </div>
        </div>

        <div className="tb-wishlist-trust-divider" aria-hidden="true" />

        <div className="tb-wishlist-trust-item">
          <span className="tb-wishlist-trust-icon">
            <ShieldCheck size={26} strokeWidth={2} />
          </span>
          <div>
            <div className="tb-wishlist-trust-title">Secure Payments</div>
            <div className="tb-wishlist-trust-sub">100% secure checkout</div>
          </div>
        </div>

        <div className="tb-wishlist-trust-divider" aria-hidden="true" />

        <div className="tb-wishlist-trust-item">
          <span className="tb-wishlist-trust-icon">
            <Headset size={26} strokeWidth={2} />
          </span>
          <div>
            <div className="tb-wishlist-trust-title">24/7 Support</div>
            <div className="tb-wishlist-trust-sub">We&apos;re here to help</div>
          </div>
        </div>
      </div>
    </section>
  );

  return (
    <div className="tb-wishlist-page">
      {/* Section 2: Full-Width Tropical Travel Hero Banner */}
      <header className="tb-wishlist-hero">
        <div className="tb-wishlist-hero-scrim" aria-hidden="true" />

        {/* Dotted Airplane Travel Path Decoration */}
        <svg
          className="tb-wishlist-hero-flight"
          viewBox="0 0 220 90"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 58 C 46 38, 72 68, 92 48 C 110 30, 82 14, 72 32 C 62 50, 114 60, 174 26"
            stroke="#07576A"
            strokeOpacity="0.45"
            strokeWidth="1.7"
            strokeDasharray="4 5"
          />
          <path
            d="M170 18 L194 14 L182 32 L180 42 L172 31 L160 32 L166 25 L158 18 Z"
            fill="#07576A"
          />
        </svg>

        <div className="tb-wishlist-hero-content">
          <div className="tb-wishlist-hero-heart-row" aria-hidden="true">
            <svg
              className="tb-wishlist-hero-heart-svg"
              viewBox="0 0 36 32"
              fill="none"
            >
              <path
                d="M18 29C18 29 5 20.4 5 11.2C5 6.8 8.4 3.5 12.4 3.5C15.1 3.5 17.1 5 18 7C18.9 5 20.9 3.5 23.6 3.5C27.6 3.5 31 6.8 31 11.2C31 20.4 18 29 18 29Z"
                stroke="#EF6558"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <h1 className="tb-wishlist-hero-title">
            <span className="tb-wishlist-title-teal">My </span>
            <span className="tb-wishlist-title-coral">Wishlist</span>
          </h1>

          <p className="tb-wishlist-hero-subtitle mb-2">
            Save your favourite travel boxes for later!
          </p>

          <svg
            className="tb-wishlist-hero-squiggle"
            viewBox="0 0 110 12"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 7 Q 10 1, 18 7 T 34 7 T 50 7 T 66 7 T 82 7 T 98 7 T 108 6"
              stroke="#EF6558"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </header>

      {/* Main Content Area with Soft Pastel Pink & Cream Background */}
      <div className="tb-wishlist-main">
        {/* Bottom-Left Faint World Map Silhouette */}
        <svg
          className="tb-wishlist-bg-map"
          viewBox="0 0 420 200"
          fill="#EF6558"
          aria-hidden="true"
        >
          <path d="M22,52 C40,34 75,30 92,48 C105,62 96,86 78,94 C64,100 58,125 65,148 C48,142 34,116 32,96 C18,86 10,66 22,52 Z" />
          <path d="M138,34 C166,22 204,26 228,44 C242,56 232,78 214,82 C196,86 184,102 194,124 C178,136 160,122 152,102 C140,86 124,52 138,34 Z" />
          <path d="M254,48 C288,32 342,38 378,62 C394,76 384,104 358,108 C340,112 328,132 342,150 C320,158 292,142 284,118 C272,98 238,68 254,48 Z" />
          <circle cx="348" cy="166" r="14" />
        </svg>

        {/* Bottom-Right Dotted Flight Path + Airplane */}
        <svg
          className="tb-wishlist-bg-flight"
          viewBox="0 0 260 180"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 168 C 52 132, 92 146, 108 114 C 122 86, 86 68, 76 92 C 66 116, 114 128, 168 88 C 202 64, 224 44, 236 28"
            stroke="#07576A"
            strokeOpacity="0.28"
            strokeWidth="1.8"
            strokeDasharray="5 6"
          />
          <path
            d="M232 18 L252 14 L240 31 L239 40 L232 30 L221 31 L226 24 L218 18 Z"
            fill="#07576A"
            fillOpacity="0.55"
          />
        </svg>

        <div className="tb-wishlist-container">
          {/* STATE 1: User is not logged in */}
          {!currentUser || !isCustomer ? (
            <section className="tb-wishlist-empty-card tb-wishlist-fade-in">
              {renderCardDecorations()}

              <div className="row align-items-center g-4 position-relative" style={{ zIndex: 1 }}>
                <div className="col-12 col-lg-5 text-center">{renderShowcaseVisual()}</div>
                <div className="col-12 col-lg-7 text-center text-lg-start">
                  <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3 tb-wishlist-auth-pill">
                    <Heart size={14} fill="#EF6558" stroke="#EF6558" />
                    <span>Customer Wishlist</span>
                  </div>
                  <h2 className="tb-wishlist-empty-title mb-2">
                    Sign in to View Your{' '}
                    <span className="tb-wishlist-coral-word">Wishlist!</span>
                  </h2>
                  <p className="tb-wishlist-empty-desc mb-4 mx-auto mx-lg-0">
                    Each customer has a personal saved wishlist synced across sessions. Sign in to
                    save gear and curated travel boxes for your next adventure.
                  </p>
                  <div className="d-flex flex-wrap justify-content-center justify-content-lg-start gap-3">
                    <Link
                      to="/login"
                      state={{ from: '/wishlist' }}
                      className="btn tb-wishlist-teal-btn d-inline-flex align-items-center justify-content-center gap-2"
                    >
                      <LogIn size={17} />
                      <span>Sign In as Customer</span>
                    </Link>
                    <Link
                      to="/shop"
                      className="btn tb-wishlist-outline-teal-btn d-inline-flex align-items-center justify-content-center gap-2"
                    >
                      <Compass size={17} />
                      <span>Explore Collection</span>
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          ) : wishlistProducts.length === 0 ? (
            /* STATE 2: Customer is logged in but wishlist is empty */
            <section className="tb-wishlist-empty-card tb-wishlist-fade-in">
              {renderCardDecorations()}

              <div className="row align-items-center g-4 position-relative" style={{ zIndex: 1 }}>
                <div className="col-12 col-lg-5 text-center">{renderShowcaseVisual()}</div>
                <div className="col-12 col-lg-7 text-center text-lg-start">
                  <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3 tb-wishlist-auth-pill">
                    <Heart size={14} fill="#EF6558" stroke="#EF6558" />
                    <span>Customer Wishlist</span>
                  </div>
                  <h2 className="tb-wishlist-empty-title mb-2">
                    Your Wishlist is{' '}
                    <span className="tb-wishlist-coral-word">Empty!</span>
                  </h2>
                  <p className="tb-wishlist-empty-desc mb-4 mx-auto mx-lg-0">
                    Start exploring amazing travel boxes and add your favourites here.
                  </p>
                  <div className="d-flex flex-wrap justify-content-center justify-content-lg-start gap-3">
                    <Link
                      to="/shop"
                      className="btn tb-wishlist-teal-btn d-inline-flex align-items-center justify-content-center gap-2"
                    >
                      <ShoppingBag size={17} />
                      <span>Explore Collection</span>
                    </Link>
                    <Link
                      to="/build-travel-box"
                      className="btn tb-wishlist-outline-teal-btn d-inline-flex align-items-center justify-content-center gap-2"
                    >
                      <Compass size={17} />
                      <span>Build Travel Box</span>
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            /* STATE 3: Customer has saved wishlist products */
            <section className="tb-wishlist-fade-in">
              <div className="tb-wishlist-saved-bar mb-4">
                <div>
                  <h2 className="h4 fw-bold mb-1" style={{ color: '#07576A' }}>
                    Saved Travel Essentials ({wishlistProducts.length})
                  </h2>
                  <p className="small mb-0" style={{ color: '#526273' }}>
                    Your personal saved wishlist synced across sessions—move favourites into your
                    cart anytime.
                  </p>
                </div>
                <Link
                  to="/shop"
                  className="btn tb-wishlist-teal-btn btn-sm px-4 py-2 d-inline-flex align-items-center gap-2"
                >
                  <Compass size={15} />
                  <span>Explore Collection</span>
                </Link>
              </div>

              <div className="row g-4">
                {wishlistProducts.map((product) => {
                  const { sellingPrice, mrp, hasDiscount, discountPercent } = getProductPricing(product);
                  return (
                  <div key={product.id} className="col-12 col-sm-6 col-lg-3">
                    <article className="tb-wishlist-item-card h-100 d-flex flex-column overflow-hidden">
                      <Link
                        to={`/product/${product.id}`}
                        className="d-flex align-items-center justify-content-center position-relative overflow-hidden p-3"
                        style={{ height: 210, backgroundColor: '#ffffff', borderBottom: '1px solid rgba(7, 87, 106, 0.08)' }}
                      >
                        {discountPercent > 0 && (
                          <span
                            className="badge rounded-pill position-absolute top-0 start-0 m-2"
                            style={{ backgroundColor: '#174e4f', color: '#ffffff', fontSize: '0.68rem', zIndex: 2 }}
                          >
                            {discountPercent}% OFF
                          </span>
                        )}
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-100 h-100 object-fit-contain tb-wishlist-prod-img"
                          onError={handleImgError}
                        />
                      </Link>
                      <div className="p-3 d-flex flex-column flex-grow-1">
                        <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                          <span className="tb-wishlist-cat-pill">{product.category}</span>
                          {product.rating && (
                            <span className="tb-wishlist-rating">
                              <Star size={12} fill="#f4b400" stroke="#f4b400" />
                              <span>{product.rating}</span>
                            </span>
                          )}
                        </div>
                        <Link
                          to={`/product/${product.id}`}
                          className="fw-bold mb-1 tb-line-clamp-2"
                          style={{ color: '#07576A', fontSize: '0.96rem' }}
                        >
                          {product.name}
                        </Link>
                        <div className="d-flex align-items-baseline gap-2 mb-3 mt-auto pt-2">
                          <span className="fw-bold fs-5" style={{ color: '#07576A' }}>
                            {formatCurrency(sellingPrice)}
                          </span>
                          {hasDiscount && (
                            <span className="small text-decoration-line-through text-secondary">
                              {formatCurrency(mrp)}
                            </span>
                          )}
                        </div>
                        <div className="d-flex gap-2">
                          <button
                            type="button"
                            disabled={product.stock <= 0}
                            className="btn btn-sm tb-wishlist-move-btn flex-grow-1 d-inline-flex align-items-center justify-content-center gap-1"
                            onClick={() => moveWishlistToCart(product.id)}
                          >
                            <ShoppingBag size={14} />
                            <span>{product.stock <= 0 ? 'Sold Out' : 'Move to Cart'}</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger rounded-3"
                            onClick={() => toggleWishlist(product.id)}
                            title="Remove from wishlist"
                            aria-label={`Remove ${product.name} from wishlist`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </article>
                  </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Section 4: Benefits Bar */}
          {renderTrustBenefits()}
        </div>
      </div>
    </div>
  );
}
