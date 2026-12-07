import { getTodayISO } from '../utils/dateUtils';
import { clampPercent } from '../utils/progressUtils';
import { getMetricsSnapshot } from './analyticsService';
import { getAllBooks } from './bookService';

export function evaluateChallengeProgress(challenge, state) {
  const metrics = getMetricsSnapshot(state);
  const allBooks = getAllBooks(state.customBooks || []);
  const bookMap = new Map(allBooks.map((b) => [b.id, b]));
  const target = Math.max(1, Number(challenge.target) || 1);

  let current = 0;

  switch (challenge.type) {
    case 'books_finished_month':
      current = metrics.finishedThisMonth;
      break;
    case 'streak_days':
      current = metrics.longestStreak;
      break;
    case 'distinct_genres':
      current = metrics.distinctGenresCount;
      break;
    case 'growth_book_finished': {
      const growthGenres = new Set(['Personal Development', 'Psychology', 'Productivity']);
      current = (state.library || []).filter(
        (e) => e.status === 'Finished' && growthGenres.has(bookMap.get(e.bookId)?.genre)
      ).length;
      break;
    }
    case 'pages_week':
      current = metrics.weekPages;
      break;
    case 'books_finished_total':
      current = metrics.finishedBooksCount;
      break;
    case 'notes_and_knowledge':
      current = metrics.journalCount + metrics.knowledgeCount;
      break;
    case 'total_minutes':
      current = metrics.totalMinutes;
      break;
    case 'custom_sessions':
      current = (state.readingSessions || []).filter(
        (s) => s.date >= (challenge.startDate || getTodayISO())
      ).length;
      break;
    default:
      current = metrics.finishedBooksCount;
  }

  const pct = clampPercent((current / target) * 100);
  return {
    current: Math.min(current, target),
    rawCurrent: current,
    target,
    pct,
    completed: current >= target,
  };
}
