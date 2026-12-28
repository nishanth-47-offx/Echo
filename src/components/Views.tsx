import { ChevronRight } from 'lucide-react';
import {
  ARTISTS,
  HOME_MOOD_CHIPS,
  filterByHomeMood,
  type HomeMoodChip,
} from '../data/catalog';
import type { Track } from '../data/tracks';
import { AlbumArtwork } from './AlbumArtwork';
import { Icon3DPause, Icon3DPlay, Icon3DWave } from './Icons3D';
import { ThemePickerButton } from './ThemePickerButton';
import { TrackRow } from './TrackRow';

export interface UiThemeOption {
  id: 'burgundy' | 'solar' | 'emerald';
  label: string;
  accentHex: string;
  accentSecondary: string;
  accentRgb: string;
  canvasBg: string;
  onAccentText: string;
  avatarGradient: string;
}

export const UI_THEMES: UiThemeOption[] = [
  {
    id: 'burgundy',
    label: 'Burgundy & Black',
    accentHex: '#c92a52',
    accentSecondary: '#1c080f',
    accentRgb: '201, 42, 82',
    canvasBg: '#050203',
    onAccentText: '#ffffff',
    avatarGradient: 'linear-gradient(145deg, #e03a62 0%, #5e0d22 100%)',
  },
  {
    id: 'solar',
    label: 'Coral & Amber',
    accentHex: '#ff5e7e',
    accentSecondary: '#ffb347',
    accentRgb: '255, 94, 126',
    canvasBg: '#0b0610',
    onAccentText: '#09090b',
    avatarGradient: 'linear-gradient(145deg, #ffffff 0%, #ff5e7e 80%)',
  },
  {
    id: 'emerald',
    label: 'Mint & Violet',
    accentHex: '#34f5b5',
    accentSecondary: '#a855f7',
    accentRgb: '52, 245, 181',
    canvasBg: '#040a0b',
    onAccentText: '#05080a',
    avatarGradient: 'linear-gradient(145deg, #ffffff 0%, #34f5b5 80%)',
  },
];

interface HomeMoodTile {
  id: string;
  label: string;
  chip: HomeMoodChip;
  bgFrom: string;
  bgTo: string;
  stroke: string;
  glyph: 'energy' | 'blue' | 'heart' | 'focus' | 'dream';
}

const HOME_MOOD_TILES: HomeMoodTile[] = [
  {
    id: 'energy',
    label: 'Energy',
    chip: 'Workout',
    bgFrom: '#16c637',
    bgTo: '#0c7e22',
    stroke: '#b7ffc2',
    glyph: 'energy',
  },
  {
    id: 'feeling-blue',
    label: 'Feeling Blue',
    chip: 'Relax',
    bgFrom: '#3144c9',
    bgTo: '#1b267d',
    stroke: '#90c8ff',
    glyph: 'blue',
  },
  {
    id: 'heartbreak',
    label: 'Heartbreak',
    chip: 'Romance',
    bgFrom: '#ea4b2f',
    bgTo: '#9c2614',
    stroke: '#ffd0c4',
    glyph: 'heart',
  },
  {
    id: 'focus',
    label: 'Deep Focus',
    chip: 'Focus',
    bgFrom: '#0ea5c6',
    bgTo: '#0b4f6e',
    stroke: '#baf3ff',
    glyph: 'focus',
  },
  {
    id: 'dream',
    label: 'Feel Good',
    chip: 'Feel good',
    bgFrom: '#8b3df5',
    bgTo: '#4c1d95',
    stroke: '#e9d5ff',
    glyph: 'dream',
  },
];

