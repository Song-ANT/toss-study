import { CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';
import { FeedbackThreeStep } from '../../types';

interface ExaminerFeedbackProps {
  feedback: FeedbackThreeStep;
  variant?: 'pass' | 'needsWork';
}

export function ExaminerFeedback({ feedback, variant = 'needsWork' }: ExaminerFeedbackProps) {
  const isPass = variant === 'pass';
  return (
    <div
      className={`rounded-2xl border p-4 space-y-3 ${
        isPass
          ? 'bg-emerald-50/70 border-emerald-200'
          : 'bg-amber-50/70 border-amber-200'
      }`}
    >
      <div className="flex items-center gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
            isPass ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'
          }`}
        >
          {isPass ? '채점관 멘토 합격 피드백' : '채점관 멘토 3단계 처방전'}
        </span>
      </div>

      <div className="space-y-2.5 text-sm">
        <div className="flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-slate-800 mr-1.5">① 안심</span>
            <span className="text-slate-700 leading-relaxed">{feedback.reassure}</span>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-slate-800 mr-1.5">② 핵심 진단</span>
            <span className="text-slate-700 leading-relaxed">{feedback.diagnosis}</span>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <Sparkles className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-slate-800 mr-1.5">③ 즉석 처방</span>
            <span className="text-slate-800 font-medium leading-relaxed">{feedback.prescription}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
