import React, { useState } from 'react';
import { RotateCcw, Save, Settings as SettingsIcon, ShieldAlert } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { useStore } from '../../context/StoreContext';

export default function AdminSettings() {
  const { settings, updateSettings, resetDemoCatalog } = useStore();

  const [form, setForm] = useState({
    storeName: settings.storeName || 'TravelBox',
    supportEmail: settings.supportEmail || 'support@travelbox.com',
    announcement: settings.announcement || '',
    freeShippingThreshold: settings.freeShippingThreshold ?? 100,
    standardShippingFee: settings.standardShippingFee ?? 7.99,
    customBoxDiscountPercent: settings.customBoxDiscountPercent ?? 5,
  });

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings({
      storeName: form.storeName.trim() || 'TravelBox',
      supportEmail: form.supportEmail.trim() || 'support@travelbox.com',
      announcement: form.announcement.trim(),
      freeShippingThreshold: Math.max(0, Number(form.freeShippingThreshold) || 0),
      standardShippingFee: Math.max(0, Number(form.standardShippingFee) || 0),
      customBoxDiscountPercent: Math.min(50, Math.max(0, Number(form.customBoxDiscountPercent) || 0)),
    });
  };

  const handleReset = () => {
    if (
      window.confirm(
        'Restore all demo products, categories, travel kits, orders, and settings back to factory defaults?'
      )
    ) {
      resetDemoCatalog();
    }
  };

  return (
    <AdminLayout
      title="Store Settings"
      subtitle="Configure storefront announcements, shipping thresholds, and Travel Box bundle discounts"
    >
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="tb-card p-4">
            <h2 className="h5 fw-bold mb-3 d-flex align-items-center gap-2">
              <SettingsIcon size={18} style={{ color: 'var(--tb-primary)' }} />
              General & Shipping Configuration
            </h2>

            <form onSubmit={handleSave}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Store Brand Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.storeName}
                    onChange={(e) => setForm((f) => ({ ...f, storeName: e.target.value }))}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Support Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={form.supportEmail}
                    onChange={(e) => setForm((f) => ({ ...f, supportEmail: e.target.value }))}
                    required
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">
                    Top Storefront Announcement Banner
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.announcement}
                    onChange={(e) => setForm((f) => ({ ...f, announcement: e.target.value }))}
                    placeholder="Leave blank to hide banner"
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-semibold">
                    Free Shipping Threshold (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    className="form-control"
                    value={form.freeShippingThreshold}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, freeShippingThreshold: e.target.value }))
                    }
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-semibold">
                    Standard Shipping Fee (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    className="form-control"
                    value={form.standardShippingFee}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, standardShippingFee: e.target.value }))
                    }
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-semibold">
                    Custom Box Discount (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    className="form-control"
                    value={form.customBoxDiscountPercent}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, customBoxDiscountPercent: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="mt-4">
                <button
                  type="submit"
                  className="btn btn-tb-primary d-inline-flex align-items-center gap-2"
                >
                  <Save size={16} /> Save Settings
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="tb-card p-4 border-warning-subtle">
            <h2 className="h5 fw-bold mb-2 d-flex align-items-center gap-2 text-danger">
              <ShieldAlert size={18} />
              Demo Data Controls
            </h2>
            <p className="small text-secondary mb-3">
              TravelBox runs entirely in your browser using LocalStorage. Use this action to reset catalog products, kits, and sample orders to their initial state.
            </p>
            <button
              type="button"
              className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-2"
              onClick={handleReset}
            >
              <RotateCcw size={15} /> Reset Demo Data
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
