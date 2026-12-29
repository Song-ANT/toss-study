export type TabId = 'today' | 'videos' | 'study' | 'exam' | 'wrong';

export type ToeicPart = 'Part 1' | 'Part 2' | 'Part 3' | 'Part 4' | 'Part 5' | '만능문장';

export type ScoringCategory = '발음/억양' | '유창성' | '논리/구성' | '내용 완성도';

export type TargetGrade = 'IM2' | 'IM3' | 'IH' | 'AL';

export interface DayPlan {
  day: number;
  week: 1 | 2 | 3 | 4;
  theme: string;
  parts: ToeicPart[];
  examinerBriefing: string;
  videoGoal: string;
  studyGoal: string;
  examGoal: string;
  recommendedMinutes: string;
}

export interface VideoItem {
  id: string;
  day: number;
  part: ToeicPart;
  title: string;
  url: string;
  duration: string;
  examinerFocus: string;
}

export interface MagicSentence {
  id: string;
  day: number;
  parts: ToeicPart[];
  topic: string;
  english: string;
  korean: string;
  stressGuide: string;
  blankKeyword: string;
  scoringCategory: ScoringCategory;
  examinerTip: string;
  commonTrap: string;
}

export interface VocabItem {
  id: string;
  day: number;
  part: ToeicPart;
  english: string;
  korean: string;
  pronunciationHint: string;
  example: string;
  examinerTip: string;
}

export interface FeedbackThreeStep {
  reassure: string;
  diagnosis: string;
  prescription: string;
}

export interface AutoGradeResult {
  score: number;
  passed: boolean;
  estimatedGrade: 'AL' | 'IH' | 'IM3' | 'IM2' | 'IM1' | 'IL' | 'NH';
  wordCount: number;
  targetWordCount: number;
  matchedKeywords: string[];
  missedKeywords: string[];
  readingBreakdown?: { word: string; hit: boolean }[];
  feedback: FeedbackThreeStep;
}

export interface MockQuestion {
  id: string;
  day: number;
  part: 'Part 1' | 'Part 2' | 'Part 3' | 'Part 4' | 'Part 5';
  title: string;
  prepSeconds: number;
  speakSeconds: number;
  prompt: string;
  koreanHint: string;
  requiredKeywords: string[];
  minWordCount: number;
  tableData?: {
    header: string;
    rows: { col1: string; col2: string; note?: string }[];
  };
  sampleAnswer: string;
  rubricChecklist: [string, string, string, string];
  feedbackPass: FeedbackThreeStep;
  feedbackNeedsWork: FeedbackThreeStep;
}

export interface WrongNoteItem {
  id: string;
  type: 'magic' | 'vocab' | 'speaking';
  refId: string;
  addedAt: string;
  reason: string;
}

export interface UserSettings {
  examDate: string; // YYYY-MM-DD
  targetGrade: TargetGrade;
}

export interface DayChecklist {
  videoDone: boolean;
  studyDone: boolean;
  examDone: boolean;
}

export interface UserProgress {
  currentDay: number;
  dayChecklists: Record<number, DayChecklist>;
  watchedVideoIds: string[];
  videoNotes: Record<string, string>;
  masteredCardIds: string[];
  wrongNotes: WrongNoteItem[];
  settings: UserSettings;
}
