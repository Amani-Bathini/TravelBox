import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { formatCurrency, handleImgError } from '../utils/formatters';
import { calculateLineTotal, calculateOrderTotals } from '../utils/pricing';

export default function Cart() {
  const { currentUser } = useAuth();
  const { cart, updateCartQty, removeFromCart, clearCart, settings } = useStore();
  const navigate = useNavigate();

  const {
    subtotal: cartSubtotal,
    shippingFee,
    taxAmount,
    total: orderTotal,
    freeShippingRemaining,
    freeShippingProgress,
  } = calculateOrderTotals(cart, settings);

  const handleCheckout = () => {
    if (!currentUser) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    navigate('/checkout');
  };

  return (
    <section className="tb-cart-page">
      <div className="container-fluid px-3 px-md-4 px-xl-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h2 fw-bold mb-1">Your Shopping Cart</h1>
          <p className="text-secondary small mb-0">
            Review individual travel gear and custom Travel Boxes before checkout.
          </p>
        </div>
        {cart.length > 0 && (
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={clearCart}>
            Clear Cart
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="tb-card p-5 text-center mx-auto" style={{ maxWidth: 560 }}>
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
            style={{ width: 64, height: 64, backgroundColor: 'var(--tb-primary-soft)', color: 'var(--tb-primary)' }}
          >
            <ShoppingBag size={28} />
          </div>
          <h2 className="h4 fw-bold mb-2">Your cart is empty</h2>
          <p className="text-secondary small mb-4">
            Explore our travel essentials or generate a tailored packing kit with the Travel Box Builder.
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <Link to="/shop" className="btn btn-tb-primary">
              Browse Essentials
            </Link>
            <Link to="/build-travel-box" className="btn btn-tb-accent d-inline-flex align-items-center gap-1">
              <Sparkles size={16} /> Build Travel Box
            </Link>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="d-flex flex-column gap-3">
              {cart.map((item) => (
                <div key={item.id} className="tb-card p-3 p-md-4">
                  <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
                    <div className="d-flex align-items-start gap-3">
                      <div className="tb-studio-thumb flex-shrink-0" style={{ width: 84, height: 84 }}>
                        <img
                          src={item.image}
                          alt={item.name}
                          onError={handleImgError}
                        />
                      </div>
                      <div>
                        <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                          {item.type === 'custom-box' ? (
                            <span className="tb-badge-accent d-inline-flex align-items-center gap-1">
                              <Package size={12} /> Travel Box Bundle
                            </span>
                          ) : (
                            <span className="tb-badge-category">{item.category}</span>
                          )}
                        </div>
                        <h3 className="h6 fw-bold mb-1">
                          {item.type === 'product' ? (
                            <Link to={`/product/${item.productId}`}>{item.name}</Link>
                          ) : (
                            item.name
                          )}
                        </h3>
                        {item.boxMeta && (
                          <div className="small text-secondary mb-1">
                            {item.boxMeta.destination} · {item.boxMeta.duration} · {item.boxMeta.travelType}
                          </div>
                        )}
                        <div className="fw-semibold small" style={{ color: 'var(--tb-primary)' }}>
                          {formatCurrency(item.price)} each
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center justify-content-between justify-content-sm-end gap-3">
                      <div className="d-inline-flex align-items-center border rounded-3 bg-white">
                        <button
                          type="button"
                          className="btn btn-sm border-0 px-2 py-1"
                          onClick={() => updateCartQty(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="px-3 small fw-bold">{item.quantity}</span>
                        <button
                          type="button"
                          className="btn btn-sm border-0 px-2 py-1"
                          onClick={() => updateCartQty(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <div className="fw-bold text-end" style={{ minWidth: 80 }}>
                        {formatCurrency(calculateLineTotal(item.price, item.quantity))}
                      </div>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger border-0"
                        onClick={() => removeFromCart(item.id)}
                        title="Remove item"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>

                  {item.type === 'custom-box' && item.boxItems?.length > 0 && (
                    <div
                      className="mt-3 pt-3 border-top small"
                      style={{ color: 'var(--tb-text-muted)' }}
                    >
                      <div className="fw-semibold text-dark mb-1">Included in this box:</div>
                      <div className="row g-2">
                        {item.boxItems.map((sub) => (
                          <div key={sub.productId} className="col-sm-6">
                            • {sub.quantity}x {sub.name}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="tb-card p-4 sticky-lg-top" style={{ top: 86 }}>
              <h2 className="h5 fw-bold mb-3">Order Summary</h2>

              {freeShippingRemaining > 0 ? (
                <div className="p-3 rounded-3 mb-3 small" style={{ backgroundColor: 'var(--tb-primary-soft)' }}>
                  <div className="mb-2">
                    Add <strong>{formatCurrency(freeShippingRemaining)}</strong> more to unlock{' '}
                    <strong>FREE Express Shipping</strong>.
                  </div>
                  <div className="progress" style={{ height: 6 }}>
                    <div
                      className="progress-bar"
                      style={{ width: `${freeShippingProgress}%`, backgroundColor: 'var(--tb-teal)' }}
                    />
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-3 mb-3 small tb-badge-teal d-block">
                  You unlocked FREE Express Shipping!
                </div>
              )}

              <div className="d-flex justify-content-between small mb-2">
                <span className="text-secondary">Subtotal</span>
                <span className="fw-semibold">{formatCurrency(cartSubtotal)}</span>
              </div>
              <div className="d-flex justify-content-between small mb-2">
                <span className="text-secondary">Shipping</span>
                <span className="fw-semibold">
                  {shippingFee === 0 ? 'Free' : formatCurrency(shippingFee)}
                </span>
              </div>
              {taxAmount > 0 && (
                <div className="d-flex justify-content-between small mb-2">
                  <span className="text-secondary">Taxes</span>
                  <span className="fw-semibold">{formatCurrency(taxAmount)}</span>
                </div>
              )}
              <hr />
              <div className="d-flex justify-content-between align-items-baseline mb-4">
                <span className="fw-bold">Total</span>
                <span className="h4 fw-bold mb-0" style={{ color: 'var(--tb-primary)' }}>
                  {formatCurrency(orderTotal)}
                </span>
              </div>

              <button
                type="button"
                className="btn btn-tb-accent w-100 py-2 d-inline-flex align-items-center justify-content-center gap-2 mb-2"
                onClick={handleCheckout}
              >
                <span>{currentUser ? 'Proceed to Checkout' : 'Sign In to Checkout'}</span>
                <ArrowRight size={17} />
              </button>

              <Link to="/shop" className="btn btn-tb-outline w-100 btn-sm">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
      </div>
    </section>
  );
}
