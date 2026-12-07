import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookMarked,
  CheckCircle2,
  Heart,
  Pause,
  Play,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GENRES } from '../data/genres';
import { getBookById } from '../services/bookService';
import { formatReadableDate } from '../utils/dateUtils';
import { validateBookInput } from '../utils/validationUtils';
import BookCover from '../components/common/BookCover';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import ProgressBar from '../components/common/ProgressBar';

const LIBRARY_TABS = ['All Books', 'Want to Read', 'Currently Reading', 'Finished', 'Paused', 'Favorites'];

export default function LibraryPage() {
  const {
    state,
    addCustomBook,
    updateLibraryEntry,
    toggleBookFavorite,
    removeLibraryEntry,
    addKnowledgeCard,
  } = useApp();
  const navigate = useNavigate();

  const [tab, setTab] = useState('All Books');
  const [search, setSearch] = useState('');
  const [genreFilter, setGenreFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');

  // Add Book Modal
  const [addOpen, setAddOpen] = useState(false);
  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    genre: 'Personal Development',
    description: '',
    pageCount: 250,
    coverUrl: '',
    status: 'Want to Read',
    currentPage: 0,
    notes: '',
  });
  const [formErrors, setFormErrors] = useState({});

  // Progress & Reflection Modals
  const [progressTarget, setProgressTarget] = useState(null);
  const [pageInput, setPageInput] = useState(0);
  const [chaptersInput, setChaptersInput] = useState(0);
  const [reflectionPrompt, setReflectionPrompt] = useState(null); // { entry, book }
  const [reflectionForm, setReflectionForm] = useState({ idea: '', apply: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const enriched = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (state.library || [])
      .map((entry) => ({
        entry,
        book: getBookById(entry.bookId, state.customBooks),
      }))
      .filter(({ entry, book }) => {
        if (!book) return false;
        if (tab === 'Favorites' && !entry.favorite) return false;
        if (tab !== 'All Books' && tab !== 'Favorites' && entry.status !== tab) return false;
        if (genreFilter !== 'all' && book.genre !== genreFilter) return false;
        if (q && !`${book.title} ${book.author} ${book.genre}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'title') return a.book.title.localeCompare(b.book.title);
        return (b.entry.dateAdded || '').localeCompare(a.entry.dateAdded || '');
      });
  }, [state.library, state.customBooks, tab, genreFilter, search, sortBy]);

  const handleAddBook = (e) => {
    e.preventDefault();
    const errs = validateBookInput(bookForm);
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;
    addCustomBook(bookForm);
    setAddOpen(false);
    setBookForm({
      title: '',
      author: '',
      genre: 'Personal Development',
      description: '',
      pageCount: 250,
      coverUrl: '',
      status: 'Want to Read',
      currentPage: 0,
      notes: '',
    });
  };

  const handleSaveProgress = (e) => {
    e.preventDefault();
    if (!progressTarget) return;
    const total = progressTarget.book.pageCount || 250;
    const val = Number(pageInput);
    if (Number.isNaN(val) || val < 0 || val > total) {
      setFormErrors({ page: `Enter a page between 0 and ${total}.` });
      return;
    }
    updateLibraryEntry(progressTarget.entry.id, {
      currentPage: val,
      chaptersCompleted: Math.max(0, Number(chaptersInput) || 0),
    });
    setProgressTarget(null);
    setFormErrors({});
  };

  const handleMarkFinished = (entry, book) => {
    updateLibraryEntry(entry.id, { status: 'Finished', currentPage: book.pageCount });
    setReflectionPrompt({ entry, book });
    setReflectionForm({ idea: '', apply: '' });
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Library</h1>
          <p className="page-subtitle">
            Your personal digital bookshelf — track progress, organize statuses, and rate books.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={() => setAddOpen(true)}>
            <Plus size={17} /> Add Book Manually
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="toolbar">
        <div className="filter-tabs" role="tablist" aria-label="Library shelves">
          {LIBRARY_TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              className={`filter-tab ${tab === t ? 'active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <div className="search-input-box" style={{ padding: '6px 12px', borderRadius: 10 }}>
            <Search size={15} color="var(--text-secondary)" />
            <input
              className="search-input"
              placeholder="Search library..."
              aria-label="Search library"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: 145 }}
            />
          </div>

          <select
            className="form-control"
            style={{ width: 'auto', padding: '7px 12px' }}
            aria-label="Filter library by genre"
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
          >
            <option value="all">All Genres</option>
            {GENRES.map((g) => (
              <option key={g.id} value={g.id}>{g.label}</option>
            ))}
          </select>

          <select
            className="form-control"
            style={{ width: 'auto', padding: '7px 12px' }}
            aria-label="Sort library"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="recent">Sort: Date Added</option>
            <option value="title">Sort: Title</option>
          </select>
        </div>
      </div>

      {enriched.length === 0 ? (
        <EmptyState
          icon={BookMarked}
          title="Your bookshelf is waiting for its first story."
          description="Explore the BookVerse catalog or add a book you already own."
          actionLabel="Discover Books"
          onAction={() => navigate('/explore')}
        />
      ) : (
        <div className="cards-grid-2">
          {enriched.map(({ entry, book }) => (
            <div key={entry.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', gap: 15 }}>
                <Link to={`/book/${book.id}`}>
                  <BookCover book={book} width={86} height={124} />
                </Link>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <span className="badge badge-purple">{entry.status}</span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        type="button"
                        onClick={() => toggleBookFavorite(book.id)}
                        aria-label="Toggle favorite"
                        style={{ padding: 4, color: entry.favorite ? '#E11D48' : 'var(--text-secondary)' }}
                      >
                        <Heart size={16} fill={entry.favorite ? '#E11D48' : 'none'} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ entry, book })}
                        aria-label={`Remove ${book.title}`}
                        style={{ padding: 4, color: 'var(--danger)' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <Link to={`/book/${book.id}`}>
                    <h3 style={{ fontSize: '1.05rem', marginTop: 4 }}>{book.title}</h3>
                  </Link>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {book.author} • {book.genre}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    Added {formatReadableDate(entry.dateAdded)}
                    {entry.lastReadDate ? ` • Last read ${formatReadableDate(entry.lastReadDate)}` : ''}
                  </div>

                  {/* Personal Rating */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 8 }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`Rate ${star} stars`}
                        onClick={() => updateLibraryEntry(entry.id, { personalRating: star })}
                      >
                        <Star
                          size={15}
                          fill={star <= (entry.personalRating || 0) ? '#F59E0B' : 'none'}
                          color={star <= (entry.personalRating || 0) ? '#F59E0B' : 'var(--text-secondary)'}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Progress */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 5 }}>
                  <span>
                    {entry.currentPage} / {book.pageCount} pages
                  </span>
                  <strong style={{ color: 'var(--primary)' }}>{entry.progress}%</strong>
                </div>
                <ProgressBar value={entry.progress} />
              </div>

              {/* Action Controls */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 8, borderTop: '1px solid var(--border-subtle)' }}>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => {
                    setProgressTarget({ entry, book });
                    setPageInput(entry.currentPage || 0);
                    setChaptersInput(entry.chaptersCompleted || 0);
                    setFormErrors({});
                  }}
                >
                  Update Progress
                </button>

                {entry.status !== 'Currently Reading' && entry.status !== 'Finished' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => updateLibraryEntry(entry.id, { status: 'Currently Reading' })}
                  >
                    <Play size={13} /> Start Reading
                  </button>
                )}

                {entry.status === 'Currently Reading' && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => updateLibraryEntry(entry.id, { status: 'Paused' })}
                  >
                    <Pause size={13} /> Pause
                  </button>
                )}

                {entry.status !== 'Finished' && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleMarkFinished(entry, book)}
                  >
                    <CheckCircle2 size={13} /> Mark Finished
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Book Manually Modal */}
      <Modal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Book Manually"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="add-book-form" className="btn btn-primary">
              Save Book
            </button>
          </>
        }
      >
        <form id="add-book-form" onSubmit={handleAddBook} className="form-grid" noValidate>
          <div className="form-group form-full">
            <label className="form-label" htmlFor="bk-title">Book Title *</label>
            <input
              id="bk-title"
              className="form-control"
              value={bookForm.title}
              onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
            />
            {formErrors.title && <span className="form-error">{formErrors.title}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="bk-author">Author *</label>
            <input
              id="bk-author"
              className="form-control"
              value={bookForm.author}
              onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
            />
            {formErrors.author && <span className="form-error">{formErrors.author}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="bk-genre">Genre *</label>
            <select
              id="bk-genre"
              className="form-control"
              value={bookForm.genre}
              onChange={(e) => setBookForm({ ...bookForm, genre: e.target.value })}
            >
              {GENRES.map((g) => (
                <option key={g.id} value={g.id}>{g.label}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="bk-pages">Page Count *</label>
            <input
              id="bk-pages"
              type="number"
              min="1"
              className="form-control"
              value={bookForm.pageCount}
              onChange={(e) => setBookForm({ ...bookForm, pageCount: e.target.value })}
            />
            {formErrors.pageCount && <span className="form-error">{formErrors.pageCount}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="bk-curpage">Current Page</label>
            <input
              id="bk-curpage"
              type="number"
              min="0"
              className="form-control"
              value={bookForm.currentPage}
              onChange={(e) => setBookForm({ ...bookForm, currentPage: e.target.value })}
            />
            {formErrors.currentPage && <span className="form-error">{formErrors.currentPage}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="bk-status">Reading Status</label>
            <select
              id="bk-status"
              className="form-control"
              value={bookForm.status}
              onChange={(e) => setBookForm({ ...bookForm, status: e.target.value })}
            >
              {['Want to Read', 'Currently Reading', 'Finished', 'Paused'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="bk-cover">Cover Image URL (Optional)</label>
            <input
              id="bk-cover"
              className="form-control"
              placeholder="Leave blank for illustrated cover"
              value={bookForm.coverUrl}
              onChange={(e) => setBookForm({ ...bookForm, coverUrl: e.target.value })}
            />
          </div>

          <div className="form-group form-full">
            <label className="form-label" htmlFor="bk-desc">Description</label>
            <textarea
              id="bk-desc"
              rows={2}
              className="form-control"
              value={bookForm.description}
              onChange={(e) => setBookForm({ ...bookForm, description: e.target.value })}
            />
          </div>

          <div className="form-group form-full">
            <label className="form-label" htmlFor="bk-notes">Personal Notes</label>
            <textarea
              id="bk-notes"
              rows={2}
              className="form-control"
              value={bookForm.notes}
              onChange={(e) => setBookForm({ ...bookForm, notes: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      {/* Update Progress Modal */}
      <Modal
        isOpen={Boolean(progressTarget)}
        onClose={() => setProgressTarget(null)}
        title={`Update Progress: ${progressTarget?.book?.title || ''}`}
        small
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setProgressTarget(null)}>
              Cancel
            </button>
            <button type="submit" form="upd-prog-form" className="btn btn-primary">
              Save Progress
            </button>
          </>
        }
      >
        <form id="upd-prog-form" onSubmit={handleSaveProgress} className="list-stack">
          <div className="form-group">
            <label className="form-label">
              Current Page (0 – {progressTarget?.book?.pageCount || 250})
            </label>
            <input
              type="number"
              min="0"
              max={progressTarget?.book?.pageCount || 250}
              className="form-control"
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
            />
            {formErrors.page && <span className="form-error">{formErrors.page}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Chapters Completed (Optional)</label>
            <input
              type="number"
              min="0"
              className="form-control"
              value={chaptersInput}
              onChange={(e) => setChaptersInput(e.target.value)}
            />
          </div>
        </form>
      </Modal>

      {/* Optional Post-Finish Learning Reflection Modal */}
      <Modal
        isOpen={Boolean(reflectionPrompt)}
        onClose={() => setReflectionPrompt(null)}
        title={`Congratulations on Finishing "${reflectionPrompt?.book?.title || ''}"!`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setReflectionPrompt(null)}>
              Skip for Now
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (reflectionForm.idea.trim()) {
                  addKnowledgeCard({
                    title: `Key Lesson from ${reflectionPrompt.book.title}`,
                    bookId: reflectionPrompt.book.id,
                    topic: reflectionPrompt.book.genre,
                    idea: reflectionForm.idea,
                    applicationExample: reflectionForm.apply,
                  });
                }
                setReflectionPrompt(null);
              }}
            >
              Save Reflection to Knowledge Vault
            </button>
          </>
        }
      >
        <div className="list-stack">
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Capture the most valuable idea while it is fresh so you remember and apply it later!
          </p>
          <div className="form-group">
            <label className="form-label">What was the most useful idea or lesson?</label>
            <textarea
              rows={3}
              className="form-control"
              value={reflectionForm.idea}
              onChange={(e) => setReflectionForm({ ...reflectionForm, idea: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">How would you like to apply this in your life?</label>
            <textarea
              rows={2}
              className="form-control"
              value={reflectionForm.apply}
              onChange={(e) => setReflectionForm({ ...reflectionForm, apply: e.target.value })}
            />
          </div>
        </div>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) removeLibraryEntry(deleteTarget.entry.id);
        }}
        title="Remove Book from Library"
        message={`Remove "${deleteTarget?.book?.title}" from your personal library?`}
        confirmLabel="Remove Book"
      />
    </div>
  );
}
