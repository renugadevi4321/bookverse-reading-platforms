import React from 'react';
import { Link } from 'react-router-dom';
import { BookmarkPlus, Check, Heart, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { estimateReadingHours } from '../../utils/formatUtils';
import BookCover from '../common/BookCover';

export default function BookCard({ book }) {
  const { state, addBookToLibrary, toggleBookFavorite } = useApp();
  const libEntry = (state.library || []).find((l) => l.bookId === book.id);
  const isFav = Boolean(libEntry?.favorite);

  return (
    <article className="book-card">
      <div style={{ display: 'flex', gap: 14 }}>
        <Link to={`/book/${book.id}`}>
          <BookCover book={book} width={88} height={128} />
        </Link>

        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
            <span className="badge badge-purple">{book.genre}</span>
            <button
              type="button"
              onClick={() => toggleBookFavorite(book.id)}
              aria-label={isFav ? `Remove ${book.title} from favorites` : `Favorite ${book.title}`}
              style={{
                color: isFav ? '#E11D48' : 'var(--text-secondary)',
                padding: 4,
              }}
            >
              <Heart size={17} fill={isFav ? '#E11D48' : 'none'} />
            </button>
          </div>

          <Link to={`/book/${book.id}`}>
            <h3 style={{ fontSize: '1rem', lineHeight: 1.25 }}>{book.title}</h3>
          </Link>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{book.author}</div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 2, fontSize: '0.78rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontWeight: 700, color: 'var(--gold)' }}>
              <Star size={14} fill="#F59E0B" color="#F59E0B" /> {book.rating}
            </span>
            <span className="badge badge-muted">{book.difficulty}</span>
            <span style={{ color: 'var(--text-secondary)' }}>{estimateReadingHours(book.pageCount)}</span>
          </div>
        </div>
      </div>

      <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
        {book.description}
      </p>

      <div
        style={{
          padding: '8px 10px',
          borderRadius: 10,
          background: 'var(--primary-soft)',
          fontSize: '0.79rem',
          color: 'var(--text-main)',
        }}
      >
        <strong style={{ color: 'var(--primary)' }}>Key Value:</strong> {book.learningBenefit}
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 4 }}>
        <button
          type="button"
          className={`btn btn-sm ${libEntry ? 'btn-soft' : 'btn-primary'}`}
          style={{ flex: 1 }}
          onClick={() => addBookToLibrary(book.id, 'Want to Read')}
        >
          {libEntry ? (
            <>
              <Check size={14} /> {libEntry.status}
            </>
          ) : (
            <>
              <BookmarkPlus size={14} /> Add to Library
            </>
          )}
        </button>
        <Link to={`/book/${book.id}`} className="btn btn-secondary btn-sm">
          Details
        </Link>
      </div>
    </article>
  );
}
