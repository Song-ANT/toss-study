import { ExternalLink, CheckCircle2, Circle, ShieldCheck, StickyNote } from 'lucide-react';
import { VideoItem } from '../../types';

interface VideoCardProps {
  video: VideoItem;
  watched: boolean;
  note: string;
  onToggleWatched: () => void;
  onChangeNote: (note: string) => void;
}

export function VideoCard({
  video,
  watched,
  note,
  onToggleWatched,
  onChangeNote,
}: VideoCardProps) {
  return (
    <div
      className={`rounded-2xl border p-4 transition-all ${
        watched ? 'bg-slate-50 border-emerald-200' : 'bg-white border-slate-200 shadow-xs'
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-blue-100 text-blue-800 px-2 py-0.5 text-[11px] font-bold">
            Day {video.day}
          </span>
          <span className="rounded-full bg-slate-100 text-slate-700 px-2 py-0.5 text-[11px] font-semibold">
            {video.part}
          </span>
          <span className="text-[11px] text-slate-400 font-medium">{video.duration}</span>
        </div>
        <button
          type="button"
          onClick={onToggleWatched}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-colors ${
            watched
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {watched ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
          {watched ? '시청 완료' : '미시청'}
        </button>
      </div>

      <h3 className={`text-sm font-extrabold leading-snug mb-2.5 ${watched ? 'text-slate-500' : 'text-slate-900'}`}>
        {video.title}
      </h3>

      <div className="rounded-xl bg-blue-50/80 border border-blue-100 p-2.5 mb-3 flex items-start gap-2">
        <ShieldCheck className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" />
        <p className="text-xs text-blue-950 leading-relaxed">
          <strong className="font-bold">채점관 핵심 포인트:</strong> {video.examinerFocus}
        </p>
      </div>

      <a
        href={video.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.99] py-2.5 text-sm font-bold text-white shadow-xs transition-all"
      >
        유튜브 앱에서 바로 보기
        <ExternalLink className="h-4 w-4" />
      </a>

      <div className="mt-3">
        <label className="flex items-center gap-1 text-[11px] font-bold text-slate-500 mb-1">
          <StickyNote className="h-3 w-3" />
          나만의 핵심 메모 (자동 저장)
        </label>
        <input
          type="text"
          value={note}
          onChange={(e) => onChangeNote(e.target.value)}
          placeholder="예: 나열 억양 A↑ B↑ and C↓ 기억하기!"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
        />
      </div>
    </div>
  );
}
