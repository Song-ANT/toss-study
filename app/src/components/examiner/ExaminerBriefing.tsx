import { ShieldCheck } from 'lucide-react';

interface ExaminerBriefingProps {
  day: number;
  message: string;
}

export function ExaminerBriefing({ day, message }: ExaminerBriefingProps) {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-blue-900 to-indigo-900 p-4 text-white shadow-sm">
      <div className="flex items-center gap-2 mb-2">
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-400/20 text-amber-300">
          <ShieldCheck className="h-4 w-4" />
        </span>
        <span className="text-xs font-bold tracking-wide text-amber-300">
          Day {day} · 오늘의 채점관 멘토 브리핑
        </span>
      </div>
      <p className="text-sm leading-relaxed text-blue-50 font-medium">“{message}”</p>
    </div>
  );
}
