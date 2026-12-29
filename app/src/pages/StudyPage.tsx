import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MAGIC_SENTENCES } from '../data/magicSentences';
import { VOCAB_ITEMS } from '../data/vocab';
import { UserProgress } from '../types';
import { FlashCard } from '../components/study/FlashCard';
import { useSpeech } from '../hooks/useSpeech';

interface StudyPageProps {
  progress: UserProgress;
  onToggleMastered: (cardId: string) => void;
  onAddWrongNote: (type: 'magic' | 'vocab', refId: string, reason: string) => void;
}

const MAGIC_TOPICS = [
  '전체',
  '시간·편리함',
  '돈·효율',
  '스트레스·휴식',
  '대인관계·소통',
  '건강·자기계발',
  '사진 묘사',
  'Part 5 고정 틀',
];

export function StudyPage({ progress, onToggleMastered, onAddWrongNote }: StudyPageProps) {
  const [mode, setMode] = useState<'magic' | 'vocab'>('magic');
  const [topic, setTopic] = useState('전체');
  const [index, setIndex] = useState(0);
  const { speak, rate, setRate } = useSpeech();

  const list = useMemo(() => {
    if (mode === 'magic') {
      return topic === '전체'
        ? MAGIC_SENTENCES
        : MAGIC_SENTENCES.filter((m) => m.topic === topic);
    }
    return VOCAB_ITEMS;
  }, [mode, topic]);

  const safeIndex = Math.min(index, Math.max(0, list.length - 1));
  const currentItem = list[safeIndex];

  const goNext = () => {
    setIndex((prev) => (prev + 1 < list.length ? prev + 1 : 0));
  };

  const goPrev = () => {
    setIndex((prev) => (prev - 1 >= 0 ? prev - 1 : list.length - 1));
  };

  return (
    <div className="space-y-4">
      {/* 만능문장 / 필수 단어 전환 */}
      <div className="grid grid-cols-2 rounded-2xl bg-slate-200/70 p-1">
        <button
          type="button"
          onClick={() => {
            setMode('magic');
            setIndex(0);
          }}
          className={`rounded-xl py-2 text-sm font-extrabold transition-all ${
            mode === 'magic' ? 'bg-white text-blue-800 shadow-xs' : 'text-slate-600'
          }`}
        >
          만능문장 ({MAGIC_SENTENCES.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('vocab');
            setIndex(0);
          }}
          className={`rounded-xl py-2 text-sm font-extrabold transition-all ${
            mode === 'vocab' ? 'bg-white text-blue-800 shadow-xs' : 'text-slate-600'
          }`}
        >
          필수 단어 ({VOCAB_ITEMS.length})
        </button>
      </div>

      {/* 주제 필터 (만능문장 모드일 때) */}
      {mode === 'magic' && (
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {MAGIC_TOPICS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTopic(t);
                setIndex(0);
              }}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                topic === t
                  ? 'bg-blue-700 text-white'
                  : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      {/* 카드 네비게이션 카운터 */}
      <div className="flex items-center justify-between px-1">
        <button
          type="button"
          onClick={goPrev}
          className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700"
        >
          <ChevronLeft className="h-4 w-4" />
          이전
        </button>
        <span className="text-xs font-extrabold text-slate-600">
          {safeIndex + 1} / {list.length}
        </span>
        <button
          type="button"
          onClick={goNext}
          className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700"
        >
          다음
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* 플래시카드 */}
      {currentItem && (
        <FlashCard
          mode={mode}
          magic={mode === 'magic' ? (currentItem as (typeof MAGIC_SENTENCES)[number]) : undefined}
          vocab={mode === 'vocab' ? (currentItem as (typeof VOCAB_ITEMS)[number]) : undefined}
          isMastered={progress.masteredCardIds.includes(currentItem.id)}
          onSpeak={speak}
          speechRate={rate}
          onChangeRate={setRate}
          onMaster={() => {
            if (!progress.masteredCardIds.includes(currentItem.id)) {
              onToggleMastered(currentItem.id);
            }
            goNext();
          }}
          onAddWrong={() => {
            onAddWrongNote(mode, currentItem.id, '암기장에서 헷갈림으로 체크함');
            goNext();
          }}
        />
      )}
    </div>
  );
}
