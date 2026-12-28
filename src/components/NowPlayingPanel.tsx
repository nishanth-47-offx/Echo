import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ListMusic,
  Plus,
  Repeat,
  Repeat1,
  Share2,
  Shuffle,
  SlidersHorizontal,
  Trash2,
  Volume2,
  VolumeX,
  AlignLeft,
  Wrench,
} from 'lucide-react';
import type { RepeatMode, Track } from '../data/tracks';
import { clampEqGain, formatTime, getActiveLyricIndex, getProgressRatio } from '../utils/musicLogic';
import { getWordHighlightProgress } from '../utils/playerFeatures';
import { AlbumArtwork } from './AlbumArtwork';
import {
  Icon3DHeart,
  Icon3DNext,
  Icon3DPause,
  Icon3DPlay,
  Icon3DPrev,
  Icon3DWave,
} from './Icons3D';
import { NeonVisualizer } from './NeonVisualizer';

type PlayerSubTab = 'lyrics' | 'queue' | 'eq';

const EQ_LABELS = ['60Hz', '230Hz', '910Hz', '3.6k', '12k'];
const EQ_PRESETS: Array<{ label: string; gains: number[] }> = [
  { label: 'Neon', gains: [4, 2, 0, 3, 5] },
  { label: 'Flat', gains: [0, 0, 0, 0, 0] },
  { label: 'Bass', gains: [7, 5, 1, -1, 1] },
  { label: 'Vocal', gains: [-2, 1, 4, 5, 2] },
];

interface NowPlayingPanelProps {
  track: Track;
  queue: Track[];
  isPlaying: boolean;
  currentTime: number;
  volume: number;
  shuffle: boolean;
  repeatMode: RepeatMode;
  isLiked: boolean;
  eqGains: number[];
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (vol: number) => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onToggleLike: (trackId: string) => void;
  onSelectTrack: (trackId: string) => void;
  onEqChange: (index: number, db: number) => void;
  onApplyEqPreset: (gains: number[]) => void;
  onOpenAddToPlaylist: (trackId: string) => void;
  onCloseMobile?: () => void;
  isMobileSheet?: boolean;
  hdSpectrum?: boolean;
  lyricsGlow?: boolean;
  lyricsOffsetSec?: number;
  isDownloaded?: boolean;
  karaokeActive?: boolean;
  autoMixActive?: boolean;
  sleepActive?: boolean;
  onChangeLyricsOffset?: (next: number) => void;
  onOpenLyricsShare?: (lyricText: string) => void;
  onOpenTools?: () => void;
  onMoveQueueItem?: (fromIdx: number, toIdx: number) => void;
  onRemoveQueueItem?: (trackId: string) => void;
  onClearQueue?: () => void;
}

