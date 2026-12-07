import { useCallback, useEffect, useState } from 'react';
import { generateId, TIMER_STORAGE_KEY } from '../services/storageService';

/**
 * Refresh-safe stopwatch/session timer backed by localStorage timestamps.
 * Tracks intentional time chosen by the user.
 */
export function useReadingTimer(defaultBookId = '') {
  const [timer, setTimer] = useState(() => {
    try {
      const raw = localStorage.getItem(TIMER_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // fallback below
    }
    return {
      status: 'idle', // idle | running | paused
      bookId: defaultBookId,
      startedAtMs: null,
      accumulatedSeconds: 0,
      sessionToken: null,
    };
  });

  const [elapsedSeconds, setElapsedSeconds] = useState(() => {
    if (timer.status === 'running' && timer.startedAtMs) {
      return timer.accumulatedSeconds + Math.max(0, Math.floor((Date.now() - timer.startedAtMs) / 1000));
    }
    return timer.accumulatedSeconds || 0;
  });

  useEffect(() => {
    try {
      localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(timer));
    } catch {
      // ignore
    }
  }, [timer]);

  useEffect(() => {
    if (timer.status !== 'running' || !timer.startedAtMs) {
      setElapsedSeconds(timer.accumulatedSeconds || 0);
      return undefined;
    }
    const update = () => {
      const delta = Math.max(0, Math.floor((Date.now() - timer.startedAtMs) / 1000));
      setElapsedSeconds((timer.accumulatedSeconds || 0) + delta);
    };
    update();
    const id = setInterval(update, 500);
    return () => clearInterval(id);
  }, [timer.status, timer.startedAtMs, timer.accumulatedSeconds]);

  const setBookId = useCallback((bookId) => {
    setTimer((prev) => ({ ...prev, bookId }));
  }, []);

  const start = useCallback(
    (bookIdOverride = null) => {
      setTimer((prev) => ({
        status: 'running',
        bookId: bookIdOverride || prev.bookId || defaultBookId,
        startedAtMs: Date.now(),
        accumulatedSeconds: 0,
        sessionToken: generateId('tok'),
      }));
    },
    [defaultBookId]
  );

  const pause = useCallback(() => {
    setTimer((prev) => {
      if (prev.status !== 'running' || !prev.startedAtMs) return prev;
      const delta = Math.max(0, Math.floor((Date.now() - prev.startedAtMs) / 1000));
      return {
        ...prev,
        status: 'paused',
        startedAtMs: null,
        accumulatedSeconds: (prev.accumulatedSeconds || 0) + delta,
      };
    });
  }, []);

  const resume = useCallback(() => {
    setTimer((prev) => {
      if (prev.status !== 'paused') return prev;
      return {
        ...prev,
        status: 'running',
        startedAtMs: Date.now(),
      };
    });
  }, []);

  const reset = useCallback(() => {
    setTimer((prev) => ({
      status: 'idle',
      bookId: prev.bookId,
      startedAtMs: null,
      accumulatedSeconds: 0,
      sessionToken: null,
    }));
    setElapsedSeconds(0);
  }, []);

  return {
    timer,
    elapsedSeconds,
    setBookId,
    start,
    pause,
    resume,
    reset,
  };
}
