import { Check, ListPlus, Plus, Trash2, User, X } from 'lucide-react';
import type { Track } from '../data/tracks';
import { AlbumArtwork } from './AlbumArtwork';
import { Icon3DDownload, Icon3DHeart, Icon3DPlay } from './Icons3D';

interface TrackActionSheetProps {
  track: Track;
  isLiked: boolean;
  isDownloaded: boolean;
  onClose: () => void;
  onPlayNow: (track: Track) => void;
  onPlayNext: (trackId: string) => void;
  onToggleLike: (trackId: string) => void;
  onToggleDownload: (trackId: string) => void;
  onAddToPlaylist: (trackId: string) => void;
  onViewArtist: (artistName: string) => void;
}

export function TrackActionSheet({
  track,
  isLiked,
  isDownloaded,
  onClose,
  onPlayNow,
  onPlayNext,
  onToggleLike,
  onToggleDownload,
  onAddToPlaylist,
  onViewArtist,
}: TrackActionSheetProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-md p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Options for ${track.title}`}
      onClick={onClose}
    >
      <div
        className="glass-panel w-full sm:max-w-sm rounded-t-[32px] sm:rounded-[30px] p-5 pb-8 sm:pb-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="gloss-sheen" aria-hidden="true" />
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20 sm:hidden" aria-hidden="true" />

        <div className="relative z-10 flex items-center gap-3 pb-4 border-b border-white/10">
          <AlbumArtwork
            src={track.coverUrl}
            alt={track.title}
            accentHex={track.accentHex}
            className="h-12 w-12 rounded-2xl shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-base font-semibold text-white">
              {track.title}
            </p>
            <p className="truncate text-xs text-slate-400">
              {track.artist} · {track.album}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close options"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/8 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative z-10 mt-3 space-y-1">
          <button
            type="button"
            onClick={() => {
              onPlayNow(track);
              onClose();
            }}
            className="flex w-full items-center gap-3.5 rounded-2xl px-3.5 min-h-[48px] text-sm font-medium text-white hover:bg-white/10 transition-colors"
          >
            <Icon3DPlay size={18} />
            Play now
          </button>

          <button
            type="button"
            onClick={() => {
              onPlayNext(track.id);
              onClose();
            }}
            className="flex w-full items-center gap-3.5 rounded-2xl px-3.5 min-h-[48px] text-sm font-medium text-slate-100 hover:bg-white/10 transition-colors"
          >
            <ListPlus className="h-4 w-4 text-slate-300" />
            Play next
          </button>

          <button
            type="button"
            onClick={() => {
              onToggleLike(track.id);
              onClose();
            }}
            className="flex w-full items-center gap-3.5 rounded-2xl px-3.5 min-h-[48px] text-sm font-medium text-slate-100 hover:bg-white/10 transition-colors"
          >
            <Icon3DHeart active={isLiked} size={18} />
            {isLiked ? 'Remove from Liked Music' : 'Add to Liked Music'}
          </button>

          <button
            type="button"
            onClick={() => {
              onToggleDownload(track.id);
              onClose();
            }}
            className="flex w-full items-center justify-between gap-3.5 rounded-2xl px-3.5 min-h-[48px] text-sm font-medium text-slate-100 hover:bg-white/10 transition-colors"
          >
            <span className="flex items-center gap-3.5">
              {isDownloaded ? (
                <Trash2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <Icon3DDownload active={isDownloaded} accent={track.accentHex} size={18} />
              )}
              {isDownloaded ? 'Remove download' : 'Download offline'}
            </span>
            {isDownloaded && <Check className="h-4 w-4 text-emerald-400" />}
          </button>

          <button
            type="button"
            onClick={() => {
              onAddToPlaylist(track.id);
              onClose();
            }}
            className="flex w-full items-center gap-3.5 rounded-2xl px-3.5 min-h-[48px] text-sm font-medium text-slate-100 hover:bg-white/10 transition-colors"
          >
            <Plus className="h-4 w-4 text-slate-300" />
            Save to playlist
          </button>

          <button
            type="button"
            onClick={() => {
              onViewArtist(track.artist);
              onClose();
            }}
            className="flex w-full items-center gap-3.5 rounded-2xl px-3.5 min-h-[48px] text-sm font-medium text-slate-100 hover:bg-white/10 transition-colors"
          >
            <User className="h-4 w-4 text-slate-300" />
            Go to artist
          </button>
        </div>
      </div>
    </div>
  );
}

interface ProfileSheetProps {
  accentHex: string;
  likedCount: number;
  downloadsCount: number;
  localCount: number;
  addonsEnabledCount: number;
  googleEmail?: string | null;
  onClose: () => void;
  onOpenHistory: () => void;
  onOpenAddons: () => void;
  onOpenDownloads: () => void;
  onOpenYouTube: () => void;
  onOpenSettings: () => void;
}

export function ProfileSheet({
  accentHex,
  likedCount,
  downloadsCount,
  localCount,
  addonsEnabledCount,
  googleEmail,
  onClose,
  onOpenHistory,
  onOpenAddons,
  onOpenDownloads,
  onOpenYouTube,
  onOpenSettings,
}: ProfileSheetProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-md p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Account and audio profile"
      onClick={onClose}
    >
      <div
        className="glass-panel w-full sm:max-w-sm rounded-t-[32px] sm:rounded-[30px] p-6 pb-8 sm:pb-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="gloss-sheen" aria-hidden="true" />
        <div className="relative z-10 flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className="h-12 w-12 shrink-0 rounded-full flex items-center justify-center font-display text-lg font-bold bg-avatar-accent border border-white/40 shadow-lg"
              style={{
                boxShadow: `0 0 20px -4px ${accentHex}aa`,
              }}
            >
              {(googleEmail?.[0] ?? 'N').toUpperCase()}
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-semibold text-white truncate">
                {googleEmail ? googleEmail.split('@')[0] : 'Nishanth'}
              </h2>
              <p className="text-xs text-slate-400 truncate">
                {googleEmail ? googleEmail : 'Personal Listener'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/8 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-2.5 mb-5">
          <div className="rounded-2xl bg-black/30 border border-white/10 p-3 text-center">
            <p className="font-display text-xl font-bold text-white tabular-nums">{likedCount}</p>
            <p className="text-[11px] text-slate-400">Liked</p>
          </div>
          <div className="rounded-2xl bg-black/30 border border-white/10 p-3 text-center">
            <p className="font-display text-xl font-bold text-white tabular-nums">{downloadsCount}</p>
            <p className="text-[11px] text-slate-400">Offline</p>
          </div>
          <div className="rounded-2xl bg-black/30 border border-white/10 p-3 text-center">
            <p className="font-display text-xl font-bold text-white tabular-nums">{localCount}</p>
            <p className="text-[11px] text-slate-400">Local</p>
          </div>
        </div>

        <div className="relative z-10 space-y-2">
          <button
            type="button"
            onClick={() => {
              onOpenYouTube();
              onClose();
            }}
            className="glass-button w-full rounded-2xl px-4 min-h-[46px] text-left text-sm font-medium text-white flex items-center justify-between"
          >
            <span>YouTube Music sync</span>
            <span className="text-xs font-semibold" style={{ color: accentHex }}>
              {googleEmail ? 'Connected' : 'Sign in →'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              onOpenHistory();
              onClose();
            }}
            className="glass-button w-full rounded-2xl px-4 min-h-[46px] text-left text-sm font-medium text-white flex items-center justify-between"
          >
            <span>Listening history</span>
            <span className="text-xs text-slate-400">View →</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onOpenDownloads();
              onClose();
            }}
            className="glass-button w-full rounded-2xl px-4 min-h-[46px] text-left text-sm font-medium text-white flex items-center justify-between"
          >
            <span>Offline downloads</span>
            <span className="text-xs text-slate-400 tabular-nums">{downloadsCount} tracks</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onOpenAddons();
              onClose();
            }}
            className="glass-button w-full rounded-2xl px-4 min-h-[46px] text-left text-sm font-medium text-white flex items-center justify-between"
          >
            <span>Addons & enhancements</span>
            <span className="text-xs tabular-nums" style={{ color: accentHex }}>
              {addonsEnabledCount} active
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              onOpenSettings();
              onClose();
            }}
            className="glass-button w-full rounded-2xl px-4 min-h-[46px] text-left text-sm font-medium text-white flex items-center justify-between"
          >
            <span>Settings & integrations</span>
            <span className="text-xs text-slate-400">Open →</span>
          </button>
        </div>
      </div>
    </div>
  );
}
