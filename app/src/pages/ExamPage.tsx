import { useState } from 'react';
import { QuizRunner } from '../components/exam/QuizRunner';
import { SpeakingTimer } from '../components/exam/SpeakingTimer';

interface ExamPageProps {
  onAddWrongNote: (type: 'magic' | 'vocab' | 'speaking', refId: string, reason: string) => void;
  onRemoveWrongNote: (type: 'magic' | 'vocab' | 'speaking', refId: string) => void;
}

export function ExamPage({ onAddWrongNote, onRemoveWrongNote }: ExamPageProps) {
  const [subTab, setSubTab] = useState<'quiz' | 'speaking'>('quiz');

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 rounded-2xl bg-slate-200/70 p-1">
        <button
          type="button"
          onClick={() => setSubTab('quiz')}
          className={`rounded-xl py-2.5 text-sm font-extrabold transition-all ${
            subTab === 'quiz' ? 'bg-white text-blue-800 shadow-xs' : 'text-slate-600'
          }`}
        >
          만능문장 퀴즈
        </button>
        <button
          type="button"
          onClick={() => setSubTab('speaking')}
          className={`rounded-xl py-2.5 text-sm font-extrabold transition-all ${
            subTab === 'speaking' ? 'bg-white text-rose-700 shadow-xs' : 'text-slate-600'
          }`}
        >
          실전 타이머 스피킹
        </button>
      </div>

      {subTab === 'quiz' ? (
        <QuizRunner
          onWrong={(refId, reason) => onAddWrongNote('magic', refId, reason)}
          onCorrect={(refId) => onRemoveWrongNote('magic', refId)}
        />
      ) : (
        <SpeakingTimer
          onNeedsWork={(qId, reason) => onAddWrongNote('speaking', qId, reason)}
          onPass={(qId) => onRemoveWrongNote('speaking', qId)}
        />
      )}
    </div>
  );
}
