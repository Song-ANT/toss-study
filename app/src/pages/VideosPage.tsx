import { useState } from 'react';
import { Youtube, ExternalLink } from 'lucide-react';
import { VIDEOS, JENNY_CHANNEL_URL } from '../data/videos';
import { ToeicPart, UserProgress } from '../types';
import { VideoCard } from '../components/study/VideoCard';

interface VideosPageProps {
  progress: UserProgress;
  onToggleWatched: (videoId: string) => void;
  onChangeNote: (videoId: string, note: string) => void;
}

const PART_FILTERS: ('전체' | ToeicPart)[] = [
  '전체',
  'Part 1',
  'Part 2',
  'Part 3',
  'Part 4',
  'Part 5',
  '만능문장',
];

export function VideosPage({ progress, onToggleWatched, onChangeNote }: VideosPageProps) {
  const [selectedPart, setSelectedPart] = useState<'전체' | ToeicPart>('전체');

  const filtered =
    selectedPart === '전체'
      ? VIDEOS
      : VIDEOS.filter((v) => v.part === selectedPart);

  return (
    <div className="space-y-4">
      {/* 시계토끼제니쌤 채널 바로가기 */}
      <a
        href={JENNY_CHANNEL_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-rose-600 to-red-600 p-4 text-white shadow-sm hover:opacity-95 transition-opacity"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
            <Youtube className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-rose-100">공식 참고 채널</p>
            <h2 className="text-base font-extrabold">시계토끼제니쌤 유튜브</h2>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1.5 text-xs font-bold">
          채널 열기
          <ExternalLink className="h-3.5 w-3.5" />
        </span>
      </a>

      {/* 파트 필터 */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {PART_FILTERS.map((part) => (
          <button
            key={part}
            type="button"
            onClick={() => setSelectedPart(part)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
              selectedPart === part
                ? 'bg-blue-700 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {part}
          </button>
        ))}
      </div>

      {/* 영상 카드 목록 */}
      <div className="space-y-3">
        {filtered.map((video) => (
          <VideoCard
            key={video.id}
            video={video}
            watched={progress.watchedVideoIds.includes(video.id)}
            note={progress.videoNotes[video.id] || ''}
            onToggleWatched={() => onToggleWatched(video.id)}
            onChangeNote={(note) => onChangeNote(video.id, note)}
          />
        ))}
      </div>
    </div>
  );
}
