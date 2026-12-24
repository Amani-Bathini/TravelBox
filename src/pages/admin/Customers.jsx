import React, { useMemo, useState } from 'react';
import { Eye, Search, UserCheck, UserX } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate, getOrderStatusBadge } from '../../utils/formatters';

export default function Customers() {
  const { customers, toggleCustomerStatus } = useAuth();
  const { allOrders } = useStore();
  const { notify } = useToast();

  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (!q) return true;
      return `${c.name} ${c.email} ${c.phone || ''}`.toLowerCase().includes(q);
    });
  }, [customers, search]);

  const getCustomerStats = (userId) => {
    const orders = allOrders.filter((o) => o.userId === userId);
    const spent = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((s, o) => s + o.total, 0);
    return { orders, spent };
  };

  const handleToggleStatus = (cust) => {
    const res = toggleCustomerStatus(cust.id);
    if (res.ok) {
      notify(
        `${cust.name}'s account has been ${
          cust.isActive === false ? 'activated' : 'deactivated'
        }.`
      );
      if (selectedCustomer?.id === cust.id) {
        setSelectedCustomer((prev) => ({
          ...prev,
          isActive: prev.isActive === false ? true : false,
        }));
      }
    }
  };

  return (
    <AdminLayout
      title="Customer Management"
      subtitle={`View ${customers.length} registered customer accounts and manage account access`}
    >
      <div className="tb-card p-3 mb-4">
        <div className="position-relative" style={{ maxWidth: 420 }}>
          <Search
            size={16}
            className="position-absolute top-50 translate-middle-y text-secondary"
            style={{ left: 12 }}
          />
          <input
            type="search"
            className="form-control form-control-sm"
            style={{ paddingLeft: 36 }}
            placeholder="Search customers by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="tb-card overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>Joined</th>
                <th>Orders</th>
                <th>Total Spent</th>
                <th>Account Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((cust) => {
                const { orders, spent } = getCustomerStats(cust.id);
                const active = cust.isActive !== false;
                return (
                  <tr key={cust.id}>
                    <td>
                      <div className="fw-semibold">{cust.name}</div>
                      <div className="text-secondary" style={{ fontSize: '0.76rem' }}>
                        {cust.email}
                      </div>
                    </td>
                    <td>{cust.phone || '—'}</td>
                    <td>{formatDate(cust.createdAt)}</td>
                    <td>{orders.length}</td>
                    <td className="fw-semibold">{formatCurrency(spent)}</td>
                    <td>
                      <span
                        className={`badge ${
                          active
                            ? 'bg-success-subtle text-success'
                            : 'bg-danger-subtle text-danger'
                        }`}
                      >
                        {active ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="d-inline-flex gap-1">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                          onClick={() => setSelectedCustomer(cust)}
                        >
                          <Eye size={14} /> Details
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm d-inline-flex align-items-center gap-1 ${
                            active ? 'btn-outline-danger' : 'btn-outline-success'
                          }`}
                          onClick={() => handleToggleStatus(cust)}
                        >
                          {active ? (
                            <>
                              <UserX size={14} /> Deactivate
                            </>
                          ) : (
                            <>
                              <UserCheck size={14} /> Activate
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-4 text-secondary">
                    No customers match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}
          tabIndex={-1}
        >
          <div className="modal-dialog modal-lg">
            <div className="modal-content tb-modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header">
                <h2 className="modal-title h5 fw-bold">{selectedCustomer.name}</h2>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setSelectedCustomer(null)}
                />
              </div>
              <div className="modal-body small">
                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <div className="text-secondary">Email</div>
                    <div className="fw-semibold">{selectedCustomer.email}</div>
                  </div>
                  <div className="col-md-6">
                    <div className="text-secondary">Phone</div>
                    <div className="fw-semibold">{selectedCustomer.phone || 'Not provided'}</div>
                  </div>
                  <div className="col-md-8">
                    <div className="text-secondary">Address</div>
                    <div className="fw-semibold">{selectedCustomer.address || 'Not provided'}</div>
                  </div>
                  <div className="col-md-4">
                    <div className="text-secondary">Member Since</div>
                    <div className="fw-semibold">{formatDate(selectedCustomer.createdAt)}</div>
                  </div>
                </div>

                <h3 className="h6 fw-bold mb-2">Order History</h3>
                {getCustomerStats(selectedCustomer.id).orders.length === 0 ? (
                  <p className="text-secondary mb-0">No orders placed yet.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-sm align-middle mb-0">
                      <thead>
                        <tr className="text-secondary">
                          <th>Order ID</th>
                          <th>Date</th>
                          <th>Status</th>
                          <th className="text-end">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {getCustomerStats(selectedCustomer.id).orders.map((ord) => (
                          <tr key={ord.id}>
                            <td className="fw-semibold">{ord.id}</td>
                            <td>{formatDate(ord.createdAt)}</td>
                            <td>
                              <span className={`badge ${getOrderStatusBadge(ord.status)}`}>
                                {ord.status}
                              </span>
                            </td>
                            <td className="text-end fw-bold">{formatCurrency(ord.total)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-tb-outline btn-sm"
                  onClick={() => setSelectedCustomer(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
