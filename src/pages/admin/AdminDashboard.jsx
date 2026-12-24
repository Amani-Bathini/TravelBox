import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  IndianRupee,
  Package,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { AnimatedCounter } from '../../components/UIPrimitives';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import {
  formatCurrency,
  formatDate,
  getOrderStatusBadge,
  handleImgError,
} from '../../utils/formatters';

export default function AdminDashboard() {
  const { customers } = useAuth();
  const { products, allOrders, categories } = useStore();

  const stats = useMemo(() => {
    const validOrders = allOrders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = validOrders.reduce((s, o) => s + o.total, 0);
    const lowStock = products.filter((p) => p.stock <= 10).length;

    const soldMap = {};
    for (const order of validOrders) {
      for (const item of order.items) {
        if (item.type === 'product') {
          soldMap[item.productId] = (soldMap[item.productId] || 0) + item.quantity;
        } else if (item.boxItems) {
          for (const sub of item.boxItems) {
            soldMap[sub.productId] =
              (soldMap[sub.productId] || 0) + sub.quantity * item.quantity;
          }
        }
      }
    }

    const bestSellers = [...products]
      .map((p) => ({
        ...p,
        unitsSold: soldMap[p.id] || 0,
      }))
      .sort((a, b) => b.unitsSold - a.unitsSold || (b.popularity || 0) - (a.popularity || 0))
      .slice(0, 5);

    const statusCounts = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map(
      (st) => ({
        status: st,
        count: allOrders.filter((o) => o.status === st).length,
      })
    );

    const categoryInventory = categories.map((cat) => {
      const catProds = products.filter((p) => p.categoryId === cat.id);
      return {
        name: cat.name,
        count: catProds.length,
        stock: catProds.reduce((s, p) => s + p.stock, 0),
      };
    });

    // Monthly revenue breakdown from orders (with clean baseline months for chart continuity)
    const monthTotals = {};
    for (const ord of validOrders) {
      const d = new Date(ord.createdAt);
      const label = d.toLocaleDateString('en-US', { month: 'short' });
      monthTotals[label] = (monthTotals[label] || 0) + ord.total;
    }

    const baseMonths = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const revenueSeries = baseMonths.map((m) => ({
      month: m,
      amount: Number((monthTotals[m] || 0).toFixed(2)),
    }));
    const maxRevenue = Math.max(100, ...revenueSeries.map((r) => r.amount));

    return {
      totalRevenue,
      lowStock,
      bestSellers,
      statusCounts,
      categoryInventory,
      revenueSeries,
      maxRevenue,
    };
  }, [allOrders, products, categories]);

  const recentOrders = allOrders.slice(0, 6);

  return (
    <AdminLayout
      title="Admin Dashboard Overview"
      subtitle="Live store metrics, revenue charts, order pipeline, and top-performing travel gear"
    >
      {/* Animated KPI Cards */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="tb-card tb-card-hover p-3 p-md-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="small text-secondary fw-medium">Total Revenue</span>
              <span className="p-2 rounded-3 tb-badge-teal">
                <IndianRupee size={18} />
              </span>
            </div>
            <div className="h3 fw-bold mb-1">
              <AnimatedCounter value={stats.totalRevenue} prefix="₹" decimals={0} />
            </div>
            <div className="small text-secondary">Excluding cancelled orders</div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="tb-card tb-card-hover p-3 p-md-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="small text-secondary fw-medium">Total Orders</span>
              <span className="p-2 rounded-3 tb-badge-category">
                <ShoppingBag size={18} />
              </span>
            </div>
            <div className="h3 fw-bold mb-1">
              <AnimatedCounter value={allOrders.length} />
            </div>
            <div className="small text-secondary">
              {allOrders.filter((o) => o.status === 'Pending').length} awaiting confirmation
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="tb-card tb-card-hover p-3 p-md-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="small text-secondary fw-medium">Total Products</span>
              <span
                className="p-2 rounded-3"
                style={{ backgroundColor: 'var(--tb-accent-soft)', color: 'var(--tb-accent)' }}
              >
                <Package size={18} />
              </span>
            </div>
            <div className="h3 fw-bold mb-1">
              <AnimatedCounter value={products.length} />
            </div>
            <div className="small text-secondary d-inline-flex align-items-center gap-1">
              {stats.lowStock > 0 && <AlertTriangle size={13} className="text-warning" />}
              {stats.lowStock} low-stock items (≤10)
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="tb-card tb-card-hover p-3 p-md-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="small text-secondary fw-medium">Registered Customers</span>
              <span className="p-2 rounded-3 tb-badge-category">
                <Users size={18} />
              </span>
            </div>
            <div className="h3 fw-bold mb-1">
              <AnimatedCounter value={customers.length} />
            </div>
            <div className="small text-secondary">
              {customers.filter((c) => c.isActive !== false).length} active accounts
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Chart + Order Pipeline */}
      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <div className="tb-card p-4 h-100 d-flex flex-column">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h5 fw-bold mb-0 d-flex align-items-center gap-2">
                <BarChart3 size={18} style={{ color: 'var(--tb-accent)' }} />
                Monthly Revenue Chart
              </h2>
              <span className="tb-badge-teal">Live Orders</span>
            </div>

            <div
              className="d-flex align-items-end justify-content-between gap-2 gap-sm-3 flex-grow-1 pt-4 pb-2"
              style={{ minHeight: 210 }}
            >
              {stats.revenueSeries.map((item) => {
                const heightPct = item.amount > 0 ? Math.max(14, Math.round((item.amount / stats.maxRevenue) * 100)) : 6;
                return (
                  <div
                    key={item.month}
                    className="d-flex flex-column align-items-center flex-grow-1 h-100 justify-content-end"
                  >
                    <div className="small fw-semibold mb-1 text-secondary" style={{ fontSize: '0.72rem' }}>
                      {item.amount > 0 ? formatCurrency(item.amount) : formatCurrency(0)}
                    </div>
                    <div
                      className="tb-chart-bar"
                      style={{ height: `${heightPct}%` }}
                      title={`${item.month}: ${formatCurrency(item.amount)}`}
                    />
                    <div className="small fw-semibold mt-2 text-secondary">{item.month}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="tb-card p-4 h-100">
            <h2 className="h5 fw-bold mb-3 d-flex align-items-center gap-2">
              <TrendingUp size={18} style={{ color: 'var(--tb-primary)' }} />
              Order Pipeline & Inventory
            </h2>

            <div className="d-flex flex-column gap-3 mb-4">
              {stats.statusCounts.map((s) => {
                const pct =
                  allOrders.length > 0 ? Math.round((s.count / allOrders.length) * 100) : 0;
                return (
                  <div key={s.status}>
                    <div className="d-flex justify-content-between small mb-1">
                      <span className="fw-medium">{s.status}</span>
                      <span className="text-secondary">
                        {s.count} ({pct}%)
                      </span>
                    </div>
                    <div className="progress" style={{ height: 8 }}>
                      <div
                        className="progress-bar"
                        style={{
                          width: `${pct}%`,
                          transition: 'width 0.7s ease',
                          backgroundColor:
                            s.status === 'Delivered'
                              ? 'var(--tb-teal)'
                              : s.status === 'Cancelled'
                              ? '#dc3545'
                              : 'var(--tb-primary)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <h3 className="h6 fw-bold mb-2">Inventory by Category</h3>
            <div className="d-flex flex-wrap gap-2">
              {stats.categoryInventory.map((cat) => (
                <span key={cat.name} className="badge bg-light text-dark border small fw-normal">
                  {cat.name}: <strong>{cat.count}</strong> items ({cat.stock} units)
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Best-Selling Products & Recent Orders */}
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="tb-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h5 fw-bold mb-0">Best-Selling Products</h2>
              <Link to="/admin/products" className="small fw-semibold" style={{ color: 'var(--tb-primary)' }}>
                Manage Products
              </Link>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 small">
                <thead>
                  <tr className="text-secondary">
                    <th>Product</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th className="text-end">Sold / Score</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.bestSellers.map((prod) => (
                    <tr key={prod.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="rounded-2 object-fit-cover"
                            style={{ width: 38, height: 38 }}
                            onError={handleImgError}
                          />
                          <span className="fw-semibold">{prod.name}</span>
                        </div>
                      </td>
                      <td>{formatCurrency(prod.price)}</td>
                      <td>
                        <span
                          className={`badge ${
                            prod.stock <= 10 ? 'text-bg-warning' : 'text-bg-light border'
                          }`}
                        >
                          {prod.stock}
                        </span>
                      </td>
                      <td className="text-end fw-semibold">
                        {prod.unitsSold} sold · {prod.popularity || 0} pts
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="tb-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h5 fw-bold mb-0">Recent Orders</h2>
              <Link to="/admin/orders" className="small fw-semibold" style={{ color: 'var(--tb-primary)' }}>
                View All Orders
              </Link>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 small">
                <thead>
                  <tr className="text-secondary">
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Status</th>
                    <th className="text-end">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="fw-bold">{ord.id}</td>
                      <td>
                        <div className="fw-semibold">{ord.customerName}</div>
                        <div className="text-secondary" style={{ fontSize: '0.74rem' }}>
                          {formatDate(ord.createdAt)}
                        </div>
                      </td>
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
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
