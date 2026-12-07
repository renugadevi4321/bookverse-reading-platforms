import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Edit2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Square,
  Timer,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useReadingTimer } from '../hooks/useReadingTimer';
import { getAllBooks, getBookById } from '../services/bookService';
import { calculateSessionMinutes, formatReadableDate, getTodayISO } from '../utils/dateUtils';
import { formatCountdownClock, formatMinutes } from '../utils/formatUtils';
import { calculateBookPercentage } from '../utils/progressUtils';
import { validateSessionInput } from '../utils/validationUtils';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import ProgressBar from '../components/common/ProgressBar';
import ProgressRing from '../components/common/ProgressRing';

const READING_TYPES = ['Learning', 'Entertainment', 'Revision', 'Research', 'Personal Development'];

export default function TrackerPage() {
  const {
    state,
    addReadingSession,
    updateReadingSession,
    deleteReadingSession,
    updateLibraryEntry,
    addToast,
  } = useApp();
  const [searchParams] = useSearchParams();

  const allBooks = useMemo(() => getAllBooks(state.customBooks), [state.customBooks]);
  const libraryBooks = useMemo(() => {
    const libIds = new Set((state.library || []).map((l) => l.bookId));
    const list = allBooks.filter((b) => libIds.has(b.id));
    return list.length > 0 ? list : allBooks;
  }, [allBooks, state.library]);

  const defaultBookId = searchParams.get('bookId') || libraryBooks[0]?.id || '';
  const { timer, elapsedSeconds, setBookId, start, pause, resume, reset } =
    useReadingTimer(defaultBookId);

  useEffect(() => {
    const paramBook = searchParams.get('bookId');
    if (paramBook && timer.status === 'idle') setBookId(paramBook);
  }, [searchParams, setBookId, timer.status]);

  const activeBook = getBookById(timer.bookId || defaultBookId, state.customBooks) || libraryBooks[0];
  const activeLibEntry = (state.library || []).find((l) => l.bookId === activeBook?.id);

  // Manual Session / Timer Finish Form
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [finishConfirmBook, setFinishConfirmBook] = useState(null);
  const [form, setForm] = useState({
    bookId: defaultBookId,
    date: getTodayISO(),
    startTime: '20:00',
    endTime: '20:30',
    duration: 30,
    startingPage: activeLibEntry?.currentPage || 0,
    endingPage: activeLibEntry?.currentPage || 0,
    readingType: 'Learning',
    notes: '',
    sessionToken: null,
  });
  const [errors, setErrors] = useState({});

  const openLogModal = (durationOverride = null, tokenOverride = null, initial = null) => {
    if (initial) {
      setEditingSession(initial);
      setForm({
        bookId: initial.bookId,
        date: initial.date,
        startTime: initial.startTime || '',
        endTime: initial.endTime || '',
        duration: initial.duration,
        startingPage: initial.startingPage,
        endingPage: initial.endingPage,
        readingType: initial.readingType || 'Learning',
        notes: initial.notes || '',
        sessionToken: initial.sessionToken || null,
      });
    } else {
      const curPage = activeLibEntry?.currentPage || 0;
      setEditingSession(null);
      setForm({
        bookId: activeBook?.id || '',
        date: getTodayISO(),
        startTime: '',
        endTime: '',
        duration: durationOverride || 25,
        startingPage: curPage,
        endingPage: curPage,
        readingType: 'Learning',
        notes: '',
        sessionToken: tokenOverride,
      });
    }
    setErrors({});
    setSessionModalOpen(true);
  };

  const handleStopAndSaveTimer = () => {
    const mins = Math.max(1, Math.round(elapsedSeconds / 60));
    pause();
    openLogModal(mins, timer.sessionToken);
  };

  const handleSessionSubmit = (e) => {
    e.preventDefault();
    const targetBook = getBookById(form.bookId, state.customBooks);
    const errs = validateSessionInput(form, targetBook?.pageCount || null);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    if (editingSession) {
      updateReadingSession(editingSession.id, form);
    } else {
      addReadingSession(form);
      if (form.sessionToken && form.sessionToken === timer.sessionToken) {
        reset();
      }
      const lib = (state.library || []).find((l) => l.bookId === form.bookId);
      if (lib && targetBook && Number(form.endingPage) >= targetBook.pageCount && lib.status !== 'Finished') {
        setFinishConfirmBook({ entry: lib, book: targetBook });
      }
    }
    setSessionModalOpen(false);
  };

  const currentPage = activeLibEntry?.currentPage || 0;
  const totalPages = activeBook?.pageCount || 250;
  const bookPct = calculateBookPercentage(currentPage, totalPages);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reading Tracker</h1>
          <p className="page-subtitle">
            Track the reading time you choose to record, log pages read, and sync your bookshelf progress.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={() => openLogModal()}>
            <Plus size={17} /> Log Session Manually
          </button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ marginBottom: 22 }}>
        {/* Refresh-Safe Live Reading Timer */}
        <div
          className="card col-span-7"
          style={{
            background: 'linear-gradient(145deg, #4C1D95 0%, #4338CA 55%, #7C3AED 100%)',
            color: '#ffffff',
            border: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            padding: 28,
          }}
        >
          <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', marginBottom: 14 }}>
            <Timer size={14} /> Refresh-Safe Reading Stopwatch
          </span>

          <label style={{ fontSize: '0.86rem', marginBottom: 18 }}>
            Reading Book:{' '}
            <select
              aria-label="Select book for reading timer"
              disabled={timer.status !== 'idle'}
              value={timer.bookId || defaultBookId}
              onChange={(e) => setBookId(e.target.value)}
              style={{
                marginLeft: 8,
                padding: '6px 12px',
                borderRadius: 10,
                background: 'rgba(255,255,255,0.18)',
                color: '#ffffff',
                border: '1px solid rgba(255,255,255,0.3)',
                fontWeight: 600,
              }}
            >
              {libraryBooks.map((b) => (
                <option key={b.id} value={b.id} style={{ color: '#172554' }}>
                  {b.title}
                </option>
              ))}
            </select>
          </label>

          <div
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '3.2rem',
              fontWeight: 800,
              letterSpacing: '-0.02em',
              margin: '6px 0 18px',
            }}
          >
            {formatCountdownClock(elapsedSeconds)}
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            {timer.status === 'idle' && (
              <button
                type="button"
                className="btn btn-lg"
                style={{ background: '#ffffff', color: '#4C1D95' }}
                onClick={() => start(activeBook?.id)}
              >
                <Play size={18} /> Start Session
              </button>
            )}
            {timer.status === 'running' && (
              <button
                type="button"
                className="btn btn-lg"
                style={{ background: '#ffffff', color: '#4C1D95' }}
                onClick={pause}
              >
                <Pause size={18} /> Pause
              </button>
            )}
            {timer.status === 'paused' && (
              <button
                type="button"
                className="btn btn-lg"
                style={{ background: '#ffffff', color: '#4C1D95' }}
                onClick={resume}
              >
                <Play size={18} /> Resume
              </button>
            )}
            {timer.status !== 'idle' && (
              <>
                <button
                  type="button"
                  className="btn btn-lg"
                  style={{ background: '#16A34A', color: '#ffffff' }}
                  onClick={handleStopAndSaveTimer}
                >
                  <Square size={17} /> Stop &amp; Save
                </button>
                <button
                  type="button"
                  className="btn btn-lg"
                  style={{ background: 'rgba(255,255,255,0.2)', color: '#ffffff' }}
                  onClick={() => {
                    reset();
                    addToast('Timer reset.', 'info');
                  }}
                >
                  <RotateCcw size={17} /> Reset
                </button>
              </>
            )}
          </div>
          <p style={{ fontSize: '0.76rem', opacity: 0.82, marginTop: 14 }}>
            Note: Timer tracks the intentional study/reading duration you choose to record and persists across page refreshes.
          </p>
        </div>

        {/* Selected Book Progress Ring */}
        <div className="card col-span-5" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div className="card-header">
            <h2 className="card-title">Book Progress</h2>
            <span className="badge badge-purple">{activeBook?.title}</span>
          </div>

          <ProgressRing
            size={150}
            strokeWidth={12}
            progress={bookPct}
            label={`${bookPct}%`}
            sublabel={`${currentPage} / ${totalPages} pages`}
          />

          <div style={{ marginTop: 14 }}>
            <ProgressBar value={bookPct} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 6 }}>
              <span>Remaining: {Math.max(0, totalPages - currentPage)} pages</span>
              <span>{activeLibEntry ? activeLibEntry.status : 'Not in library'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Session History */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Clock size={18} color="var(--primary)" /> Recorded Reading Sessions ({(state.readingSessions || []).length})
          </h2>
        </div>

        {(state.readingSessions || []).length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No reading sessions recorded yet"
            description="Start the reading timer or log a completed reading session manually."
            actionLabel="Log Session"
            onAction={() => openLogModal()}
          />
        ) : (
          <div className="list-stack">
            {state.readingSessions.map((sess) => {
              const bk = getBookById(sess.bookId, state.customBooks);
              return (
                <div key={sess.id} className="activity-row">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong>{bk?.title || 'Book'}</strong>
                      <span className="badge badge-purple">{sess.readingType}</span>
                      <span className="badge badge-green">{formatMinutes(sess.duration)}</span>
                      <span className="badge badge-blue">
                        Pages {sess.startingPage} → {sess.endingPage} ({sess.pagesRead}p)
                      </span>
                    </div>
                    <div style={{ fontSize: '0.79rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                      {formatReadableDate(sess.date)}
                      {sess.notes ? ` • "${sess.notes}"` : ''}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => openLogModal(null, null, sess)}
                      aria-label="Edit session"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ color: 'var(--danger)' }}
                      onClick={() => setDeleteTarget(sess)}
                      aria-label="Delete session"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Session Modal */}
      <Modal
        isOpen={sessionModalOpen}
        onClose={() => setSessionModalOpen(false)}
        title={editingSession ? 'Edit Reading Session' : 'Log Reading Session'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setSessionModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="session-log-form" className="btn btn-primary">
              {editingSession ? 'Save Changes' : 'Save Reading Session'}
            </button>
          </>
        }
      >
        <form id="session-log-form" onSubmit={handleSessionSubmit} className="form-grid" noValidate>
          <div className="form-group form-full">
            <label className="form-label">Book *</label>
            <select
              className="form-control"
              value={form.bookId}
              onChange={(e) => setForm({ ...form, bookId: e.target.value })}
            >
              {allBooks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} ({b.pageCount}p)
                </option>
              ))}
            </select>
            {errors.bookId && <span className="form-error">{errors.bookId}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Reading Date *</label>
            <input
              type="date"
              className="form-control"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
            {errors.date && <span className="form-error">{errors.date}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Reading Type</label>
            <select
              className="form-control"
              value={form.readingType}
              onChange={(e) => setForm({ ...form, readingType: e.target.value })}
            >
              {READING_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Start Time (Optional)</label>
            <input
              type="time"
              className="form-control"
              value={form.startTime}
              onChange={(e) => {
                const startT = e.target.value;
                const mins = calculateSessionMinutes(startT, form.endTime);
                setForm({ ...form, startTime: startT, duration: mins > 0 ? mins : form.duration });
              }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">End Time (Optional)</label>
            <input
              type="time"
              className="form-control"
              value={form.endTime}
              onChange={(e) => {
                const endT = e.target.value;
                const mins = calculateSessionMinutes(form.startTime, endT);
                setForm({ ...form, endTime: endT, duration: mins > 0 ? mins : form.duration });
              }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Duration (minutes) *</label>
            <input
              type="number"
              min="1"
              className="form-control"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
            />
            {errors.duration && <span className="form-error">{errors.duration}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Starting Page</label>
            <input
              type="number"
              min="0"
              className="form-control"
              value={form.startingPage}
              onChange={(e) => setForm({ ...form, startingPage: e.target.value })}
            />
          </div>

          <div className="form-group form-full">
            <label className="form-label">Ending Page</label>
            <input
              type="number"
              min="0"
              className="form-control"
              value={form.endingPage}
              onChange={(e) => setForm({ ...form, endingPage: e.target.value })}
            />
            {errors.endingPage && <span className="form-error">{errors.endingPage}</span>}
          </div>

          <div className="form-group form-full">
            <label className="form-label">Session Notes</label>
            <textarea
              rows={2}
              className="form-control"
              placeholder="What stood out in this session?"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      {/* Confirm 100% completion */}
      <ConfirmationDialog
        isOpen={Boolean(finishConfirmBook)}
        onClose={() => setFinishConfirmBook(null)}
        onConfirm={() => {
          if (finishConfirmBook) {
            updateLibraryEntry(finishConfirmBook.entry.id, {
              status: 'Finished',
              currentPage: finishConfirmBook.book.pageCount,
            });
          }
        }}
        title="You Reached the Final Page!"
        message={`You reached page ${finishConfirmBook?.book?.pageCount} of "${finishConfirmBook?.book?.title}". Would you like to mark this book as Finished (+50 XP)?`}
        confirmLabel="Mark as Finished"
        danger={false}
      />

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteReadingSession(deleteTarget.id);
        }}
        title="Delete Reading Session"
        message="Are you sure you want to delete this recorded reading session?"
        confirmLabel="Delete Session"
      />
    </div>
  );
}
