import { addDaysISO, formatReadableDate, getTodayISO, getWeekDaysISO } from '../utils/dateUtils';
import { computeReadingStreaks } from '../utils/progressUtils';
import { getAllBooks } from './bookService';

export function getMetricsSnapshot(state) {
  const library = state.library || [];
  const sessions = state.readingSessions || [];
  const allBooks = getAllBooks(state.customBooks || []);
  const bookMap = new Map(allBooks.map((b) => [b.id, b]));

  const today = getTodayISO();
  const monthPrefix = today.slice(0, 7);
  const weekDays = new Set(getWeekDaysISO(today));

  const finishedBooks = library.filter((e) => e.status === 'Finished');
  const finishedThisMonth = finishedBooks.filter(
    (e) => typeof e.completionDate === 'string' && e.completionDate.startsWith(monthPrefix)
  ).length;

  const totalMinutes = sessions.reduce((s, r) => s + (Number(r.duration) || 0), 0);
  const totalPagesRead = sessions.reduce((s, r) => s + (Number(r.pagesRead) || 0), 0);
  const todayMinutes = sessions
    .filter((s) => s.date === today)
    .reduce((sum, s) => sum + (Number(s.duration) || 0), 0);
  const todayPages = sessions
    .filter((s) => s.date === today)
    .reduce((sum, s) => sum + (Number(s.pagesRead) || 0), 0);
  const weekPages = sessions
    .filter((s) => weekDays.has(s.date))
    .reduce((sum, s) => sum + (Number(s.pagesRead) || 0), 0);
  const weekMinutes = sessions
    .filter((s) => weekDays.has(s.date))
    .reduce((sum, s) => sum + (Number(s.duration) || 0), 0);

  const distinctGenres = new Set(
    library.map((e) => bookMap.get(e.bookId)?.genre).filter(Boolean)
  );

  const { currentStreak, longestStreak } = computeReadingStreaks(sessions);
  const completedGoalsCount = (state.gamification?.completedGoalIds || []).length;
  const completedChallengesCount = (state.gamification?.completedChallengeIds || []).length;
  const userReviewCount = (state.reviews || []).filter((r) => r.isUserReview).length;

  return {
    libraryCount: library.length,
    finishedBooksCount: finishedBooks.length,
    finishedThisMonth,
    sessionCount: sessions.length,
    totalMinutes,
    totalPagesRead,
    todayMinutes,
    todayPages,
    weekPages,
    weekMinutes,
    avgSessionMinutes: sessions.length > 0 ? Math.round(totalMinutes / sessions.length) : 0,
    distinctGenresCount: distinctGenres.size,
    currentStreak,
    longestStreak,
    knowledgeCount: (state.knowledgeCards || []).length,
    journalCount: (state.journalEntries || []).length,
    userReviewCount,
    completedGoalsCount,
    completedChallengesCount,
  };
}

export function getWeeklyReadingSeries(state) {
  const days = getWeekDaysISO(getTodayISO());
  const sessions = state.readingSessions || [];

  return days.map((iso) => {
    const daySessions = sessions.filter((s) => s.date === iso);
    return {
      date: iso,
      label: formatReadableDate(iso, { weekday: 'short' }),
      minutes: daySessions.reduce((sum, s) => sum + (Number(s.duration) || 0), 0),
      pages: daySessions.reduce((sum, s) => sum + (Number(s.pagesRead) || 0), 0),
      sessions: daySessions.length,
    };
  });
}

export function getFilteredAnalyticsSeries(state, timeframe = 'week') {
  const sessions = state.readingSessions || [];
  const today = getTodayISO();

  if (timeframe === 'week') {
    return getWeeklyReadingSeries(state);
  }

  const daysCount = timeframe === 'month' || timeframe === 'lastMonth' ? 30 : timeframe === 'year' ? 12 : 14;
  if (timeframe === 'year') {
    const yearPrefix = today.slice(0, 4);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((mName, idx) => {
      const mKey = `${yearPrefix}-${String(idx + 1).padStart(2, '0')}`;
      const list = sessions.filter((s) => typeof s.date === 'string' && s.date.startsWith(mKey));
      return {
        label: mName,
        minutes: list.reduce((sum, s) => sum + (Number(s.duration) || 0), 0),
        pages: list.reduce((sum, s) => sum + (Number(s.pagesRead) || 0), 0),
      };
    });
  }

  const offsetStart = timeframe === 'lastMonth' ? 59 : daysCount - 1;
  const offsetEnd = timeframe === 'lastMonth' ? 30 : 0;
  const rows = [];
  for (let i = offsetStart; i >= offsetEnd; i -= 1) {
    const iso = addDaysISO(today, -i);
    const list = sessions.filter((s) => s.date === iso);
    rows.push({
      label: formatReadableDate(iso, { month: 'short', day: 'numeric' }),
      minutes: list.reduce((sum, s) => sum + (Number(s.duration) || 0), 0),
      pages: list.reduce((sum, s) => sum + (Number(s.pagesRead) || 0), 0),
    });
  }
  return rows;
}

export function getGenreDistribution(state) {
  const allBooks = getAllBooks(state.customBooks || []);
  const bookMap = new Map(allBooks.map((b) => [b.id, b]));
  const counts = {};

  (state.library || []).forEach((entry) => {
    const genre = bookMap.get(entry.bookId)?.genre || 'General';
    counts[genre] = (counts[genre] || 0) + 1;
  });

  return Object.entries(counts)
    .map(([genre, count]) => ({ genre, count }))
    .sort((a, b) => b.count - a.count);
}

export function buildRuleBasedInsights(state) {
  const metrics = getMetricsSnapshot(state);
  const genreDist = getGenreDistribution(state);
  const insights = [];

  if (metrics.sessionCount === 0) {
    return [
      'Log your first reading session in Reading Tracker to unlock personalized pace and habit insights.',
    ];
  }

  if (genreDist.length > 0) {
    insights.push(`Your most explored genre in your library is ${genreDist[0].genre}.`);
  }

  if (metrics.weekMinutes > 0) {
    insights.push(
      `You have recorded ${metrics.weekMinutes} minutes and ${metrics.weekPages} pages of reading this week.`
    );
  }

  if (metrics.currentStreak >= 2) {
    insights.push(
      `You are on a ${metrics.currentStreak}-day reading streak! Consistency builds lasting habits.`
    );
  }

  const activeGoals = (state.goals || []).filter((g) => g.status !== 'Cancelled');
  if (activeGoals.length > 0) {
    insights.push(
      `You have completed ${metrics.completedGoalsCount} of ${activeGoals.length} active reading goals.`
    );
  }

  return insights;
}
