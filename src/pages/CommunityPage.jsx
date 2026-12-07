import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Edit2,
  Heart,
  MessageCircle,
  Plus,
  Search,
  Share2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getAllBooks, getBookById } from '../services/bookService';
import { formatReadableDate } from '../utils/dateUtils';
import BookCover from '../components/common/BookCover';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';

const COMMUNITY_CATEGORIES = [
  'Book Recommendations',
  'Reading Progress',
  'Personal Growth',
  'Favorite Quotes',
  'Book Discussions',
  'Reading Challenges',
];

export default function CommunityPage() {
  const {
    state,
    addCommunityPost,
    updateCommunityPost,
    deleteCommunityPost,
    toggleLikePost,
    toggleBookmarkPost,
    addPostComment,
    addToast,
  } = useApp();
  const allBooks = useMemo(() => getAllBooks(state.customBooks), [state.customBooks]);

  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [commentInputs, setCommentInputs] = useState({});
  const [expandedComments, setExpandedComments] = useState({});

  const [form, setForm] = useState({
    category: 'Book Recommendations',
    bookId: allBooks[0]?.id || '',
    content: '',
  });

  const visiblePosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (state.communityPosts || []).filter((p) => {
      if (category === 'bookmarked' && !p.bookmarked) return false;
      if (category !== 'all' && category !== 'bookmarked' && p.category !== category) return false;
      if (q && !`${p.content} ${p.authorName} ${p.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.communityPosts, category, search]);

  const openModal = (post = null) => {
    if (post) {
      setEditingPost(post);
      setForm({
        category: post.category,
        bookId: post.bookId || '',
        content: post.content,
      });
    } else {
      setEditingPost(null);
      setForm({
        category: 'Book Recommendations',
        bookId: allBooks[0]?.id || '',
        content: '',
      });
    }
    setModalOpen(true);
  };

  const handleSavePost = (e) => {
    e.preventDefault();
    if (!form.content.trim()) {
      addToast('Please write something to share.', 'error');
      return;
    }
    if (editingPost) {
      updateCommunityPost(editingPost.id, form.content);
    } else {
      addCommunityPost(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reading Community</h1>
          <p className="page-subtitle">
            Local Demo Feed — explore sample reader reflections and test posting, liking, commenting, and bookmarking locally.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={() => openModal()}>
            <Plus size={17} /> Share Reflection
          </button>
        </div>
      </div>

      <div className="toolbar">
        <div className="filter-tabs">
          <button
            type="button"
            className={`filter-tab ${category === 'all' ? 'active' : ''}`}
            onClick={() => setCategory('all')}
          >
            All Posts
          </button>
          <button
            type="button"
            className={`filter-tab ${category === 'bookmarked' ? 'active' : ''}`}
            onClick={() => setCategory('bookmarked')}
          >
            Bookmarked
          </button>
          {COMMUNITY_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className={`filter-tab ${category === c ? 'active' : ''}`}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="search-input-box" style={{ padding: '6px 12px', borderRadius: 10 }}>
          <Search size={15} color="var(--text-secondary)" />
          <input
            className="search-input"
            placeholder="Search community..."
            aria-label="Search community"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 170 }}
          />
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="col-span-8">
          {visiblePosts.length === 0 ? (
            <EmptyState
              icon={MessageCircle}
              title="No community posts match"
              description="Share your own reading update or clear your active filter."
              actionLabel="Share Reflection"
              onAction={() => openModal()}
            />
          ) : (
            <div className="list-stack" style={{ gap: 16 }}>
              {visiblePosts.map((post) => {
                const book = post.bookId ? getBookById(post.bookId, state.customBooks) : null;
                const showComments = Boolean(expandedComments[post.id]);
                return (
                  <article key={post.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar-circle">{post.authorAvatar || '📚'}</div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{post.authorName}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                            {formatReadableDate(post.date)} •{' '}
                            <span style={{ color: 'var(--primary)', fontWeight: 600 }}>
                              {post.isUserPost ? 'Your Local Post' : 'Sample Demo Post'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span className="badge badge-purple">{post.category}</span>
                        {post.isUserPost && (
                          <>
                            <button type="button" className="btn-ghost" onClick={() => openModal(post)} aria-label="Edit post">
                              <Edit2 size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn-ghost"
                              style={{ color: 'var(--danger)' }}
                              onClick={() => setDeleteTarget(post)}
                              aria-label="Delete post"
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    <p style={{ fontSize: '0.92rem', lineHeight: 1.6 }}>{post.content}</p>

                    {book && (
                      <div
                        style={{
                          display: 'flex',
                          gap: 12,
                          alignItems: 'center',
                          padding: 10,
                          borderRadius: 12,
                          background: 'var(--bg-surface-muted)',
                        }}
                      >
                        <BookCover book={book} width={48} height={70} />
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{book.title}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                            {book.author} • {book.genre}
                          </div>
                        </div>
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid var(--border-subtle)', flexWrap: 'wrap', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className={`btn btn-sm ${post.likedByMe ? 'btn-soft' : 'btn-secondary'}`}
                          onClick={() => toggleLikePost(post.id)}
                        >
                          <Heart size={14} fill={post.likedByMe ? '#E11D48' : 'none'} color={post.likedByMe ? '#E11D48' : 'currentColor'} />
                          {post.likes || 0}
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() =>
                            setExpandedComments({ ...expandedComments, [post.id]: !showComments })
                          }
                        >
                          <MessageCircle size={14} /> {(post.comments || []).length} Comments
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => addToast('Copied local post snippet!', 'info')}
                        >
                          <Share2 size={14} /> Share
                        </button>
                      </div>

                      <button
                        type="button"
                        className={`btn btn-sm ${post.bookmarked ? 'btn-soft' : 'btn-ghost'}`}
                        onClick={() => toggleBookmarkPost(post.id)}
                        aria-label="Bookmark post"
                      >
                        <Bookmark size={14} fill={post.bookmarked ? 'var(--primary)' : 'none'} />
                      </button>
                    </div>

                    {showComments && (
                      <div style={{ paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
                        <div className="list-stack" style={{ gap: 6, marginBottom: 10 }}>
                          {(post.comments || []).map((c) => (
                            <div key={c.id} style={{ padding: '7px 10px', borderRadius: 9, background: 'var(--bg-surface-muted)', fontSize: '0.82rem' }}>
                              <strong>{c.author}:</strong> {c.text}
                            </div>
                          ))}
                        </div>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            addPostComment(post.id, commentInputs[post.id] || '');
                            setCommentInputs({ ...commentInputs, [post.id]: '' });
                          }}
                          style={{ display: 'flex', gap: 8 }}
                        >
                          <input
                            className="form-control"
                            placeholder="Write a supportive comment..."
                            value={commentInputs[post.id] || ''}
                            onChange={(e) =>
                              setCommentInputs({ ...commentInputs, [post.id]: e.target.value })
                            }
                          />
                          <button type="submit" className="btn btn-primary btn-sm">
                            Reply
                          </button>
                        </form>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Community Guidelines Panel */}
        <aside className="col-span-4">
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: 12 }}>
              <ShieldCheck size={18} color="var(--success)" /> Community Guidelines
            </h2>
            <ul style={{ paddingLeft: 18, fontSize: '0.86rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <li>Keep discussions respectful and welcoming for readers at every level.</li>
              <li>Write constructive, spoiler-aware reviews.</li>
              <li>Share original reflections and practical takeaways.</li>
              <li>Encourage positive reading momentum without judgment.</li>
            </ul>
            <div style={{ marginTop: 14, padding: 10, borderRadius: 10, background: 'var(--info-soft)', fontSize: '0.78rem', color: 'var(--info)' }}>
              <strong>Frontend Demo Note:</strong> Posts and comments are stored locally in your browser and are not shared with an external server.
            </div>
          </div>
        </aside>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingPost ? 'Edit Your Post' : 'Share with Community (Local Demo)'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="comm-post-form" className="btn btn-primary">
              {editingPost ? 'Save Post' : 'Post Locally'}
            </button>
          </>
        }
      >
        <form id="comm-post-form" onSubmit={handleSavePost} className="list-stack">
          {!editingPost && (
            <>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-control"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {COMMUNITY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Related Book (Optional)</label>
                <select
                  className="form-control"
                  value={form.bookId}
                  onChange={(e) => setForm({ ...form, bookId: e.target.value })}
                >
                  <option value="">None</option>
                  {allBooks.map((b) => (
                    <option key={b.id} value={b.id}>{b.title}</option>
                  ))}
                </select>
              </div>
            </>
          )}
          <div className="form-group">
            <label className="form-label">Your Reflection *</label>
            <textarea
              rows={4}
              className="form-control"
              placeholder="Share a book recommendation, favorite quote, or milestone..."
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteCommunityPost(deleteTarget.id);
        }}
        title="Delete Post"
        message="Are you sure you want to delete your post?"
        confirmLabel="Delete"
      />
    </div>
  );
}
