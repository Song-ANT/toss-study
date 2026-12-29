import { useState, useEffect, useRef, useCallback } from 'react';
import { Mic, Square, Play, Volume2, RotateCcw, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { MOCK_QUESTIONS } from '../../data/mockQuestions';
import { AutoGradeResult, MockQuestion } from '../../types';
import { playBeep } from '../../hooks/useAudioRecorder';
import { useSpeech } from '../../hooks/useSpeech';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { gradeSpeakingResponse } from '../../utils/autoGrader';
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
  const [gradeResult, setGradeResult] = useState<AutoGradeResult | null>(null);
  const [manualEdit, setManualEdit] = useState('');

  const { speak, isSpeaking } = useSpeech();
  const {
    isListening,
    transcript,
    error: sttError,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  const timerRef = useRef<number | null>(null);

  const runAutoGrade = useCallback(
    (finalText: string) => {
      const graded = gradeSpeakingResponse(question, finalText);
      setGradeResult(graded);
      setManualEdit(finalText);
      if (graded.passed) {
        onPass?.(question.id);
      } else {
        onNeedsWork(
          question.id,
          `자동 채점 ${graded.score}점 (${graded.estimatedGrade} · ${question.part})`
        );
      }
    },
    [question, onNeedsWork, onPass]
  );

  const resetAll = (targetQ: MockQuestion = question) => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    stopListening();
    resetTranscript();
    setPhase('ready');
    setSecondsLeft(targetQ.prepSeconds);
    setGradeResult(null);
    setManualEdit('');
  };

  useEffect(() => {
    if (phase !== 'prep' && phase !== 'speak') return;

    timerRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (phase === 'prep') {
            playBeep(960, 260);
            setPhase('speak');
            startListening();
            return question.speakSeconds;
          } else {
            playBeep(520, 300);
            setPhase('review');
            stopListening().then((finalText) => {
              runAutoGrade(finalText);
            });
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [phase, question.speakSeconds, startListening, stopListening, runAutoGrade]);

  const startTest = () => {
    resetTranscript();
    setGradeResult(null);
    setManualEdit('');
    setSecondsLeft(question.prepSeconds);
    setPhase('prep');
  };

  const skipPrepToSpeak = () => {
    playBeep(960, 220);
    setSecondsLeft(question.speakSeconds);
    setPhase('speak');
    startListening();
  };

  const finishSpeakingEarly = async () => {
    playBeep(520, 220);
    setPhase('review');
    setSecondsLeft(0);
    const finalText = await stopListening();
    runAutoGrade(finalText);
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
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-blue-100 text-blue-800 px-2.5 py-0.5 text-xs font-bold">
            {question.title}
          </span>
          <span className="text-[11px] font-bold text-slate-500 shrink-0">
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

        {/* 타이머 & 실시간 음성인식 영역 */}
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
            {phase === 'ready' && '실전 타이머 · 자동 채점 대기 중'}
            {phase === 'prep' && '준비 시간 (입속으로 만능문장 정리!)'}
            {phase === 'speak' &&
              (isListening
                ? '🔴 영어 음성 자동 채점 인식 중...'
                : '답변 시간 — 영어로 또렷하게 말하세요!')}
            {phase === 'review' && '자동 채점 완료!'}
          </p>
          <p
            className={`text-4xl font-black tabular-nums ${
              phase === 'speak'
                ? 'text-rose-600'
                : phase === 'prep'
                ? 'text-amber-600'
                : 'text-slate-800'
            }`}
          >
            {secondsLeft}초
          </p>

          {/* 답변 중 실시간 인식 텍스트 표시 */}
          {phase === 'speak' && (
            <div className="mt-3 rounded-xl bg-white/90 border border-rose-200 p-2.5 text-left min-h-[48px]">
              <p className="text-[10px] font-bold text-rose-500 mb-0.5">실시간 인식 중인 내 영어</p>
              <p className="text-xs font-semibold text-slate-800">
                {transcript || '말씀하시면 여기에 영어가 실시간으로 적힙니다...'}
              </p>
            </div>
          )}

          {sttError && (
            <p className="mt-2 text-xs text-amber-700 font-semibold leading-relaxed">{sttError}</p>
          )}

          <div className="mt-3 flex justify-center gap-2">
            {phase === 'ready' && (
              <button
                type="button"
                onClick={startTest}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 px-5 py-2.5 text-sm font-bold text-white shadow-xs"
              >
                <Play className="h-4 w-4" />
                실전 자동채점 시작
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
                답변 종료 & 바로 채점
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

        {/* 자동 채점 결과 리포트 */}
        {phase === 'review' && gradeResult && (
          <div className="space-y-4 pt-2 border-t border-slate-100">
            {/* 점수 & 예상 등급 배너 */}
            <div
              className={`rounded-2xl p-4 border flex items-center justify-between ${
                gradeResult.passed
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-rose-50 border-rose-200'
              }`}
            >
              <div>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-extrabold ${
                    gradeResult.passed ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {gradeResult.passed ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  {gradeResult.passed ? '자동 채점 합격!' : '보완 필요 (오답노트 자동 저장)'}
                </span>
                <p className="text-2xl font-black text-slate-900 mt-0.5">
                  {gradeResult.score}점{' '}
                  <span className="text-sm font-bold text-slate-500">
                    / 예상 {gradeResult.estimatedGrade}
                  </span>
                </p>
              </div>
              <div className="text-right text-xs font-bold text-slate-600">
                <p>인식 단어 수</p>
                <p className="text-base font-black text-slate-900">
                  {gradeResult.wordCount} / {gradeResult.targetWordCount}
                </p>
              </div>
            </div>

            {/* Part 1: 단어별 발음 인식 결과 */}
            {gradeResult.readingBreakdown && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5">
                <p className="text-xs font-extrabold text-slate-700">
                  📖 단어별 인식 결과 (초록: 정확함 / 빨강: 누락·발음 흐림)
                </p>
                <div className="flex flex-wrap gap-1 leading-relaxed text-xs font-bold">
                  {gradeResult.readingBreakdown.map((item, i) => (
                    <span
                      key={i}
                      className={`rounded px-1.5 py-0.5 ${
                        item.hit
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-700 line-through'
                      }`}
                    >
                      {item.word}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Part 2~5: 핵심 키워드 매칭 결과 */}
            {!gradeResult.readingBreakdown && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                <p className="text-xs font-extrabold text-slate-700">🎯 핵심 키워드 자동 채점</p>
                <div className="flex flex-wrap gap-1.5">
                  {gradeResult.matchedKeywords.map((kw) => (
                    <span
                      key={`hit-${kw}`}
                      className="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-xs font-bold"
                    >
                      ✓ {kw}
                    </span>
                  ))}
                  {gradeResult.missedKeywords.map((kw) => (
                    <span
                      key={`miss-${kw}`}
                      className="rounded-full bg-rose-100 text-rose-700 px-2.5 py-0.5 text-xs font-bold"
                    >
                      ✕ {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 내가 말한 내용 확인 + 수동 보정 재채점 */}
            <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-2">
              <p className="text-xs font-extrabold text-slate-700">🎤 내가 말한 영어 (인식 결과)</p>
              <textarea
                rows={2}
                value={manualEdit}
                onChange={(e) => setManualEdit(e.target.value)}
                placeholder="마이크 인식이 안 되었거나 잘못 들린 단어가 있다면 직접 입력해 재채점할 수 있습니다."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => runAutoGrade(manualEdit)}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                이 내용으로 다시 채점하기
              </button>
            </div>

            {/* 채점관 3단계 자동 피드백 */}
            <ExaminerFeedback
              feedback={gradeResult.feedback}
              variant={gradeResult.passed ? 'pass' : 'needsWork'}
            />

            {/* 모범 답변 비교 + 원어민 듣기 */}
            <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-blue-900">만능문장 모범 답변</span>
                <button
                  type="button"
                  onClick={() => speak(question.sampleAnswer, 0.85)}
                  className="inline-flex items-center gap-1 rounded-full bg-blue-700 text-white px-2.5 py-1 text-[11px] font-bold"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  {isSpeaking ? '재생 중...' : '원어민 듣기'}
                </button>
              </div>
              <p className="text-xs text-slate-800 leading-relaxed font-medium">
                {question.sampleAnswer}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
