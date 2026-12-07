import React, { useState } from 'react';
import { Award, BookCheck, Clock, Edit2, Flame, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ONBOARDING_INTERESTS } from '../data/genres';
import { useAchievements } from '../hooks/useAchievements';
import { getMetricsSnapshot } from '../services/analyticsService';
import { getBookById } from '../services/bookService';
import { formatReadableDate } from '../utils/dateUtils';
import { formatMinutes } from '../utils/formatUtils';
import BookCover from '../components/common/BookCover';
import Modal from '../components/common/Modal';

const AVATARS = ['📚', '🌿', '🚀', '🦉', '💡', '✨', '🧠', '📖'];

export default function ProfilePage() {
  const { state, updateUser, addToast } = useApp();
  const { items: achItems, unlockedCount, levelInfo } = useAchievements();
  const metrics = getMetricsSnapshot(state);

  const [tab, setTab] = useState('books'); // books | journal | reviews | achievements
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({ ...state.user });

  const user = state.user;
  const userReviews = (state.reviews || []).filter((r) => r.isUserReview);

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      addToast('Reader name is required.', 'error');
      return;
    }
    updateUser(form);
    addToast('Profile updated!', 'success');
    setEditOpen(false);
  };

  return (
    <div className="animate-fade-in">
      <div className="card" style={{ marginBottom: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 18 }}>
          <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
            <div
              className="avatar-circle"
              style={{ width: 74, height: 74, fontSize: '2.1rem', background: user?.avatarColor || 'var(--primary)' }}
            >
              {user?.avatar || '📚'}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '1.6rem' }}>{user?.name}</h1>
                <span className="badge badge-purple">{levelInfo.current.name}</span>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: 4, maxWidth: 580 }}>
                {user?.bio || 'Personal BookVerse reader profile.'}
              </p>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                Joined {formatReadableDate(user?.joinedDate)} • Daily Goal: {state.settings?.dailyMinutesGoal || 30}m/day
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                {(user?.interests || []).map((i) => (
                  <span key={i} className="badge badge-muted">{i}</span>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setForm({ ...user });
              setEditOpen(true);
            }}
          >
            <Edit2 size={15} /> Edit Profile
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="card">
          <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <BookCheck size={16} color="var(--success)" /> Books Finished
          </div>
          <div className="stat-value" style={{ marginTop: 6 }}>{metrics.finishedBooksCount}</div>
        </div>
        <div className="card">
          <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Clock size={16} color="var(--primary)" /> Reading Time
          </div>
          <div className="stat-value" style={{ marginTop: 6 }}>{formatMinutes(metrics.totalMinutes)}</div>
        </div>
        <div className="card">
          <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Flame size={16} color="var(--warning)" /> Reading Streak
          </div>
          <div className="stat-value" style={{ marginTop: 6 }}>{metrics.currentStreak} days</div>
        </div>
        <div className="card">
          <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Award size={16} color="var(--gold)" /> Achievements
          </div>
          <div className="stat-value" style={{ marginTop: 6 }}>
            {unlockedCount} / {achItems.length}
          </div>
        </div>
      </div>

      {/* Sections */}
      <div className="toolbar">
        <div className="filter-tabs">
          {[
            { key: 'books', label: `My Books (${(state.library || []).length})` },
            { key: 'journal', label: `My Journal (${(state.journalEntries || []).length})` },
            { key: 'reviews', label: `My Reviews (${userReviews.length})` },
            { key: 'achievements', label: `Unlocked Badges (${unlockedCount})` },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              className={`filter-tab ${tab === t.key ? 'active' : ''}`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'books' && (
        <div className="cards-grid-3">
          {(state.library || []).map((entry) => {
            const bk = getBookById(entry.bookId, state.customBooks);
            if (!bk) return null;
            return (
              <div key={entry.id} className="card" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <BookCover book={bk} width={60} height={88} />
                <div>
                  <strong style={{ fontSize: '0.94rem' }}>{bk.title}</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{bk.author}</div>
                  <span className="badge badge-purple" style={{ marginTop: 6 }}>{entry.status} • {entry.progress}%</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'journal' && (
        <div className="cards-grid-2">
          {(state.journalEntries || []).map((j) => (
            <div key={j.id} className="card">
              <span className="badge badge-purple">{j.category}</span>
              <h3 style={{ fontSize: '1rem', marginTop: 6 }}>{j.title}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4 }}>{j.content}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'reviews' && (
        <div className="cards-grid-2">
          {userReviews.map((r) => (
            <div key={r.id} className="card">
              <span className="badge badge-gold">★ {r.rating}/5</span>
              <h3 style={{ fontSize: '1rem', marginTop: 6 }}>{r.title}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4 }}>{r.content}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'achievements' && (
        <div className="cards-grid-3">
          {achItems
            .filter((a) => a.unlocked)
            .map((a) => (
              <div key={a.id} className="card">
                <span className="badge badge-green">Unlocked</span>
                <h3 style={{ fontSize: '1rem', marginTop: 6 }}>{a.name}</h3>
                <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: 4 }}>{a.description}</p>
              </div>
            ))}
        </div>
      )}

      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Reader Profile"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setEditOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="edit-prof-form" className="btn btn-primary">
              Save Profile
            </button>
          </>
        }
      >
        <form id="edit-prof-form" onSubmit={handleSave} className="list-stack">
          <div className="form-group">
            <label className="form-label">Display Name *</label>
            <input
              className="form-control"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Avatar</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {AVATARS.map((av) => (
                <button
                  key={av}
                  type="button"
                  onClick={() => setForm({ ...form, avatar: av })}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    fontSize: '1.15rem',
                    border: form.avatar === av ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                  }}
                >
                  {av}
                </button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Short Bio</label>
            <textarea
              rows={2}
              className="form-control"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Reading Interests</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {ONBOARDING_INTERESTS.map((cat) => {
                const active = (form.interests || []).includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`filter-tab ${active ? 'active' : ''}`}
                    style={{ padding: '4px 9px', fontSize: '0.76rem' }}
                    onClick={() => {
                      const cur = form.interests || [];
                      setForm({
                        ...form,
                        interests: active ? cur.filter((x) => x !== cat) : [...cur, cat],
                      });
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
