import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, Package } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatCurrency,
  formatDate,
  getOrderStatusBadge,
  handleImgError,
} from '../utils/formatters';
import { calculateLineTotal } from '../utils/pricing';

export default function MyOrders() {
  const { customerOrders } = useStore();
  const [expandedOrderId, setExpandedOrderId] = useState(
    customerOrders[0]?.id || null
  );

  const toggleExpand = (id) => {
    setExpandedOrderId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="tb-orders-page">
      <div className="container-fluid px-3 px-md-4 px-xl-5">
        <div className="tb-page-header-glass d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h1 className="h2 fw-bold mb-1" style={{ color: '#073B46' }}>
              My Orders
            </h1>
            <p className="small mb-0" style={{ color: '#2f4d57' }}>
              Track status and view full item breakdowns for your TravelBox purchases.
            </p>
          </div>
          <Link to="/shop" className="btn btn-sm btn-tb-outline">
            Shop Essentials
          </Link>
        </div>

      {customerOrders.length === 0 ? (
        <div className="tb-card p-5 text-center mx-auto" style={{ maxWidth: 520 }}>
          <Package size={36} className="mb-3 text-secondary" />
          <h2 className="h4 fw-bold mb-2">No orders placed yet</h2>
          <p className="text-secondary small mb-4">
            Once you complete checkout, your orders and tracking statuses will appear here.
          </p>
          <Link to="/shop" className="btn btn-tb-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {customerOrders.map((order) => {
            const isOpen = expandedOrderId === order.id;
            return (
              <div key={order.id} className="tb-card overflow-hidden">
                <div
                  role="button"
                  tabIndex={0}
                  className="p-3 p-md-4 d-flex flex-wrap align-items-center justify-content-between gap-3 bg-white"
                  onClick={() => toggleExpand(order.id)}
                  onKeyDown={(e) => e.key === 'Enter' && toggleExpand(order.id)}
                >
                  <div className="d-flex flex-wrap align-items-center gap-4">
                    <div>
                      <div className="small text-secondary">Order ID</div>
                      <div className="fw-bold">{order.id}</div>
                    </div>
                    <div>
                      <div className="small text-secondary">Date</div>
                      <div className="small fw-semibold">{formatDate(order.createdAt)}</div>
                    </div>
                    <div>
                      <div className="small text-secondary">Items</div>
                      <div className="small fw-semibold">
                        {order.items.reduce((s, i) => s + i.quantity, 0)}
                      </div>
                    </div>
                    <div>
                      <div className="small text-secondary">Total</div>
                      <div className="fw-bold" style={{ color: 'var(--tb-primary)' }}>
                        {formatCurrency(order.total)}
                      </div>
                    </div>
                  </div>

                  <div className="d-flex align-items-center gap-3">
                    <span className={`badge ${getOrderStatusBadge(order.status)}`}>
                      {order.status}
                    </span>
                    <span className="text-secondary">
                      {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </span>
                  </div>
                </div>

                {isOpen && (
                  <div className="p-3 p-md-4 border-top" style={{ backgroundColor: 'var(--tb-bg)' }}>
                    <div className="row g-4">
                      <div className="col-md-8">
                        <h3 className="h6 fw-bold mb-3">Purchased Products</h3>
                        <div className="d-flex flex-column gap-2">
                          {order.items.map((item) => (
                            <div
                              key={item.id}
                              className="d-flex align-items-center justify-content-between p-2 rounded-3 bg-white border"
                            >
                              <div className="d-flex align-items-center gap-3">
                                <div className="tb-studio-thumb flex-shrink-0" style={{ width: 48, height: 48 }}>
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    onError={handleImgError}
                                  />
                                </div>
                                <div>
                                  <div className="small fw-semibold">{item.name}</div>
                                  <div className="text-secondary" style={{ fontSize: '0.78rem' }}>
                                    Qty: {item.quantity} × {formatCurrency(item.price)}
                                  </div>
                                </div>
                              </div>
                              <div className="small fw-bold">
                                {formatCurrency(calculateLineTotal(item.price, item.quantity))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="col-md-4">
                        <h3 className="h6 fw-bold mb-3">Shipping & Payment</h3>
                        <div className="p-3 rounded-3 bg-white border small">
                          <div className="fw-semibold mb-1">{order.shippingAddress?.fullName}</div>
                          <div className="text-secondary mb-2">
                            {order.shippingAddress?.street}
                            <br />
                            {order.shippingAddress?.city}, {order.shippingAddress?.state}{' '}
                            {order.shippingAddress?.zip}
                            <br />
                            {order.shippingAddress?.country}
                          </div>
                          <div className="border-top pt-2 mt-2 d-flex flex-column gap-1">
                            <div className="d-flex justify-content-between">
                              <span className="text-secondary">Payment:</span>
                              <span className="fw-medium">{order.paymentMethod}</span>
                            </div>
                            <div className="d-flex justify-content-between">
                              <span className="text-secondary">Subtotal:</span>
                              <span className="fw-medium">{formatCurrency(order.subtotal ?? order.total)}</span>
                            </div>
                            <div className="d-flex justify-content-between">
                              <span className="text-secondary">Shipping:</span>
                              <span className="fw-medium">
                                {order.shippingFee === 0 ? 'Free' : formatCurrency(order.shippingFee)}
                              </span>
                            </div>
                            {order.taxAmount > 0 && (
                              <div className="d-flex justify-content-between">
                                <span className="text-secondary">Tax:</span>
                                <span className="fw-medium">{formatCurrency(order.taxAmount)}</span>
                              </div>
                            )}
                            <div className="d-flex justify-content-between fw-bold border-top pt-1 mt-1">
                              <span>Total Paid:</span>
                              <span>{formatCurrency(order.total)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      </div>
    </section>
  );
}
