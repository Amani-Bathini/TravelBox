import React, { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((message, type = 'success', title = '') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type, title }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, notify, removeToast }}>
      {children}
      <div className="tb-toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`tb-toast-item ${t.type}`}>
            <div className="flex-grow-1">
              {t.title && <div className="fw-semibold small mb-1">{t.title}</div>}
              <div className="small text-body">{t.message}</div>
            </div>
            <button
              type="button"
              className="btn-close btn-sm"
              aria-label="Close"
              onClick={() => removeToast(t.id)}
            />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
