import React from 'react';
import { Award, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import Modal from './Modal';

export default function CelebrationModal() {
  const { celebration, setCelebration } = useApp();

  return (
    <Modal
      isOpen={Boolean(celebration)}
      onClose={() => setCelebration(null)}
      title="Milestone Reached!"
      small
      footer={
        <button type="button" className="btn btn-primary" onClick={() => setCelebration(null)}>
          Keep Growing!
        </button>
      }
    >
      {celebration && (
        <div style={{ textAlign: 'center', padding: '8px 4px' }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: '20px',
              margin: '0 auto 14px',
              background: 'linear-gradient(135deg, var(--gold) 0%, var(--primary) 100%)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 12px 24px rgba(245, 158, 11, 0.3)',
            }}
          >
            <Award size={36} />
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--primary)', fontWeight: 700, fontSize: '0.82rem', marginBottom: 6 }}>
            <Sparkles size={14} /> BookVerse Celebration
          </div>
          <h3 style={{ fontSize: '1.2rem', marginBottom: 8 }}>{celebration.title}</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>{celebration.subtitle}</p>
        </div>
      )}
    </Modal>
  );
}
