import { useState, useEffect } from 'react';
import { Volume2, RotateCcw, Check, BookmarkPlus, ShieldCheck, AlertCircle } from 'lucide-react';
import { MagicSentence, VocabItem } from '../../types';

interface FlashCardProps {
  mode: 'magic' | 'vocab';
  magic?: MagicSentence;
  vocab?: VocabItem;
  isMastered: boolean;
  onSpeak: (text: string, customRate?: number) => void;
  speechRate: 0.8 | 1.0;
  onChangeRate: (rate: 0.8 | 1.0) => void;
  onMaster: () => void;
  onAddWrong: () => void;
}

function renderStressGuide(guide: string) {
  const parts = guide.split(/(\*\*.*?\*\*)/g);
  return parts.map((segment, idx) => {
    if (segment.startsWith('**') && segment.endsWith('**')) {
      return (
        <span key={idx} className="font-black text-blue-700 underline decoration-amber-400 decoration-2 underline-offset-2">
          {segment.slice(2, -2)}
        </span>
      );
    }
    return <span key={idx}>{segment}</span>;
  });
}

export function FlashCard({
  mode,
  magic,
  vocab,
  isMastered,
  onSpeak,
  speechRate,
  onChangeRate,
  onMaster,
  onAddWrong,
}: FlashCardProps) {
  const [flipped, setFlipped] = useState(false);

  const cardId = mode === 'magic' ? magic?.id : vocab?.id;
  useEffect(() => {
    setFlipped(false);
  }, [cardId]);

  const english = mode === 'magic' ? magic!.english : vocab!.english;
  const korean = mode === 'magic' ? magic!.korean : vocab!.korean;

  return (
    <div className="space-y-3">
      {/* 카드 본체 */}
      <div
        onClick={() => setFlipped((f) => !f)}
        className="cursor-pointer rounded-3xl bg-white border-2 border-slate-200 p-5 min-h-[270px] flex flex-col justify-between shadow-sm active:scale-[0.995] transition-all"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {mode === 'magic' && magic ? (
              <>
                <span className="rounded-full bg-indigo-100 text-indigo-800 px-2.5 py-0.5 text-[11px] font-bold">
                  {magic.topic}
                </span>
                <span className="rounded-full bg-blue-50 text-blue-700 px-2.5 py-0.5 text-[11px] font-semibold">
                  {magic.scoringCategory}
                </span>
              </>
            ) : (
              vocab && (
                <span className="rounded-full bg-blue-100 text-blue-800 px-2.5 py-0.5 text-[11px] font-bold">
                  {vocab.part} · Day {vocab.day}
                </span>
              )
            )}
          </div>
          {isMastered && (
            <span className="rounded-full bg-emerald-100 text-emerald-700 px-2 py-0.5 text-[11px] font-bold">
              암기 완료 ✓
            </span>
          )}
        </div>

        {!flipped ? (
          <div className="my-8 text-center space-y-3">
            <p className="text-xs font-bold text-slate-400">한글 뜻을 보고 영어로 소리 내어 말해보세요</p>
            <p className="text-xl font-extrabold text-slate-900 leading-snug break-keep">
              {korean}
            </p>
            <p className="text-xs text-blue-600 font-semibold pt-2">
              카드를 탭하면 영어 정답 & 채점관 팁이 열립니다
            </p>
          </div>
        ) : (
          <div className="my-4 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="text-center space-y-1.5">
              <p className="text-xs font-semibold text-slate-500">{korean}</p>
              <p className="text-xl font-black text-slate-900 leading-snug">{english}</p>
              {mode === 'magic' && magic && (
                <p className="text-sm text-slate-600 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
                  {renderStressGuide(magic.stressGuide)}
                </p>
              )}
              {mode === 'vocab' && vocab && (
                <div className="space-y-1">
                  <p className="text-xs font-bold text-blue-700">발음 힌트: {vocab.pronunciationHint}</p>
                  <p className="text-xs text-slate-600 italic">예문: {vocab.example}</p>
                </div>
              )}
            </div>

            {/* TTS 듣기 컨트롤 */}
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onSpeak(mode === 'vocab' && vocab ? `${vocab.english}. ${vocab.example}` : english)}
                className="inline-flex items-center gap-1.5 rounded-full bg-blue-700 hover:bg-blue-800 px-4 py-2 text-xs font-bold text-white shadow-xs"
              >
                <Volume2 className="h-4 w-4" />
                원어민 발음 듣기
              </button>
              <button
                type="button"
                onClick={() => onChangeRate(speechRate === 0.8 ? 1.0 : 0.8)}
                className="rounded-full bg-slate-100 hover:bg-slate-200 px-3 py-2 text-xs font-bold text-slate-700"
              >
                {speechRate === 0.8 ? '0.8x 느리게' : '1.0x 보통'}
              </button>
            </div>

            {/* 채점관 팁 & 감점 주의 */}
            <div className="space-y-2 pt-1">
              <div className="rounded-xl bg-blue-50 border border-blue-100 p-2.5 flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" />
                <p className="text-xs text-blue-950 leading-relaxed">
                  <strong>채점관 팁:</strong> {mode === 'magic' ? magic?.examinerTip : vocab?.examinerTip}
                </p>
              </div>
              {mode === 'magic' && magic && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-950 leading-relaxed">
                    <strong>감점 주의:</strong> {magic.commonTrap}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-center text-[11px] text-slate-400 gap-1">
          <RotateCcw className="h-3 w-3" />
          <span>{flipped ? '앞면(한글)으로 돌리기' : '탭해서 정답 확인'}</span>
        </div>
      </div>

      {/* 하단 암기 평가 버튼 */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onAddWrong}
          className="flex items-center justify-center gap-1.5 rounded-2xl border border-rose-200 bg-rose-50 hover:bg-rose-100 py-3 text-sm font-bold text-rose-700 transition-colors"
        >
          <BookmarkPlus className="h-4 w-4" />
          헷갈려요 (오답노트)
        </button>
        <button
          type="button"
          onClick={onMaster}
          className="flex items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 py-3 text-sm font-bold text-white shadow-xs transition-colors"
        >
          <Check className="h-4 w-4" />
          외웠어요 (다음)
        </button>
      </div>
    </div>
  );
}
