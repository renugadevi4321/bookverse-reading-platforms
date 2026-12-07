import { getTodayISO, getWeekDaysISO } from '../utils/dateUtils';
import { clampPercent } from '../utils/progressUtils';

export const GOAL_TYPES = [
  { type: 'Daily Reading Goal', defaultMetric: 'minutes_today', unit: 'mins' },
  { type: 'Weekly Reading Goal', defaultMetric: 'pages_week', unit: 'pages' },
  { type: 'Monthly Reading Goal', defaultMetric: 'minutes_range', unit: 'mins' },
  { type: 'Annual Book Goal', defaultMetric: 'books_range', unit: 'books' },
  { type: 'Pages Per Day Goal', defaultMetric: 'pages_today', unit: 'pages' },
  { type: 'Reading Minutes Goal', defaultMetric: 'minutes_range', unit: 'mins' },
  { type: 'Books Per Month Goal', defaultMetric: 'books_month', unit: 'books' },
];

export function getGoalUnit(goal) {
  const found = GOAL_TYPES.find((g) => g.type === goal.type);
  return found?.unit || 'units';
}

export function evaluateGoalProgress(goal, state) {
  const sessions = state.readingSessions || [];
  const library = state.library || [];
  const today = getTodayISO();
  const monthPrefix = today.slice(0, 7);
  const weekSet = new Set(getWeekDaysISO(today));
  const target = Math.max(1, Number(goal.target) || 1);

  let current = 0;

  if (goal.metric === 'minutes_today') {
    current = sessions
      .filter((s) => s.date === today)
      .reduce((sum, s) => sum + (Number(s.duration) || 0), 0);
  } else if (goal.metric === 'pages_today') {
    current = sessions
      .filter((s) => s.date === today)
      .reduce((sum, s) => sum + (Number(s.pagesRead) || 0), 0);
  } else if (goal.metric === 'pages_week') {
    current = sessions
      .filter((s) => weekSet.has(s.date))
      .reduce((sum, s) => sum + (Number(s.pagesRead) || 0), 0);
  } else if (goal.metric === 'books_month') {
    current = library.filter(
      (e) =>
        e.status === 'Finished' &&
        typeof e.completionDate === 'string' &&
        e.completionDate.startsWith(monthPrefix)
    ).length;
  } else if (goal.metric === 'books_range') {
    current = library.filter(
      (e) =>
        e.status === 'Finished' &&
        (!goal.startDate || (e.completionDate || '') >= goal.startDate) &&
        (!goal.endDate || (e.completionDate || '') <= goal.endDate)
    ).length;
  } else {
    current = sessions
      .filter(
        (s) =>
          (!goal.startDate || s.date >= goal.startDate) &&
          (!goal.endDate || s.date <= goal.endDate)
      )
      .reduce((sum, s) => sum + (Number(s.duration) || 0), 0);
  }

  const pct = clampPercent((current / target) * 100);
  const remaining = Math.max(0, target - current);
  const completed = current >= target;

  return { current, target, pct, remaining, completed };
}
