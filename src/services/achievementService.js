import { ACHIEVEMENT_CATALOG } from '../data/achievements';
import { getMetricsSnapshot } from './analyticsService';

export function evaluateAllAchievements(state) {
  const metrics = getMetricsSnapshot(state);
  const prevMap = state.achievements || {};
  const nextMap = { ...prevMap };
  const newlyUnlocked = [];
  const nowISO = new Date().toISOString();

  ACHIEVEMENT_CATALOG.forEach((def) => {
    const val = def.measure(metrics);
    if (val >= def.target && !nextMap[def.id]?.unlocked) {
      nextMap[def.id] = {
        unlocked: true,
        unlockedAt: nowISO,
      };
      newlyUnlocked.push(def);
    }
  });

  return { nextAchievements: nextMap, newlyUnlocked, metrics };
}
