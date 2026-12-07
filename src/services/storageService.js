import { createEmptyReaderState, createInitialDemoState } from '../data/demoData';

export const STORAGE_KEY = 'bookverse_app_state_v1';
export const TIMER_STORAGE_KEY = 'bookverse_active_timer_v1';

export function generateId(prefix = 'bv') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function normalizeBookVerseState(parsed) {
  const fallback = createEmptyReaderState();
  return {
    ...fallback,
    ...parsed,
    version: 1,
    isAuthenticated: parsed.isAuthenticated !== undefined ? Boolean(parsed.isAuthenticated) : true,
    onboardingCompleted:
      parsed.onboardingCompleted !== undefined ? Boolean(parsed.onboardingCompleted) : true,
    user: {
      ...fallback.user,
      ...(parsed.user && typeof parsed.user === 'object' ? parsed.user : {}),
      interests: Array.isArray(parsed.user?.interests) ? parsed.user.interests : fallback.user.interests,
      preferredGenres: Array.isArray(parsed.user?.preferredGenres)
        ? parsed.user.preferredGenres
        : fallback.user.preferredGenres,
    },
    settings: {
      ...fallback.settings,
      ...(parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {}),
      notifications: {
        ...fallback.settings.notifications,
        ...(parsed.settings?.notifications || {}),
      },
    },
    gamification: {
      ...fallback.gamification,
      ...(parsed.gamification || {}),
      xp: Math.max(0, Number(parsed.gamification?.xp) || 0),
      completedGoalIds: Array.isArray(parsed.gamification?.completedGoalIds)
        ? parsed.gamification.completedGoalIds
        : [],
      completedChallengeIds: Array.isArray(parsed.gamification?.completedChallengeIds)
        ? parsed.gamification.completedChallengeIds
        : [],
    },
    customBooks: Array.isArray(parsed.customBooks) ? parsed.customBooks : [],
    library: Array.isArray(parsed.library) ? parsed.library : [],
    readingSessions: Array.isArray(parsed.readingSessions) ? parsed.readingSessions : [],
    goals: Array.isArray(parsed.goals) ? parsed.goals : [],
    challenges:
      Array.isArray(parsed.challenges) && parsed.challenges.length > 0
        ? parsed.challenges
        : fallback.challenges,
    journalEntries: Array.isArray(parsed.journalEntries) ? parsed.journalEntries : [],
    knowledgeCards: Array.isArray(parsed.knowledgeCards) ? parsed.knowledgeCards : [],
    reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
    communityPosts: Array.isArray(parsed.communityPosts) ? parsed.communityPosts : [],
    achievements: parsed.achievements && typeof parsed.achievements === 'object' ? parsed.achievements : {},
    notifications: {
      readIds: Array.isArray(parsed.notifications?.readIds) ? parsed.notifications.readIds : [],
      dismissedIds: Array.isArray(parsed.notifications?.dismissedIds)
        ? parsed.notifications.dismissedIds
        : [],
    },
    aiChatHistory:
      Array.isArray(parsed.aiChatHistory) && parsed.aiChatHistory.length > 0
        ? parsed.aiChatHistory
        : fallback.aiChatHistory,
    recentSearches: Array.isArray(parsed.recentSearches) ? parsed.recentSearches : [],
  };
}

export function loadBookVerseState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const demo = createInitialDemoState();
      saveBookVerseState(demo);
      return demo;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      const demo = createInitialDemoState();
      saveBookVerseState(demo);
      return demo;
    }
    return normalizeBookVerseState(parsed);
  } catch (err) {
    console.warn('BookVerse: Failed to parse localStorage, loading demo state.', err);
    return createInitialDemoState();
  }
}

export function saveBookVerseState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (err) {
    console.error('BookVerse: Failed to save localStorage.', err);
    return false;
  }
}

export function validateImportedBackup(candidate) {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
    return { valid: false, error: 'Backup file must contain a valid JSON object.' };
  }
  const expectedKeys = ['library', 'readingSessions', 'goals', 'journalEntries', 'knowledgeCards'];
  const matches = expectedKeys.some((k) => Array.isArray(candidate[k])) || Boolean(candidate.user);
  if (!matches) {
    return { valid: false, error: 'JSON file does not match BookVerse backup format.' };
  }
  return { valid: true, data: normalizeBookVerseState(candidate) };
}
