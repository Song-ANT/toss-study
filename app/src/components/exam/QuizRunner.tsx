import { useState, useMemo } from 'react';
import { Volume2, RotateCcw, ArrowRight } from 'lucide-react';
import { MagicSentence, FeedbackThreeStep } from '../../types';
import { MAGIC_SENTENCES } from '../../data/magicSentences';
import { ExaminerFeedback } from '../examiner/ExaminerFeedback';
import { useSpeech } from '../../hooks/useSpeech';

type QuizStage = 'choice' | 'blank' | 'order';

interface QuizRunnerProps {
  sourceItems?: MagicSentence[];
  onWrong: (refId: string, reason: string) => void;
  onCorrect?: (refId: string) => void;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function QuizRunner({ sourceItems, onWrong, onCorrect }: QuizRunnerProps) {
  const pool = sourceItems && sourceItems.length > 0 ? sourceItems : MAGIC_SENTENCES;
  const [stage, setStage] = useState<QuizStage>('choice');
  const [qIndex, setQIndex] = useState(0);
  const [result, setResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [blankInput, setBlankInput] = useState('');
  const [selectedWords, setSelectedWords] = useState<number[]>([]);
  const { speak } = useSpeech();

  const current = pool[qIndex % pool.length];

  // 1단계 객관식 보기
  const choices = useMemo(() => {
    const others = shuffle(MAGIC_SENTENCES.filter((m) => m.id !== current.id)).slice(0, 3);
    return shuffle([current, ...others]);
  }, [current]);

  // 3단계 어순 배열 단어 칩
  const cleanWords = useMemo(
    () => current.english.replace(/[.,!?]/g, '').split(' '),
    [current]
  );
  const scrambledWords = useMemo(() => {
    return shuffle(cleanWords.map((w, idx) => ({ word: w, idx })));
  }, [cleanWords]);

  const resetQuestion = () => {
    setResult('idle');
    setBlankInput('');
    setSelectedWords([]);
  };

  const nextQuestion = () => {
    setQIndex((prev) => (prev + 1) % pool.length);
    resetQuestion();
  };

  const handlePass = () => {
    setResult('correct');
    onCorrect?.(current.id);
    speak(current.english, 0.9);
  };

  const handleFail = (reason: string) => {
    setResult('wrong');
    onWrong(current.id, reason);
  };

  const submitChoice = (picked: MagicSentence) => {
    if (result !== 'idle') return;
    if (picked.id === current.id) {
      handlePass();
    } else {
      handleFail('객관식 퀴즈 오답');
    }
  };

  const submitBlank = () => {
    if (result !== 'idle') return;
    const normalized = blankInput.trim().toLowerCase();
    if (normalized === current.blankKeyword.toLowerCase()) {
      handlePass();
    } else {
      handleFail(`빈칸 퀴즈 오답 (정답: ${current.blankKeyword})`);
    }
  };

  const toggleWordChip = (scrambledIdx: number) => {
    if (result !== 'idle') return;
    setSelectedWords((prev) =>
      prev.includes(scrambledIdx)
        ? prev.filter((i) => i !== scrambledIdx)
        : [...prev, scrambledIdx]
    );
  };

  const submitOrder = () => {
    if (result !== 'idle') return;
    const built = selectedWords.map((i) => scrambledWords[i].word).join(' ');
    const target = cleanWords.join(' ');
    if (built.toLowerCase() === target.toLowerCase()) {
      handlePass();
    } else {
      handleFail('어순 배열 퀴즈 오답');
    }
  };

  const maskedSentence = current.english.replace(
    new RegExp(`\\b${current.blankKeyword}\\b`, 'i'),
    '________'
  );

  const feedbackData: FeedbackThreeStep =
    result === 'correct'
      ? {
          reassure: '정확합니다! 시험장에서 바로 꺼내 쓸 수 있을 만큼 머리에 들어와 있습니다.',
          diagnosis: `이 문장은 채점 기준 [${current.scoringCategory}] 점수를 바로 올려주는 핵심 무기입니다.`,
          prescription: `지금 소리 내어 2번만 따라 읽고 넘어가세요: "${current.english}"`,
        }
      : {
          reassure: '괜찮습니다! 지금 틀려야 시험장에서 안 멈춥니다. 자동으로 오답노트에 담아두었습니다.',
          diagnosis: current.commonTrap,
          prescription: `정답 문장을 3번 소리 내어 입에 붙이세요: "${current.english}"`,
        };

  return (
    <div className="space-y-4">
      {/* 3단계 난이도 선택 */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-200/70 p-1">
        {[
          { id: 'choice' as const, label: '1단계 객관식' },
          { id: 'blank' as const, label: '2단계 빈칸' },
          { id: 'order' as const, label: '3단계 어순' },
        ].map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              setStage(s.id);
              resetQuestion();
            }}
            className={`rounded-xl py-2 text-xs font-extrabold transition-all ${
              stage === s.id ? 'bg-white text-blue-800 shadow-xs' : 'text-slate-600'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* 문제 카드 */}
      <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-indigo-100 text-indigo-800 px-2.5 py-0.5 text-[11px] font-bold">
            {current.topic}
          </span>
          <span className="text-xs font-bold text-slate-400">
            문제 {(qIndex % pool.length) + 1} / {pool.length}
          </span>
        </div>

        <div>
          <p className="text-xs font-semibold text-slate-400 mb-1">
            {stage === 'choice' && '아래 한글 뜻에 맞는 영어 만능문장을 고르세요'}
            {stage === 'blank' && '빈칸에 들어갈 핵심 키워드를 입력하세요'}
            {stage === 'order' && '단어 블록을 올바른 순서대로 탭하세요'}
          </p>
          <p className="text-lg font-extrabold text-slate-900 leading-snug">{current.korean}</p>
        </div>

        {/* 1단계: 객관식 */}
        {stage === 'choice' && (
          <div className="space-y-2">
            {choices.map((c) => {
              const isCorrectChoice = c.id === current.id;
              let btnStyle = 'bg-slate-50 border-slate-200 text-slate-800 hover:border-blue-400';
              if (result !== 'idle') {
                if (isCorrectChoice) btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold';
                else btnStyle = 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
              }
              return (
                <button
                  key={c.id}
                  type="button"
                  disabled={result !== 'idle'}
                  onClick={() => submitChoice(c)}
                  className={`w-full text-left rounded-xl border p-3.5 text-sm transition-all ${btnStyle}`}
                >
                  {c.english}
                </button>
              );
            })}
          </div>
        )}

        {/* 2단계: 빈칸 채우기 */}
        {stage === 'blank' && (
          <div className="space-y-3">
            <p className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-base font-bold text-slate-800">
              {maskedSentence}
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={blankInput}
                disabled={result !== 'idle'}
                onChange={(e) => setBlankInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submitBlank()}
                placeholder={`힌트: ${current.blankKeyword[0]}... (${current.blankKeyword.length}글자)`}
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold focus:border-blue-600 focus:outline-none"
              />
              <button
                type="button"
                disabled={result !== 'idle' || !blankInput.trim()}
                onClick={submitBlank}
                className="rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-40 px-4 py-2.5 text-sm font-bold text-white"
              >
                확인
              </button>
            </div>
          </div>
        )}

        {/* 3단계: 어순 배열 */}
        {stage === 'order' && (
          <div className="space-y-3">
            <div className="min-h-[60px] rounded-xl bg-blue-50/70 border border-blue-200 p-3 flex flex-wrap gap-1.5 items-center">
              {selectedWords.length === 0 ? (
                <span className="text-xs text-slate-400">아래 단어를 순서대로 눌러 문장을 완성하세요</span>
              ) : (
                selectedWords.map((si) => (
                  <button
                    key={si}
                    type="button"
                    disabled={result !== 'idle'}
                    onClick={() => toggleWordChip(si)}
                    className="rounded-lg bg-blue-700 text-white px-2.5 py-1 text-sm font-bold"
                  >
                    {scrambledWords[si].word}
                  </button>
                ))
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {scrambledWords.map((item, idx) => {
                const used = selectedWords.includes(idx);
                return (
                  <button
                    key={`${item.word}-${idx}`}
                    type="button"
                    disabled={used || result !== 'idle'}
                    onClick={() => toggleWordChip(idx)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition-all ${
                      used
                        ? 'bg-slate-100 border-slate-200 text-slate-300'
                        : 'bg-white border-slate-300 text-slate-800 hover:border-blue-500'
                    }`}
                  >
                    {item.word}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                disabled={result !== 'idle'}
                onClick={() => setSelectedWords([])}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-600"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                초기화
              </button>
              <button
                type="button"
                disabled={result !== 'idle' || selectedWords.length !== cleanWords.length}
                onClick={submitOrder}
                className="flex-1 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-40 py-2.5 text-sm font-bold text-white"
              >
                정답 확인
              </button>
            </div>
          </div>
        )}

        {/* 채점관 3단계 피드백 & 다음 문제 */}
        {result !== 'idle' && (
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className={`text-sm font-extrabold ${result === 'correct' ? 'text-emerald-700' : 'text-rose-600'}`}>
                {result === 'correct' ? '정답입니다! 🎉' : '아쉽습니다! 오답노트에 저장했어요'}
              </span>
              <button
                type="button"
                onClick={() => speak(current.english, 0.85)}
                className="inline-flex items-center gap-1 rounded-full bg-blue-100 text-blue-800 px-3 py-1 text-xs font-bold"
              >
                <Volume2 className="h-3.5 w-3.5" />
                정답 듣기
              </button>
            </div>

            <ExaminerFeedback
              feedback={feedbackData}
              variant={result === 'correct' ? 'pass' : 'needsWork'}
            />

            <button
              type="button"
              onClick={nextQuestion}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 py-3 text-sm font-bold text-white"
            >
              다음 문제 풀기
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
