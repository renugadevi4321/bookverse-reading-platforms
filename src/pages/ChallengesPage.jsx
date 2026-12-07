import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Flame, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { evaluateChallengeProgress } from '../services/challengeService';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import ProgressBar from '../components/common/ProgressBar';

export default function ChallengesPage() {
  const { state, toggleJoinChallenge, addCustomChallenge, addToast } = useApp();
  const [tab, setTab] = useState('all'); // all | active | completed
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    type: 'books_finished_total',
    target: 2,
    duration: '14 Days',
    description: '',
  });

  const list = useMemo(
    () =>
      (state.challenges || []).map((ch) => ({
        ch,
        evalRes: evaluateChallengeProgress(ch, state),
      })),
    [state]
  );

  const visible = list.filter(({ ch, evalRes }) => {
    if (tab === 'active') return ch.joined && !evalRes.completed;
    if (tab === 'completed') return evalRes.completed;
    return true;
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      addToast('Please enter a challenge title.', 'error');
      return;
    }
    addCustomChallenge(form);
    setModalOpen(false);
    setForm({ title: '', type: 'books_finished_total', target: 2, duration: '14 Days', description: '' });
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reading Challenges</h1>
          <p className="page-subtitle">
            Join inspiring challenges or create your own. Progress is calculated automatically from your real reading activity (+40 XP on completion).
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <Plus size={17} /> Create Custom Challenge
          </button>
        </div>
      </div>

      <div className="toolbar">
        <div className="filter-tabs" role="tablist">
          {[
            { key: 'all', label: `All Challenges (${list.length})` },
            { key: 'active', label: 'Active Joined' },
            { key: 'completed', label: 'Completed' },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              className={`filter-tab ${tab === t.key ? 'active' : ''}`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={Flame}
          title="No challenges in this view"
          description="Join an active challenge or create a personalized one to get started."
          actionLabel="Browse All Challenges"
          onAction={() => setTab('all')}
        />
      ) : (
        <div className="cards-grid-3">
          {visible.map(({ ch, evalRes }) => (
            <div key={ch.id} className="card card-interactive" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div className="stat-icon" style={{ background: evalRes.completed ? 'var(--success-soft)' : 'var(--primary-soft)', color: evalRes.completed ? 'var(--success)' : 'var(--primary)' }}>
                  {evalRes.completed ? <CheckCircle2 size={21} /> : <Flame size={21} />}
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span className="badge badge-gold">+{ch.rewardXP} XP</span>
                  <span className="badge badge-muted">{ch.difficulty}</span>
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: '1.04rem' }}>{ch.title}</h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>{ch.description}</p>
              </div>

              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Duration: <strong>{ch.duration}</strong>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 5 }}>
                  <span>
                    {evalRes.current} / {evalRes.target}
                  </span>
                  <strong style={{ color: 'var(--primary)' }}>{evalRes.pct}%</strong>
                </div>
                <ProgressBar value={evalRes.pct} />
              </div>

              <div style={{ marginTop: 'auto', paddingTop: 6 }}>
                {evalRes.completed ? (
                  <span className="badge badge-green" style={{ width: '100%', justifyContent: 'center', padding: '8px 12px' }}>
                    <Award size={15} /> Challenge Completed!
                  </span>
                ) : (
                  <button
                    type="button"
                    className={`btn btn-sm ${ch.joined ? 'btn-secondary' : 'btn-primary'}`}
                    style={{ width: '100%' }}
                    onClick={() => toggleJoinChallenge(ch.id)}
                  >
                    {ch.joined ? 'Leave Challenge' : 'Join Challenge'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Personal Challenge"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="custom-chal-form" className="btn btn-primary">
              Create &amp; Join
            </button>
          </>
        }
      >
        <form id="custom-chal-form" onSubmit={handleCreate} className="form-grid">
          <div className="form-group form-full">
            <label className="form-label">Challenge Title *</label>
            <input
              className="form-control"
              placeholder="e.g., Weekend Deep Reading Sprint"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Goal Metric</label>
            <select
              className="form-control"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="books_finished_total">Books Finished</option>
              <option value="pages_week">Pages Read This Week</option>
              <option value="total_minutes">Total Reading Minutes</option>
              <option value="notes_and_knowledge">Journal &amp; Knowledge Notes</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Target</label>
            <input
              type="number"
              min="1"
              className="form-control"
              value={form.target}
              onChange={(e) => setForm({ ...form, target: e.target.value })}
            />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Duration</label>
            <input
              className="form-control"
              placeholder="e.g., 7 Days"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
            />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Description</label>
            <textarea
              rows={2}
              className="form-control"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
