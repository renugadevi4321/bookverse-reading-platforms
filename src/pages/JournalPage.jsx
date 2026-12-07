import React, { useMemo, useRef, useState } from 'react';
import { Copy, Edit2, Feather, Heart, Plus, Quote, Search, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getAllBooks, getBookById } from '../services/bookService';
import { formatReadableDate, getTodayISO } from '../utils/dateUtils';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';

const ENTRY_TYPES = [
  'Reading Notes',
  'Favorite Quotes',
  'Personal Reflections',
  'Lessons Learned',
  'Book Summaries',
  'Questions',
  'Ideas to Apply',
  'Reading Session Reflections',
];

export default function JournalPage() {
  const { state, addJournalEntry, updateJournalEntry, deleteJournalEntry, addToast } = useApp();
  const allBooks = useMemo(() => getAllBooks(state.customBooks), [state.customBooks]);

  const [viewMode, setViewMode] = useState('all'); // all | quotes | favorites
  const [catFilter, setCatFilter] = useState('all');
  const [bookFilter, setBookFilter] = useState('all');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const textAreaRef = useRef(null);

  const [form, setForm] = useState({
    title: '',
    bookId: allBooks[0]?.id || '',
    category: 'Reading Notes',
    date: getTodayISO(),
    pageNumber: '',
    content: '',
    tagsText: '',
    favorite: false,
  });

  const visibleEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (state.journalEntries || []).filter((j) => {
      if (viewMode === 'quotes' && j.category !== 'Favorite Quotes') return false;
      if (viewMode === 'favorites' && !j.favorite) return false;
      if (catFilter !== 'all' && j.category !== catFilter) return false;
      if (bookFilter !== 'all' && j.bookId !== bookFilter) return false;
      if (q) {
        const hay = `${j.title} ${j.content} ${(j.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.journalEntries, viewMode, catFilter, bookFilter, search]);

  const openEditor = (entry = null) => {
    if (entry) {
      setEditing(entry);
      setForm({
        title: entry.title,
        bookId: entry.bookId || '',
        category: entry.category,
        date: entry.date || getTodayISO(),
        pageNumber: entry.pageNumber || '',
        content: entry.content,
        tagsText: (entry.tags || []).join(', '),
        favorite: Boolean(entry.favorite),
      });
    } else {
      setEditing(null);
      setForm({
        title: '',
        bookId: allBooks[0]?.id || '',
        category: viewMode === 'quotes' ? 'Favorite Quotes' : 'Reading Notes',
        date: getTodayISO(),
        pageNumber: '',
        content: '',
        tagsText: '',
        favorite: false,
      });
    }
    setModalOpen(true);
  };

  const applyFormatSnippet = (prefix, suffix = '') => {
    const el = textAreaRef.current;
    if (!el) return;
    const start = el.selectionStart || 0;
    const end = el.selectionEnd || 0;
    const selected = form.content.slice(start, end) || 'text';
    const nextContent = `${form.content.slice(0, start)}${prefix}${selected}${suffix}${form.content.slice(end)}`;
    setForm({ ...form, content: nextContent });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      addToast('Entry title and content are required.', 'error');
      return;
    }
    const payload = {
      title: form.title,
      bookId: form.bookId,
      category: form.category,
      date: form.date,
      pageNumber: form.pageNumber,
      content: form.content,
      tags: form.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      favorite: form.favorite,
    };
    if (editing) {
      updateJournalEntry(editing.id, payload);
    } else {
      addJournalEntry(payload);
    }
    setModalOpen(false);
  };

  const copyQuote = (text) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    addToast('Quote copied to clipboard!', 'info');
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reading Journal &amp; Quote Collection</h1>
          <p className="page-subtitle">
            Record reflections, reading notes, questions, and meaningful quotes linked to your books.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={() => openEditor()}>
            <Plus size={17} /> New Journal Entry
          </button>
        </div>
      </div>

      <div className="toolbar">
        <div className="filter-tabs" role="tablist">
          {[
            { key: 'all', label: 'All Entries' },
            { key: 'quotes', label: 'Quote Collection' },
            { key: 'favorites', label: 'Favorites' },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={viewMode === t.key}
              className={`filter-tab ${viewMode === t.key ? 'active' : ''}`}
              onClick={() => setViewMode(t.key)}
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
              placeholder="Search journal & quotes..."
              aria-label="Search journal"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: 165 }}
            />
          </div>

          <select
            className="form-control"
            style={{ width: 'auto', padding: '7px 12px' }}
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            aria-label="Filter by entry type"
          >
            <option value="all">All Types</option>
            {ENTRY_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <select
            className="form-control"
            style={{ width: 'auto', padding: '7px 12px' }}
            value={bookFilter}
            onChange={(e) => setBookFilter(e.target.value)}
            aria-label="Filter by book"
          >
            <option value="all">All Books</option>
            {allBooks.map((b) => (
              <option key={b.id} value={b.id}>{b.title}</option>
            ))}
          </select>
        </div>
      </div>

      {visibleEntries.length === 0 ? (
        <EmptyState
          icon={Feather}
          title="No journal entries yet"
          description="Capture your personal reflections, book summaries, and memorable quotes."
          actionLabel="Write First Entry"
          onAction={() => openEditor()}
        />
      ) : (
        <div className="cards-grid-2">
          {visibleEntries.map((entry) => {
            const book = getBookById(entry.bookId, state.customBooks);
            const isQuote = entry.category === 'Favorite Quotes';
            return (
              <div key={entry.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span className={`badge ${isQuote ? 'badge-gold' : 'badge-purple'}`}>
                      {isQuote && <Quote size={11} />} {entry.category}
                    </span>
                    {book && <span className="badge badge-blue">{book.title}</span>}
                    {entry.pageNumber && <span className="badge badge-muted">p. {entry.pageNumber}</span>}
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      onClick={() => updateJournalEntry(entry.id, { favorite: !entry.favorite })}
                      aria-label="Favorite entry"
                      style={{ padding: 4, color: entry.favorite ? '#E11D48' : 'var(--text-secondary)' }}
                    >
                      <Heart size={15} fill={entry.favorite ? '#E11D48' : 'none'} />
                    </button>
                    <button type="button" className="btn-ghost" onClick={() => openEditor(entry)} aria-label="Edit entry">
                      <Edit2 size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ color: 'var(--danger)' }}
                      onClick={() => setDeleteTarget(entry)}
                      aria-label="Delete entry"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <h3 style={{ fontSize: '1.06rem' }}>{entry.title}</h3>

                <div
                  style={{
                    fontSize: '0.89rem',
                    color: 'var(--text-secondary)',
                    whiteSpace: 'pre-line',
                    lineHeight: 1.6,
                    padding: isQuote ? '10px 14px' : 0,
                    borderLeft: isQuote ? '3px solid var(--gold)' : 'none',
                    background: isQuote ? 'var(--gold-soft)' : 'transparent',
                    borderRadius: isQuote ? 8 : 0,
                    fontStyle: isQuote ? 'italic' : 'normal',
                  }}
                >
                  {entry.content}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: 8, borderTop: '1px solid var(--border-subtle)', flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      {formatReadableDate(entry.date)}
                    </span>
                    {(entry.tags || []).map((tag) => (
                      <span key={tag} className="badge badge-muted">#{tag}</span>
                    ))}
                  </div>
                  {isQuote && (
                    <button type="button" className="btn btn-soft btn-sm" onClick={() => copyQuote(entry.content)}>
                      <Copy size={13} /> Copy Quote
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Journal Editor Modal with Formatting Toolbar */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Journal Entry' : 'New Journal Entry'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="journal-form" className="btn btn-primary">
              Save Entry
            </button>
          </>
        }
      >
        <form id="journal-form" onSubmit={handleSave} className="form-grid">
          <div className="form-group form-full">
            <label className="form-label">Entry Title *</label>
            <input
              className="form-control"
              placeholder="e.g., Why Small Wins Stick"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Entry Type</label>
            <select
              className="form-control"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {ENTRY_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Linked Book</label>
            <select
              className="form-control"
              value={form.bookId}
              onChange={(e) => setForm({ ...form, bookId: e.target.value })}
            >
              <option value="">General / No specific book</option>
              {allBooks.map((b) => (
                <option key={b.id} value={b.id}>{b.title}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              type="date"
              className="form-control"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Page Number (Optional)</label>
            <input
              className="form-control"
              placeholder="e.g., 142"
              value={form.pageNumber}
              onChange={(e) => setForm({ ...form, pageNumber: e.target.value })}
            />
          </div>

          <div className="form-group form-full">
            <label className="form-label">Content *</label>
            <div className="editor-toolbar">
              <button type="button" className="editor-btn" onClick={() => applyFormatSnippet('## ', '')}>H2</button>
              <button type="button" className="editor-btn" onClick={() => applyFormatSnippet('**', '**')}>Bold</button>
              <button type="button" className="editor-btn" onClick={() => applyFormatSnippet('_', '_')}>Italic</button>
              <button type="button" className="editor-btn" onClick={() => applyFormatSnippet('\n• ', '')}>Bullet</button>
              <button type="button" className="editor-btn" onClick={() => applyFormatSnippet('\n1. ', '')}>Numbered</button>
              <button type="button" className="editor-btn" onClick={() => applyFormatSnippet('"', '"')}>Quote</button>
            </div>
            <textarea
              ref={textAreaRef}
              rows={5}
              className="form-control"
              style={{ borderRadius: '0 0 12px 12px' }}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
          </div>

          <div className="form-group form-full">
            <label className="form-label">Tags (comma separated)</label>
            <input
              className="form-control"
              placeholder="e.g., focus, habits, reflection"
              value={form.tagsText}
              onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteJournalEntry(deleteTarget.id);
        }}
        title="Delete Journal Entry"
        message={`Delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
