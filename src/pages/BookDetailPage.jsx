import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookmarkPlus,
  BookOpen,
  Heart,
  Lightbulb,
  Share2,
  Star,
  ThumbsUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getBookById, getRelatedBooks } from '../services/bookService';
import BookCard from '../components/books/BookCard';
import BookCover from '../components/common/BookCover';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';

export default function BookDetailPage() {
  const { bookId } = useParams();
  const navigate = useNavigate();
  const {
    state,
    addBookToLibrary,
    toggleBookFavorite,
    addOrUpdateReview,
    toggleReviewHelpful,
    addKnowledgeCard,
    addToast,
  } = useApp();

  const book = getBookById(bookId, state.customBooks);
  const libEntry = (state.library || []).find((l) => l.bookId === bookId);
  const related = useMemo(
    () => getRelatedBooks(book, state.customBooks, 3),
    [book, state.customBooks]
  );

  const bookReviews = useMemo(
    () => (state.reviews || []).filter((r) => r.bookId === bookId),
    [state.reviews, bookId]
  );

  const [reviewModal, setReviewModal] = useState(false);
  const [noteModal, setNoteModal] = useState(false);
  const [revForm, setRevForm] = useState({ rating: 5, title: '', content: '', favoriteIdea: '' });
  const [noteForm, setNoteForm] = useState({ title: '', idea: '', reflection: '' });

  if (!book) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Book not found"
        description="This book could not be found in the BookVerse catalog."
        actionLabel="Explore Catalog"
        onAction={() => navigate('/explore')}
      />
    );
  }

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    addToast(`Copied link to "${book.title}"!`, 'info');
  };

  const handleSaveReview = (e) => {
    e.preventDefault();
    if (!revForm.title.trim() || !revForm.content.trim()) {
      addToast('Please fill in both review title and review content.', 'error');
      return;
    }
    addOrUpdateReview({ ...revForm, bookId: book.id });
    setReviewModal(false);
    setRevForm({ rating: 5, title: '', content: '', favoriteIdea: '' });
  };

  const handleSaveNote = (e) => {
    e.preventDefault();
    if (!noteForm.title.trim() || !noteForm.idea.trim()) {
      addToast('Please enter a title and takeaway idea.', 'error');
      return;
    }
    addKnowledgeCard({
      title: noteForm.title,
      bookId: book.id,
      topic: book.genre,
      idea: noteForm.idea,
      personalReflection: noteForm.reflection,
    });
    setNoteModal(false);
    setNoteForm({ title: '', idea: '', reflection: '' });
  };

  return (
    <div className="animate-fade-in">
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18, fontSize: '0.86rem' }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={15} /> Back
        </button>
        <span style={{ color: 'var(--text-secondary)' }}>
          <Link to="/explore" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            Discover Books
          </Link>{' '}
          / {book.title}
        </span>
      </div>

      {/* Book Header Card */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div style={{ display: 'flex', gap: 26, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <BookCover book={book} width={160} height={232} />

          <div style={{ flex: 1, minWidth: 260 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
              <span className="badge badge-purple">{book.genre}</span>
              <span className="badge badge-muted">{book.difficulty}</span>
              {book.year && <span className="badge badge-muted">{book.year}</span>}
              {book.pageCount && <span className="badge badge-blue">{book.pageCount} pages</span>}
            </div>

            <h1 style={{ fontSize: '1.9rem' }}>{book.title}</h1>
            <p style={{ fontSize: '1.02rem', color: 'var(--text-secondary)', marginTop: 4 }}>
              by <strong>{book.author}</strong>
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700, color: 'var(--gold)' }}>
                <Star size={17} fill="#F59E0B" color="#F59E0B" /> {book.rating}
              </span>
              <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Sample catalog rating
              </span>
            </div>

            <p style={{ marginTop: 14, fontSize: '0.95rem', lineHeight: 1.65, color: 'var(--text-main)' }}>
              {book.description}
            </p>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 20 }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  addBookToLibrary(book.id, 'Currently Reading');
                  navigate(`/reading-tracker?bookId=${book.id}`);
                }}
              >
                <BookOpen size={16} /> Start Reading
              </button>

              <button
                type="button"
                className="btn btn-soft"
                onClick={() => addBookToLibrary(book.id, 'Want to Read')}
              >
                <BookmarkPlus size={16} /> {libEntry ? `In Library (${libEntry.status})` : 'Want to Read'}
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => toggleBookFavorite(book.id)}
              >
                <Heart size={16} fill={libEntry?.favorite ? '#E11D48' : 'none'} color={libEntry?.favorite ? '#E11D48' : 'currentColor'} />
                {libEntry?.favorite ? 'Favorited' : 'Favorite'}
              </button>

              <button type="button" className="btn btn-secondary" onClick={() => setReviewModal(true)}>
                <Star size={16} /> Write Review
              </button>

              <button type="button" className="btn btn-secondary" onClick={() => setNoteModal(true)}>
                <Lightbulb size={16} /> Add Note
              </button>

              <button type="button" className="btn btn-ghost" onClick={handleShare} aria-label="Share book">
                <Share2 size={16} /> Share
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Learning Benefits */}
      <div className="cards-grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: 8 }}>What This Book Explores</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{book.learningBenefit}</p>
          <div style={{ marginTop: 12 }}>
            <strong style={{ fontSize: '0.84rem' }}>Topics Covered:</strong>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
              {(book.themes || []).map((t) => (
                <span key={t} className="badge badge-purple">{t}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="card-title" style={{ marginBottom: 8 }}>Why Readers Recommend It</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            <strong>Who may enjoy it:</strong> {book.whoWillEnjoy}
          </p>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 8 }}>
            <strong>Suggested pacing:</strong> Reading ~15–20 pages a day lets you finish in roughly{' '}
            {Math.max(5, Math.ceil((book.pageCount || 240) / 18))} days while reflecting on key takeaways.
          </p>
        </div>
      </div>

      {/* Reader Reviews */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <h2 className="card-title">Reader Reviews ({bookReviews.length})</h2>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setReviewModal(true)}>
            Write a Review
          </button>
        </div>

        {bookReviews.length === 0 ? (
          <EmptyState
            icon={Star}
            title="No reviews for this book yet"
            description="Be the first in your local workspace to write a reflection or rating."
            actionLabel="Write Review"
            onAction={() => setReviewModal(true)}
          />
        ) : (
          <div className="list-stack">
            {bookReviews.map((rev) => (
              <div key={rev.id} className="activity-row" style={{ flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <strong>{rev.title}</strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginLeft: 8 }}>
                      by {rev.authorName}
                    </span>
                    <span className={`badge ${rev.isUserReview ? 'badge-green' : 'badge-muted'}`} style={{ marginLeft: 8 }}>
                      {rev.isUserReview ? 'Your Review' : 'Sample Demo Review'}
                    </span>
                  </div>
                  <span className="badge badge-gold">★ {rev.rating}/5</span>
                </div>
                <p style={{ fontSize: '0.87rem', color: 'var(--text-secondary)' }}>{rev.content}</p>
                {rev.favoriteIdea && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>
                    <strong>Favorite Idea:</strong> {rev.favoriteIdea}
                  </div>
                )}
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ alignSelf: 'flex-start' }}
                  onClick={() => toggleReviewHelpful(rev.id)}
                >
                  <ThumbsUp size={14} /> Helpful ({rev.helpfulCount || 0})
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Related Books */}
      <div>
        <h2 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Related Books You Might Enjoy</h2>
        <div className="cards-grid-3">
          {related.map((rb) => (
            <BookCard key={rb.id} book={rb} />
          ))}
        </div>
      </div>

      {/* Review Modal */}
      <Modal
        isOpen={reviewModal}
        onClose={() => setReviewModal(false)}
        title={`Review: ${book.title}`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setReviewModal(false)}>
              Cancel
            </button>
            <button type="submit" form="detail-rev-form" className="btn btn-primary">
              Save Review
            </button>
          </>
        }
      >
        <form id="detail-rev-form" onSubmit={handleSaveReview} className="list-stack">
          <div className="form-group">
            <label className="form-label">Star Rating</label>
            <select
              className="form-control"
              value={revForm.rating}
              onChange={(e) => setRevForm({ ...revForm, rating: Number(e.target.value) })}
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} Stars</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Review Title *</label>
            <input
              className="form-control"
              value={revForm.title}
              onChange={(e) => setRevForm({ ...revForm, title: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Your Review *</label>
            <textarea
              rows={3}
              className="form-control"
              value={revForm.content}
              onChange={(e) => setRevForm({ ...revForm, content: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Favorite Idea</label>
            <input
              className="form-control"
              value={revForm.favoriteIdea}
              onChange={(e) => setRevForm({ ...revForm, favoriteIdea: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      {/* Quick Knowledge Note Modal */}
      <Modal
        isOpen={noteModal}
        onClose={() => setNoteModal(false)}
        title={`Save Idea from ${book.title}`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setNoteModal(false)}>
              Cancel
            </button>
            <button type="submit" form="detail-note-form" className="btn btn-primary">
              Save to Knowledge Vault
            </button>
          </>
        }
      >
        <form id="detail-note-form" onSubmit={handleSaveNote} className="list-stack">
          <div className="form-group">
            <label className="form-label">Idea Title *</label>
            <input
              className="form-control"
              placeholder="e.g., Compounding small habits"
              value={noteForm.title}
              onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Key Takeaway *</label>
            <textarea
              rows={3}
              className="form-control"
              value={noteForm.idea}
              onChange={(e) => setNoteForm({ ...noteForm, idea: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Personal Reflection</label>
            <textarea
              rows={2}
              className="form-control"
              value={noteForm.reflection}
              onChange={(e) => setNoteForm({ ...noteForm, reflection: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
