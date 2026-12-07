import React, { useMemo, useState } from 'react';
import { Edit2, Plus, Star, ThumbsUp, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getAllBooks, getBookById } from '../services/bookService';
import { formatReadableDate, getTodayISO } from '../utils/dateUtils';
import BookCover from '../components/common/BookCover';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';

export default function ReviewsPage() {
  const { state, addOrUpdateReview, deleteReview, toggleReviewHelpful, addToast } = useApp();
  const allBooks = useMemo(() => getAllBooks(state.customBooks), [state.customBooks]);

  const [tab, setTab] = useState('all'); // all | mine | demo
  const [ratingFilter, setRatingFilter] = useState(0);
  const [sortBy, setSortBy] = useState('newest');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    bookId: allBooks[0]?.id || '',
    rating: 5,
    title: '',
    content: '',
    favoriteIdea: '',
    recommended: true,
    date: getTodayISO(),
  });

  const visibleReviews = useMemo(() => {
    return (state.reviews || [])
      .filter((r) => {
        if (tab === 'mine' && !r.isUserReview) return false;
        if (tab === 'demo' && r.isUserReview) return false;
        if (ratingFilter > 0 && r.rating !== ratingFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        return (b.date || '').localeCompare(a.date || '');
      });
  }, [state.reviews, tab, ratingFilter, sortBy]);

  const openModal = (review = null) => {
    if (review) {
      setEditing(review);
      setForm({
        bookId: review.bookId,
        rating: review.rating,
        title: review.title,
        content: review.content,
        favoriteIdea: review.favoriteIdea || '',
        recommended: review.recommended !== false,
        date: review.date || getTodayISO(),
      });
    } else {
      setEditing(null);
      setForm({
        bookId: allBooks[0]?.id || '',
        rating: 5,
        title: '',
        content: '',
        favoriteIdea: '',
        recommended: true,
        date: getTodayISO(),
      });
    }
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      addToast('Review title and content are required.', 'error');
      return;
    }
    addOrUpdateReview(form, editing?.id || null);
    setModalOpen(false);
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book Reviews &amp; Ratings</h1>
          <p className="page-subtitle">
            Share personal book reviews and explore sample reader reflections (stored locally; sample community items are clearly labeled).
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={() => openModal()}>
            <Plus size={17} /> Write Book Review
          </button>
        </div>
      </div>

      <div className="toolbar">
        <div className="filter-tabs" role="tablist">
          {[
            { key: 'all', label: 'All Reviews' },
            { key: 'mine', label: 'Your Reviews' },
            { key: 'demo', label: 'Sample Demo Reviews' },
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

        <div style={{ display: 'flex', gap: 10 }}>
          <select
            className="form-control"
            style={{ width: 'auto', padding: '7px 12px' }}
            value={ratingFilter}
            onChange={(e) => setRatingFilter(Number(e.target.value))}
            aria-label="Filter by rating"
          >
            <option value={0}>All Ratings</option>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} Stars</option>
            ))}
          </select>

          <select
            className="form-control"
            style={{ width: 'auto', padding: '7px 12px' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort reviews"
          >
            <option value="newest">Sort: Newest</option>
            <option value="rating">Sort: Highest Rating</option>
          </select>
        </div>
      </div>

      {visibleReviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews found"
          description="Write a thoughtful review for a book you have read."
          actionLabel="Write Book Review"
          onAction={() => openModal()}
        />
      ) : (
        <div className="cards-grid-2">
          {visibleReviews.map((rev) => {
            const book = getBookById(rev.bookId, state.customBooks);
            return (
              <div key={rev.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', gap: 12 }}>
                  {book && <BookCover book={book} width={66} height={96} />}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                      <span className={`badge ${rev.isUserReview ? 'badge-green' : 'badge-muted'}`}>
                        {rev.isUserReview ? 'Your Review' : 'Sample Demo Review'}
                      </span>
                      {rev.isUserReview && (
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button type="button" className="btn-ghost" onClick={() => openModal(rev)} aria-label="Edit review">
                            <Edit2 size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn-ghost"
                            style={{ color: 'var(--danger)' }}
                            onClick={() => setDeleteTarget(rev)}
                            aria-label="Delete review"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                    <h3 style={{ fontSize: '1.02rem', marginTop: 6 }}>{rev.title}</h3>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {book?.title || 'Book'} • {rev.authorName}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 5 }}>
                      <span className="badge badge-gold">★ {rev.rating}/5</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {formatReadableDate(rev.date)}
                      </span>
                    </div>
                  </div>
                </div>

                <p style={{ fontSize: '0.87rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>{rev.content}</p>

                {rev.favoriteIdea && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--primary)', background: 'var(--primary-soft)', padding: '7px 10px', borderRadius: 8 }}>
                    <strong>Favorite Idea:</strong> {rev.favoriteIdea}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: 8, borderTop: '1px solid var(--border-subtle)' }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${rev.markedHelpfulByMe ? 'btn-soft' : 'btn-secondary'}`}
                    onClick={() => toggleReviewHelpful(rev.id)}
                  >
                    <ThumbsUp size={13} /> Helpful ({rev.helpfulCount || 0})
                  </button>
                  {rev.recommended && <span className="badge badge-green">Recommended</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Your Review' : 'Write a Book Review'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="rev-page-form" className="btn btn-primary">
              Publish Locally
            </button>
          </>
        }
      >
        <form id="rev-page-form" onSubmit={handleSave} className="form-grid">
          <div className="form-group">
            <label className="form-label">Book</label>
            <select
              className="form-control"
              disabled={Boolean(editing)}
              value={form.bookId}
              onChange={(e) => setForm({ ...form, bookId: e.target.value })}
            >
              {allBooks.map((b) => (
                <option key={b.id} value={b.id}>{b.title}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Star Rating</label>
            <select
              className="form-control"
              value={form.rating}
              onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} Stars</option>
              ))}
            </select>
          </div>

          <div className="form-group form-full">
            <label className="form-label">Review Title *</label>
            <input
              className="form-control"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="form-group form-full">
            <label className="form-label">Review Content *</label>
            <textarea
              rows={3}
              className="form-control"
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
          </div>

          <div className="form-group form-full">
            <label className="form-label">Favorite Idea</label>
            <input
              className="form-control"
              value={form.favoriteIdea}
              onChange={(e) => setForm({ ...form, favoriteIdea: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteReview(deleteTarget.id);
        }}
        title="Delete Review"
        message={`Delete your review "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
