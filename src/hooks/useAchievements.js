import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { ACHIEVEMENT_CATALOG } from '../data/achievements';
import { getMetricsSnapshot } from '../services/analyticsService';
import { getReaderLevelInfo } from '../utils/progressUtils';

export function useAchievements() {
  const { state } = useApp();

  return useMemo(() => {
    const metrics = getMetricsSnapshot(state);
    const levelInfo = getReaderLevelInfo(state.gamification?.xp || 0);
    const items = ACHIEVEMENT_CATALOG.map((def) => {
      const record = state.achievements?.[def.id];
      const current = Math.min(def.target, def.measure(metrics));
      return {
        ...def,
        current,
        unlocked: Boolean(record?.unlocked),
        unlockedAt: record?.unlockedAt || null,
      };
    });
    return {
      items,
      unlockedCount: items.filter((i) => i.unlocked).length,
      totalCount: items.length,
      levelInfo,
      metrics,
    };
  }, [state]);
}
