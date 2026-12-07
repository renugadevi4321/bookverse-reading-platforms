import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { XP_RULES } from '../data/achievements';
import { createEmptyReaderState, createInitialDemoState } from '../data/demoData';
import { evaluateAllAchievements } from '../services/achievementService';
import { getBookById } from '../services/bookService';
import { evaluateChallengeProgress } from '../services/challengeService';
import { evaluateGoalProgress } from '../services/goalService';
import { buildInAppNotifications } from '../services/notificationService';
import {
  generateId,
  loadBookVerseState,
  saveBookVerseState,
} from '../services/storageService';
import { getTodayISO } from '../utils/dateUtils';
import { calculateBookPercentage } from '../utils/progressUtils';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(() => loadBookVerseState());
  const [toasts, setToasts] = useState([]);
  const [celebration, setCelebration] = useState(null); // { type, title, subtitle, badge }

  const addToast = useCallback((message, type = 'success', title = '') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, message, type, title }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    saveBookVerseState(state);
  }, [state]);

  const commitState = useCallback(
    (producer) => {
      let unlockedAchievement = null;
      let completedChallengeTitle = null;
      let completedGoalTitle = null;

      setState((prev) => {
        let draft = producer(prev);

        // Check active goals for newly reached completions
        const doneGoalIds = new Set(draft.gamification?.completedGoalIds || []);
        let bonusXP = 0;
        (draft.goals || []).forEach((goal) => {
          if (goal.status === 'Active' && !doneGoalIds.has(goal.id)) {
            const evalRes = evaluateGoalProgress(goal, draft);
            if (evalRes.completed) {
              doneGoalIds.add(goal.id);
              bonusXP += XP_RULES.COMPLETE_GOAL;
              completedGoalTitle = goal.title;
            }
          }
        });

        // Check joined challenges for newly reached completions
        const doneChalIds = new Set(draft.gamification?.completedChallengeIds || []);
        (draft.challenges || []).forEach((ch) => {
          if (ch.joined && !doneChalIds.has(ch.id)) {
            const chRes = evaluateChallengeProgress(ch, draft);
            if (chRes.completed) {
              doneChalIds.add(ch.id);
              bonusXP += Number(ch.rewardXP) || XP_RULES.FINISH_CHALLENGE;
              completedChallengeTitle = ch.title;
            }
          }
        });

        draft = {
          ...draft,
          gamification: {
            ...draft.gamification,
            xp: (draft.gamification?.xp || 0) + bonusXP,
            completedGoalIds: Array.from(doneGoalIds),
            completedChallengeIds: Array.from(doneChalIds),
          },
        };

        const { nextAchievements, newlyUnlocked } = evaluateAllAchievements(draft);
        if (newlyUnlocked.length > 0) {
          unlockedAchievement = newlyUnlocked[0];
        }

        return {
          ...draft,
          achievements: nextAchievements,
        };
      });

      setTimeout(() => {
        if (unlockedAchievement) {
          setCelebration({
            type: 'achievement',
            title: `Achievement Unlocked: ${unlockedAchievement.name}!`,
            subtitle: unlockedAchievement.description,
          });
        } else if (completedChallengeTitle) {
          setCelebration({
            type: 'challenge',
            title: `Challenge Completed!`,
            subtitle: `You completed "${completedChallengeTitle}" and earned +40 XP!`,
          });
        } else if (completedGoalTitle) {
          addToast(`Goal achieved: "${completedGoalTitle}"! +25 XP earned.`, 'success', 'Goal Completed');
        }
      }, 80);
    },
    [addToast]
  );

  // Auth / Onboarding (Frontend Demo Session)
  const signUpOrLoginDemo = useCallback(
    ({ name, email, goToOnboarding = false }) => {
      commitState((prev) => ({
        ...prev,
        isAuthenticated: true,
        onboardingCompleted: goToOnboarding ? false : prev.onboardingCompleted,
        user: {
          ...prev.user,
          name: name?.trim() || prev.user.name,
          email: email || prev.user.email || '',
        },
      }));
      addToast(`Welcome to BookVerse, ${name?.trim() || 'Reader'}!`, 'success');
    },
    [commitState, addToast]
  );

  const logoutDemo = useCallback(() => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    addToast('Signed out of local demo session.', 'info');
  }, [addToast]);

  const completeOnboarding = useCallback(
    (onboardingPayload) => {
      commitState((prev) => ({
        ...prev,
        isAuthenticated: true,
        onboardingCompleted: true,
        user: {
          ...prev.user,
          name: onboardingPayload.name?.trim() || prev.user.name,
          avatar: onboardingPayload.avatar || prev.user.avatar,
          interests: onboardingPayload.interests || prev.user.interests,
          preferredGenres: onboardingPayload.preferredGenres || prev.user.preferredGenres,
          experienceLevel: onboardingPayload.experienceLevel || prev.user.experienceLevel,
          bookLengthPref: onboardingPayload.bookLengthPref || prev.user.bookLengthPref,
          readingPurpose: onboardingPayload.readingPurpose || prev.user.readingPurpose,
        },
        settings: {
          ...prev.settings,
          dailyMinutesGoal: Number(onboardingPayload.dailyMinutesGoal) || prev.settings.dailyMinutesGoal,
          dailyPagesGoal: Number(onboardingPayload.dailyPagesGoal) || prev.settings.dailyPagesGoal,
          weeklySessionsGoal:
            Number(onboardingPayload.weeklySessionsGoal) || prev.settings.weeklySessionsGoal,
          monthlyBooksGoal: Number(onboardingPayload.monthlyBooksGoal) || prev.settings.monthlyBooksGoal,
          preferredDurationMinutes:
            Number(onboardingPayload.preferredDurationMinutes) ||
            prev.settings.preferredDurationMinutes,
        },
      }));
      addToast('Your personalized BookVerse experience is ready!', 'success');
    },
    [commitState, addToast]
  );

  // Library & Books
  const addCustomBook = useCallback(
    (bookInput) => {
      const bookId = generateId('bk');
      const newBook = {
        id: bookId,
        title: bookInput.title.trim(),
        author: bookInput.author.trim(),
        genre: bookInput.genre,
        year: new Date().getFullYear(),
        pageCount: Math.max(1, Number(bookInput.pageCount) || 200),
        difficulty: 'Beginner',
        rating: 4.5,
        reviewCount: 0,
        readingPurpose: 'Personal Library',
        collectionTags: [],
        gradient: ['#7C3AED', '#4338CA'],
        coverUrl: bookInput.coverUrl || '',
        learningBenefit: bookInput.notes || 'Personal reading addition.',
        description: bookInput.description?.trim() || 'Added manually to your personal library.',
        themes: [bookInput.genre],
        whoWillEnjoy: 'Your personal reading collection.',
        tags: [bookInput.genre.toLowerCase()],
      };

      const currentPage = Math.max(
        0,
        Math.min(newBook.pageCount, Number(bookInput.currentPage) || 0)
      );
      const isFinished = bookInput.status === 'Finished';
      const today = getTodayISO();

      commitState((prev) => {
        const isFirst = !prev.gamification?.firstBookBonusClaimed;
        const bonus = (isFirst ? XP_RULES.ADD_FIRST_BOOK : 0) + (isFinished ? XP_RULES.FINISH_BOOK : 0);
        const entry = {
          id: generateId('lib'),
          bookId,
          status: bookInput.status || 'Want to Read',
          currentPage: isFinished ? newBook.pageCount : currentPage,
          chaptersCompleted: 0,
          progress: isFinished ? 100 : calculateBookPercentage(currentPage, newBook.pageCount),
          dateAdded: today,
          startDate: bookInput.status === 'Currently Reading' ? today : null,
          lastReadDate: currentPage > 0 ? today : null,
          completionDate: isFinished ? today : null,
          personalRating: 0,
          favorite: false,
          notes: bookInput.notes || '',
          finishRewardClaimed: isFinished,
        };
        return {
          ...prev,
          customBooks: [newBook, ...prev.customBooks],
          library: [entry, ...prev.library],
          gamification: {
            ...prev.gamification,
            xp: prev.gamification.xp + bonus,
            firstBookBonusClaimed: true,
          },
        };
      });

      addToast(`"${newBook.title}" added to My Library!`, 'success');
      return newBook;
    },
    [commitState, addToast]
  );

  const addBookToLibrary = useCallback(
    (bookId, status = 'Want to Read') => {
      let alreadyInLibrary = false;
      commitState((prev) => {
        const existing = prev.library.find((l) => l.bookId === bookId);
        if (existing) {
          alreadyInLibrary = true;
          return {
            ...prev,
            library: prev.library.map((l) =>
              l.bookId === bookId
                ? {
                    ...l,
                    status,
                    startDate: l.startDate || (status === 'Currently Reading' ? getTodayISO() : null),
                  }
                : l
            ),
          };
        }
        const today = getTodayISO();
        const isFirst = !prev.gamification?.firstBookBonusClaimed;
        const entry = {
          id: generateId('lib'),
          bookId,
          status,
          currentPage: 0,
          chaptersCompleted: 0,
          progress: 0,
          dateAdded: today,
          startDate: status === 'Currently Reading' ? today : null,
          lastReadDate: null,
          completionDate: null,
          personalRating: 0,
          favorite: false,
          notes: '',
          finishRewardClaimed: false,
        };
        return {
          ...prev,
          library: [entry, ...prev.library],
          gamification: {
            ...prev.gamification,
            xp: prev.gamification.xp + (isFirst ? XP_RULES.ADD_FIRST_BOOK : 0),
            firstBookBonusClaimed: true,
          },
        };
      });
      addToast(
        alreadyInLibrary ? `Updated status to "${status}".` : `Added to My Library (${status})!`,
        'success'
      );
    },
    [commitState, addToast]
  );

  const updateLibraryEntry = useCallback(
    (entryId, updates) => {
      let earnedFinishXP = 0;
      commitState((prev) => {
        const nextLib = prev.library.map((entry) => {
          if (entry.id !== entryId) return entry;
          const book = getBookById(entry.bookId, prev.customBooks);
          const totalPages = book?.pageCount || 250;
          const nextStatus = updates.status ?? entry.status;
          const nextPage =
            updates.currentPage !== undefined
              ? Math.max(0, Math.min(totalPages, Number(updates.currentPage) || 0))
              : nextStatus === 'Finished'
              ? totalPages
              : entry.currentPage;

          const becameFinished = nextStatus === 'Finished' && !entry.finishRewardClaimed;
          if (becameFinished) earnedFinishXP = XP_RULES.FINISH_BOOK;

          return {
            ...entry,
            ...updates,
            status: nextStatus,
            currentPage: nextPage,
            progress:
              nextStatus === 'Finished' ? 100 : calculateBookPercentage(nextPage, totalPages),
            lastReadDate:
              updates.currentPage !== undefined ? getTodayISO() : entry.lastReadDate,
            startDate:
              entry.startDate || (nextStatus === 'Currently Reading' ? getTodayISO() : null),
            completionDate:
              nextStatus === 'Finished' ? entry.completionDate || getTodayISO() : null,
            finishRewardClaimed: entry.finishRewardClaimed || nextStatus === 'Finished',
          };
        });
        return {
          ...prev,
          library: nextLib,
          gamification: {
            ...prev.gamification,
            xp: prev.gamification.xp + earnedFinishXP,
          },
        };
      });
      if (earnedFinishXP > 0) {
        addToast(`Book finished! +${earnedFinishXP} XP earned!`, 'success', 'Milestone');
      } else {
        addToast('Library updated.', 'success');
      }
    },
    [commitState, addToast]
  );

  const toggleBookFavorite = useCallback(
    (bookId) => {
      commitState((prev) => {
        const existing = prev.library.find((l) => l.bookId === bookId);
        if (!existing) {
          const today = getTodayISO();
          const entry = {
            id: generateId('lib'),
            bookId,
            status: 'Want to Read',
            currentPage: 0,
            chaptersCompleted: 0,
            progress: 0,
            dateAdded: today,
            startDate: null,
            lastReadDate: null,
            completionDate: null,
            personalRating: 0,
            favorite: true,
            notes: '',
            finishRewardClaimed: false,
          };
          return { ...prev, library: [entry, ...prev.library] };
        }
        return {
          ...prev,
          library: prev.library.map((l) =>
            l.bookId === bookId ? { ...l, favorite: !l.favorite } : l
          ),
        };
      });
    },
    [commitState]
  );

  const removeLibraryEntry = useCallback(
    (entryId) => {
      commitState((prev) => ({
        ...prev,
        library: prev.library.filter((l) => l.id !== entryId),
      }));
      addToast('Removed book from library.', 'info');
    },
    [commitState, addToast]
  );

  // Reading Sessions
  const addReadingSession = useCallback(
    (sessionInput) => {
      let duplicate = false;
      commitState((prev) => {
        if (
          sessionInput.sessionToken &&
          prev.readingSessions.some((s) => s.sessionToken === sessionInput.sessionToken)
        ) {
          duplicate = true;
          return prev;
        }
        const startP = Math.max(0, Number(sessionInput.startingPage) || 0);
        const endP = Math.max(startP, Number(sessionInput.endingPage) || startP);
        const pagesRead = Math.max(0, endP - startP);

        const newSession = {
          id: generateId('sess'),
          sessionToken: sessionInput.sessionToken || generateId('tok'),
          bookId: sessionInput.bookId,
          date: sessionInput.date || getTodayISO(),
          startTime: sessionInput.startTime || '',
          endTime: sessionInput.endTime || '',
          duration: Math.max(1, Math.round(Number(sessionInput.duration) || 1)),
          startingPage: startP,
          endingPage: endP,
          pagesRead,
          readingType: sessionInput.readingType || 'Learning',
          notes: (sessionInput.notes || '').trim(),
          createdAt: new Date().toISOString(),
        };

        // Sync book currentPage if book is in library and endingPage increased
        const book = getBookById(sessionInput.bookId, prev.customBooks);
        const totalPages = book?.pageCount || 250;
        const nextLibrary = prev.library.map((entry) => {
          if (entry.bookId !== sessionInput.bookId) return entry;
          const nextCurPage = Math.max(entry.currentPage || 0, Math.min(totalPages, endP));
          return {
            ...entry,
            status: entry.status === 'Want to Read' ? 'Currently Reading' : entry.status,
            currentPage: nextCurPage,
            progress: calculateBookPercentage(nextCurPage, totalPages),
            lastReadDate: newSession.date,
            startDate: entry.startDate || newSession.date,
          };
        });

        return {
          ...prev,
          readingSessions: [newSession, ...prev.readingSessions],
          library: nextLibrary,
          gamification: {
            ...prev.gamification,
            xp: prev.gamification.xp + XP_RULES.COMPLETE_SESSION,
          },
        };
      });

      if (!duplicate) {
        addToast(`Reading session logged! +${XP_RULES.COMPLETE_SESSION} XP earned.`, 'success');
      }
    },
    [commitState, addToast]
  );

  const updateReadingSession = useCallback(
    (id, updates) => {
      commitState((prev) => ({
        ...prev,
        readingSessions: prev.readingSessions.map((s) => {
          if (s.id !== id) return s;
          const startP = Math.max(0, Number(updates.startingPage ?? s.startingPage) || 0);
          const endP = Math.max(startP, Number(updates.endingPage ?? s.endingPage) || startP);
          return {
            ...s,
            ...updates,
            startingPage: startP,
            endingPage: endP,
            pagesRead: Math.max(0, endP - startP),
          };
        }),
      }));
      addToast('Reading session updated.', 'success');
    },
    [commitState, addToast]
  );

  const deleteReadingSession = useCallback(
    (id) => {
      commitState((prev) => ({
        ...prev,
        readingSessions: prev.readingSessions.filter((s) => s.id !== id),
      }));
      addToast('Reading session deleted.', 'info');
    },
    [commitState, addToast]
  );

  // Goals CRUD
  const addGoal = useCallback(
    (goalInput) => {
      const record = {
        id: generateId('goal'),
        title: goalInput.title.trim(),
        type: goalInput.type,
        metric: goalInput.metric,
        target: Math.max(1, Number(goalInput.target) || 1),
        startDate: goalInput.startDate || getTodayISO(),
        endDate: goalInput.endDate || getTodayISO(),
        preferredTime: goalInput.preferredTime || '20:00',
        description: (goalInput.description || '').trim(),
        status: 'Active',
      };
      commitState((prev) => ({
        ...prev,
        goals: [record, ...prev.goals],
      }));
      addToast(`Goal "${record.title}" created!`, 'success');
    },
    [commitState, addToast]
  );

  const updateGoal = useCallback(
    (id, updates) => {
      commitState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) => (g.id === id ? { ...g, ...updates } : g)),
      }));
      addToast('Reading goal updated.', 'success');
    },
    [commitState, addToast]
  );

  const deleteGoal = useCallback(
    (id) => {
      commitState((prev) => ({
        ...prev,
        goals: prev.goals.filter((g) => g.id !== id),
      }));
      addToast('Goal deleted.', 'info');
    },
    [commitState, addToast]
  );

  // Challenges CRUD & Join/Leave
  const toggleJoinChallenge = useCallback(
    (challengeId) => {
      let joinedNow = false;
      commitState((prev) => ({
        ...prev,
        challenges: prev.challenges.map((ch) => {
          if (ch.id !== challengeId) return ch;
          joinedNow = !ch.joined;
          return { ...ch, joined: joinedNow };
        }),
      }));
      addToast(joinedNow ? 'Joined reading challenge!' : 'Left reading challenge.', 'info');
    },
    [commitState, addToast]
  );

  const addCustomChallenge = useCallback(
    (input) => {
      const record = {
        id: generateId('chal'),
        title: input.title.trim(),
        description: (input.description || '').trim() || 'Personal reading challenge.',
        type: input.type || 'books_finished_total',
        target: Math.max(1, Number(input.target) || 1),
        duration: input.duration || '14 Days',
        difficulty: 'Personal',
        rewardXP: XP_RULES.FINISH_CHALLENGE,
        icon: 'Trophy',
        joined: true,
        isCustom: true,
        startDate: getTodayISO(),
      };
      commitState((prev) => ({
        ...prev,
        challenges: [record, ...prev.challenges],
      }));
      addToast(`Custom challenge "${record.title}" created & joined!`, 'success');
    },
    [commitState, addToast]
  );

  // Journal CRUD
  const addJournalEntry = useCallback(
    (entryInput) => {
      const record = {
        id: generateId('jrn'),
        title: entryInput.title.trim(),
        bookId: entryInput.bookId || '',
        category: entryInput.category || 'Reading Notes',
        date: entryInput.date || getTodayISO(),
        pageNumber: entryInput.pageNumber || '',
        content: entryInput.content.trim(),
        tags: Array.isArray(entryInput.tags) ? entryInput.tags : [],
        favorite: Boolean(entryInput.favorite),
      };
      commitState((prev) => ({
        ...prev,
        journalEntries: [record, ...prev.journalEntries],
      }));
      addToast('Journal entry saved!', 'success');
    },
    [commitState, addToast]
  );

  const updateJournalEntry = useCallback(
    (id, updates) => {
      commitState((prev) => ({
        ...prev,
        journalEntries: prev.journalEntries.map((j) => (j.id === id ? { ...j, ...updates } : j)),
      }));
      addToast('Journal entry updated.', 'success');
    },
    [commitState, addToast]
  );

  const deleteJournalEntry = useCallback(
    (id) => {
      commitState((prev) => ({
        ...prev,
        journalEntries: prev.journalEntries.filter((j) => j.id !== id),
      }));
      addToast('Journal entry deleted.', 'info');
    },
    [commitState, addToast]
  );

  // Knowledge Vault CRUD
  const addKnowledgeCard = useCallback(
    (input) => {
      const record = {
        id: generateId('kv'),
        title: input.title.trim(),
        bookId: input.bookId || '',
        topic: input.topic || 'Personal Development',
        idea: input.idea.trim(),
        personalReflection: (input.personalReflection || '').trim(),
        applicationExample: (input.applicationExample || '').trim(),
        applicationStatus: input.applicationStatus || 'To Review',
        tags: Array.isArray(input.tags) ? input.tags : [],
        savedDate: getTodayISO(),
        reviewDate: input.reviewDate || getTodayISO(),
        favorite: Boolean(input.favorite),
      };
      commitState((prev) => ({
        ...prev,
        knowledgeCards: [record, ...prev.knowledgeCards],
        gamification: {
          ...prev.gamification,
          xp: prev.gamification.xp + XP_RULES.SAVE_KNOWLEDGE,
        },
      }));
      addToast(`Knowledge card saved! +${XP_RULES.SAVE_KNOWLEDGE} XP earned.`, 'success');
    },
    [commitState, addToast]
  );

  const updateKnowledgeCard = useCallback(
    (id, updates) => {
      commitState((prev) => ({
        ...prev,
        knowledgeCards: prev.knowledgeCards.map((c) => (c.id === id ? { ...c, ...updates } : c)),
      }));
      addToast('Knowledge card updated.', 'success');
    },
    [commitState, addToast]
  );

  const deleteKnowledgeCard = useCallback(
    (id) => {
      commitState((prev) => ({
        ...prev,
        knowledgeCards: prev.knowledgeCards.filter((c) => c.id !== id),
      }));
      addToast('Knowledge card removed.', 'info');
    },
    [commitState, addToast]
  );

  // Reviews CRUD (prevents duplicate review per book by local user unless editing)
  const addOrUpdateReview = useCallback(
    (input, existingId = null) => {
      let duplicateBlocked = false;
      commitState((prev) => {
        if (!existingId) {
          const dup = prev.reviews.find((r) => r.isUserReview && r.bookId === input.bookId);
          if (dup) {
            duplicateBlocked = true;
            return prev;
          }
          const rec = {
            id: generateId('rev'),
            bookId: input.bookId,
            authorName: prev.user.name || 'You',
            isUserReview: true,
            rating: Number(input.rating) || 5,
            title: input.title.trim(),
            content: input.content.trim(),
            favoriteIdea: (input.favoriteIdea || '').trim(),
            recommended: input.recommended !== false,
            date: input.date || getTodayISO(),
            helpfulCount: 0,
            markedHelpfulByMe: false,
          };
          return { ...prev, reviews: [rec, ...prev.reviews] };
        }
        return {
          ...prev,
          reviews: prev.reviews.map((r) =>
            r.id === existingId ? { ...r, ...input, rating: Number(input.rating) || r.rating } : r
          ),
        };
      });
      if (duplicateBlocked) {
        addToast('You already reviewed this book. Edit your existing review instead.', 'warning');
      } else {
        addToast(existingId ? 'Review updated.' : 'Book review published locally!', 'success');
      }
    },
    [commitState, addToast]
  );

  const deleteReview = useCallback(
    (id) => {
      commitState((prev) => ({
        ...prev,
        reviews: prev.reviews.filter((r) => r.id !== id),
      }));
      addToast('Review deleted.', 'info');
    },
    [commitState, addToast]
  );

  const toggleReviewHelpful = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => {
        if (r.id !== id) return r;
        const next = !r.markedHelpfulByMe;
        return {
          ...r,
          markedHelpfulByMe: next,
          helpfulCount: Math.max(0, (r.helpfulCount || 0) + (next ? 1 : -1)),
        };
      }),
    }));
  }, []);

  // Community Demo Posts CRUD & Interactions
  const addCommunityPost = useCallback(
    (input) => {
      const record = {
        id: generateId('post'),
        authorName: state.user?.name || 'Reader',
        authorAvatar: state.user?.avatar || '📚',
        isUserPost: true,
        category: input.category || 'Book Recommendations',
        bookId: input.bookId || '',
        content: input.content.trim(),
        date: getTodayISO(),
        likes: 0,
        likedByMe: false,
        bookmarked: false,
        comments: [],
      };
      commitState((prev) => ({
        ...prev,
        communityPosts: [record, ...prev.communityPosts],
      }));
      addToast('Post added to your local community feed!', 'success');
    },
    [commitState, addToast, state.user]
  );

  const updateCommunityPost = useCallback(
    (id, content) => {
      commitState((prev) => ({
        ...prev,
        communityPosts: prev.communityPosts.map((p) => (p.id === id ? { ...p, content } : p)),
      }));
      addToast('Post updated.', 'success');
    },
    [commitState, addToast]
  );

  const deleteCommunityPost = useCallback(
    (id) => {
      commitState((prev) => ({
        ...prev,
        communityPosts: prev.communityPosts.filter((p) => p.id !== id),
      }));
      addToast('Post deleted.', 'info');
    },
    [commitState, addToast]
  );

  const toggleLikePost = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      communityPosts: prev.communityPosts.map((p) => {
        if (p.id !== id) return p;
        const liked = !p.likedByMe;
        return {
          ...p,
          likedByMe: liked,
          likes: Math.max(0, (p.likes || 0) + (liked ? 1 : -1)),
        };
      }),
    }));
  }, []);

  const toggleBookmarkPost = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      communityPosts: prev.communityPosts.map((p) =>
        p.id === id ? { ...p, bookmarked: !p.bookmarked } : p
      ),
    }));
  }, []);

  const addPostComment = useCallback(
    (postId, text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        communityPosts: prev.communityPosts.map((p) =>
          p.id === postId
            ? {
                ...p,
                comments: [
                  ...(p.comments || []),
                  {
                    id: generateId('cmt'),
                    author: prev.user?.name || 'You',
                    text: trimmed,
                    date: getTodayISO(),
                  },
                ],
              }
            : p
        ),
      }));
      addToast('Comment added.', 'success');
    },
    [addToast]
  );

  // Profile & Settings
  const updateUser = useCallback(
    (partial) => {
      commitState((prev) => ({
        ...prev,
        user: { ...prev.user, ...partial },
      }));
    },
    [commitState]
  );

  const updateSettings = useCallback((partial) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...partial,
        notifications: {
          ...prev.settings.notifications,
          ...(partial.notifications || {}),
        },
      },
    }));
  }, []);

  // Notifications
  const notifications = useMemo(() => buildInAppNotifications(state), [state]);

  const markNotificationRead = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        readIds: Array.from(new Set([...(prev.notifications?.readIds || []), id])),
      },
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => {
      const ids = buildInAppNotifications(prev).map((n) => n.id);
      return {
        ...prev,
        notifications: {
          ...prev.notifications,
          readIds: Array.from(new Set([...(prev.notifications?.readIds || []), ...ids])),
        },
      };
    });
  }, []);

  const clearNotifications = useCallback(() => {
    setState((prev) => {
      const ids = buildInAppNotifications(prev).map((n) => n.id);
      return {
        ...prev,
        notifications: {
          ...prev.notifications,
          dismissedIds: Array.from(new Set([...(prev.notifications?.dismissedIds || []), ...ids])),
        },
      };
    });
  }, []);

  // AI Assistant History & Recent Searches
  const appendAiMessages = useCallback((msgs) => {
    setState((prev) => ({
      ...prev,
      aiChatHistory: [...(prev.aiChatHistory || []), ...msgs].slice(-40),
    }));
  }, []);

  const clearAiHistory = useCallback(() => {
    setState((prev) => ({
      ...prev,
      aiChatHistory: [
        {
          id: generateId('ai'),
          role: 'assistant',
          text: 'Conversation cleared. Ask me anything about books, reading plans, or reflections (Demo Mode).',
          createdAt: new Date().toISOString(),
        },
      ],
    }));
  }, []);

  const recordRecentSearch = useCallback((term) => {
    const clean = term.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      recentSearches: [clean, ...(prev.recentSearches || []).filter((t) => t !== clean)].slice(0, 6),
    }));
  }, []);

  // Data Export / Import / Reset
  const importBackupData = useCallback(
    (normalized) => {
      const { nextAchievements } = evaluateAllAchievements(normalized);
      setState({
        ...normalized,
        achievements: { ...normalized.achievements, ...nextAchievements },
      });
      addToast('BookVerse backup restored successfully!', 'success');
    },
    [addToast]
  );

  const resetDemoData = useCallback(() => {
    const demo = createInitialDemoState();
    const { nextAchievements } = evaluateAllAchievements(demo);
    setState({ ...demo, achievements: nextAchievements });
    addToast('Demo data restored.', 'success');
  }, [addToast]);

  const clearAllLocalData = useCallback(() => {
    setState((prev) => createEmptyReaderState(prev.user?.name || 'Reader'));
    addToast('All demo & local records cleared. Fresh bookshelf ready!', 'info');
  }, [addToast]);

  const value = useMemo(
    () => ({
      state,
      toasts,
      celebration,
      setCelebration,
      addToast,
      dismissToast,
      signUpOrLoginDemo,
      logoutDemo,
      completeOnboarding,
      addCustomBook,
      addBookToLibrary,
      updateLibraryEntry,
      toggleBookFavorite,
      removeLibraryEntry,
      addReadingSession,
      updateReadingSession,
      deleteReadingSession,
      addGoal,
      updateGoal,
      deleteGoal,
      toggleJoinChallenge,
      addCustomChallenge,
      addJournalEntry,
      updateJournalEntry,
      deleteJournalEntry,
      addKnowledgeCard,
      updateKnowledgeCard,
      deleteKnowledgeCard,
      addOrUpdateReview,
      deleteReview,
      toggleReviewHelpful,
      addCommunityPost,
      updateCommunityPost,
      deleteCommunityPost,
      toggleLikePost,
      toggleBookmarkPost,
      addPostComment,
      updateUser,
      updateSettings,
      notifications,
      markNotificationRead,
      markAllNotificationsRead,
      clearNotifications,
      appendAiMessages,
      clearAiHistory,
      recordRecentSearch,
      importBackupData,
      resetDemoData,
      clearAllLocalData,
    }),
    [
      state,
      toasts,
      celebration,
      addToast,
      dismissToast,
      signUpOrLoginDemo,
      logoutDemo,
      completeOnboarding,
      addCustomBook,
      addBookToLibrary,
      updateLibraryEntry,
      toggleBookFavorite,
      removeLibraryEntry,
      addReadingSession,
      updateReadingSession,
      deleteReadingSession,
      addGoal,
      updateGoal,
      deleteGoal,
      toggleJoinChallenge,
      addCustomChallenge,
      addJournalEntry,
      updateJournalEntry,
      deleteJournalEntry,
      addKnowledgeCard,
      updateKnowledgeCard,
      deleteKnowledgeCard,
      addOrUpdateReview,
      deleteReview,
      toggleReviewHelpful,
      addCommunityPost,
      updateCommunityPost,
      deleteCommunityPost,
      toggleLikePost,
      toggleBookmarkPost,
      addPostComment,
      updateUser,
      updateSettings,
      notifications,
      markNotificationRead,
      markAllNotificationsRead,
      clearNotifications,
      appendAiMessages,
      clearAiHistory,
      recordRecentSearch,
      importBackupData,
      resetDemoData,
      clearAllLocalData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
