import { READER_LEVELS } from '../data/achievements';
import { addDaysISO, getTodayISO } from './dateUtils';

export function clampPercent(val) {
  return Math.max(0, Math.min(100, Math.round(Number(val) || 0)));
}

export function calculateBookPercentage(currentPage, pageCount) {
  const total = Math.max(1, Number(pageCount) || 1);
  const cur = Math.max(0, Math.min(total, Number(currentPage) || 0));
  return clampPercent((cur / total) * 100);
}

export function computeReadingStreaks(readingSessions = []) {
  const uniqueDates = Array.from(
    new Set(readingSessions.map((s) => s.date).filter(Boolean))
  ).sort();

  if (uniqueDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  let longest = 1;
  let run = 1;
  for (let i = 1; i < uniqueDates.length; i += 1) {
    if (addDaysISO(uniqueDates[i - 1], 1) === uniqueDates[i]) {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  const dateSet = new Set(uniqueDates);
  const today = getTodayISO();
  const yesterday = addDaysISO(today, -1);
  let anchor = dateSet.has(today) ? today : dateSet.has(yesterday) ? yesterday : null;
  let current = 0;
  while (anchor && dateSet.has(anchor)) {
    current += 1;
    anchor = addDaysISO(anchor, -1);
  }

  return { currentStreak: current, longestStreak: Math.max(longest, current) };
}

export function getReaderLevelInfo(xp = 0) {
  const safeXP = Math.max(0, Number(xp) || 0);
  let current = READER_LEVELS[0];
  for (const lvl of READER_LEVELS) {
    if (safeXP >= lvl.minXP) current = lvl;
  }
  const next = READER_LEVELS.find((l) => l.level === current.level + 1) || null;
  let progressPct = 100;
  if (next) {
    const span = next.minXP - current.minXP;
    progressPct = clampPercent(((safeXP - current.minXP) / span) * 100);
  }
  return {
    xp: safeXP,
    current,
    next,
    progressPct,
    xpToNext: next ? Math.max(0, next.minXP - safeXP) : 0,
  };
}
