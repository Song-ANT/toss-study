import { CalendarCheck, Youtube, BookOpen, Mic, BookmarkX } from 'lucide-react';
import { TabId } from '../../types';

interface BottomNavProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
  wrongCount: number;
}

const TABS: { id: TabId; label: string; icon: typeof CalendarCheck }[] = [
  { id: 'today', label: '오늘의 학습', icon: CalendarCheck },
  { id: 'videos', label: '강의', icon: Youtube },
  { id: 'study', label: '암기장', icon: BookOpen },
  { id: 'exam', label: '시험', icon: Mic },
  { id: 'wrong', label: '오답노트', icon: BookmarkX },
];

export function BottomNav({ activeTab, onChange, wrongCount }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 flex justify-center pointer-events-none">
      <div className="w-full max-w-md bg-white border-t border-slate-200 px-1 pt-1.5 pb-[max(env(safe-area-inset-bottom),0.5rem)] shadow-[0_-4px_16px_rgba(15,23,42,0.06)] pointer-events-auto">
        <div className="grid grid-cols-5 gap-0.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChange(tab.id)}
                className={`relative flex flex-col items-center justify-center rounded-xl py-1.5 transition-colors ${
                  active ? 'text-blue-700 bg-blue-50/80' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <div className="relative">
                  <Icon className={`h-5 w-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
                  {tab.id === 'wrong' && wrongCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                      {wrongCount > 99 ? '99+' : wrongCount}
                    </span>
                  )}
                </div>
                <span className={`mt-1 text-[11px] ${active ? 'font-bold' : 'font-medium'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
