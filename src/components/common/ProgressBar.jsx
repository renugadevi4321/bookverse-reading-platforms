import React from 'react';

export default function ProgressBar({ value = 0, large = false, color = null }) {
  const safe = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className={`progress-track ${large ? 'progress-track-lg' : ''}`}>
      <div
        className="progress-fill"
        style={{
          width: `${safe}%`,
          background: color || undefined,
        }}
      />
    </div>
  );
}
