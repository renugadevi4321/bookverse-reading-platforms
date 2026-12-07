import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Edit2, Heart, Lightbulb, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getAllBooks, getBookById } from '../services/bookService';
import { formatReadableDate, getTodayISO } from '../utils/dateUtils';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';

const KNOWLEDGE_TOPICS = [
  'Productivity',
  'Communication',
  'Psychology',
  'Personal Development',
  'Career',
  'Business',
  'Creativity',
  'Health',
  'Finance',
  'General Knowledge',
];

export default function KnowledgePage() {
  const { state, addKnowledgeCard, updateKnowledgeCard, deleteKnowledgeCard, addToast } = useApp();
  const allBooks = useMemo(() => getAllBooks(state.customBooks), [state.customBooks]);

  const [tab, setTab] = useState('all'); // all | review | applied | recent | favorites
  const [topicFilter, setTopicFilter] = useState('all');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    title: '',
    bookId: allBooks[0]?.id || '',
    topic: 'Productivity',
    idea: '',
    personalReflection: '',
    applicationExample: '',
    applicationStatus: 'To Review',
    reviewDate: getTodayISO(),
    tagsText: '',
  });

  const visibleCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (state.knowledgeCards || []).filter((c) => {
      if (tab === 'review' && c.applicationStatus !== 'To Review') return false;
      if (tab === 'applied' && c.applicationStatus !== 'Applied') return false;
      if (tab === 'favorites' && !c.favorite) return false;
      if (topicFilter !== 'all' && c.topic !== topicFilter) return false;
      if (q) {
        const hay = `${c.title} ${c.idea} ${c.personalReflection} ${c.topic} ${(c.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.knowledgeCards, tab, topicFilter, search]);

  const openModal = (card = null) => {
    if (card) {
      setEditing(card);
      setForm({
        title: card.title,
        bookId: card.bookId || '',
        topic: card.topic || 'Productivity',
        idea: card.idea,
        personalReflection: card.personalReflection || '',
        applicationExample: card.applicationExample || '',
        applicationStatus: card.applicationStatus || 'To Review',
        reviewDate: card.reviewDate || getTodayISO(),
        tagsText: (card.tags || []).join(', '),
      });
    } else {
      setEditing(null);
      setForm({
        title: '',
        bookId: allBooks[0]?.id || '',
        topic: 'Productivity',
        idea: '',
        personalReflection: '',
        applicationExample: '',
        applicationStatus: 'To Review',
        reviewDate: getTodayISO(),
        tagsText: '',
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.idea.trim()) {
      addToast('Idea title and explanation are required.', 'error');
      return;
    }
    const payload = {
      ...form,
      tags: form.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };
    if (editing) {
      updateKnowledgeCard(editing.id, payload);
    } else {
      addKnowledgeCard(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Knowledge Vault — Remember What You Read</h1>
          <p className="page-subtitle">
            Turn reading into lifelong wisdom. Save core lessons, schedule review reminders, and track ideas you apply (+10 XP per card).
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={() => openModal()}>
            <Plus size={17} /> Save Knowledge Card
          </button>
        </div>
      </div>

      <div className="toolbar">
        <div className="filter-tabs" role="tablist">
          {[
            { key: 'all', label: 'Recently Saved' },
            { key: 'review', label: 'Ideas to Review' },
            { key: 'applied', label: 'Ideas Applied' },
            { key: 'favorites', label: 'Favorites' },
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

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <div className="search-input-box" style={{ padding: '6px 12px', borderRadius: 10 }}>
            <Search size={15} color="var(--text-secondary)" />
            <input
              className="search-input"
              placeholder="Search knowledge..."
              aria-label="Search knowledge vault"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: 155 }}
            />
          </div>

          <select
            className="form-control"
            style={{ width: 'auto', padding: '7px 12px' }}
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            aria-label="Filter by knowledge topic"
          >
            <option value="all">All Topics</option>
            {KNOWLEDGE_TOPICS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      {visibleCards.length === 0 ? (
        <EmptyState
          icon={Lightbulb}
          title="No knowledge cards in this view"
          description="Save an idea from a book you are reading so you never forget the key lessons."
          actionLabel="Save Knowledge Card"
          onAction={() => openModal()}
        />
      ) : (
        <div className="cards-grid-2">
          {visibleCards.map((card) => {
            const book = getBookById(card.bookId, state.customBooks);
            const statusClass =
              card.applicationStatus === 'Applied'
                ? 'badge-green'
                : card.applicationStatus === 'Reviewed'
                ? 'badge-blue'
                : 'badge-gold';
            return (
              <div key={card.id} className="card card-interactive" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span className={`badge ${statusClass}`}>{card.applicationStatus}</span>
                    <span className="badge badge-purple">{card.topic}</span>
                    {book && <span className="badge badge-muted">{book.title}</span>}
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      onClick={() => updateKnowledgeCard(card.id, { favorite: !card.favorite })}
                      aria-label="Favorite knowledge card"
                      style={{ padding: 4, color: card.favorite ? '#E11D48' : 'var(--text-secondary)' }}
                    >
                      <Heart size={15} fill={card.favorite ? '#E11D48' : 'none'} />
                    </button>
                    <button type="button" className="btn-ghost" onClick={() => openModal(card)} aria-label="Edit card">
                      <Edit2 size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ color: 'var(--danger)' }}
                      onClick={() => setDeleteTarget(card)}
                      aria-label="Delete card"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <h3 style={{ fontSize: '1.08rem' }}>{card.title}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-main)', lineHeight: 1.55 }}>{card.idea}</p>

                {card.personalReflection && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', background: 'var(--bg-surface-muted)', padding: '8px 11px', borderRadius: 9 }}>
                    <strong>Reflection:</strong> {card.personalReflection}
                  </div>
                )}

                {card.applicationExample && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--primary)', background: 'var(--primary-soft)', padding: '8px 11px', borderRadius: 9 }}>
                    <strong>How I&apos;ll Apply It:</strong> {card.applicationExample}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--border-subtle)', flexWrap: 'wrap', gap: 8 }}>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Calendar size={13} /> Review: {formatReadableDate(card.reviewDate)}
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {card.applicationStatus !== 'Reviewed' && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => updateKnowledgeCard(card.id, { applicationStatus: 'Reviewed' })}
                      >
                        Mark Reviewed
                      </button>
                    )}
                    {card.applicationStatus !== 'Applied' && (
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        onClick={() => updateKnowledgeCard(card.id, { applicationStatus: 'Applied' })}
                      >
                        <CheckCircle2 size={13} /> Mark Applied
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Knowledge Card' : 'Save New Knowledge Card'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="kv-form" className="btn btn-primary">
              Save Knowledge Card
            </button>
          </>
        }
      >
        <form id="kv-form" onSubmit={handleSubmit} className="form-grid">
          <div className="form-group form-full">
            <label className="form-label">Idea Title *</label>
            <input
              className="form-control"
              placeholder="e.g., The Two-Minute Rule"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Linked Book</label>
            <select
              className="form-control"
              value={form.bookId}
              onChange={(e) => setForm({ ...form, bookId: e.target.value })}
            >
              <option value="">General Knowledge</option>
              {allBooks.map((b) => (
                <option key={b.id} value={b.id}>{b.title}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Topic</label>
            <select
              className="form-control"
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
            >
              {KNOWLEDGE_TOPICS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="form-group form-full">
            <label className="form-label">Core Idea / Lesson *</label>
            <textarea
              rows={3}
              className="form-control"
              value={form.idea}
              onChange={(e) => setForm({ ...form, idea: e.target.value })}
            />
          </div>

          <div className="form-group form-full">
            <label className="form-label">Personal Reflection</label>
            <textarea
              rows={2}
              className="form-control"
              value={form.personalReflection}
              onChange={(e) => setForm({ ...form, personalReflection: e.target.value })}
            />
          </div>

          <div className="form-group form-full">
            <label className="form-label">Example of How I Might Apply It</label>
            <textarea
              rows={2}
              className="form-control"
              value={form.applicationExample}
              onChange={(e) => setForm({ ...form, applicationExample: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Application Status</label>
            <select
              className="form-control"
              value={form.applicationStatus}
              onChange={(e) => setForm({ ...form, applicationStatus: e.target.value })}
            >
              <option value="To Review">To Review</option>
              <option value="Reviewed">Reviewed</option>
              <option value="Applied">Applied</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Reminder Date</label>
            <input
              type="date"
              className="form-control"
              value={form.reviewDate}
              onChange={(e) => setForm({ ...form, reviewDate: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteKnowledgeCard(deleteTarget.id);
        }}
        title="Delete Knowledge Card"
        message={`Delete "${deleteTarget?.title}" from your Knowledge Vault?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
