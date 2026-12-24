import React, { useMemo, useState } from 'react';
import { Edit2, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { useStore } from '../../context/StoreContext';
import { formatCurrency, handleImgError } from '../../utils/formatters';
import { getProductPricing, sanitizePrice } from '../../utils/pricing';

const PRESET_IMAGES = [
  { label: 'Backpack (Mokobara)', url: 'https://cdn.shopify.com/s/files/1/0068/7341/5750/files/The-Em-Backpack_EY-1_ac74144b-3588-4a81-a7c1-91f714cc4924.jpg?v=1770707584' },
  { label: 'Cabin Spinner (Safari)', url: 'https://cdn.shopify.com/s/files/1/0651/0847/6121/files/Artboard1_4618c15f-00b8-4bbb-b081-fd3e4456d1e9.jpg?v=1784280317' },
  { label: 'Tech Pouch (Nasher Miles)', url: 'https://cdn.shopify.com/s/files/1/0563/5289/9156/files/2_f0e8eca2-7fa9-4633-82d1-ebf8082b2998.webp?v=1755503464' },
  { label: 'Toiletry Bag (Mokobara)', url: 'https://cdn.shopify.com/s/files/1/0068/7341/5750/files/Hanging_Toiletry_Bag_Shopify-01.webp?v=1777543974' },
  { label: 'Neck Pillow (American Tourister)', url: 'https://cdn.shopify.com/s/files/1/0743/1851/2377/files/Z19013962_1.jpg?v=1745325885' },
];

export default function Products() {
  const { products, categories, addProduct, updateProduct, deleteProduct } = useStore();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');

  const emptyForm = {
    name: '',
    categoryId: categories[0]?.id || '',
    price: '',
    originalPrice: '',
    stock: '25',
    image: PRESET_IMAGES[0].url,
    description: '',
    featured: false,
    trending: false,
    tagsText: 'International, City, Solo, 3-5 days',
  };

  const [form, setForm] = useState(emptyForm);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== 'All' && p.categoryId !== catFilter) return false;
      if (q && !`${p.name} ${p.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, search, catFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm, categoryId: categories[0]?.id || '' });
    setFormError('');
    setShowModal(true);
  };

  const openEdit = (prod) => {
    setEditingId(prod.id);
    setForm({
      name: prod.name,
      categoryId: prod.categoryId,
      price: String(prod.price),
      originalPrice: prod.originalPrice ? String(prod.originalPrice) : '',
      stock: String(prod.stock),
      image: prod.image,
      description: prod.description,
      featured: Boolean(prod.featured),
      trending: Boolean(prod.trending),
      tagsText: (prod.tags || []).join(', '),
    });
    setFormError('');
    setShowModal(true);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, image: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    const sellingPrice = sanitizePrice(form.price);
    const hasMrpInput = String(form.originalPrice || '').trim() !== '';
    const mrpValue = hasMrpInput ? sanitizePrice(form.originalPrice) : 0;

    if (!form.name.trim() || !form.categoryId || sellingPrice <= 0) {
      setFormError('Please provide a valid product name, category, and positive selling price in INR.');
      return;
    }

    if (hasMrpInput && mrpValue < sellingPrice) {
      setFormError('MRP must be greater than or equal to the selling price.');
      return;
    }

    const tags = form.tagsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: form.name,
      categoryId: form.categoryId,
      price: sellingPrice,
      sellingPrice,
      originalPrice: mrpValue > sellingPrice ? mrpValue : null,
      mrp: mrpValue > sellingPrice ? mrpValue : sellingPrice,
      stock: Math.max(0, Math.floor(Number(form.stock) || 0)),
      image: form.image || PRESET_IMAGES[0].url,
      description: form.description || 'Quality TravelBox gear engineered for smooth transit.',
      featured: form.featured,
      trending: form.trending,
      tags,
    };

    if (editingId) {
      updateProduct(editingId, payload);
    } else {
      addProduct(payload);
    }
    setShowModal(false);
  };

  const handleDelete = (prod) => {
    if (window.confirm(`Delete "${prod.name}" from catalog?`)) {
      deleteProduct(prod.id);
    }
  };

  return (
    <AdminLayout
      title="Product Management"
      subtitle={`Manage ${products.length} products, pricing, inventory, and featured status`}
      actions={
        <button
          type="button"
          className="btn btn-tb-accent d-inline-flex align-items-center gap-2"
          onClick={openCreate}
        >
          <Plus size={17} /> Add Product
        </button>
      }
    >
      {/* Filters */}
      <div className="tb-card p-3 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-md-6">
            <div className="position-relative">
              <Search
                size={16}
                className="position-absolute top-50 translate-middle-y text-secondary"
                style={{ left: 12 }}
              />
              <input
                type="search"
                className="form-control form-control-sm"
                style={{ paddingLeft: 36 }}
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-4">
            <select
              className="form-select form-select-sm"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-2 text-md-end small text-secondary">
            {filtered.length} shown
          </div>
        </div>
      </div>

      {/* Product Table */}
      <div className="tb-card overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Highlights</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((prod) => {
                const { sellingPrice, mrp, hasDiscount, discountPercent } = getProductPricing(prod);
                return (
                <tr key={prod.id}>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <div className="tb-studio-thumb flex-shrink-0" style={{ width: 44, height: 44 }}>
                        <img
                          src={prod.image}
                          alt={prod.name}
                          onError={handleImgError}
                        />
                      </div>
                      <div>
                        <div className="fw-semibold">{prod.name}</div>
                        <div className="text-secondary" style={{ fontSize: '0.74rem' }}>
                          {prod.id} {prod.brand ? `· ${prod.brand}` : ''}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="tb-badge-category">{prod.category}</span>
                  </td>
                  <td>
                    <div className="fw-semibold">{formatCurrency(sellingPrice)}</div>
                    {hasDiscount && (
                      <div className="text-secondary" style={{ fontSize: '0.72rem' }}>
                        <span className="text-decoration-line-through me-1">{formatCurrency(mrp)}</span>
                        <span className="text-success fw-semibold">-{discountPercent}%</span>
                      </div>
                    )}
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        prod.stock === 0
                          ? 'text-bg-danger'
                          : prod.stock <= 10
                          ? 'text-bg-warning'
                          : 'text-bg-success-subtle text-success'
                      }`}
                    >
                      {prod.stock} units
                    </span>
                  </td>
                  <td>
                    <div className="d-flex gap-1">
                      {prod.featured && <span className="badge text-bg-primary">Featured</span>}
                      {prod.trending && <span className="badge text-bg-warning">Trending</span>}
                    </div>
                  </td>
                  <td className="text-end">
                    <div className="d-inline-flex gap-1">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => openEdit(prod)}
                        title="Edit product"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(prod)}
                        title="Delete product"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-4 text-secondary">
                    No matching products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}
          tabIndex={-1}
        >
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content tb-modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header">
                <h2 className="modal-title h5 fw-bold">
                  {editingId ? 'Edit Product' : 'Add New Product'}
                </h2>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                />
              </div>

              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  {formError && <div className="alert alert-danger small py-2">{formError}</div>}

                  <div className="row g-3">
                    <div className="col-md-8">
                      <label className="form-label small fw-semibold">Product Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Category *</label>
                      <select
                        className="form-select"
                        value={form.categoryId}
                        onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                        required
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Price (INR ₹) *</label>
                      <input
                        type="number"
                        step="1"
                        min="1"
                        className="form-control"
                        value={form.price}
                        onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Original Price / MRP (Optional)</label>
                      <input
                        type="number"
                        step="1"
                        className="form-control"
                        value={form.originalPrice}
                        onChange={(e) => setForm((f) => ({ ...f, originalPrice: e.target.value }))}
                      />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Stock Quantity *</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        value={form.stock}
                        onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold">
                        Product Image URL or Upload
                      </label>
                      <div className="d-flex flex-wrap gap-2 mb-2">
                        <input
                          type="url"
                          className="form-control flex-grow-1"
                          placeholder="https://..."
                          value={form.image}
                          onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                        />
                        <label className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1 mb-0">
                          <Upload size={14} /> Upload Image
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={handleImageUpload}
                          />
                        </label>
                      </div>
                      <div className="d-flex flex-wrap gap-2 align-items-center">
                        <span className="small text-secondary">Quick presets:</span>
                        {PRESET_IMAGES.map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            className="btn btn-xs btn-outline-secondary py-0 px-2 small"
                            onClick={() => setForm((f) => ({ ...f, image: preset.url }))}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold">Description *</label>
                      <textarea
                        rows={3}
                        className="form-control"
                        value={form.description}
                        onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold">
                        Travel Box Matching Tags (comma-separated)
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={form.tagsText}
                        onChange={(e) => setForm((f) => ({ ...f, tagsText: e.target.value }))}
                        placeholder="Beach, Mountains, City, International, Solo, 3-5 days"
                      />
                    </div>

                    <div className="col-12 d-flex gap-4">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="featCheck"
                          checked={form.featured}
                          onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                        />
                        <label className="form-check-label small fw-medium" htmlFor="featCheck">
                          Featured on Home Page
                        </label>
                      </div>
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="trendCheck"
                          checked={form.trending}
                          onChange={(e) => setForm((f) => ({ ...f, trending: e.target.checked }))}
                        />
                        <label className="form-check-label small fw-medium" htmlFor="trendCheck">
                          Trending Badge
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-tb-outline btn-sm"
                    onClick={() => setShowModal(false)}
                  >
                    <X size={14} className="me-1" /> Cancel
                  </button>
                  <button type="submit" className="btn btn-tb-primary btn-sm">
                    {editingId ? 'Save Changes' : 'Create Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
