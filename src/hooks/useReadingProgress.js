import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { getBookById } from '../services/bookService';
import { calculateBookPercentage } from '../utils/progressUtils';

export function useReadingProgress(bookId) {
  const { state, updateLibraryEntry } = useApp();

  return useMemo(() => {
    const book = getBookById(bookId, state.customBooks);
    const entry = (state.library || []).find((l) => l.bookId === bookId) || null;
    const totalPages = book?.pageCount || 250;
    const currentPage = entry?.currentPage || 0;
    const percentage = calculateBookPercentage(currentPage, totalPages);
    const remainingPages = Math.max(0, totalPages - currentPage);

    return {
      book,
      entry,
      totalPages,
      currentPage,
      percentage,
      remainingPages,
      updateProgressPage: (page) => {
        if (!entry) return;
        updateLibraryEntry(entry.id, { currentPage: page });
      },
    };
  }, [bookId, state.customBooks, state.library, updateLibraryEntry]);
}
