import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import {
  EXPLORE_MOODS,
  RADIO_STATIONS,
  filterByExploreMood,
  type ExploreMood,
  type RadioStation,
} from '../data/catalog';
import type { Track } from '../data/tracks';
import { AlbumArtwork } from './AlbumArtwork';
import {
  Icon3DGenreGlyph,
  Icon3DPause,
  Icon3DPlay,
  Icon3DRadio,
} from './Icons3D';
import { TrackRow } from './TrackRow';

interface ExploreViewProps {
  tracks: Track[];
  currentTrack: Track;
  isPlaying: boolean;
  likedIds: string[];
  downloadedIds: string[];
  onPlayTrack: (track: Track) => void;
  onToggleLike: (trackId: string) => void;
  onOpenMenu: (track: Track) => void;
  onOpenProfile: () => void;
  avatarLetter?: string;
}

export function ExploreView({
  tracks,
  currentTrack,
  isPlaying,
  likedIds,
  downloadedIds,
  onPlayTrack,
  onToggleLike,
  onOpenMenu,
  onOpenProfile,
  avatarLetter = 'N',
}: ExploreViewProps) {
  const [selectedMood, setSelectedMood] = useState<ExploreMood | null>(null);

  const moodTracks = selectedMood ? filterByExploreMood(tracks, selectedMood) : [];

  return (
    <div className="space-y-6">
      {/* Header matching screenshot 2 */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {selectedMood && (
            <button
              type="button"
              onClick={() => setSelectedMood(null)}
              aria-label="Back to Explore moods"
              className="glass-button flex h-10 w-10 items-center justify-center rounded-full text-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            {selectedMood ? selectedMood.label : 'Explore'}
          </h1>
        </div>

        <button
          type="button"
          onClick={onOpenProfile}
          aria-label="Open profile"
          className="hidden lg:flex h-10 w-10 items-center justify-center rounded-full font-display text-sm font-bold bg-avatar-accent border border-white/40 shadow-lg transition-transform hover:scale-105"
        >
          {avatarLetter}
        </button>
      </div>

      {!selectedMood ? (
        /* 2-column futuristic glossy Mood & Genre Grid (12 cards matching screenshot 2) */
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5">
          {EXPLORE_MOODS.map((mood) => (
            <button
              key={mood.id}
              type="button"
              onClick={() => setSelectedMood(mood)}
              className="holo-card-strip group relative h-[112px] sm:h-[124px] rounded-[24px] text-left flex overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${mood.accentHex}38 0%, ${mood.accentSecondary}88 46%, rgba(8,10,18,0.92) 100%)`,
              }}
            >
              {/* Left color band with title (echoing screenshot's iconic split-band mood card, upgraded to futuristic glass) */}
              <div
                className="w-[38%] h-full relative flex flex-col justify-between p-3 backdrop-blur-md"
                style={{
                  background: `linear-gradient(180deg, ${mood.accentHex}d8 0%, ${mood.accentSecondary}cc 100%)`,
                }}
              >
                <span className="font-display text-[15px] font-bold text-white leading-tight drop-shadow-sm">
                  {mood.label}
                </span>
                <span className="h-1 w-6 rounded-full bg-white/55" aria-hidden="true" />
              </div>

              {/* Right obsidian glass preview zone */}
              <div className="flex-1 p-3 flex flex-col justify-between items-end relative">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-4 -top-4 h-20 w-20 rounded-full opacity-45 transition-opacity group-hover:opacity-80"
                  style={{
                    background: `radial-gradient(circle, ${mood.accentHex} 0%, transparent 72%)`,
                    filter: 'blur(16px)',
                  }}
                />
                <div className="relative z-10 transition-transform duration-300 group-hover:scale-110">
                  <Icon3DGenreGlyph genre={mood.label} accent={mood.accentHex} size={30} />
                </div>
                <p className="relative z-10 text-xs font-medium text-white/90 text-right leading-tight">
                  {mood.subtitle}
                </p>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <section className="space-y-4">
          <div
            className="glass-panel rounded-[28px] p-5 flex items-center justify-between gap-4 overflow-hidden"
            style={{
              borderColor: `${selectedMood.accentHex}66`,
              boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28), 0 0 36px -12px ${selectedMood.accentHex}88`,
            }}
          >
            <div>
              <p className="text-xs font-medium text-slate-300">Mood station</p>
              <h2 className="font-display text-2xl font-bold text-white mt-0.5">
                {selectedMood.subtitle}
              </h2>
              <p className="text-xs text-slate-400 mt-1 tabular-nums">
                {moodTracks.length} matching {moodTracks.length === 1 ? 'track' : 'tracks'}
              </p>
            </div>
            <Icon3DGenreGlyph genre={selectedMood.label} accent={selectedMood.accentHex} size={46} />
          </div>

          <div className="space-y-1.5">
            {moodTracks.map((track, idx) => (
              <TrackRow
                key={track.id}
                track={track}
                index={idx}
                isActive={track.id === currentTrack.id}
                isPlaying={isPlaying}
                isLiked={likedIds.includes(track.id)}
                isDownloaded={downloadedIds.includes(track.id)}
                onPlaySelect={onPlayTrack}
                onToggleLike={onToggleLike}
                onOpenMenu={onOpenMenu}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

interface RadioViewProps {
  tracks: Track[];
  currentTrack: Track;
  isPlaying: boolean;
  activeStationId: string | null;
  onTuneStation: (station: RadioStation) => void;
}

export function RadioView({
  tracks,
  currentTrack,
  isPlaying,
  activeStationId,
  onTuneStation,
}: RadioViewProps) {
  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
          Radio
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Endless mood channels tuned to your active neon frequency.
        </p>
      </div>

      {/* Station Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {RADIO_STATIONS.map((station) => {
          const isTuned = activeStationId === station.id && isPlaying;
          return (
            <button
              key={station.id}
              type="button"
              onClick={() => onTuneStation(station)}
              className={`glass-panel group rounded-[28px] p-4 text-left flex flex-col gap-4 overflow-hidden transition-all hover:-translate-y-0.5 ${
                isTuned ? 'is-glow-active' : ''
              }`}
              style={
                isTuned
                  ? {
                      borderColor: `${station.accentHex}88`,
                      boxShadow: `inset 0 1px 0 rgba(255,255,255,0.34), 0 0 38px -10px ${station.accentHex}99`,
                    }
                  : undefined
              }
            >
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full transition-opacity ${
                  isTuned ? 'opacity-70 animate-neon-breathe' : 'opacity-25 group-hover:opacity-45'
                }`}
                style={{
                  background: `radial-gradient(circle, ${station.accentHex} 0%, transparent 72%)`,
                  filter: 'blur(26px)',
                }}
              />

              <div className="relative z-10 flex items-center gap-4">
                <div className="relative h-16 w-16 rounded-2xl overflow-hidden shrink-0 border border-white/15">
                  <AlbumArtwork
                    src={station.coverUrl}
                    alt={station.name}
                    accentHex={station.accentHex}
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Icon3DRadio active={isTuned} accent={station.accentHex} size={18} />
                    <span className="font-mono text-xs text-slate-300 tabular-nums">
                      {station.frequency}
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-white truncate mt-0.5">
                    {station.name}
                  </h2>
                  <p className="text-xs text-slate-400 truncate mt-0.5">
                    {station.tagline}
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between pt-2 border-t border-white/8">
                <span className="text-xs text-slate-400 tabular-nums">
                  {station.trackIds.length} tracks in rotation
                </span>
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/35 transition-transform group-hover:scale-105"
                  style={{
                    backgroundColor: isTuned ? station.accentHex : 'rgba(255,255,255,0.08)',
                    boxShadow: isTuned ? `0 0 18px ${station.accentHex}` : undefined,
                  }}
                >
                  {isTuned ? <Icon3DPause size={16} /> : <Icon3DPlay size={16} />}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Currently Tuned Info */}
      <div className="glass-panel rounded-[26px] p-5 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs text-slate-400">Active signal</p>
          <p className="font-display text-lg font-semibold text-white truncate mt-0.5">
            {currentTrack.title} · {currentTrack.artist}
          </p>
        </div>
        <span className="font-mono text-xs text-slate-300 tabular-nums shrink-0">
          {tracks.length} live feeds
        </span>
      </div>
    </div>
  );
}