function MoodLineArt({ glyph, color }: { glyph: HomeMoodTile['glyph']; color: string }) {
  if (glyph === 'energy') {
    return (
      <svg viewBox="0 0 100 100" className="h-24 w-24" fill="none" aria-hidden="true">
        <path
          d="M57 12L24 55H49L42 88L76 44H51L57 12Z"
          stroke={color}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (glyph === 'blue') {
    return (
      <svg viewBox="0 0 100 100" className="h-24 w-24" fill="none" aria-hidden="true">
        <ellipse cx="50" cy="24" rx="28" ry="8" stroke={color} strokeWidth="2.8" />
        <ellipse cx="50" cy="36" rx="22" ry="6.5" stroke={color} strokeWidth="2.6" />
        <ellipse cx="50" cy="48" rx="17" ry="5.5" stroke={color} strokeWidth="2.4" />
        <ellipse cx="50" cy="60" rx="12" ry="4.5" stroke={color} strokeWidth="2.2" />
        <ellipse cx="50" cy="72" rx="7" ry="3.2" stroke={color} strokeWidth="2" />
        <path d="M50 75L47 86" stroke={color} strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (glyph === 'heart') {
    return (
      <svg viewBox="0 0 100 100" className="h-24 w-24" fill="none" aria-hidden="true">
        <path
          d="M50 82C50 82 18 61 18 38C18 26 27 18 38 18C44.5 18 48.5 22 50 26C51.5 22 55.5 18 62 18C73 18 82 26 82 38C82 61 50 82 50 82Z"
          stroke={color}
          strokeWidth="3"
          strokeDasharray="6 6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (glyph === 'focus') {
    return (
      <svg viewBox="0 0 100 100" className="h-24 w-24" fill="none" aria-hidden="true">
        <polygon points="50,14 82,33 82,67 50,86 18,67 18,33" stroke={color} strokeWidth="2.8" />
        <polygon points="50,28 69,39 69,61 50,72 31,61 31,39" stroke={color} strokeWidth="2.2" />
        <circle cx="50" cy="50" r="6" stroke={color} strokeWidth="2.4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 100 100" className="h-24 w-24" fill="none" aria-hidden="true">
      <path
        d="M22 60C30 34 42 34 50 60C58 82 70 82 78 40"
        stroke={color}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="72" cy="24" r="6" stroke={color} strokeWidth="2.6" />
    </svg>
  );
}

interface DiscoverViewProps {
  tracks: Track[];
  currentTrack: Track;
  isPlaying: boolean;
  likedIds: string[];
  downloadedIds: string[];
  recentIds: string[];
  selectedMood: HomeMoodChip;
  themeId: UiThemeOption['id'];
  onSelectTheme: (id: UiThemeOption['id']) => void;
  onSelectMood: (mood: HomeMoodChip) => void;
  onPlayTrack: (track: Track) => void;
  onToggleLike: (trackId: string) => void;
  onOpenMenu: (track: Track) => void;
  onOpenProfile: () => void;
  onOpenExplore: () => void;
  onOpenArtistSearch?: (artistName: string) => void;
}

export function DiscoverView({
  tracks,
  currentTrack,
  isPlaying,
  likedIds,
  downloadedIds,
  recentIds,
  selectedMood,
  themeId,
  onSelectTheme,
  onSelectMood,
  onPlayTrack,
  onToggleLike,
  onOpenMenu,
  onOpenProfile,
  onOpenExplore,
  onOpenArtistSearch,
}: DiscoverViewProps) {
  const moodTracks = filterByHomeMood(tracks, selectedMood);
  const quickPickTracks = (moodTracks.length >= 4 ? moodTracks : tracks).slice(0, 8);

  const recentTracks = (
    recentIds.length > 0
      ? recentIds
          .map((id) => tracks.find((t) => t.id === id))
          .filter((t): t is Track => Boolean(t))
      : tracks.slice(0, 4)
  ).slice(0, 4);

  const primaryArtist =
    ARTISTS.find((a) => a.name === currentTrack.artist) ?? ARTISTS[0];
  const secondaryArtist =
    ARTISTS.find((a) => a.id !== primaryArtist.id && a.name === primaryArtist.similarTo) ??
    ARTISTS[1] ??
    ARTISTS[0];

  const discoverMoreTracks = tracks.filter(
    (t) => t.artist === primaryArtist.name || t.id !== currentTrack.id
  ).slice(0, 5);

  const similarArtistTracks = tracks
    .filter((t) => t.artist !== primaryArtist.name)
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Top Mood Filter Chips + Desktop 3-Color Theme Customizer + Profile Avatar */}
      <section aria-label="Quick mood filters" className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 flex-1 min-w-0">
          {HOME_MOOD_CHIPS.map((chip) => {
            const active = selectedMood === chip;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => onSelectMood(chip)}
                className={`rounded-full px-4 min-h-[38px] text-sm font-medium whitespace-nowrap shrink-0 transition-all border ${
                  active
                    ? 'text-on-accent border-transparent shadow-lg'
                    : 'bg-white/[0.06] text-slate-200 border-white/10 hover:bg-white/[0.12] hover:text-white'
                }`}
                style={
                  active
                    ? {
                        backgroundColor: currentTrack.accentHex,
                        boxShadow: `0 6px 20px -6px ${currentTrack.accentHex}aa`,
                      }
                    : undefined
                }
              >
                {chip}
              </button>
            );
          })}
        </div>

        {/* Desktop single Theme Icon Menu */}
        <div className="hidden lg:flex items-center shrink-0">
          <ThemePickerButton
            themes={UI_THEMES}
            activeTheme={UI_THEMES.find((t) => t.id === themeId) ?? UI_THEMES[0]}
            onSelectTheme={onSelectTheme}
            size="md"
          />
        </div>

        {/* Desktop top-right Profile avatar */}
        <button
          type="button"
          onClick={onOpenProfile}
          aria-label="Open profile"
          className="hidden lg:flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold bg-avatar-accent border border-white/40 shadow-lg transition-transform hover:scale-105"
        >
          N
        </button>
      </section>

      {/* 2-Column Compact Quick Picks Grid (inspired by Screenshot 2) */}
      <section aria-label="Quick picks grid">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          {quickPickTracks.map((track) => {
            const active = track.id === currentTrack.id;
            const playingThis = active && isPlaying;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onPlayTrack(track)}
                className={`glass-panel group flex items-center gap-2.5 sm:gap-3 rounded-xl overflow-hidden text-left pr-2.5 min-h-[58px] sm:min-h-[64px] transition-all hover:bg-white/[0.11] ${
                  playingThis ? 'glass-panel-glow is-glow-active' : ''
                }`}
              >
                <div className="relative h-[58px] w-[58px] sm:h-[64px] sm:w-[64px] shrink-0 overflow-hidden bg-white/[0.04]">
                  <AlbumArtwork
                    src={track.coverUrl}
                    alt={track.title}
                    accentHex={currentTrack.accentHex}
                    className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1 py-1">
                  <p
                    className="font-display text-[13px] sm:text-sm font-semibold leading-tight line-clamp-2 text-white"
                    style={playingThis ? { color: currentTrack.accentHex } : undefined}
                  >
                    {track.title}
                  </p>
                </div>
                {playingThis && (
                  <span className="shrink-0" aria-hidden="true">
                    <Icon3DWave active accent={currentTrack.accentHex} size={16} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Recents Section (inspired by Screenshot 1) */}
      <section aria-labelledby="recents-heading">
        <div className="flex items-baseline justify-between mb-3">
          <h1 id="recents-heading" className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Recents
          </h1>
          <span className="text-xs text-slate-400 tabular-nums">
            {recentTracks.length} tracks
          </span>
        </div>

        <div className="space-y-1.5">
          {recentTracks.map((track) => (
            <TrackRow
              key={track.id}
              track={{
                ...track,
                accentHex: currentTrack.accentHex,
                accentSecondary: currentTrack.accentSecondary,
                accentRgb: currentTrack.accentRgb,
              }}
              isActive={track.id === currentTrack.id}
              isPlaying={isPlaying}
              isLiked={likedIds.includes(track.id)}
              isDownloaded={downloadedIds.includes(track.id)}
              compact
              onPlaySelect={onPlayTrack}
              onToggleLike={onToggleLike}
              onOpenMenu={onOpenMenu}
            />
          ))}
        </div>
      </section>

      {/* Find Your Mood > Bold Vibrant Line-Art Cards (inspired by Screenshot 1) */}
      <section aria-labelledby="mood-shelf-heading">
        <div className="flex items-center justify-between mb-3.5">
          <button
            type="button"
            onClick={onOpenExplore}
            className="group flex items-center gap-1 text-left"
          >
            <h2
              id="mood-shelf-heading"
              className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white group-hover:opacity-90 transition-opacity"
            >
              Find Your Mood
            </h2>
            <ChevronRight className="h-5 w-5 text-slate-300 transition-transform group-hover:translate-x-0.5" />
          </button>
          {selectedMood !== 'All' && (
            <button
              type="button"
              onClick={() => onSelectMood('All')}
              className="text-xs font-medium text-slate-300 hover:text-white transition-colors"
            >
              Clear filter
            </button>
          )}
        </div>

        <div className="flex gap-3.5 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          {HOME_MOOD_TILES.map((mood) => {
            const active = selectedMood === mood.chip;
            return (
              <button
                key={mood.id}
                type="button"
                onClick={() => onSelectMood(active ? 'All' : mood.chip)}
                className="group shrink-0 w-[148px] sm:w-[162px] text-left focus:outline-none"
              >
                <div
                  className="relative h-[148px] sm:h-[162px] w-full rounded-[22px] flex items-center justify-center overflow-hidden border transition-all duration-300 group-hover:scale-[1.02]"
                  style={{
                    background: `linear-gradient(155deg, ${mood.bgFrom} 0%, ${mood.bgTo} 100%)`,
                    borderColor: active ? '#ffffff' : 'rgba(255,255,255,0.22)',
                    boxShadow: active
                      ? `0 12px 28px -8px ${mood.bgFrom}cc, 0 0 0 2px #ffffffaa`
                      : `inset 0 1px 0 rgba(255,255,255,0.34), 0 12px 24px -12px ${mood.bgTo}cc`,
                  }}
                >
                  <div className="gloss-sheen" aria-hidden="true" />
                  <div className="absolute top-2.5 right-2.5 opacity-85">
                    <Icon3DWave active={active} accent="#ffffff" size={16} />
                  </div>
                  <div className="transition-transform duration-300 group-hover:scale-110">
                    <MoodLineArt glyph={mood.glyph} color={mood.stroke} />
                  </div>
                </div>
                <p
                  className="mt-2 font-display text-sm font-semibold truncate transition-colors"
                  style={{ color: active ? currentTrack.accentHex : '#f4f7fc' }}
                >
                  {mood.label}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Today's Biggest Hits — Square Album Shelf (inspired by Screenshot 3) */}
      <section aria-labelledby="biggest-hits-heading">
        <div className="flex items-baseline justify-between mb-3.5">
          <h2 id="biggest-hits-heading" className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
            Today&apos;s biggest hits
          </h2>
          <span className="text-xs text-slate-400">
            Albums &amp; singles
          </span>
        </div>

        <div className="flex gap-3.5 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          {moodTracks.map((track) => {
            const playingThis = currentTrack.id === track.id && isPlaying;
            return (
              <div key={track.id} className="group shrink-0 w-[152px] sm:w-[168px]">
                <button
                  type="button"
                  onClick={() => onPlayTrack(track)}
                  className={`relative block w-full aspect-square rounded-[20px] overflow-hidden border transition-all duration-300 ${
                    playingThis
                      ? 'border-white/60 shadow-2xl'
                      : 'border-white/12 group-hover:border-white/32'
                  }`}
                  style={
                    playingThis
                      ? { boxShadow: `0 12px 28px -8px ${currentTrack.accentHex}aa` }
                      : undefined
                  }
                >
                  <AlbumArtwork
                    src={track.coverUrl}
                    alt={track.title}
                    accentHex={currentTrack.accentHex}
                    className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"
                  />
                  <span
                    className={`absolute bottom-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-full glass-play-orb transition-all ${
                      playingThis ? 'is-playing opacity-100 scale-100' : 'opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0'
                    }`}
                  >
                    {playingThis ? <Icon3DPause size={15} /> : <Icon3DPlay size={15} />}
                  </span>
                </button>
                <p className="mt-2 font-display text-sm font-semibold text-white truncate">
                  {track.title}
                </p>
                <p className="text-xs text-slate-400 truncate mt-0.5">
                  {track.artist} · {track.genre}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Discover more from [Artist] (inspired by Screenshot 2) */}
      <section aria-labelledby="discover-artist-heading">
        <button
          type="button"
          onClick={() => onOpenArtistSearch?.(primaryArtist.name)}
          className="flex items-center gap-3 mb-3.5 text-left group"
        >
          <div
            className="h-12 w-12 rounded-full overflow-hidden border border-white/25 shrink-0"
            style={{ boxShadow: `0 0 18px -6px ${currentTrack.accentHex}aa` }}
          >
            <AlbumArtwork
              src={primaryArtist.coverUrl}
              alt={primaryArtist.name}
              accentHex={currentTrack.accentHex}
              className="h-full w-full"
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-400">Discover more from</p>
            <h2
              id="discover-artist-heading"
              className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight truncate group-hover:underline"
            >
              {primaryArtist.name}
            </h2>
          </div>
        </button>

        <div className="flex gap-3.5 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          {discoverMoreTracks.map((track) => {
            const playingThis = currentTrack.id === track.id && isPlaying;
            return (
              <button
                key={`discover-${track.id}`}
                type="button"
                onClick={() => onPlayTrack(track)}
                className="group shrink-0 w-[148px] sm:w-[162px] text-left"
              >
                <div
                  className={`relative w-full aspect-square rounded-[20px] overflow-hidden border transition-all ${
                    playingThis ? 'border-white/60' : 'border-white/12 group-hover:border-white/30'
                  }`}
                >
                  <AlbumArtwork
                    src={track.coverUrl}
                    alt={track.title}
                    accentHex={currentTrack.accentHex}
                    className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <p className="mt-2 font-display text-sm font-semibold text-white truncate">
                  {track.title}
                </p>
                <p className="text-xs text-slate-400 truncate mt-0.5">
                  Single · {track.artist}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* More like [Artist] (inspired by Screenshot 3) */}
      <section aria-labelledby="more-like-heading">
        <button
          type="button"
          onClick={() => onOpenArtistSearch?.(secondaryArtist.name)}
          className="flex items-center gap-3 mb-3.5 text-left group"
        >
          <div className="h-12 w-12 rounded-full overflow-hidden border border-white/25 shrink-0">
            <AlbumArtwork
              src={secondaryArtist.coverUrl}
              alt={secondaryArtist.name}
              accentHex={currentTrack.accentHex}
              className="h-full w-full"
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-400">More like</p>
            <h2
              id="more-like-heading"
              className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight truncate group-hover:underline"
            >
              {secondaryArtist.name}
            </h2>
          </div>
        </button>

        <div className="flex gap-3.5 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          {similarArtistTracks.map((track) => {
            const playingThis = currentTrack.id === track.id && isPlaying;
            return (
              <button
                key={`like-${track.id}`}
                type="button"
                onClick={() => onPlayTrack(track)}
                className="group shrink-0 w-[148px] sm:w-[162px] text-left"
              >
                <div
                  className={`relative w-full aspect-square rounded-[20px] overflow-hidden border transition-all ${
                    playingThis ? 'border-white/60' : 'border-white/12 group-hover:border-white/30'
                  }`}
                >
                  <AlbumArtwork
                    src={track.coverUrl}
                    alt={track.title}
                    accentHex={currentTrack.accentHex}
                    className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <p className="mt-2 font-display text-sm font-semibold text-white truncate">
                  {track.title}
                </p>
                <p className="text-xs text-slate-400 truncate mt-0.5">
                  Album · {track.artist}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