export function NowPlayingPanel({
  track,
  queue,
  isPlaying,
  currentTime,
  volume,
  shuffle,
  repeatMode,
  isLiked,
  eqGains,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleShuffle,
  onCycleRepeat,
  onToggleLike,
  onSelectTrack,
  onEqChange,
  onApplyEqPreset,
  onOpenAddToPlaylist,
  onCloseMobile,
  isMobileSheet = false,
  hdSpectrum = false,
  lyricsGlow = true,
  lyricsOffsetSec = 0,
  isDownloaded = false,
  karaokeActive = false,
  autoMixActive = false,
  sleepActive = false,
  onChangeLyricsOffset,
  onOpenLyricsShare,
  onOpenTools,
  onMoveQueueItem,
  onRemoveQueueItem,
  onClearQueue,
}: NowPlayingPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<PlayerSubTab>('lyrics');
  const [lastNonZeroVol, setLastNonZeroVol] = useState(volume > 0 ? volume : 0.7);

  const progress = getProgressRatio(currentTime, track.duration);
  const adjustedTime = Math.max(0, currentTime + lyricsOffsetSec);
  const activeLyricIdx = getActiveLyricIndex(track.lyrics, adjustedTime);

  const handleMuteToggle = () => {
    if (volume > 0) {
      setLastNonZeroVol(volume);
      onVolumeChange(0);
    } else {
      onVolumeChange(lastNonZeroVol);
    }
  };

  return (
    <section
      aria-label="Now Playing"
      data-playing={isPlaying ? 'true' : 'false'}
      className={`glass-panel flex flex-col overflow-hidden ${
        isPlaying ? 'glass-panel-glow is-glow-active' : ''
      } ${
        isMobileSheet
          ? 'h-full rounded-none border-0 bg-[#070911]/95 px-5 pt-4 pb-8'
          : 'rounded-[32px] p-6 h-full'
      }`}
    >
      <div className="gloss-sheen" aria-hidden="true" />
      <div className="gloss-rim-bottom" aria-hidden="true" />

      {/* Top row */}
      <div className="relative z-10 flex items-center justify-between gap-3 mb-3">
        {isMobileSheet && onCloseMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close player"
            className="glass-button flex h-11 w-11 items-center justify-center rounded-full text-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ChevronDown className="h-5 w-5" />
          </button>
        ) : (
          <div className="flex items-center gap-2.5">
            <Icon3DWave active={isPlaying} accent={track.accentHex} size={20} />
            <span className="text-sm font-medium text-slate-200 tracking-wide">
              Now Playing
            </span>
          </div>
        )}

        {isMobileSheet && (
          <div className="flex items-center gap-2">
            <Icon3DWave active={isPlaying} accent={track.accentHex} size={18} />
            <span className="text-sm font-medium text-slate-200">Now Playing</span>
          </div>
        )}

        <div className="flex items-center gap-2 shrink-0">
          {onOpenTools && (
            <button
              type="button"
              onClick={onOpenTools}
              aria-label="Open audio tools, AutoMix, Karaoke, and sleep timer"
              className="glass-button relative flex h-10 w-10 items-center justify-center rounded-full text-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Wrench className="h-4 w-4" />
              {(karaokeActive || autoMixActive || sleepActive) && (
                <span
                  className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full"
                  style={{ backgroundColor: track.accentHex }}
                />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenAddToPlaylist(track.id)}
            aria-label={`Add ${track.title} to playlist`}
            className="glass-button flex h-10 w-10 items-center justify-center rounded-full text-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Scrollable interior on compact mobile heights */}
      <div className="relative z-10 flex-1 overflow-y-auto no-scrollbar flex flex-col">
        {/* Glossy curved neon artwork orb */}
        <div className="relative mx-auto my-1 flex items-center justify-center w-[204px] h-[204px] sm:w-[196px] sm:h-[196px] shrink-0">
          {/* Dynamic Neon Halo */}
          <div
            aria-hidden="true"
            className={`absolute inset-1 rounded-full transition-all duration-700 ${
              isPlaying ? 'opacity-95 scale-108 animate-neon-breathe' : 'opacity-20 scale-95'
            }`}
            style={{
              background: `radial-gradient(circle, ${track.accentHex}bb 0%, ${track.accentSecondary}55 48%, transparent 74%)`,
              filter: 'blur(26px)',
            }}
          />

          {/* Outer curved glass bezel ring */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full border transition-all duration-500"
            style={{
              borderColor: isPlaying ? `${track.accentHex}aa` : 'rgba(255,255,255,0.16)',
              boxShadow: isPlaying
                ? `0 0 30px ${track.accentHex}70, inset 0 0 24px ${track.accentHex}38`
                : 'inset 0 1px 0 rgba(255,255,255,0.22)',
            }}
          />

          {/* Spinning vinyl/glass disc */}
          <div
            className={`relative w-[182px] h-[182px] sm:w-[176px] sm:h-[176px] rounded-full p-2 bg-[#0a0d16]/85 border border-white/15 shadow-2xl ${
              isPlaying ? 'animate-vinyl-spin' : 'animate-vinyl-paused'
            }`}
          >
            <AlbumArtwork
              src={track.coverUrl}
              alt={`${track.title} album art`}
              accentHex={track.accentHex}
              className="w-full h-full rounded-full"
            />
            {/* Sculpted glass center spindle */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-[#070910]/90 border border-white/35 shadow-inner flex items-center justify-center"
            >
              <div
                className="h-3 w-3 rounded-full transition-all duration-500"
                style={{
                  backgroundColor: isPlaying ? track.accentHex : 'rgba(255,255,255,0.35)',
                  boxShadow: isPlaying ? `0 0 14px ${track.accentHex}` : 'none',
                }}
              />
            </div>
          </div>

          {/* Stationary curved sapphire crystal reflection */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[10px] rounded-full"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.04) 30%, transparent 48%)',
            }}
          />
        </div>

        {/* Track Title, Artist & Like */}
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2
              className="font-display text-2xl font-semibold tracking-tight text-white truncate"
              style={{ textWrap: 'balance' }}
            >
              {track.title}
            </h2>
            <p className="mt-0.5 text-sm text-slate-300 truncate">
              {track.artist}
              <span aria-hidden="true" className="mx-1.5 text-slate-500">·</span>
              <span className="text-slate-400">{track.genre}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onToggleLike(track.id)}
            aria-label={isLiked ? `Unlike ${track.title}` : `Like ${track.title}`}
            aria-pressed={isLiked}
            className="glass-button flex h-11 w-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Icon3DHeart active={isLiked} size={22} />
          </button>
        </div>

        {/* Real-time Audio Waveform */}
        <div className="mt-3 rounded-2xl bg-black/25 border border-white/8 px-3 py-1.5">
          <NeonVisualizer
            isPlaying={isPlaying}
            accentHex={track.accentHex}
            accentSecondary={track.accentSecondary}
            barsCount={hdSpectrum ? 52 : 34}
            height={40}
          />
        </div>

        {/* Curved glossy progress scrubber */}
        <div className="mt-3">
          <label htmlFor={isMobileSheet ? 'mobile-seek-slider' : 'desktop-seek-slider'} className="sr-only">
            Seek playback position
          </label>
          <input
            id={isMobileSheet ? 'mobile-seek-slider' : 'desktop-seek-slider'}
            type="range"
            min={0}
            max={track.duration}
            step={1}
            value={Math.min(track.duration, Math.floor(currentTime))}
            onChange={(e) => onSeek(Number(e.target.value))}
            className="veloa-slider w-full"
            style={{
              background: `linear-gradient(90deg, ${track.accentHex} 0%, ${track.accentHex} ${progress * 100}%, rgba(255,255,255,0.14) ${progress * 100}%)`,
            }}
          />
          <div className="mt-1.5 flex items-center justify-between font-mono text-xs text-slate-400 tabular-nums">
            <span>{formatTime(currentTime)}</span>
            <span className="text-slate-500">{track.bpm} BPM</span>
            <span>{formatTime(track.duration)}</span>
          </div>
        </div>

        {/* Transport Controls with 3D Glossy Icons */}
        <div className="mt-3 flex items-center justify-between gap-2 px-1">
          <button
            type="button"
            onClick={onToggleShuffle}
            aria-label={shuffle ? 'Disable shuffle' : 'Enable shuffle'}
            aria-pressed={shuffle}
            className={`flex h-11 w-11 items-center justify-center rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
              shuffle ? 'bg-white/12 text-white' : 'text-slate-400 hover:text-white hover:bg-white/6'
            }`}
            style={shuffle ? { color: track.accentHex, filter: `drop-shadow(0 0 8px ${track.accentHex}aa)` } : undefined}
          >
            <Shuffle className="h-[18px] w-[18px]" />
          </button>

          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous track"
            className="glass-button flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Icon3DPrev size={20} />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
            className={`glass-play-orb flex h-[62px] w-[62px] items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
              isPlaying ? 'is-playing' : ''
            }`}
          >
            {isPlaying ? <Icon3DPause size={26} /> : <Icon3DPlay size={26} />}
          </button>

          <button
            type="button"
            onClick={onNext}
            aria-label="Next track"
            className="glass-button flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Icon3DNext size={20} />
          </button>

          <button
            type="button"
            onClick={onCycleRepeat}
            aria-label={`Repeat mode: ${repeatMode}`}
            className={`flex h-11 w-11 items-center justify-center rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
              repeatMode !== 'off' ? 'bg-white/12 text-white' : 'text-slate-400 hover:text-white hover:bg-white/6'
            }`}
            style={
              repeatMode !== 'off'
                ? { color: track.accentHex, filter: `drop-shadow(0 0 8px ${track.accentHex}aa)` }
                : undefined
            }
          >
            {repeatMode === 'one' ? (
              <Repeat1 className="h-[19px] w-[19px]" />
            ) : (
              <Repeat className="h-[18px] w-[18px]" />
            )}
          </button>
        </div>

        {/* Volume Slider */}
        <div className="mt-2.5 flex items-center gap-3 px-1">
          <button
            type="button"
            onClick={handleMuteToggle}
            aria-label={volume === 0 ? 'Unmute audio' : 'Mute audio'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-300 hover:bg-white/8 hover:text-white transition-colors"
          >
            {volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <label htmlFor={isMobileSheet ? 'mobile-volume' : 'desktop-volume'} className="sr-only">
            Volume
          </label>
          <input
            id={isMobileSheet ? 'mobile-volume' : 'desktop-volume'}
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            className="veloa-slider flex-1"
            style={{
              background: `linear-gradient(90deg, rgba(255,255,255,0.85) 0%, ${track.accentHex} ${volume * 100}%, rgba(255,255,255,0.12) ${volume * 100}%)`,
            }}
          />
          <span className="w-8 text-right font-mono text-[11px] text-slate-400 tabular-nums">
            {Math.round(volume * 100)}
          </span>
        </div>

        {/* Interactive Sub-Tabs: Lyrics | Queue | EQ */}
        <div className="mt-3 flex items-center gap-1 rounded-2xl bg-black/30 border border-white/8 p-1">
          {(
            [
              { id: 'lyrics', label: 'Lyrics', icon: AlignLeft },
              { id: 'queue', label: 'Queue', icon: ListMusic },
              { id: 'eq', label: 'EQ', icon: SlidersHorizontal },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = activeSubTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveSubTab(id)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl min-h-[38px] px-3 text-xs font-medium whitespace-nowrap transition-all ${
                  active
                    ? 'bg-white/12 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                style={active ? { boxShadow: `inset 0 1px 0 rgba(255,255,255,0.22), 0 0 12px ${track.accentHex}28` } : undefined}
              >
                <Icon className="h-3.5 w-3.5" style={active ? { color: track.accentHex } : undefined} />
                {label}
              </button>
            );
          })}
        </div>

        {/* Sub-Tab Content */}
        <div className="mt-2.5 flex-1 rounded-2xl bg-black/22 border border-white/8 p-3.5 min-h-[154px] flex flex-col">
          {activeSubTab === 'lyrics' && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 pb-1 border-b border-white/8 text-[10px]">
                <span className="text-slate-400">
                  {isDownloaded ? 'Saved offline · Timed' : 'Timed lyrics'}
                </span>
                <div className="flex items-center gap-1.5">
                  {onChangeLyricsOffset && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/6 px-1.5 py-0.5 font-mono text-slate-300">
                      <button
                        type="button"
                        aria-label="Delay lyrics half second"
                        onClick={() => onChangeLyricsOffset(Math.max(-5, lyricsOffsetSec - 0.5))}
                        className="px-1 hover:text-white"
                      >
                        -
                      </button>
                      <span className="tabular-nums">{lyricsOffsetSec >= 0 ? `+${lyricsOffsetSec.toFixed(1)}` : lyricsOffsetSec.toFixed(1)}s</span>
                      <button
                        type="button"
                        aria-label="Advance lyrics half second"
                        onClick={() => onChangeLyricsOffset(Math.min(5, lyricsOffsetSec + 0.5))}
                        className="px-1 hover:text-white"
                      >
                        +
                      </button>
                    </span>
                  )}
                  {onOpenLyricsShare && track.lyrics[activeLyricIdx] && (
                    <button
                      type="button"
                      onClick={() => onOpenLyricsShare(track.lyrics[activeLyricIdx].text)}
                      aria-label="Share active lyric card"
                      className="flex h-6 w-6 items-center justify-center rounded-full bg-white/8 text-slate-200 hover:text-white"
                    >
                      <Share2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2 max-h-[126px] overflow-y-auto no-scrollbar pr-1">
                {track.lyrics.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-400">Lyrics unavailable for this track.</p>
                ) : (
                  track.lyrics.map((line, idx) => {
                    const isCurrent = idx === activeLyricIdx;
                    const pct = isCurrent
                      ? Math.round(
                          getWordHighlightProgress(
                            line,
                            track.lyrics[idx + 1]?.time,
                            currentTime,
                            lyricsOffsetSec
                          ) * 100
                        )
                      : 0;
                    return (
                      <button
                        key={`${track.id}-${line.time}`}
                        type="button"
                        onClick={() => onSeek(line.time)}
                        className={`w-full text-left text-sm leading-relaxed transition-all duration-300 ${
                          isCurrent
                            ? 'text-white font-semibold translate-x-0.5'
                            : 'text-slate-400/75 hover:text-slate-200'
                        }`}
                        style={
                          isCurrent && isPlaying && lyricsGlow
                            ? {
                                textShadow: `0 0 18px ${track.accentHex}bb`,
                                backgroundImage: `linear-gradient(90deg, ${track.accentHex} ${pct}%, rgba(255,255,255,0.88) ${pct}%)`,
                                WebkitBackgroundClip: 'text',
                                color: 'transparent',
                              }
                            : undefined
                        }
                      >
                        {line.text}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {activeSubTab === 'queue' && (
            <div className="flex flex-col gap-1.5">
              {onClearQueue && queue.length > 1 && (
                <div className="flex items-center justify-between text-[10px] text-slate-400 px-1 pb-1 border-b border-white/8">
                  <span className="tabular-nums">{queue.length} tracks in queue</span>
                  <button
                    type="button"
                    onClick={onClearQueue}
                    className="text-rose-300 hover:text-rose-200 font-medium"
                  >
                    Clear up next
                  </button>
                </div>
              )}
              <div className="space-y-1.5 max-h-[126px] overflow-y-auto no-scrollbar">
                {queue.map((item, idx) => {
                  const selected = item.id === track.id;
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors min-h-[46px] ${
                        selected ? 'bg-white/10' : 'hover:bg-white/6'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectTrack(item.id)}
                        className="flex flex-1 items-center gap-2.5 text-left min-w-0"
                      >
                        <AlbumArtwork
                          src={item.coverUrl}
                          alt={item.title}
                          accentHex={item.accentHex}
                          className="h-8 w-8 rounded-lg shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-white">
                            {item.title}
                          </p>
                          <p className="truncate text-[10px] text-slate-400">
                            {item.artist}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-0.5 shrink-0">
                        {onMoveQueueItem && idx > 0 && (
                          <button
                            type="button"
                            onClick={() => onMoveQueueItem(idx, idx - 1)}
                            aria-label={`Move ${item.title} up`}
                            className="p-1 text-slate-400 hover:text-white"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                        )}
                        {onMoveQueueItem && idx < queue.length - 1 && (
                          <button
                            type="button"
                            onClick={() => onMoveQueueItem(idx, idx + 1)}
                            aria-label={`Move ${item.title} down`}
                            className="p-1 text-slate-400 hover:text-white"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                        )}
                        {onRemoveQueueItem && !selected && (
                          <button
                            type="button"
                            onClick={() => onRemoveQueueItem(item.id)}
                            aria-label={`Remove ${item.title} from queue`}
                            className="p-1 text-slate-500 hover:text-rose-300"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeSubTab === 'eq' && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {EQ_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => onApplyEqPreset(preset.gains)}
                    className="rounded-lg border border-white/10 bg-white/6 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/12 whitespace-nowrap shrink-0 transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-5 gap-2 items-end pt-1">
                {EQ_LABELS.map((freq, idx) => {
                  const val = clampEqGain(eqGains[idx] ?? 0);
                  return (
                    <div key={freq} className="flex flex-col items-center gap-1.5">
                      <span className="font-mono text-[10px] text-slate-300 tabular-nums">
                        {val > 0 ? `+${val}` : val}
                      </span>
                      <label htmlFor={`eq-${isMobileSheet ? 'm' : 'd'}-${idx}`} className="sr-only">
                        {freq} equalizer gain
                      </label>
                      <div className="h-[68px] flex items-center justify-center">
                        <input
                          id={`eq-${isMobileSheet ? 'm' : 'd'}-${idx}`}
                          type="range"
                          min={-12}
                          max={12}
                          step={1}
                          value={val}
                          onChange={(e) => onEqChange(idx, Number(e.target.value))}
                          className="veloa-slider w-[64px] -rotate-90 origin-center"
                          style={{
                            background: `linear-gradient(90deg, ${track.accentHex} ${((val + 12) / 24) * 100}%, rgba(255,255,255,0.14) ${((val + 12) / 24) * 100}%)`,
                          }}
                        />
                      </div>
                      <span className="font-mono text-[10px] text-slate-400">
                        {freq}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
