import { useState, useEffect, useCallback } from 'react';
import { UserProgress, WrongNoteItem, TargetGrade, DayChecklist } from '../types';

const STORAGE_KEY = 'toss-zero-base-progress-v1';

const getDefaultExamDate = () => {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() + 1, 25);
  return target.toISOString().split('T')[0];
};

export const DEFAULT_PROGRESS: UserProgress = {
  currentDay: 1,
  dayChecklists: {},
  watchedVideoIds: [],
  videoNotes: {},
  masteredCardIds: [],
  wrongNotes: [],
  settings: {
    examDate: getDefaultExamDate(),
    targetGrade: 'IM3',
  },
};

export function useProgressStorage() {
  const [progress, setProgress] = useState<UserProgress>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_PROGRESS;
      const parsed = JSON.parse(raw) as Partial<UserProgress>;
      return {
        ...DEFAULT_PROGRESS,
        ...parsed,
        settings: {
          ...DEFAULT_PROGRESS.settings,
          ...(parsed.settings || {}),
        },
      };
    } catch {
      return DEFAULT_PROGRESS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const setCurrentDay = useCallback((day: number) => {
    setProgress((prev) => ({ ...prev, currentDay: Math.min(20, Math.max(1, day)) }));
  }, []);

  const toggleDayChecklist = useCallback((day: number, key: keyof DayChecklist) => {
    setProgress((prev) => {
      const existing = prev.dayChecklists[day] || {
        videoDone: false,
        studyDone: false,
        examDone: false,
      };
      return {
        ...prev,
        dayChecklists: {
          ...prev.dayChecklists,
          [day]: {
            ...existing,
            [key]: !existing[key],
          },
        },
      };
    });
  }, []);

  const toggleWatchedVideo = useCallback((videoId: string) => {
    setProgress((prev) => {
      const exists = prev.watchedVideoIds.includes(videoId);
      return {
        ...prev,
        watchedVideoIds: exists
          ? prev.watchedVideoIds.filter((id) => id !== videoId)
          : [...prev.watchedVideoIds, videoId],
      };
    });
  }, []);

  const setVideoNote = useCallback((videoId: string, note: string) => {
    setProgress((prev) => ({
      ...prev,
      videoNotes: {
        ...prev.videoNotes,
        [videoId]: note,
      },
    }));
  }, []);

  const toggleMasteredCard = useCallback((cardId: string) => {
    setProgress((prev) => {
      const exists = prev.masteredCardIds.includes(cardId);
      return {
        ...prev,
        masteredCardIds: exists
          ? prev.masteredCardIds.filter((id) => id !== cardId)
          : [...prev.masteredCardIds, cardId],
      };
    });
  }, []);

  const addWrongNote = useCallback(
    (type: WrongNoteItem['type'], refId: string, reason: string) => {
      setProgress((prev) => {
        const already = prev.wrongNotes.some((w) => w.type === type && w.refId === refId);
        if (already) return prev;
        const item: WrongNoteItem = {
          id: `${type}-${refId}-${Date.now()}`,
          type,
          refId,
          addedAt: new Date().toISOString().split('T')[0],
          reason,
        };
        return {
          ...prev,
          wrongNotes: [item, ...prev.wrongNotes],
        };
      });
    },
    []
  );

  const removeWrongNote = useCallback((type: WrongNoteItem['type'], refId: string) => {
    setProgress((prev) => ({
      ...prev,
      wrongNotes: prev.wrongNotes.filter((w) => !(w.type === type && w.refId === refId)),
    }));
  }, []);

  const updateSettings = useCallback((examDate: string, targetGrade: TargetGrade) => {
    setProgress((prev) => ({
      ...prev,
      settings: { examDate, targetGrade },
    }));
  }, []);

  const exportJson = useCallback(() => {
    return JSON.stringify(progress, null, 2);
  }, [progress]);

  const importJson = useCallback((jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr) as Partial<UserProgress>;
      if (typeof parsed !== 'object' || parsed === null) return false;
      setProgress({
        ...DEFAULT_PROGRESS,
        ...parsed,
        settings: {
          ...DEFAULT_PROGRESS.settings,
          ...(parsed.settings || {}),
        },
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  return {
    progress,
    setCurrentDay,
    toggleDayChecklist,
    toggleWatchedVideo,
    setVideoNote,
    toggleMasteredCard,
    addWrongNote,
    removeWrongNote,
    updateSettings,
    exportJson,
    importJson,
    resetProgress,
  };
}
