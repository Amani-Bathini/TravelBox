import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CreditCard, Lock, MapPin, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, handleImgError } from '../utils/formatters';
import { calculateLineTotal, calculateOrderTotals } from '../utils/pricing';

export default function Checkout() {
  const { currentUser } = useAuth();
  const { cart, placeOrder, settings } = useStore();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [shipping, setShipping] = useState({
    fullName: currentUser?.name || '',
    phone: currentUser?.phone || '',
    street: currentUser?.address || '',
    city: '',
    state: '',
    zip: '',
    country: 'India',
  });

  const [paymentMethod, setPaymentMethod] = useState('Credit Card (Demo)');
  const [cardLast4, setCardLast4] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [error, setError] = useState('');

  const {
    subtotal: cartSubtotal,
    shippingFee,
    taxAmount,
    total: orderTotal,
  } = calculateOrderTotals(cart, settings);

  if (cart.length === 0) {
    return (
      <section className="tb-checkout-page">
        <div className="tb-checkout-waves" aria-hidden="true" />
        <div className="tb-checkout-container py-5">
          <div className="tb-checkout-card tb-checkout-empty-card p-4 p-md-5 mx-auto text-center">
            <div className="tb-checkout-icon-badge mx-auto mb-3">
              <ShoppingBag size={26} />
            </div>
            <h1 className="h4 fw-bold mb-2" style={{ color: '#073f46' }}>
              Nothing to Checkout
            </h1>
            <p className="text-secondary small mb-4">
              Your shopping cart is empty. Add travel essentials before checking out.
            </p>
            <Link to="/shop" className="btn tb-checkout-place-btn px-4 py-2 d-inline-flex align-items-center gap-2">
              <ShoppingBag size={16} /> Return to Shop
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const handleField = (field, value) => {
    setShipping((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (
      !shipping.fullName.trim() ||
      !shipping.phone.trim() ||
      !shipping.street.trim() ||
      !shipping.city.trim() ||
      !shipping.zip.trim()
    ) {
      setError('Please complete all required shipping address fields.');
      return;
    }

    if (paymentMethod === 'Credit Card (Demo)' && (!cardLast4.trim() || cardLast4.trim().length < 4 || !cardExpiry.trim())) {
      setError('Please enter demo card digits and expiration date (e.g., 4242 and 12/28).');
      return;
    }

    const paymentLabel =
      paymentMethod === 'Credit Card (Demo)'
        ? `Credit Card (•••• ${cardLast4.slice(-4)})`
        : paymentMethod;

    const res = placeOrder({
      shippingAddress: shipping,
      paymentMethod: paymentLabel,
    });

    if (!res.ok) {
      setError(res.error);
      return;
    }

    notify(`Order ${res.order.id} placed successfully!`);
    navigate(`/order-confirmation/${res.order.id}`, { replace: true });
  };

  return (
    <section className="tb-checkout-page">
      <div className="tb-checkout-waves" aria-hidden="true" />

      <div className="tb-checkout-container">
        <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-2 mb-4">
          <div>
            <div className="tb-checkout-eyebrow mb-2">
              <Lock size={13} />
              <span>Encrypted Demo Checkout</span>
            </div>
            <h1 className="tb-checkout-title mb-1">Checkout</h1>
            <p className="tb-checkout-subtitle mb-0">
              Complete your shipping details and payment method to dispatch your TravelBox gear.
            </p>
          </div>
          <Link
            to="/cart"
            className="btn btn-sm tb-checkout-back-link d-inline-flex align-items-center gap-2 align-self-start align-self-md-end"
          >
            <ArrowLeft size={14} /> Back to Cart
          </Link>
        </div>

        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 small border-0 shadow-sm mb-4">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="row g-4">
            <div className="col-lg-7">
              <div className="tb-checkout-card p-4 mb-4">
                <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                  <h2 className="h5 fw-bold mb-0 d-flex align-items-center gap-2" style={{ color: '#073f46' }}>
                    <span className="tb-checkout-section-icon">
                      <MapPin size={17} />
                    </span>
                    Shipping Details
                  </h2>
                  <span className="tb-checkout-step-tag">Step 1 of 2</span>
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold tb-checkout-label">Full Name *</label>
                    <input
                      type="text"
                      className="form-control tb-checkout-input"
                      value={shipping.fullName}
                      onChange={(e) => handleField('fullName', e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold tb-checkout-label">Phone Number *</label>
                    <input
                      type="tel"
                      className="form-control tb-checkout-input"
                      placeholder="+91 98765 43210"
                      value={shipping.phone}
                      onChange={(e) => handleField('phone', e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold tb-checkout-label">Street Address *</label>
                    <input
                      type="text"
                      className="form-control tb-checkout-input"
                      placeholder="123 Residency Road, Apt 4B"
                      value={shipping.street}
                      onChange={(e) => handleField('street', e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-5">
                    <label className="form-label small fw-semibold tb-checkout-label">City *</label>
                    <input
                      type="text"
                      className="form-control tb-checkout-input"
                      value={shipping.city}
                      onChange={(e) => handleField('city', e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold tb-checkout-label">State</label>
                    <input
                      type="text"
                      className="form-control tb-checkout-input"
                      value={shipping.state}
                      onChange={(e) => handleField('state', e.target.value)}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold tb-checkout-label">Postal / PIN Code *</label>
                    <input
                      type="text"
                      className="form-control tb-checkout-input"
                      value={shipping.zip}
                      onChange={(e) => handleField('zip', e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold tb-checkout-label">Country</label>
                    <input
                      type="text"
                      className="form-control tb-checkout-input"
                      value={shipping.country}
                      onChange={(e) => handleField('country', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="tb-checkout-card p-4">
                <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                  <h2 className="h5 fw-bold mb-0 d-flex align-items-center gap-2" style={{ color: '#073f46' }}>
                    <span className="tb-checkout-section-icon teal">
                      <CreditCard size={17} />
                    </span>
                    Payment Method (Demo Simulation)
                  </h2>
                  <span className="tb-checkout-step-tag">Step 2 of 2</span>
                </div>

                <div className="d-flex flex-column gap-2 mb-3">
                  {['Credit Card (Demo)', 'PayPal (Demo)', 'Cash on Delivery (Demo)'].map((method) => (
                    <label
                      key={method}
                      className={`tb-checkout-pay-option rounded-3 p-3 d-flex align-items-center gap-3 ${
                        paymentMethod === method ? 'active' : ''
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        className="form-check-input mt-0"
                        checked={paymentMethod === method}
                        onChange={() => setPaymentMethod(method)}
                      />
                      <span className="fw-semibold small" style={{ color: '#073f46' }}>{method}</span>
                    </label>
                  ))}
                </div>

                {paymentMethod === 'Credit Card (Demo)' && (
                  <div className="row g-3 p-3 rounded-3 tb-checkout-card-subbox">
                    <div className="col-md-7">
                      <label className="form-label small fw-semibold tb-checkout-label">Demo Card Number *</label>
                      <input
                        type="text"
                        className="form-control form-control-sm tb-checkout-input"
                        placeholder="4242 4242 4242 4242"
                        value={cardLast4}
                        onChange={(e) => setCardLast4(e.target.value)}
                      />
                    </div>
                    <div className="col-md-5">
                      <label className="form-label small fw-semibold tb-checkout-label">Expiry (MM/YY) *</label>
                      <input
                        type="text"
                        className="form-control form-control-sm tb-checkout-input"
                        placeholder="12/28"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-5">
              <div className="tb-checkout-card tb-checkout-summary p-4 sticky-lg-top" style={{ top: 92 }}>
                <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                  <h2 className="h5 fw-bold mb-0" style={{ color: '#073f46' }}>
                    Order Summary
                  </h2>
                  <span className="tb-checkout-count-pill">
                    {cart.length} {cart.length === 1 ? 'Item' : 'Items'}
                  </span>
                </div>

                <div className="d-flex flex-column gap-3 mb-3 tb-checkout-items-scroll">
                  {cart.map((item) => (
                    <div key={item.id} className="d-flex align-items-center justify-content-between gap-2">
                      <div className="d-flex align-items-center gap-2 overflow-hidden">
                        <div className="tb-checkout-item-thumb flex-shrink-0">
                          <img
                            src={item.image}
                            alt={item.name}
                            onError={handleImgError}
                          />
                        </div>
                        <div className="overflow-hidden">
                          <div className="small fw-semibold text-truncate" style={{ color: '#073f46' }}>
                            {item.name}
                          </div>
                          <div className="text-secondary" style={{ fontSize: '0.78rem' }}>
                            Qty: {item.quantity}
                          </div>
                        </div>
                      </div>
                      <div className="small fw-bold flex-shrink-0" style={{ color: '#073f46' }}>
                        {formatCurrency(calculateLineTotal(item.price, item.quantity))}
                      </div>
                    </div>
                  ))}
                </div>

                <hr className="tb-checkout-divider" />

                <div className="d-flex justify-content-between small mb-2">
                  <span className="text-secondary">Subtotal</span>
                  <span className="fw-semibold" style={{ color: '#073f46' }}>{formatCurrency(cartSubtotal)}</span>
                </div>
                <div className="d-flex justify-content-between small mb-2">
                  <span className="text-secondary">Shipping</span>
                  <span className="fw-semibold" style={{ color: shippingFee === 0 ? '#15803d' : '#073f46' }}>
                    {shippingFee === 0 ? 'Free' : formatCurrency(shippingFee)}
                  </span>
                </div>
                {taxAmount > 0 && (
                  <div className="d-flex justify-content-between small mb-2">
                    <span className="text-secondary">Estimated Tax</span>
                    <span className="fw-semibold" style={{ color: '#073f46' }}>{formatCurrency(taxAmount)}</span>
                  </div>
                )}
                <hr className="tb-checkout-divider" />
                <div className="d-flex justify-content-between align-items-baseline mb-4">
                  <span className="fw-bold" style={{ color: '#073f46' }}>Total</span>
                  <span className="h4 fw-bold mb-0" style={{ color: '#073f46' }}>
                    {formatCurrency(orderTotal)}
                  </span>
                </div>

                <button
                  type="submit"
                  className="btn tb-checkout-place-btn w-100 py-2 d-inline-flex align-items-center justify-content-center gap-2"
                >
                  <Lock size={16} /> Place Order
                </button>

                <div className="text-center small text-secondary mt-3 d-flex align-items-center justify-content-center gap-1">
                  <ShieldCheck size={14} style={{ color: '#07565b' }} /> Saved securely in LocalStorage demo
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
