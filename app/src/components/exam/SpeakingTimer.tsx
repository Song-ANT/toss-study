import { useState, useEffect, useRef } from 'react';
import { Mic, Square, Play, Volume2, RotateCcw, CheckSquare, Square as UncheckedIcon } from 'lucide-react';
import { MOCK_QUESTIONS } from '../../data/mockQuestions';
import { MockQuestion } from '../../types';
import { useAudioRecorder, playBeep } from '../../hooks/useAudioRecorder';
import { useSpeech } from '../../hooks/useSpeech';
import { ExaminerFeedback } from '../examiner/ExaminerFeedback';

interface SpeakingTimerProps {
  onNeedsWork: (questionId: string, reason: string) => void;
  onPass?: (questionId: string) => void;
}

type Phase = 'ready' | 'prep' | 'speak' | 'review';

export function SpeakingTimer({ onNeedsWork, onPass }: SpeakingTimerProps) {
  const [selectedId, setSelectedId] = useState<string>(MOCK_QUESTIONS[0].id);
  const question: MockQuestion =
    MOCK_QUESTIONS.find((q) => q.id === selectedId) || MOCK_QUESTIONS[0];

  const [phase, setPhase] = useState<Phase>('ready');
  const [secondsLeft, setSecondsLeft] = useState<number>(question.prepSeconds);
  const [checks, setChecks] = useState<boolean[]>([false, false, false, false]);
  const [submitted, setSubmitted] = useState(false);

  const { isRecording, audioUrl, error: recError, startRecording, stopRecording, clearRecording } =
    useAudioRecorder();
  const { speak } = useSpeech();
  const timerRef = useRef<number | null>(null);

  const resetAll = (targetQ: MockQuestion = question) => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    stopRecording();
    clearRecording();
    setPhase('ready');
    setSecondsLeft(targetQ.prepSeconds);
    setChecks([false, false, false, false]);
    setSubmitted(false);
  };

  useEffect(() => {
    if (phase !== 'prep' && phase !== 'speak') return;

    timerRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (phase === 'prep') {
            playBeep(960, 260);
            setPhase('speak');
            startRecording();
            return question.speakSeconds;
          } else {
            playBeep(520, 300);
            stopRecording();
            setPhase('review');
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [phase, question.speakSeconds, startRecording, stopRecording]);

  const startTest = () => {
    clearRecording();
    setChecks([false, false, false, false]);
    setSubmitted(false);
    setSecondsLeft(question.prepSeconds);
    setPhase('prep');
  };

  const skipPrepToSpeak = () => {
    playBeep(960, 220);
    setSecondsLeft(question.speakSeconds);
    setPhase('speak');
    startRecording();
  };

  const finishSpeakingEarly = () => {
    playBeep(520, 220);
    stopRecording();
    setPhase('review');
    setSecondsLeft(0);
  };

  const checkedCount = checks.filter(Boolean).length;
  const isPass = checkedCount >= 3;

  const submitRubric = () => {
    setSubmitted(true);
    if (isPass) {
      onPass?.(question.id);
    } else {
      onNeedsWork(question.id, `심사위원 셀프 채점 ${checkedCount}/4점 (${question.part})`);
    }
  };

  return (
    <div className="space-y-4">
      {/* 파트 선택 */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {MOCK_QUESTIONS.map((q) => (
          <button
            key={q.id}
            type="button"
            onClick={() => {
              setSelectedId(q.id);
              resetAll(q);
            }}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
              q.id === question.id
                ? 'bg-blue-700 text-white'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            {q.part}
          </button>
        ))}
      </div>

      {/* 문제 박스 */}
      <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-blue-100 text-blue-800 px-2.5 py-0.5 text-xs font-bold">
            {question.title}
          </span>
          <span className="text-[11px] font-bold text-slate-500">
            준비 {question.prepSeconds}초 · 답변 {question.speakSeconds}초
          </span>
        </div>

        {/* Part 4 표 렌더링 */}
        {question.tableData && (
          <div className="rounded-xl border border-slate-200 overflow-hidden text-xs">
            <div className="bg-slate-800 text-white font-bold px-3 py-2">
              {question.tableData.header}
            </div>
            <div className="divide-y divide-slate-200 bg-slate-50">
              {question.tableData.rows.map((r, i) => (
                <div key={i} className="px-3 py-2 flex flex-col gap-0.5">
                  <div className="flex justify-between gap-2">
                    <span className="font-bold text-blue-800 shrink-0">{r.col1}</span>
                    <span className="text-slate-800 font-medium text-right">{r.col2}</span>
                  </div>
                  {r.note && (
                    <span className="text-rose-600 font-extrabold text-[11px] text-right">
                      {r.note}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-sm font-bold text-slate-900 leading-relaxed bg-slate-50 rounded-xl p-3.5 border border-slate-100">
          {question.prompt}
        </p>

        <p className="text-xs text-blue-800 bg-blue-50 rounded-xl px-3 py-2 font-medium">
          💡 <strong>채점관 힌트:</strong> {question.koreanHint}
        </p>

        {/* 타이머 상태 영역 */}
        <div
          className={`rounded-2xl p-4 text-center transition-colors ${
            phase === 'speak'
              ? 'bg-rose-50 border-2 border-rose-400'
              : phase === 'prep'
              ? 'bg-amber-50 border-2 border-amber-300'
              : 'bg-slate-50 border border-slate-200'
          }`}
        >
          <p className="text-xs font-extrabold uppercase tracking-wider mb-1 text-slate-500">
            {phase === 'ready' && '실전 토스 타이머 대기 중'}
            {phase === 'prep' && '준비 시간 (입속으로 만능문장 정리!)'}
            {phase === 'speak' && (isRecording ? '🔴 녹음 중 — 3초 침묵 금지!' : '답변 시간 — 크게 말하세요!')}
            {phase === 'review' && '답변 종료! 내 녹음 확인 & 셀프 채점'}
          </p>
          <p
            className={`text-4xl font-black tabular-nums ${
              phase === 'speak' ? 'text-rose-600' : phase === 'prep' ? 'text-amber-600' : 'text-slate-800'
            }`}
          >
            {secondsLeft}초
          </p>

          {recError && <p className="mt-2 text-xs text-amber-700 font-semibold">{recError}</p>}

          <div className="mt-3 flex justify-center gap-2">
            {phase === 'ready' && (
              <button
                type="button"
                onClick={startTest}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 px-5 py-2.5 text-sm font-bold text-white shadow-xs"
              >
                <Play className="h-4 w-4" />
                실전 타이머 시작
              </button>
            )}
            {phase === 'prep' && (
              <button
                type="button"
                onClick={skipPrepToSpeak}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-5 py-2.5 text-sm font-bold text-white"
              >
                <Mic className="h-4 w-4" />
                준비 끝! 바로 말하기
              </button>
            )}
            {phase === 'speak' && (
              <button
                type="button"
                onClick={finishSpeakingEarly}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-5 py-2.5 text-sm font-bold text-white"
              >
                <Square className="h-4 w-4" />
                답변 종료하기
              </button>
            )}
            {phase === 'review' && (
              <button
                type="button"
                onClick={() => resetAll(question)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                다시 도전
              </button>
            )}
          </div>
        </div>

        {/* 리뷰 및 심사위원 셀프 채점표 */}
        {phase === 'review' && (
          <div className="space-y-4 pt-2 border-t border-slate-100">
            {audioUrl && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <p className="text-xs font-bold text-slate-600 mb-2">🎧 방금 녹음한 내 목소리 듣기</p>
                <audio controls src={audioUrl} className="w-full h-9" />
              </div>
            )}

            <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-blue-900">만능문장 모범 답변</span>
                <button
                  type="button"
                  onClick={() => speak(question.sampleAnswer, 0.9)}
                  className="inline-flex items-center gap-1 rounded-full bg-blue-700 text-white px-2.5 py-1 text-[11px] font-bold"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  원어민 듣기
                </button>
              </div>
              <p className="text-xs text-slate-800 leading-relaxed font-medium">
                {question.sampleAnswer}
              </p>
            </div>

            {/* 심사위원 셀프 채점표 */}
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold text-slate-700">
                📋 심사위원 셀프 채점표 (지킨 항목을 체크하세요)
              </h4>
              {question.rubricChecklist.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setChecks((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                  }
                  className={`w-full flex items-start gap-2.5 rounded-xl border p-3 text-left text-xs font-semibold transition-colors ${
                    checks[idx]
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  {checks[idx] ? (
                    <CheckSquare className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <UncheckedIcon className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <span>{item}</span>
                </button>
              ))}
              {!submitted && (
                <button
                  type="button"
                  onClick={submitRubric}
                  className="w-full rounded-xl bg-blue-700 hover:bg-blue-800 py-3 text-sm font-bold text-white shadow-xs"
                >
                  채점관 피드백 받기 ({checkedCount} / 4 체크)
                </button>
              )}
            </div>

            {submitted && (
              <ExaminerFeedback
                feedback={isPass ? question.feedbackPass : question.feedbackNeedsWork}
                variant={isPass ? 'pass' : 'needsWork'}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
