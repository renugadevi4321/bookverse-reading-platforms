import React from 'react';

export default function ProgressRing({
  size = 130,
  strokeWidth = 10,
  progress = 0,
  label,
  sublabel,
  trackColor = 'var(--bg-surface-muted)',
  strokeColor = 'var(--primary)',
  textColor = 'var(--text-main)',
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const safe = Math.max(0, Math.min(100, Number(progress) || 0));
  const offset = circumference - (safe / 100) * circumference;

  return (
    <div style={{ position: 'relative', width: size, height: size, margin: '0 auto' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.55s ease' }}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: textColor,
          textAlign: 'center',
          padding: 8,
        }}
      >
        <strong style={{ fontFamily: 'var(--font-heading)', fontSize: size > 150 ? '1.85rem' : '1.25rem' }}>
          {label}
        </strong>
        {sublabel && <span style={{ fontSize: '0.73rem', opacity: 0.8 }}>{sublabel}</span>}
      </div>
    </div>
  );
}
