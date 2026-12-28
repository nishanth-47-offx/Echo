import { Check, MoreVertical } from 'lucide-react';
import type { Track } from '../data/tracks';
import { formatTime } from '../utils/musicLogic';
import { AlbumArtwork } from './AlbumArtwork';
import { Icon3DHeart, Icon3DPause, Icon3DPlay } from './Icons3D';

interface TrackRowProps {
  track: Track;
  index?: number;
  isActive: boolean;
  isPlaying: boolean;
  isLiked: boolean;
  isDownloaded?: boolean;
  compact?: boolean;
  onPlaySelect: (track: Track) => void;
  onToggleLike: (trackId: string) => void;
  onOpenMenu: (track: Track) => void;
}

export function TrackRow({
  track,
  index,
  isActive,
  isPlaying,
  isLiked,
  isDownloaded = false,
  compact = false,
  onPlaySelect,
  onToggleLike,
  onOpenMenu,
}: TrackRowProps) {
  const showPlaying = isActive && isPlaying;

  return (
    <div
      className={`group relative flex items-center gap-3 rounded-[22px] p-2 sm:px-3 transition-all duration-300 ${
        isActive
          ? 'glass-panel is-glow-active'
          : 'border border-transparent hover:bg-white/[0.05] hover:border-white/[0.08]'
      }`}
      style={
        showPlaying
          ? {
              borderColor: `${track.accentHex}70`,
              boxShadow: `inset 0 1px 0 rgba(255,255,255,0.24), 0 0 28px -10px ${track.accentHex}88`,
            }
          : isActive
            ? { borderColor: 'rgba(255,255,255,0.16)' }
            : undefined
      }
    >
      <button
        type="button"
        onClick={() => onPlaySelect(track)}
        aria-label={showPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
        className="flex flex-1 min-w-0 items-center gap-3 text-left min-h-[48px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-2xl"
      >
        {typeof index === 'number' && !compact && (
          <span className="hidden sm:inline-block w-5 text-center font-mono text-xs text-slate-500 tabular-nums shrink-0">
            {String(index + 1).padStart(2, '0')}
          </span>
        )}

        <div className="relative h-12 w-12 shrink-0 rounded-[14px] overflow-hidden shadow-lg border border-white/10">
          <AlbumArtwork
            src={track.coverUrl}
            alt={`${track.title} cover`}
            accentHex={track.accentHex}
            className="h-full w-full"
          />
          <div
            className={`absolute inset-0 flex items-center justify-center bg-black/48 transition-opacity ${
              isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
          >
            {showPlaying ? <Icon3DPause size={18} /> : <Icon3DPlay size={18} />}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <p
              className="truncate text-[15px] font-semibold transition-colors"
              style={{ color: showPlaying ? track.accentHex : '#f4f7fc' }}
            >
              {track.title}
            </p>
            {isDownloaded && (
              <span
                title="Downloaded offline"
                aria-label="Downloaded offline"
                className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300"
              >
                <Check className="h-2.5 w-2.5" />
              </span>
            )}
          </div>
          <p className="truncate text-xs text-slate-400 mt-0.5">
            {track.artist}
            <span aria-hidden="true" className="mx-1.5 text-slate-600">·</span>
            <span>{track.genre}</span>
          </p>
        </div>

        {!compact && (
          <span className="hidden md:inline-block font-mono text-xs text-slate-500 tabular-nums shrink-0 mr-2">
            {track.bpm} BPM
          </span>
        )}

        <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
          {formatTime(track.duration)}
        </span>
      </button>

      <div className="flex items-center shrink-0">
        {!compact && (
          <button
            type="button"
            onClick={() => onToggleLike(track.id)}
            aria-label={isLiked ? `Unlike ${track.title}` : `Like ${track.title}`}
            aria-pressed={isLiked}
            className="hidden sm:flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/8 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Icon3DHeart active={isLiked} size={18} />
          </button>
        )}

        <button
          type="button"
          onClick={() => onOpenMenu(track)}
          aria-label={`More options for ${track.title}`}
          className="flex h-10 w-10 items-center justify-center rounded-full text-slate-400 hover:bg-white/8 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <MoreVertical className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
