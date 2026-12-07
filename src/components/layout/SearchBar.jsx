import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  Feather,
  History,
  Lightbulb,
  MessageSquare,
  Search,
  Star,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GENRES } from '../../data/genres';
import { getAllBooks } from '../../services/bookService';

const SUGGESTED_TOPICS = ['Habits', 'Psychology', 'Focus', 'Finance', 'Fiction'];

export default function SearchBar() {
  const { state, recordRecentSearch } = useApp();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const items = [];
    const allBooks = getAllBooks(state.customBooks);

    allBooks.forEach((b) => {
      if (`${b.title} ${b.author} ${b.genre} ${(b.tags || []).join(' ')}`.toLowerCase().includes(q)) {
        items.push({
          id: `book-${b.id}`,
          title: b.title,
          subtitle: `${b.author} • ${b.genre}`,
          category: 'Book',
          badge: 'badge-purple',
          Icon: BookOpen,
          route: `/book/${b.id}`,
        });
      }
    });

    GENRES.forEach((g) => {
      if (g.label.toLowerCase().includes(q)) {
        items.push({
          id: `genre-${g.id}`,
          title: g.label,
          subtitle: g.tagline,
          category: 'Genre',
          badge: 'badge-blue',
          Icon: Compass,
          route: `/explore?genre=${encodeURIComponent(g.id)}`,
        });
      }
    });

    (state.journalEntries || []).forEach((j) => {
      if (`${j.title} ${j.content} ${j.category}`.toLowerCase().includes(q)) {
        items.push({
          id: `jrn-${j.id}`,
          title: j.title,
          subtitle: j.category,
          category: 'Journal',
          badge: 'badge-gold',
          Icon: Feather,
          route: '/journal',
        });
      }
    });

    (state.knowledgeCards || []).forEach((k) => {
      if (`${k.title} ${k.idea} ${k.topic}`.toLowerCase().includes(q)) {
        items.push({
          id: `kv-${k.id}`,
          title: k.title,
          subtitle: `${k.topic} • ${k.applicationStatus}`,
          category: 'Knowledge',
          badge: 'badge-green',
          Icon: Lightbulb,
          route: '/knowledge',
        });
      }
    });

    (state.reviews || []).forEach((r) => {
      if (`${r.title} ${r.content}`.toLowerCase().includes(q)) {
        items.push({
          id: `rev-${r.id}`,
          title: r.title,
          subtitle: `Review (${r.rating}/5)`,
          category: 'Review',
          badge: 'badge-orange',
          Icon: Star,
          route: '/reviews',
        });
      }
    });

    (state.communityPosts || []).forEach((p) => {
      if (`${p.content} ${p.authorName} ${p.category}`.toLowerCase().includes(q)) {
        items.push({
          id: `post-${p.id}`,
          title: p.content.slice(0, 56) + (p.content.length > 56 ? '…' : ''),
          subtitle: `${p.authorName} • ${p.category}`,
          category: 'Community',
          badge: 'badge-blue',
          Icon: MessageSquare,
          route: '/community',
        });
      }
    });

    return items.slice(0, 12);
  }, [query, state]);

  const pickResult = (route, searchTerm) => {
    if (searchTerm) recordRecentSearch(searchTerm);
    setOpen(false);
    setQuery('');
    navigate(route);
  };

  return (
    <div className="search-wrapper" ref={wrapRef}>
      <div className="search-input-box">
        <Search size={17} style={{ color: 'var(--text-secondary)', flexShrink: 0 }} />
        <input
          type="search"
          className="search-input"
          placeholder="Search books, authors, genres, notes, knowledge..."
          aria-label="Global BookVerse search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            style={{ color: 'var(--text-secondary)', display: 'flex' }}
          >
            <X size={15} />
          </button>
        )}
      </div>

      {open && (
        <div className="search-dropdown" role="listbox" aria-label="Search suggestions and results">
          {query.trim().length === 0 ? (
            <div style={{ padding: 8 }}>
              {(state.recentSearches || []).length > 0 && (
                <div style={{ marginBottom: 10 }}>
                  <div style={{ fontSize: '0.73rem', fontWeight: 700, color: 'var(--text-secondary)', padding: '4px 6px' }}>
                    RECENT SEARCHES
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                    {state.recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        className="filter-tab"
                        style={{ padding: '4px 10px', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                        onClick={() => setQuery(term)}
                      >
                        <History size={12} /> {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div style={{ fontSize: '0.73rem', fontWeight: 700, color: 'var(--text-secondary)', padding: '4px 6px' }}>
                  SUGGESTED TOPICS
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                  {SUGGESTED_TOPICS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className="filter-tab"
                      style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                      onClick={() => setQuery(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : results.length === 0 ? (
            <div style={{ padding: '18px 12px', textAlign: 'center', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              No results found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((r) => {
              const Icon = r.Icon;
              return (
                <button
                  key={r.id}
                  type="button"
                  className="dropdown-item"
                  onClick={() => pickResult(r.route, query)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <Icon size={16} color="var(--primary)" style={{ flexShrink: 0 }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.86rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {r.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{r.subtitle}</div>
                    </div>
                  </div>
                  <span className={`badge ${r.badge}`}>{r.category}</span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
