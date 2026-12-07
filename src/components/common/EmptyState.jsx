import React from 'react';
import { BookOpen } from 'lucide-react';

export default function EmptyState({
  icon: Icon = BookOpen,
  title,
  description,
  actionLabel,
  onAction,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Icon size={25} />
      </div>
      <h4 style={{ fontSize: '1.02rem' }}>{title}</h4>
      {description && (
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', maxWidth: 380 }}>
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <button type="button" className="btn btn-primary btn-sm" onClick={onAction} style={{ marginTop: 4 }}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
