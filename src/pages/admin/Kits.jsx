import React, { useState } from 'react';
import { Edit2, Plus, Star, Trash2 } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { useStore } from '../../context/StoreContext';
import { DESTINATIONS, DURATIONS, TRAVEL_TYPES } from '../../utils/boxBuilderRules';
import { formatCurrency, handleImgError } from '../../utils/formatters';
import { calculateCustomBoxTotals } from '../../utils/pricing';

export default function Kits() {
  const { kits, products, addKit, updateKit, deleteKit, toggleKitFeatured } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    name: '',
    tagline: '',
    destination: 'International',
    duration: '3-5 days',
    travelType: 'Solo',
    description: '',
    image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=900&q=80',
    featured: true,
    discountPercent: 10,
    items: [],
  };

  const [form, setForm] = useState(emptyForm);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      items: products.slice(0, 3).map((p) => ({ productId: p.id, quantity: 1 })),
    });
    setShowModal(true);
  };

  const openEdit = (kit) => {
    setEditingId(kit.id);
    setForm({
      name: kit.name,
      tagline: kit.tagline || '',
      destination: kit.destination,
      duration: kit.duration,
      travelType: kit.travelType,
      description: kit.description,
      image: kit.image,
      featured: Boolean(kit.featured),
      discountPercent: kit.discountPercent || 0,
      items: kit.items ? [...kit.items] : [],
    });
    setShowModal(true);
  };

  const toggleProductInKit = (productId) => {
    setForm((prev) => {
      const exists = prev.items.find((i) => i.productId === productId);
      if (exists) {
        return { ...prev, items: prev.items.filter((i) => i.productId !== productId) };
      }
      return { ...prev, items: [...prev.items, { productId, quantity: 1 }] };
    });
  };

  const updateKitItemQty = (productId, qty) => {
    const cleanQty = Math.max(1, Number(qty) || 1);
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((i) =>
        i.productId === productId ? { ...i, quantity: cleanQty } : i
      ),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || form.items.length === 0) return;
    if (editingId) {
      updateKit(editingId, form);
    } else {
      addKit(form);
    }
    setShowModal(false);
  };

  const computeKitPrice = (kit) => {
    const resolved = (kit.items || [])
      .map((entry) => {
        const prod = products.find((p) => p.id === entry.productId);
        return prod ? { product: prod, quantity: entry.quantity } : null;
      })
      .filter(Boolean);
    return calculateCustomBoxTotals(resolved, kit.discountPercent || 0).total;
  };

  return (
    <AdminLayout
      title="Travel Box & Kit Management"
      subtitle="Create curated travel bundles, modify included products, and feature kits on the Home page"
      actions={
        <button
          type="button"
          className="btn btn-tb-accent d-inline-flex align-items-center gap-2"
          onClick={openCreate}
        >
          <Plus size={17} /> Create Travel Kit
        </button>
      }
    >
      <div className="row g-4">
        {kits.map((kit) => (
          <div key={kit.id} className="col-md-6 col-xl-4">
            <div className="tb-card overflow-hidden h-100 d-flex flex-column">
              <div className="position-relative" style={{ height: 160 }}>
                <img
                  src={kit.image}
                  alt={kit.name}
                  className="w-100 h-100 object-fit-cover"
                  onError={handleImgError}
                />
                {kit.featured && (
                  <span className="tb-badge-accent position-absolute top-0 start-0 m-2">
                    Featured Kit
                  </span>
                )}
                {kit.discountPercent > 0 && (
                  <span className="badge text-bg-dark position-absolute top-0 end-0 m-2">
                    -{kit.discountPercent}% Bundle
                  </span>
                )}
              </div>

              <div className="p-3 d-flex flex-column flex-grow-1">
                <div className="d-flex flex-wrap gap-1 mb-2">
                  <span className="tb-badge-category">{kit.destination}</span>
                  <span className="tb-badge-teal">{kit.duration}</span>
                  <span className="badge text-bg-light border">{kit.travelType}</span>
                </div>

                <h2 className="h6 fw-bold mb-1">{kit.name}</h2>
                <p className="small text-secondary mb-2">{kit.description}</p>

                <div className="small mb-3 flex-grow-1">
                  <div className="fw-semibold mb-1">Included Items ({kit.items?.length || 0}):</div>
                  <ul className="ps-3 mb-0 text-secondary">
                    {(kit.items || []).map((entry) => {
                      const prod = products.find((p) => p.id === entry.productId);
                      return (
                        <li key={entry.productId}>
                          {entry.quantity}x {prod ? prod.name : entry.productId}
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="d-flex justify-content-between align-items-center border-top pt-2 mb-2">
                  <span className="small text-secondary">Bundle Price</span>
                  <span className="fw-bold" style={{ color: 'var(--tb-primary)' }}>
                    {formatCurrency(computeKitPrice(kit))}
                  </span>
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className={`btn btn-sm ${kit.featured ? 'btn-warning' : 'btn-outline-secondary'}`}
                    onClick={() => toggleKitFeatured(kit.id)}
                    title="Toggle Featured"
                  >
                    <Star size={14} fill={kit.featured ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary flex-grow-1 d-inline-flex align-items-center justify-content-center gap-1"
                    onClick={() => openEdit(kit)}
                  >
                    <Edit2 size={14} /> Edit Kit
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => {
                      if (window.confirm(`Delete travel kit "${kit.name}"?`)) {
                        deleteKit(kit.id);
                      }
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Kit Modal */}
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
                  {editingId ? 'Edit Travel Kit' : 'Create Travel Kit'}
                </h2>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                />
              </div>

              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-md-8">
                      <label className="form-label small fw-semibold">Kit Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Bundle Discount (%)</label>
                      <input
                        type="number"
                        min="0"
                        max="50"
                        className="form-control"
                        value={form.discountPercent}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, discountPercent: Number(e.target.value) }))
                        }
                      />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Destination</label>
                      <select
                        className="form-select"
                        value={form.destination}
                        onChange={(e) => setForm((f) => ({ ...f, destination: e.target.value }))}
                      >
                        {DESTINATIONS.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.id}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Duration</label>
                      <select
                        className="form-select"
                        value={form.duration}
                        onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))}
                      >
                        {DURATIONS.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.id}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Travel Type</label>
                      <select
                        className="form-select"
                        value={form.travelType}
                        onChange={(e) => setForm((f) => ({ ...f, travelType: e.target.value }))}
                      >
                        {TRAVEL_TYPES.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.id}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold">Cover Image URL</label>
                      <input
                        type="url"
                        className="form-control"
                        value={form.image}
                        onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold">Description *</label>
                      <textarea
                        rows={2}
                        className="form-control"
                        value={form.description}
                        onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="col-12">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="kitFeaturedCheck"
                          checked={form.featured}
                          onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                        />
                        <label className="form-check-label small fw-medium" htmlFor="kitFeaturedCheck">
                          Feature this kit on the Home page
                        </label>
                      </div>
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold">
                        Select Recommended Products ({form.items.length} selected)
                      </label>
                      <div
                        className="border rounded-3 p-2"
                        style={{ maxHeight: 240, overflowY: 'auto' }}
                      >
                        {products.map((prod) => {
                          const entry = form.items.find((i) => i.productId === prod.id);
                          return (
                            <div
                              key={prod.id}
                              className="d-flex align-items-center justify-content-between py-1 px-2 border-bottom small"
                            >
                              <label className="d-flex align-items-center gap-2 mb-0" style={{ cursor: 'pointer' }}>
                                <input
                                  type="checkbox"
                                  checked={Boolean(entry)}
                                  onChange={() => toggleProductInKit(prod.id)}
                                />
                                <span className="fw-medium">{prod.name}</span>
                                <span className="text-secondary">
                                  ({formatCurrency(prod.price)})
                                </span>
                              </label>
                              {entry && (
                                <input
                                  type="number"
                                  min="1"
                                  max="10"
                                  className="form-control form-control-sm"
                                  style={{ width: 65 }}
                                  value={entry.quantity}
                                  onChange={(e) => updateKitItemQty(prod.id, e.target.value)}
                                />
                              )}
                            </div>
                          );
                        })}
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
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={form.items.length === 0}
                    className="btn btn-tb-primary btn-sm"
                  >
                    {editingId ? 'Save Kit Changes' : 'Create Kit'}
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
