import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, RotateCcw, Search, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DISCOVERY_COLLECTIONS } from '../data/books';
import { GENRES } from '../data/genres';
import { filterAndSortCatalog, getAllBooks } from '../services/bookService';
import BookCard from '../components/books/BookCard';
import EmptyState from '../components/common/EmptyState';
import Footer from '../components/layout/Footer';
import PublicHeader from '../components/layout/PublicHeader';

export default function ExplorePage({ isPublicView = false }) {
  const { state } = useApp();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [length, setLength] = useState('all');
  const [minRating, setMinRating] = useState(0);
  const [collection, setCollection] = useState('all');
  const [sortBy, setSortBy] = useState('popular');

  useEffect(() => {
    const g = searchParams.get('genre');
    if (g) setGenre(g);
  }, [searchParams]);

  const allBooks = useMemo(() => getAllBooks(state.customBooks), [state.customBooks]);

  const filteredBooks = useMemo(
    () =>
      filterAndSortCatalog(allBooks, {
        search,
        genre,
        difficulty,
        length,
        minRating,
        collection,
        sortBy,
      }),
    [allBooks, search, genre, difficulty, length, minRating, collection, sortBy]
  );

  const resetFilters = () => {
    setSearch('');
    setGenre('all');
    setDifficulty('all');
    setLength('all');
    setMinRating(0);
    setCollection('all');
    setSortBy('popular');
  };

  const innerContent = (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Discover Your Next Favorite Book</h1>
          <p className="page-subtitle">
            Find books that inspire, teach, entertain, and transform your perspective.
          </p>
        </div>
      </div>

      {/* Search & Filter Panel */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-input-box" style={{ flex: 1, minWidth: 240 }}>
            <Search size={17} color="var(--text-secondary)" />
            <input
              type="search"
              className="search-input"
              placeholder="Search by title, author, genre, keyword, or learning purpose..."
              aria-label="Search book catalog"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="form-control"
            style={{ width: 'auto' }}
            aria-label="Filter by difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="all">All Difficulties</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select
            className="form-control"
            style={{ width: 'auto' }}
            aria-label="Filter by book length"
            value={length}
            onChange={(e) => setLength(e.target.value)}
          >
            <option value="all">Any Length</option>
            <option value="Short">Short (&le;220p)</option>
            <option value="Medium">Medium (221–350p)</option>
            <option value="Long">Detailed (350p+)</option>
          </select>

          <select
            className="form-control"
            style={{ width: 'auto' }}
            aria-label="Minimum rating"
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
          >
            <option value={0}>Any Rating</option>
            <option value={4.5}>4.5+ Stars</option>
            <option value={4.7}>4.7+ Stars</option>
          </select>

          <select
            className="form-control"
            style={{ width: 'auto' }}
            aria-label="Sort books"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="popular">Sort: Popular</option>
            <option value="rating">Sort: Highest Rated</option>
            <option value="recent">Sort: Most Recent</option>
            <option value="az">Sort: A–Z</option>
            <option value="shortest">Sort: Shortest Books</option>
          </select>

          <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
            <RotateCcw size={14} /> Reset
          </button>
        </div>

        {/* Discovery Collections */}
        <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
            <Sparkles size={14} color="var(--primary)" /> CURATED DISCOVERY COLLECTIONS
          </div>
          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`filter-tab ${collection === 'all' ? 'active' : ''}`}
              style={{ padding: '5px 11px', fontSize: '0.78rem' }}
              onClick={() => setCollection('all')}
            >
              All Collections
            </button>
            {DISCOVERY_COLLECTIONS.map((col) => (
              <button
                key={col}
                type="button"
                className={`filter-tab ${collection === col ? 'active' : ''}`}
                style={{ padding: '5px 11px', fontSize: '0.78rem' }}
                onClick={() => setCollection(col)}
              >
                {col}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Genre Navigation Cards */}
      <div style={{ marginBottom: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <h2 style={{ fontSize: '1.08rem' }}>Browse by Genre</h2>
          {genre !== 'all' && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setGenre('all')}>
              Show All Genres
            </button>
          )}
        </div>
        <div style={{ display: 'flex', gap: 9, overflowX: 'auto', paddingBottom: 6 }}>
          <button
            type="button"
            className={`filter-tab ${genre === 'all' ? 'active' : ''}`}
            onClick={() => setGenre('all')}
            style={{ flexShrink: 0 }}
          >
            All Genres
          </button>
          {GENRES.map((g) => (
            <button
              key={g.id}
              type="button"
              className={`filter-tab ${genre === g.id ? 'active' : ''}`}
              onClick={() => setGenre(g.id)}
              style={{ flexShrink: 0 }}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div style={{ marginBottom: 12, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
        Showing <strong>{filteredBooks.length}</strong> book{filteredBooks.length === 1 ? '' : 's'}
      </div>

      {filteredBooks.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No books match your filters"
          description="Try broadening your search terms or resetting your genre and difficulty filters."
          actionLabel="Reset All Filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="cards-grid-3">
          {filteredBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );

  if (isPublicView) {
    return (
      <div>
        <PublicHeader />
        <div className="public-container" style={{ padding: '32px 24px' }}>
          {innerContent}
        </div>
        <Footer />
      </div>
    );
  }

  return innerContent;
}
