import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  CreditCard,
  MapPin,
  Package,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatCurrency, formatDate, handleImgError } from '../utils/formatters';
import { calculateLineTotal } from '../utils/pricing';

const CELEBRATION_PARTICLES = [
  { top: '12%', left: '10%', size: 8, delay: '0s', tone: 'mint' },
  { top: '18%', left: '84%', size: 10, delay: '0.6s', tone: 'emerald' },
  { top: '34%', left: '92%', size: 6, delay: '1.2s', tone: 'mint' },
  { top: '62%', left: '8%', size: 7, delay: '0.9s', tone: 'gold' },
  { top: '76%', left: '88%', size: 9, delay: '0.3s', tone: 'mint' },
  { top: '24%', left: '19%', size: 5, delay: '1.5s', tone: 'gold' },
  { top: '84%', left: '22%', size: 6, delay: '0.7s', tone: 'emerald' },
  { top: '48%', left: '6%', size: 5, delay: '1.1s', tone: 'mint' },
];

export default function OrderConfirmation() {
  const { orderId } = useParams();
  const { customerOrders } = useStore();
  const order = customerOrders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <section className="tb-confirm-page">
        <div className="tb-confirm-glow" aria-hidden="true" />
        <div className="tb-confirm-container py-5">
          <div className="tb-confirm-card tb-confirm-empty p-4 p-md-5 mx-auto text-center">
            <div className="tb-confirm-badge-fail mx-auto mb-3">
              <Package size={28} />
            </div>
            <h1 className="h4 fw-bold mb-2" style={{ color: '#073f46' }}>
              Order Receipt Unavailable
            </h1>
            <p className="text-secondary small mb-4">
              We could not locate that order under your customer account.
            </p>
            <div className="d-flex flex-wrap justify-content-center gap-3">
              <Link to="/my-orders" className="btn btn-tb-primary px-4">
                View My Orders
              </Link>
              <Link to="/shop" className="btn tb-confirm-continue-btn px-4 d-inline-flex align-items-center gap-2">
                <ShoppingBag size={16} /> Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const addr = order.shippingAddress || {};
  const locationLine = [addr.city, addr.state, addr.zip].filter(Boolean).join(', ');

  return (
    <section className="tb-confirm-page">
      <div className="tb-confirm-glow" aria-hidden="true" />
      <div className="tb-confirm-particles" aria-hidden="true">
        {CELEBRATION_PARTICLES.map((pt, idx) => (
          <span
            key={idx}
            className={`tb-confirm-particle tb-confirm-particle-${pt.tone}`}
            style={{
              top: pt.top,
              left: pt.left,
              width: `${pt.size}px`,
              height: `${pt.size}px`,
              animationDelay: pt.delay,
            }}
          />
        ))}
      </div>

      <div className="tb-confirm-container">
        <div className="tb-confirm-card p-4 p-md-5 mx-auto">
          <div className="text-center mb-4">
            <div className="tb-confirm-success-ring mx-auto mb-3">
              <CheckCircle2 size={34} />
            </div>
            <div className="tb-confirm-pill-tag mb-2">
              <Sparkles size={13} />
              <span>Ready for Departure</span>
            </div>
            <h1 className="h2 fw-bold mb-2" style={{ color: '#073f46' }}>
              Order Confirmed!
            </h1>
            <p className="text-secondary small mb-0 mx-auto" style={{ maxWidth: 500 }}>
              Thank you for packing with TravelBox, <strong style={{ color: '#073f46' }}>{order.customerName}</strong>.
              Your order <strong style={{ color: '#07565b' }}>{order.id}</strong> has been confirmed and saved to your account.
            </p>
          </div>

          <div className="row g-3 p-3 rounded-4 tb-confirm-meta-box mb-4">
            <div className="col-sm-4">
              <div className="tb-confirm-meta-label">Order ID</div>
              <div className="fw-bold small" style={{ color: '#073f46' }}>{order.id}</div>
            </div>
            <div className="col-sm-4">
              <div className="tb-confirm-meta-label">Date Placed</div>
              <div className="fw-bold small" style={{ color: '#073f46' }}>{formatDate(order.createdAt)}</div>
            </div>
            <div className="col-sm-4">
              <div className="tb-confirm-meta-label d-flex align-items-center gap-1">
                <CreditCard size={12} /> Payment Info
              </div>
              <div className="fw-bold small" style={{ color: '#073f46' }}>{order.paymentMethod}</div>
            </div>
          </div>

          {addr.street && (
            <div className="p-3 rounded-4 tb-confirm-delivery-box mb-4">
              <div className="d-flex align-items-center gap-2 fw-bold small mb-2" style={{ color: '#073f46' }}>
                <MapPin size={15} style={{ color: '#0f766e' }} />
                <span>Delivery Details</span>
              </div>
              <div className="small" style={{ color: '#27434a', lineHeight: 1.55 }}>
                <div className="fw-semibold" style={{ color: '#073f46' }}>
                  {addr.fullName || order.customerName}
                  {addr.phone ? ` · ${addr.phone}` : ''}
                </div>
                <div>{addr.street}</div>
                <div>
                  {locationLine}
                  {addr.country ? `${locationLine ? ' · ' : ''}${addr.country}` : ''}
                </div>
              </div>
            </div>
          )}

          <h2 className="h6 fw-bold mb-3 d-flex align-items-center gap-2" style={{ color: '#073f46' }}>
            <Package size={16} style={{ color: '#07565b' }} />
            <span>Purchased Products ({order.items.length})</span>
          </h2>
          <div className="d-flex flex-column gap-2 mb-4">
            {order.items.map((item) => (
              <div key={item.id} className="tb-confirm-item-row d-flex justify-content-between align-items-center gap-3 pb-2 small">
                <div className="d-flex align-items-center gap-2 overflow-hidden">
                  <div className="tb-confirm-item-thumb flex-shrink-0">
                    {item.image ? (
                      <img src={item.image} alt={item.name} onError={handleImgError} />
                    ) : (
                      <Briefcase size={16} style={{ color: '#07565b' }} />
                    )}
                  </div>
                  <div className="overflow-hidden">
                    <span className="fw-semibold d-block text-truncate" style={{ color: '#073f46' }}>
                      {item.name}
                    </span>
                    <span className="text-secondary" style={{ fontSize: '0.78rem' }}>
                      Qty: {item.quantity} × {formatCurrency(item.price)}
                    </span>
                  </div>
                </div>
                <span className="fw-bold flex-shrink-0" style={{ color: '#073f46' }}>
                  {formatCurrency(calculateLineTotal(item.price, item.quantity))}
                </span>
              </div>
            ))}
          </div>

          <div className="tb-confirm-totals-box p-3 rounded-4 mb-4">
            <div className="d-flex justify-content-between small mb-2">
              <span className="text-secondary">Subtotal</span>
              <span className="fw-semibold" style={{ color: '#073f46' }}>{formatCurrency(order.subtotal ?? order.total)}</span>
            </div>
            <div className="d-flex justify-content-between small mb-2">
              <span className="text-secondary">Shipping</span>
              <span className="fw-semibold" style={{ color: order.shippingFee === 0 ? '#15803d' : '#073f46' }}>
                {order.shippingFee === 0 ? 'Free' : formatCurrency(order.shippingFee)}
              </span>
            </div>
            {order.taxAmount > 0 && (
              <div className="d-flex justify-content-between small mb-2">
                <span className="text-secondary">Estimated Tax</span>
                <span className="fw-semibold" style={{ color: '#073f46' }}>{formatCurrency(order.taxAmount)}</span>
              </div>
            )}
            <hr className="my-2 opacity-25" />
            <div className="d-flex justify-content-between align-items-baseline">
              <span className="fw-bold" style={{ color: '#073f46' }}>Total Paid</span>
              <span className="h4 fw-bold mb-0" style={{ color: '#073f46' }}>
                {formatCurrency(order.total)}
              </span>
            </div>
          </div>

          <div className="d-flex flex-wrap justify-content-center gap-3">
            <Link to="/shop" className="btn tb-confirm-continue-btn px-4 py-2 d-inline-flex align-items-center gap-2">
              <ShoppingBag size={16} /> Continue Shopping
            </Link>
            <Link to="/my-orders" className="btn tb-confirm-history-btn px-4 py-2">
              View Order History
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
