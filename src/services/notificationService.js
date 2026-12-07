import { getTodayISO } from '../utils/dateUtils';
import { getMetricsSnapshot } from './analyticsService';
import { evaluateGoalProgress } from './goalService';

export function buildInAppNotifications(state) {
  const items = [];
  const today = getTodayISO();
  const prefs = state.settings?.notifications || {};
  const readSet = new Set(state.notifications?.readIds || []);
  const dismissedSet = new Set(state.notifications?.dismissedIds || []);
  const metrics = getMetricsSnapshot(state);

  // Daily reading reminder if nothing logged today
  if (prefs.dailyReminder !== false && metrics.todayMinutes === 0) {
    items.push({
      id: `notif-daily-read-${today}`,
      type: 'reminder',
      title: 'Daily Reading Reminder',
      message: `Your preferred reading time is ${
        state.settings?.preferredReadingTime || '20:30'
      }. Ready for a quick 15-minute chapter?`,
      route: '/reading-tracker',
    });
  }

  // Reading streak milestone
  if (metrics.currentStreak >= 3) {
    items.push({
      id: `notif-streak-${metrics.currentStreak}`,
      type: 'streak',
      title: `${metrics.currentStreak}-Day Reading Streak!`,
      message: 'Consistent small sessions build lasting reading momentum.',
      route: '/dashboard',
    });
  }

  // Knowledge cards due for review
  if (prefs.knowledgeReview !== false) {
    const dueCards = (state.knowledgeCards || []).filter(
      (c) => c.applicationStatus !== 'Applied' && c.reviewDate && c.reviewDate <= today
    );
    if (dueCards.length > 0) {
      items.push({
        id: `notif-kv-review-${today}-${dueCards.length}`,
        type: 'knowledge',
        title: `${dueCards.length} Knowledge Card${dueCards.length > 1 ? 's' : ''} to Revisit`,
        message: `"${dueCards[0].title}" is ready for review in your Knowledge Vault.`,
        route: '/knowledge',
      });
    }
  }

  // Active goal nearing completion
  if (prefs.goals !== false) {
    (state.goals || []).forEach((goal) => {
      if (goal.status !== 'Active') return;
      const evalRes = evaluateGoalProgress(goal, state);
      if (evalRes.completed) {
        items.push({
          id: `notif-goal-done-${goal.id}`,
          type: 'goal',
          title: `Goal Achieved: ${goal.title}`,
          message: 'Visit Reading Goals to celebrate your milestone.',
          route: '/goals',
        });
      }
    });
  }

  return items
    .filter((n) => !dismissedSet.has(n.id))
    .map((n) => ({ ...n, read: readSet.has(n.id), date: today }));
}
