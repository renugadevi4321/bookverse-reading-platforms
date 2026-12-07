import { BOOK_CATALOG } from '../data/books';

export function getAllBooks(customBooks = []) {
  return [...customBooks, ...BOOK_CATALOG];
}

export function getBookById(bookId, customBooks = []) {
  return getAllBooks(customBooks).find((b) => b.id === bookId) || null;
}

export function getBookLengthCategory(pageCount) {
  const pages = Number(pageCount) || 250;
  if (pages <= 220) return 'Short';
  if (pages <= 350) return 'Medium';
  return 'Long';
}

export function filterAndSortCatalog(books, filters = {}) {
  const {
    search = '',
    genre = 'all',
    difficulty = 'all',
    length = 'all',
    minRating = 0,
    purpose = 'all',
    collection = 'all',
    sortBy = 'popular',
  } = filters;

  const q = search.trim().toLowerCase();

  const filtered = books.filter((b) => {
    if (genre !== 'all' && b.genre !== genre) return false;
    if (difficulty !== 'all' && b.difficulty !== difficulty) return false;
    if (length !== 'all' && getBookLengthCategory(b.pageCount) !== length) return false;
    if ((Number(b.rating) || 0) < Number(minRating)) return false;
    if (purpose !== 'all' && b.readingPurpose !== purpose) return false;
    if (collection !== 'all' && !(b.collectionTags || []).includes(collection)) return false;
    if (q) {
      const hay = `${b.title} ${b.author} ${b.genre} ${b.description} ${b.learningBenefit} ${(
        b.tags || []
      ).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
    if (sortBy === 'recent') return (b.year || 0) - (a.year || 0);
    if (sortBy === 'az') return a.title.localeCompare(b.title);
    if (sortBy === 'shortest') return (a.pageCount || 999) - (b.pageCount || 999);
    return (b.reviewCount || 0) - (a.reviewCount || 0);
  });
}

export function getRecommendedBooks(state, limit = 4) {
  const interests = new Set([
    ...(state.user?.interests || []),
    ...(state.user?.preferredGenres || []),
  ]);
  const inLibraryIds = new Set((state.library || []).map((l) => l.bookId));
  const all = getAllBooks(state.customBooks);

  const scored = all
    .filter((b) => !inLibraryIds.has(b.id))
    .map((b) => ({
      book: b,
      score: (interests.has(b.genre) ? 3 : 0) + (b.rating || 0),
    }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.book);

  return (scored.length > 0 ? scored : all).slice(0, limit);
}

export function getRelatedBooks(book, customBooks = [], limit = 3) {
  if (!book) return [];
  const all = getAllBooks(customBooks).filter((b) => b.id !== book.id);
  return all
    .sort((a, b) => {
      const aMatch = a.genre === book.genre ? 2 : 0;
      const bMatch = b.genre === book.genre ? 2 : 0;
      return bMatch + (b.rating || 0) - (aMatch + (a.rating || 0));
    })
    .slice(0, limit);
}
