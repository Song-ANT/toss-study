import { CheckCircle2, Circle, Youtube, BookOpen, Mic, ChevronRight, Clock } from 'lucide-react';
import { CURRICULUM_DAYS } from '../data/curriculum';
import { DayChecklist, TabId, UserProgress } from '../types';
import { ExaminerBriefing } from '../components/examiner/ExaminerBriefing';

interface TodayPageProps {
  progress: UserProgress;
  onSelectDay: (day: number) => void;
  onToggleChecklist: (day: number, key: keyof DayChecklist) => void;
  onNavigateTab: (tab: TabId) => void;
}

export function TodayPage({
  progress,
  onSelectDay,
  onToggleChecklist,
  onNavigateTab,
}: TodayPageProps) {
  const plan = CURRICULUM_DAYS.find((d) => d.day === progress.currentDay) || CURRICULUM_DAYS[0];
  const checklist = progress.dayChecklists[plan.day] || {
    videoDone: false,
    studyDone: false,
    examDone: false,
  };

  const steps: {
    key: keyof DayChecklist;
    stepNum: string;
    title: string;
    desc: string;
    time: string;
    tab: TabId;
    icon: typeof Youtube;
    color: string;
  }[] = [
    {
      key: 'videoDone',
      stepNum: 'STEP 1',
      title: '유튜브 강의 시청 (시계토끼제니쌤)',
      desc: plan.videoGoal,
      time: '20~30분',
      tab: 'videos',
      icon: Youtube,
      color: 'text-rose-600 bg-rose-50',
    },
    {
      key: 'studyDone',
      stepNum: 'STEP 2',
      title: '단어 & 만능문장 암기 모드',
      desc: plan.studyGoal,
      time: '20~40분',
      tab: 'study',
      icon: BookOpen,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      key: 'examDone',
      stepNum: 'STEP 3',
      title: '인앱 퀴즈 & 실전 타이머 시험',
      desc: plan.examGoal,
      time: '20~50분',
      tab: 'exam',
      icon: Mic,
      color: 'text-emerald-600 bg-emerald-50',
    },
  ];

  return (
    <div className="space-y-4">
      {/* 평일 20일 일차 선택기 */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            평일 20일 커리큘럼 (주말 제외)
          </h2>
          <span className="text-xs font-semibold text-blue-700">{plan.week}주차</span>
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {CURRICULUM_DAYS.map((d) => {
            const c = progress.dayChecklists[d.day];
            const isAllDone = Boolean(c?.videoDone && c?.studyDone && c?.examDone);
            const isSelected = d.day === plan.day;
            return (
              <button
                key={d.day}
                type="button"
                onClick={() => onSelectDay(d.day)}
                className={`shrink-0 flex flex-col items-center justify-center w-12 h-14 rounded-2xl border text-xs font-bold transition-all ${
                  isSelected
                    ? 'bg-blue-700 text-white border-blue-700 shadow-sm scale-[1.03]'
                    : isAllDone
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                }`}
              >
                <span className="text-[10px] opacity-80">Day</span>
                <span className="text-sm font-extrabold">{d.day}</span>
                {isAllDone && !isSelected && (
                  <span className="text-[10px] text-emerald-600 leading-none">✓</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 오늘의 테마 헤더 */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5 mb-2">
          <span className="rounded-full bg-blue-100 text-blue-800 px-2.5 py-0.5 text-xs font-bold">
            Day {plan.day}
          </span>
          {plan.parts.map((p) => (
            <span
              key={p}
              className="rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 text-xs font-semibold"
            >
              {p}
            </span>
          ))}
          <span className="ml-auto inline-flex items-center gap-1 text-xs text-slate-500 font-medium">
            <Clock className="h-3.5 w-3.5" />
            {plan.recommendedMinutes}
          </span>
        </div>
        <h3 className="text-lg font-extrabold text-slate-900">{plan.theme}</h3>
      </div>

      {/* 오늘의 채점관 브리핑 */}
      <ExaminerBriefing day={plan.day} message={plan.examinerBriefing} />

      {/* 오늘의 3단계 학습 루틴 */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          오늘의 3단계 루틴 (완료하면 체크하세요)
        </h3>
        {steps.map((s) => {
          const Icon = s.icon;
          const done = checklist[s.key];
          return (
            <div
              key={s.key}
              className={`rounded-2xl border p-3.5 transition-all ${
                done
                  ? 'bg-emerald-50/50 border-emerald-200'
                  : 'bg-white border-slate-200 shadow-xs'
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => onToggleChecklist(plan.day, s.key)}
                  aria-label={`${s.title} 완료 체크`}
                  className="mt-0.5 shrink-0 text-slate-400 hover:text-emerald-600 transition-colors"
                >
                  {done ? (
                    <CheckCircle2 className="h-6 w-6 text-emerald-600 fill-emerald-100" />
                  ) : (
                    <Circle className="h-6 w-6" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${s.color}`}>
                      <Icon className="h-3 w-3" />
                      {s.stepNum}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">{s.time}</span>
                  </div>
                  <p className={`text-sm font-bold ${done ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                    {s.title}
                  </p>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{s.desc}</p>
                  <button
                    type="button"
                    onClick={() => onNavigateTab(s.tab)}
                    className="mt-2.5 inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors"
                  >
                    바로 시작하기
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
