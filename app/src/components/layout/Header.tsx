import { Award, Calendar } from 'lucide-react';
import { UserProgress } from '../../types';

interface HeaderProps {
  progress: UserProgress;
}

export function Header({ progress }: HeaderProps) {
  const completedDaysCount = Object.values(progress.dayChecklists).filter(
    (c) => c.videoDone && c.studyDone && c.examDone
  ).length;
  const percent = Math.round((completedDaysCount / 20) * 100);

  const calcDDay = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exam = new Date(progress.settings.examDate);
    exam.setHours(0, 0, 0, 0);
    const diff = Math.ceil((exam.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (Number.isNaN(diff)) return 'D-Day';
    if (diff === 0) return 'D-Day!';
    if (diff > 0) return `D-${diff}`;
    return `D+${Math.abs(diff)}`;
  };

  return (
    <header className="sticky top-0 z-20 bg-blue-950 text-white px-4 pt-[max(env(safe-area-inset-top),0.875rem)] pb-3 shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 font-black text-sm tracking-tight shadow-inner">
            TS
          </span>
          <div>
            <h1 className="text-base font-extrabold leading-tight tracking-tight">토스공부</h1>
            <p className="text-[11px] text-blue-200 leading-tight">평일 20일 · 채점관 멘토 모드</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-900/90 border border-blue-700 px-2.5 py-1 text-xs font-bold text-amber-300">
            <Award className="h-3.5 w-3.5" />
            목표 {progress.settings.targetGrade}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-2.5 py-1 text-xs font-bold text-white">
            <Calendar className="h-3.5 w-3.5" />
            {calcDDay()}
          </span>
        </div>
      </div>

      <div className="mt-2.5">
        <div className="flex items-center justify-between text-[11px] text-blue-200 mb-1">
          <span>현재 학습: <strong className="text-white">Day {progress.currentDay}</strong> / 20</span>
          <span>완주율 <strong className="text-white">{percent}%</strong> ({completedDaysCount}/20일)</span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-blue-900 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-300"
            style={{ width: `${Math.max(percent, 3)}%` }}
          />
        </div>
      </div>
    </header>
  );
}
