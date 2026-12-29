import { useState } from 'react';
import { Volume2, Trash2, Download, Upload, RotateCcw, Settings, Sparkles } from 'lucide-react';
import { TargetGrade, UserProgress } from '../types';
import { MAGIC_SENTENCES } from '../data/magicSentences';
import { VOCAB_ITEMS } from '../data/vocab';
import { MOCK_QUESTIONS } from '../data/mockQuestions';
import { useSpeech } from '../hooks/useSpeech';
import { QuizRunner } from '../components/exam/QuizRunner';

interface WrongNotesPageProps {
  progress: UserProgress;
  onRemoveWrongNote: (type: 'magic' | 'vocab' | 'speaking', refId: string) => void;
  onAddWrongNote: (type: 'magic' | 'vocab' | 'speaking', refId: string, reason: string) => void;
  onUpdateSettings: (examDate: string, targetGrade: TargetGrade) => void;
  onExportJson: () => string;
  onImportJson: (jsonStr: string) => boolean;
  onReset: () => void;
}

const GRADES: TargetGrade[] = ['IM2', 'IM3', 'IH', 'AL'];

export function WrongNotesPage({
  progress,
  onRemoveWrongNote,
  onAddWrongNote,
  onUpdateSettings,
  onExportJson,
  onImportJson,
  onReset,
}: WrongNotesPageProps) {
  const [retestMode, setRetestMode] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const { speak } = useSpeech();

  const wrongMagicItems = progress.wrongNotes
    .filter((w) => w.type === 'magic')
    .map((w) => MAGIC_SENTENCES.find((m) => m.id === w.refId))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  const handleDownloadBackup = () => {
    const data = onExportJson();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `toss-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('학습 기록 JSON 백업 파일을 다운로드했습니다.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportJson(String(reader.result || ''));
      setStatusMsg(ok ? '백업 데이터를 성공적으로 복원했습니다!' : '올바른 JSON 백업 파일이 아닙니다.');
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5">
      {/* 오답노트 헤더 */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              취약 문장 오답노트 ({progress.wrongNotes.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              시험장 직전에 여기 있는 문장만 0으로 만들어도 합격합니다.
            </p>
          </div>
          {wrongMagicItems.length > 0 && (
            <button
              type="button"
              onClick={() => setRetestMode((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl bg-blue-700 hover:bg-blue-800 px-3 py-2 text-xs font-bold text-white"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {retestMode ? '목록 보기' : '오답 재시험'}
            </button>
          )}
        </div>

        {retestMode && wrongMagicItems.length > 0 ? (
          <div className="pt-2">
            <QuizRunner
              sourceItems={wrongMagicItems}
              onWrong={(refId, reason) => onAddWrongNote('magic', refId, reason)}
              onCorrect={(refId) => onRemoveWrongNote('magic', refId)}
            />
          </div>
        ) : progress.wrongNotes.length === 0 ? (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center">
            <p className="text-sm font-bold text-emerald-800">오답노트가 비어 있습니다! 👏</p>
            <p className="text-xs text-emerald-700 mt-1">
              암기장에서 헷갈리는 문장을 누르거나 퀴즈에서 틀리면 자동으로 여기에 모입니다.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {progress.wrongNotes.map((w) => {
              let title = '';
              let sub = '';
              let speakText = '';
              if (w.type === 'magic') {
                const m = MAGIC_SENTENCES.find((x) => x.id === w.refId);
                if (!m) return null;
                title = m.english;
                sub = m.korean;
                speakText = m.english;
              } else if (w.type === 'vocab') {
                const v = VOCAB_ITEMS.find((x) => x.id === w.refId);
                if (!v) return null;
                title = v.english;
                sub = v.korean;
                speakText = v.english;
              } else {
                const q = MOCK_QUESTIONS.find((x) => x.id === w.refId);
                if (!q) return null;
                title = q.title;
                sub = q.sampleAnswer;
                speakText = q.sampleAnswer;
              }

              return (
                <div
                  key={w.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-md bg-rose-100 text-rose-700 px-1.5 py-0.5 text-[10px] font-bold mb-1">
                      {w.reason}
                    </span>
                    <p className="text-sm font-extrabold text-slate-900 leading-snug">{title}</p>
                    <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{sub}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => speak(speakText, 0.85)}
                      aria-label="발음 듣기"
                      className="rounded-lg bg-blue-100 text-blue-700 p-2 hover:bg-blue-200"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveWrongNote(w.type, w.refId)}
                      aria-label="오답 제거"
                      className="rounded-lg bg-slate-200 text-slate-600 p-2 hover:bg-rose-100 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 개인 학습 설정 & 데이터 백업 */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Settings className="h-4 w-4 text-slate-500" />
          <h3 className="text-sm font-extrabold text-slate-900">개인 목표 & 데이터 백업</h3>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">1월 시험 예정일</label>
            <input
              type="date"
              value={progress.settings.examDate}
              onChange={(e) => onUpdateSettings(e.target.value, progress.settings.targetGrade)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-800"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">목표 등급</label>
            <div className="grid grid-cols-4 gap-1">
              {GRADES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => onUpdateSettings(progress.settings.examDate, g)}
                  className={`rounded-lg py-2 text-xs font-extrabold transition-colors ${
                    progress.settings.targetGrade === g
                      ? 'bg-blue-700 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 py-2.5 text-xs font-bold text-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            기록 백업 (JSON)
          </button>
          <label className="cursor-pointer flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 py-2.5 text-xs font-bold text-slate-800">
            <Upload className="h-3.5 w-3.5" />
            백업 불러오기
            <input type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
          </label>
        </div>

        {statusMsg && (
          <p className="text-xs font-semibold text-blue-700 bg-blue-50 rounded-lg px-3 py-2">
            {statusMsg}
          </p>
        )}

        <button
          type="button"
          onClick={() => {
            if (window.confirm('모든 학습 진도와 오답노트를 초기화할까요?')) {
              onReset();
              setStatusMsg('학습 기록이 초기화되었습니다.');
            }
          }}
          className="w-full inline-flex items-center justify-center gap-1 text-xs font-semibold text-slate-400 hover:text-rose-600 pt-1"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          전체 학습 기록 초기화
        </button>
      </div>
    </div>
  );
}
