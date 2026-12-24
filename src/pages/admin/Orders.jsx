import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  IndianRupee,
  Eye,
  Info,
  ListOrdered,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
  Truck,
  User,
  XCircle,
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { useStore } from '../../context/StoreContext';
import {
  formatCurrency,
  formatDate,
  handleImgError,
} from '../../utils/formatters';
import { calculateLineTotal } from '../../utils/pricing';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

function getLuxuryStatusMeta(status) {
  switch (status) {
    case 'Delivered':
      return {
        className: 'tb-admin-status-delivered',
        Icon: CheckCircle2,
      };
    case 'Pending':
      return {
        className: 'tb-admin-status-pending',
        Icon: Clock,
      };
    case 'Confirmed':
      return {
        className: 'tb-admin-status-confirmed',
        Icon: CheckCircle2,
      };
    case 'Shipped':
      return {
        className: 'tb-admin-status-shipped',
        Icon: Truck,
      };
    case 'Cancelled':
      return {
        className: 'tb-admin-status-cancelled',
        Icon: XCircle,
      };
    default:
      return {
        className: 'tb-admin-status-pending',
        Icon: AlertCircle,
      };
  }
}

export default function Orders() {
  const { allOrders, updateOrderStatus } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allOrders.filter((ord) => {
      if (statusFilter !== 'All' && ord.status !== statusFilter) return false;
      if (
        q &&
        !`${ord.id} ${ord.customerName} ${ord.customerEmail}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allOrders, search, statusFilter]);

  const handleStatusChange = (orderId, nextStatus) => {
    updateOrderStatus(orderId, nextStatus);
    if (selectedOrder?.id === orderId) {
      setSelectedOrder((prev) => ({ ...prev, status: nextStatus }));
    }
  };

  return (
    <AdminLayout
      title="Order Management"
      subtitle={`Track and update fulfillment statuses across ${allOrders.length} orders`}
    >
      {/* Floating Cream Search & Filter Strip */}
      <div className="tb-admin-filter-strip mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-md-7">
            <div className="tb-admin-float-control position-relative">
              <Search size={17} className="tb-admin-search-icon" aria-hidden="true" />
              <input
                type="search"
                className="form-control tb-admin-search-input"
                placeholder="Search by Order ID, customer name, or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-sm-7 col-md-3">
            <div className="tb-admin-float-control position-relative">
              <select
                className="form-select tb-admin-select-pill"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter orders by status"
              >
                <option value="All">All Statuses</option>
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="tb-admin-select-caret" aria-hidden="true" />
            </div>
          </div>
          <div className="col-sm-5 col-md-2 d-flex justify-content-md-end">
            <span className="tb-admin-count-badge">
              <ShoppingBag size={15} />
              <span>
                {filtered.length} {filtered.length === 1 ? 'order' : 'orders'}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Warm Ivory Orders Table */}
      <div className="tb-admin-table-card">
        <div className="table-responsive">
          <table className="table tb-admin-table align-middle mb-0">
            <thead>
              <tr>
                <th>
                  <span className="tb-admin-th-inner">
                    <ListOrdered size={14} /> Order ID
                  </span>
                </th>
                <th>
                  <span className="tb-admin-th-inner">
                    <User size={14} /> Customer
                  </span>
                </th>
                <th>
                  <span className="tb-admin-th-inner">
                    <Calendar size={14} /> Date
                  </span>
                </th>
                <th>
                  <span className="tb-admin-th-inner">
                    <Package size={14} /> Items
                  </span>
                </th>
                <th>
                  <span className="tb-admin-th-inner">
                    <IndianRupee size={14} /> Total
                  </span>
                </th>
                <th>
                  <span className="tb-admin-th-inner">
                    <Activity size={14} /> Status
                  </span>
                </th>
                <th>
                  <span className="tb-admin-th-inner">
                    <RefreshCw size={14} /> Update Status
                  </span>
                </th>
                <th className="text-end">
                  <span className="tb-admin-th-inner justify-content-end">
                    <Info size={14} /> Details
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ord) => {
                const statusMeta = getLuxuryStatusMeta(ord.status);
                const StatusIcon = statusMeta.Icon;
                const itemCount = ord.items.reduce((s, i) => s + i.quantity, 0);
                return (
                  <tr key={ord.id}>
                    <td className="fw-bold" style={{ color: '#2A1E17', whiteSpace: 'nowrap' }}>
                      {ord.id}
                    </td>
                    <td>
                      <div className="fw-semibold" style={{ color: '#2A1E17' }}>
                        {ord.customerName}
                      </div>
                      <div style={{ color: '#7A6454', fontSize: '0.76rem' }}>
                        {ord.customerEmail}
                      </div>
                    </td>
                    <td style={{ color: '#3F2E23', whiteSpace: 'nowrap' }}>
                      {formatDate(ord.createdAt)}
                    </td>
                    <td className="fw-medium" style={{ color: '#2A1E17' }}>
                      {itemCount}
                    </td>
                    <td className="fw-bold" style={{ color: '#2A1E17' }}>
                      {formatCurrency(ord.total)}
                    </td>
                    <td>
                      <span className={`tb-admin-status-pill ${statusMeta.className}`}>
                        <StatusIcon size={13} />
                        <span>{ord.status}</span>
                      </span>
                    </td>
                    <td>
                      <div className="position-relative d-inline-block">
                        <select
                          className="form-select form-select-sm tb-admin-inline-select"
                          value={ord.status}
                          onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                          aria-label={`Update status for ${ord.id}`}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <ChevronDown size={13} className="tb-admin-inline-caret" aria-hidden="true" />
                      </div>
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn tb-admin-view-btn d-inline-flex align-items-center gap-1"
                        onClick={() => setSelectedOrder(ord)}
                      >
                        <Eye size={14} />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-4" style={{ color: '#6E5849' }}>
                    No orders match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(30, 22, 16, 0.52)', zIndex: 1060 }}
          tabIndex={-1}
        >
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content tb-modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header" style={{ backgroundColor: '#FBF5EC' }}>
                <div>
                  <h2 className="modal-title h5 fw-bold mb-0" style={{ color: '#2A1E17' }}>
                    {selectedOrder.id}
                  </h2>
                  <div className="small" style={{ color: '#6E5849' }}>
                    Placed {formatDate(selectedOrder.createdAt)}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setSelectedOrder(null)}
                />
              </div>

              <div className="modal-body small">
                <div
                  className="row g-3 mb-4 p-3 rounded-3 border"
                  style={{ backgroundColor: '#FDF9F2', borderColor: '#EBDCCB' }}
                >
                  <div className="col-md-6">
                    <div style={{ color: '#6E5849' }}>Customer & Shipping Address</div>
                    <div className="fw-semibold" style={{ color: '#2A1E17' }}>
                      {selectedOrder.customerName}
                    </div>
                    <div>{selectedOrder.customerEmail}</div>
                    <div>{selectedOrder.shippingAddress?.phone}</div>
                    <div>
                      {selectedOrder.shippingAddress?.street}, {selectedOrder.shippingAddress?.city},{' '}
                      {selectedOrder.shippingAddress?.state} {selectedOrder.shippingAddress?.zip}
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div style={{ color: '#6E5849' }}>Payment & Status</div>
                    <div className="fw-semibold mb-2" style={{ color: '#2A1E17' }}>
                      {selectedOrder.paymentMethod}
                    </div>
                    <label className="form-label mb-1" style={{ color: '#6E5849' }}>
                      Order Status
                    </label>
                    <select
                      className="form-select form-select-sm"
                      value={selectedOrder.status}
                      onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <h3 className="h6 fw-bold mb-2" style={{ color: '#2A1E17' }}>
                  Line Items
                </h3>
                <div className="d-flex flex-column gap-2 mb-3">
                  {selectedOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className="d-flex justify-content-between align-items-center p-2 border rounded-3 bg-white"
                    >
                      <div className="d-flex align-items-center gap-2">
                        <div className="tb-studio-thumb flex-shrink-0" style={{ width: 42, height: 42 }}>
                          <img
                            src={item.image}
                            alt={item.name}
                            onError={handleImgError}
                          />
                        </div>
                        <div>
                          <div className="fw-semibold" style={{ color: '#2A1E17' }}>
                            {item.name}
                          </div>
                          <div style={{ color: '#6E5849' }}>
                            Qty: {item.quantity} × {formatCurrency(item.price)}
                          </div>
                        </div>
                      </div>
                      <div className="fw-bold" style={{ color: '#2A1E17' }}>
                        {formatCurrency(calculateLineTotal(item.price, item.quantity))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="d-flex justify-content-between border-top pt-2">
                  <span style={{ color: '#6E5849' }}>Subtotal</span>
                  <span>{formatCurrency(selectedOrder.subtotal)}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span style={{ color: '#6E5849' }}>Shipping</span>
                  <span>
                    {selectedOrder.shippingFee === 0
                      ? 'Free'
                      : formatCurrency(selectedOrder.shippingFee)}
                  </span>
                </div>
                {selectedOrder.taxAmount > 0 && (
                  <div className="d-flex justify-content-between">
                    <span style={{ color: '#6E5849' }}>Estimated Tax</span>
                    <span>{formatCurrency(selectedOrder.taxAmount)}</span>
                  </div>
                )}
                <div className="d-flex justify-content-between fw-bold fs-6 mt-1" style={{ color: '#2A1E17' }}>
                  <span>Total</span>
                  <span>{formatCurrency(selectedOrder.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
