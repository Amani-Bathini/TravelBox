import React, { useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { useStore } from '../../context/StoreContext';
import { handleImgError } from '../../utils/formatters';

export default function Categories() {
  const { categories, products, addCategory, updateCategory, deleteCategory } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
  });

  const openCreate = () => {
    setEditingId(null);
    setForm({
      name: '',
      description: '',
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    });
    setShowModal(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      description: cat.description,
      image: cat.image,
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      updateCategory(editingId, form);
    } else {
      addCategory(form);
    }
    setShowModal(false);
  };

  const handleDelete = (cat) => {
    if (window.confirm(`Delete category "${cat.name}"?`)) {
      deleteCategory(cat.id);
    }
  };

  return (
    <AdminLayout
      title="Category Management"
      subtitle="Organize product groups shown across the storefront and filters"
      actions={
        <button
          type="button"
          className="btn btn-tb-accent d-inline-flex align-items-center gap-2"
          onClick={openCreate}
        >
          <Plus size={17} /> Add Category
        </button>
      }
    >
      <div className="row g-4">
        {categories.map((cat) => {
          const count = products.filter((p) => p.categoryId === cat.id).length;
          return (
            <div key={cat.id} className="col-md-6 col-xl-4">
              <div className="tb-card overflow-hidden h-100 d-flex flex-column">
                <div style={{ height: 150 }}>
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-100 h-100 object-fit-cover"
                    onError={handleImgError}
                  />
                </div>
                <div className="p-3 d-flex flex-column flex-grow-1">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h2 className="h6 fw-bold mb-0">{cat.name}</h2>
                    <span className="tb-badge-category">{count} products</span>
                  </div>
                  <p className="small text-secondary flex-grow-1 mb-3">{cat.description}</p>
                  <div className="d-flex gap-2 border-top pt-2">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary flex-grow-1 d-inline-flex align-items-center justify-content-center gap-1"
                      onClick={() => openEdit(cat)}
                    >
                      <Edit2 size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger d-inline-flex align-items-center justify-content-center gap-1"
                      onClick={() => handleDelete(cat)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}
          tabIndex={-1}
        >
          <div className="modal-dialog">
            <div className="modal-content tb-modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header">
                <h2 className="modal-title h5 fw-bold">
                  {editingId ? 'Edit Category' : 'Add Category'}
                </h2>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                />
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Category Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Image URL</label>
                    <input
                      type="url"
                      className="form-control"
                      value={form.image}
                      onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Description *</label>
                    <textarea
                      rows={3}
                      className="form-control"
                      value={form.description}
                      onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                      required
                    />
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
                  <button type="submit" className="btn btn-tb-primary btn-sm">
                    {editingId ? 'Save Changes' : 'Add Category'}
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
