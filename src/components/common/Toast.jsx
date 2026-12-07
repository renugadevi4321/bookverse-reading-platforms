import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const STYLES = {
  success: { Icon: CheckCircle2, color: 'var(--success)' },
  error: { Icon: AlertCircle, color: 'var(--danger)' },
  warning: { Icon: AlertTriangle, color: 'var(--warning)' },
  info: { Icon: Info, color: 'var(--info)' },
};

export default function Toast() {
  const { toasts, dismissToast } = useApp();
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => {
        const cfg = STYLES[t.type] || STYLES.info;
        const Icon = cfg.Icon;
        return (
          <div key={t.id} className={`toast-item ${t.type}`}>
            <Icon size={18} style={{ color: cfg.color, flexShrink: 0, marginTop: 2 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              {t.title && <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>{t.title}</div>}
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{t.message}</div>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Close toast"
              style={{ color: 'var(--text-secondary)' }}
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
