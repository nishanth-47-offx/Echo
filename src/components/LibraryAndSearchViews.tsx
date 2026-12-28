import { useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ARTISTS,
  INITIAL_ADDONS,
  searchTracksWithLyrics,
  type ArtistProfile,
} from '../data/catalog';
import type { Playlist, Track } from '../data/tracks';
import { AlbumArtwork } from './AlbumArtwork';
import {
  Icon3DDownload,
  Icon3DFolder,
  Icon3DHeart,
  Icon3DHistory,
  Icon3DSearch,
} from './Icons3D';
import { TrackRow } from './TrackRow';

/* ---------------- LIBRARY VIEW (Matches Screenshot 3) ---------------- */

export type LibrarySectionMode =
  | 'overview'
  | 'downloads'
  | 'local'
  | 'history'
  | 'liked'
  | 'playlist'
  | 'artist';

interface LibraryViewProps {
  tracks: Track[];
  localTracks: Track[];
  currentTrack: Track;
  isPlaying: boolean;
  likedIds: string[];
  downloadedIds: string[];
  recentIds: string[];
  playlists: Playlist[];
  activePlaylistId: string | null;
  activeArtistId: string | null;
  sectionMode: LibrarySectionMode;
  onChangeSectionMode: (mode: LibrarySectionMode) => void;
  onSelectPlaylist: (id: string | null) => void;
  onSelectArtist: (id: string | null) => void;
  onDeletePlaylist: (id: string) => void;
  onOpenCreatePlaylist: () => void;
  onUploadLocalFiles: (files: FileList) => void;
  onPlayTrack: (track: Track) => void;
  onToggleLike: (trackId: string) => void;
  onOpenMenu: (track: Track) => void;
  onOpenProfile: () => void;
}

export function LibraryView({
  tracks,
  localTracks,
  currentTrack,
  isPlaying,
  likedIds,
  downloadedIds,
  recentIds,
  playlists,
  activePlaylistId,
  activeArtistId,
  sectionMode,
  onChangeSectionMode,
  onSelectPlaylist,
  onSelectArtist,
  onDeletePlaylist,
  onOpenCreatePlaylist,
  onUploadLocalFiles,
  onPlayTrack,
  onToggleLike,
  onOpenMenu,
  onOpenProfile,
}: LibraryViewProps) {
  const [filterChip, setFilterChip] = useState<'all' | 'playlists' | 'artists'>('all');
  const [showAllPlaylists, setShowAllPlaylists] = useState(false);
  const [showAllArtists, setShowAllArtists] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const allTracks = [...localTracks, ...tracks];
  const likedTracks = allTracks.filter((t) => likedIds.includes(t.id));
  const downloadedTracks = allTracks.filter((t) => downloadedIds.includes(t.id));
  const historyTracks = recentIds
    .map((id) => allTracks.find((t) => t.id === id))
    .filter((t): t is Track => Boolean(t));

  const selectedPlaylist = playlists.find((p) => p.id === activePlaylistId) ?? null;
  const selectedArtist: ArtistProfile | null =
    ARTISTS.find((a) => a.id === activeArtistId) ?? null;

  const backToOverview = () => {
    onSelectPlaylist(null);
    onSelectArtist(null);
    onChangeSectionMode('overview');
  };

  if (sectionMode !== 'overview') {
    let title = 'Library';
    let subtitle = '';
    let list: Track[] = [];
    let emptyText = 'No tracks yet.';

    if (sectionMode === 'downloads') {
      title = 'Downloads';
      subtitle = `${downloadedTracks.length} saved offline`;
      list = downloadedTracks;
      emptyText = 'Tap the ⋮ menu on any track and select "Download offline".';
    } else if (sectionMode === 'local') {
      title = 'Local music';
      subtitle = `${localTracks.length} imported files`;
      list = localTracks;
      emptyText = 'Import MP3, WAV, or M4A audio files from your device to play them right here.';
    } else if (sectionMode === 'history') {
      title = 'History';
      subtitle = `${historyTracks.length} recently played`;
      list = historyTracks;
      emptyText = 'Start playing tracks to build your listening timeline.';
    } else if (sectionMode === 'liked') {
      title = 'Liked Music';
      subtitle = 'Auto playlist';
      list = likedTracks;
      emptyText = 'Tap the crystal heart icon on any track to save it here.';
    } else if (sectionMode === 'playlist' && selectedPlaylist) {
      title = selectedPlaylist.name;
      subtitle = selectedPlaylist.description;
      list = selectedPlaylist.trackIds
        .map((id) => allTracks.find((t) => t.id === id))
        .filter((t): t is Track => Boolean(t));
      emptyText = 'Add tracks using the ⋮ menu → Save to playlist.';
    } else if (sectionMode === 'artist' && selectedArtist) {
      title = selectedArtist.name;
      subtitle = `${selectedArtist.role} · Similar to ${selectedArtist.similarTo}`;
      list = allTracks.filter(
        (t) =>
          selectedArtist.trackIds.includes(t.id) ||
          t.artist.toLowerCase() === selectedArtist.name.toLowerCase()
      );
    }

    return (
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <button
              type="button"
              onClick={backToOverview}
              aria-label="Back to Library"
              className="glass-button flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white mt-0.5"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-3xl font-bold text-white truncate">
                {title}
              </h1>
              <p className="text-sm text-slate-400 mt-0.5">{subtitle}</p>
            </div>
          </div>

          {sectionMode === 'playlist' && selectedPlaylist && (
            <button
              type="button"
              onClick={() => {
                onDeletePlaylist(selectedPlaylist.id);
                backToOverview();
              }}
              aria-label={`Delete playlist ${selectedPlaylist.name}`}
              className="glass-button flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-rose-300"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}

          {sectionMode === 'local' && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="glass-play-orb flex items-center gap-2 rounded-full px-5 min-h-[44px] text-sm font-semibold text-white whitespace-nowrap shrink-0"
            >
              <Upload className="h-4 w-4" />
              Import audio
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              onUploadLocalFiles(e.target.files);
              e.target.value = '';
            }
          }}
        />

        {list.length === 0 ? (
          <div className="glass-panel rounded-[28px] p-8 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-white">Nothing here yet</p>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">{emptyText}</p>
            {sectionMode === 'local' && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="glass-button rounded-full px-5 min-h-[44px] text-sm font-medium text-white inline-flex items-center gap-2"
              >
                <Upload className="h-4 w-4" />
                Choose audio files
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-1.5">
            {list.map((track, idx) => (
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
        )}
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header matching screenshot 3: Library + [History | Avatar] island */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
          Library
        </h1>

        <div className="flex items-center gap-2 rounded-full bg-white/[0.06] border border-white/12 p-1">
          <button
            type="button"
            onClick={() => onChangeSectionMode('history')}
            aria-label="Open listening history"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/10 transition-colors"
          >
            <Icon3DHistory accent={currentTrack.accentHex} size={20} />
          </button>
          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Open profile"
            className="hidden lg:flex h-9 w-9 items-center justify-center rounded-full font-display text-sm font-bold bg-avatar-accent border border-white/40"
          >
            N
          </button>
        </div>
      </div>

      {/* Filter Chips: Playlists | Artists */}
      <div className="flex items-center gap-2">
        {(
          [
            { id: 'playlists', label: 'Playlists' },
            { id: 'artists', label: 'Artists' },
          ] as const
        ).map((chip) => {
          const active = filterChip === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => setFilterChip(active ? 'all' : chip.id)}
              className={`rounded-full px-5 min-h-[40px] text-sm font-medium border transition-all whitespace-nowrap ${
                active
                  ? 'text-on-accent border-transparent'
                  : 'bg-white/[0.06] text-slate-200 border-white/12 hover:bg-white/[0.12]'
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
              {chip.label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenCreatePlaylist}
          className="ml-auto glass-button flex items-center gap-1.5 rounded-full px-4 min-h-[40px] text-xs font-medium text-white whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" style={{ color: currentTrack.accentHex }} />
          New
        </button>
      </div>

      {/* Quick Access List: Downloads & Local music (Matches screenshot 3) */}
      <div className="glass-panel rounded-[26px] divide-y divide-white/[0.08] overflow-hidden">
        <button
          type="button"
          onClick={() => onChangeSectionMode('downloads')}
          className="flex w-full items-center gap-4 px-4 min-h-[62px] text-left hover:bg-white/[0.05] transition-colors"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] border border-white/10">
            <Icon3DDownload active={downloadedIds.length > 0} accent={currentTrack.accentHex} size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[15px] font-semibold text-white">Downloads</p>
            <p className="text-xs text-slate-400 tabular-nums">
              {downloadedIds.length} {downloadedIds.length === 1 ? 'track' : 'tracks'} available offline
            </p>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-500 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onChangeSectionMode('local')}
          className="flex w-full items-center gap-4 px-4 min-h-[62px] text-left hover:bg-white/[0.05] transition-colors"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] border border-white/10">
            <Icon3DFolder accent={currentTrack.accentHex} size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[15px] font-semibold text-white">Local music</p>
            <p className="text-xs text-slate-400 tabular-nums">
              {localTracks.length > 0
                ? `${localTracks.length} imported files`
                : 'Import MP3, WAV, or M4A from device'}
            </p>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-500 shrink-0" />
        </button>
      </div>

      {/* Playlists Shelf with Liked Music Auto Playlist */}
      {filterChip !== 'artists' && (
        <section aria-labelledby="lib-playlists-heading">
          <div className="flex items-center justify-between mb-3.5">
            <h2 id="lib-playlists-heading" className="font-display text-xl font-bold text-white">
              Playlists
            </h2>
            <button
              type="button"
              onClick={() => setShowAllPlaylists((v) => !v)}
              className="text-xs font-medium text-slate-300 hover:text-white transition-colors"
            >
              {showAllPlaylists ? 'Collapse' : 'Show all'}
            </button>
          </div>

          <div
            className={
              showAllPlaylists
                ? 'grid grid-cols-2 sm:grid-cols-3 gap-4'
                : 'flex gap-4 overflow-x-auto no-scrollbar pb-1'
            }
          >
            {/* Liked Music Auto Playlist Card (Glowing futuristic gradient tile) */}
            <button
              type="button"
              onClick={() => onChangeSectionMode('liked')}
              className={`group text-left shrink-0 ${showAllPlaylists ? 'w-full' : 'w-[162px]'}`}
            >
              <div
                className="aspect-square w-full rounded-[24px] flex items-center justify-center relative overflow-hidden border border-white/25 shadow-xl transition-transform duration-300 group-hover:-translate-y-0.5"
                style={{
                  background: `linear-gradient(145deg, #a855f7 0%, #ec4899 58%, ${currentTrack.accentHex} 100%)`,
                  boxShadow: '0 14px 32px -12px rgba(236,72,153,0.65)',
                }}
              >
                <Icon3DHeart active size={54} />
              </div>
              <p className="mt-2.5 text-sm font-semibold text-white truncate">Liked Music</p>
              <p className="text-xs text-slate-400 tabular-nums">
                Auto playlist · {likedTracks.length}
              </p>
            </button>

            {playlists.map((pl) => {
              const first = allTracks.find((t) => t.id === pl.trackIds[0]);
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => {
                    onSelectPlaylist(pl.id);
                    onChangeSectionMode('playlist');
                  }}
                  className={`group text-left shrink-0 ${showAllPlaylists ? 'w-full' : 'w-[162px]'}`}
                >
                  <div className="aspect-square w-full rounded-[24px] overflow-hidden border border-white/15 shadow-lg transition-transform duration-300 group-hover:-translate-y-0.5">
                    <AlbumArtwork
                      src={first?.coverUrl ?? ''}
                      alt={pl.name}
                      accentHex={first?.accentHex ?? currentTrack.accentHex}
                      className="h-full w-full"
                    />
                  </div>
                  <p className="mt-2.5 text-sm font-semibold text-white truncate">{pl.name}</p>
                  <p className="text-xs text-slate-400 tabular-nums">
                    {pl.trackIds.length} {pl.trackIds.length === 1 ? 'track' : 'tracks'}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Artists Shelf (Matches screenshot 3) */}
      {filterChip !== 'playlists' && (
        <section aria-labelledby="lib-artists-heading">
          <div className="flex items-center justify-between mb-3.5">
            <h2 id="lib-artists-heading" className="font-display text-xl font-bold text-white">
              Artists
            </h2>
            <button
              type="button"
              onClick={() => setShowAllArtists((v) => !v)}
              className="text-xs font-medium text-slate-300 hover:text-white transition-colors"
            >
              {showAllArtists ? 'Collapse' : 'Show all'}
            </button>
          </div>

          <div
            className={
              showAllArtists
                ? 'grid grid-cols-2 sm:grid-cols-3 gap-4'
                : 'flex gap-4 overflow-x-auto no-scrollbar pb-1'
            }
          >
            {ARTISTS.map((artist) => (
              <button
                key={artist.id}
                type="button"
                onClick={() => {
                  onSelectArtist(artist.id);
                  onChangeSectionMode('artist');
                }}
                className={`group text-left shrink-0 ${showAllArtists ? 'w-full' : 'w-[148px]'}`}
              >
                <div
                  className="aspect-square w-full rounded-[24px] overflow-hidden border border-white/15 relative transition-all duration-300 group-hover:-translate-y-0.5"
                  style={{
                    boxShadow: `0 12px 26px -14px ${artist.accentHex}88`,
                  }}
                >
                  <AlbumArtwork
                    src={artist.coverUrl}
                    alt={artist.name}
                    accentHex={artist.accentHex}
                    className="h-full w-full"
                  />
                </div>
                <p className="mt-2.5 text-sm font-semibold text-white truncate">{artist.name}</p>
                <p className="text-xs text-slate-400 truncate">{artist.role}</p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/* ---------------- SEARCH VIEW (Matches Screenshot 4) ---------------- */

export type SearchSourceTab = 'youtube' | 'library' | 'addons';

interface SearchViewProps {
  tracks: Track[];
  localTracks: Track[];
  currentTrack: Track;
  isPlaying: boolean;
  likedIds: string[];
  downloadedIds: string[];
  enabledAddonIds: string[];
  sourceTab: SearchSourceTab;
  query: string;
  onSourceTabChange: (tab: SearchSourceTab) => void;
  onQueryChange: (q: string) => void;
  onToggleAddon: (addonId: string) => void;
  onPlayTrack: (track: Track) => void;
  onToggleLike: (trackId: string) => void;
  onOpenMenu: (track: Track) => void;
  onOpenProfile: () => void;
}

export function SearchView({
  tracks,
  localTracks,
  currentTrack,
  isPlaying,
  likedIds,
  downloadedIds,
  enabledAddonIds,
  sourceTab,
  query,
  onSourceTabChange,
  onQueryChange,
  onToggleAddon,
  onPlayTrack,
  onToggleLike,
  onOpenMenu,
  onOpenProfile,
}: SearchViewProps) {
  const allTracks = [...localTracks, ...tracks];
  const libraryPool = allTracks.filter(
    (t) =>
      likedIds.includes(t.id) ||
      downloadedIds.includes(t.id) ||
      t.id.startsWith('local-')
  );

  const youtubeResults = searchTracksWithLyrics(tracks, query);
  const libraryResults = searchTracksWithLyrics(libraryPool, query);
  const filteredAddons = INITIAL_ADDONS.filter((a) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      a.name.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Top Search Bar + Profile avatar (Matches screenshot 4) */}
      <div className="flex items-center gap-3">
        <div className="glass-panel flex flex-1 items-center gap-3 rounded-full px-4 min-h-[54px]">
          <Icon3DSearch active={Boolean(query.trim())} accent={currentTrack.accentHex} size={20} />
          <label htmlFor="veloa-search-input" className="sr-only">
            Artists, Songs, Lyrics and More
          </label>
          <input
            id="veloa-search-input"
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Artists, Songs, Lyrics and More"
            className="w-full bg-transparent text-[15px] text-white placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="Clear search"
              className="flex h-8 w-8 items-center justify-center rounded-full text-slate-300 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenProfile}
          aria-label="Open profile"
          className="hidden lg:flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold bg-avatar-accent border border-white/40 shadow-lg"
        >
          N
        </button>
      </div>

      {/* 3-Segment Source Switcher: YouTube | Library | Addons (Matches screenshot 4) */}
      <div
        role="tablist"
        aria-label="Search source"
        className="glass-panel rounded-full p-1 grid grid-cols-3 gap-1"
      >
        {(
          [
            { id: 'youtube', label: 'YouTube' },
            { id: 'library', label: 'Library' },
            { id: 'addons', label: 'Addons' },
          ] as const
        ).map((tab) => {
          const active = sourceTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onSourceTabChange(tab.id)}
              className={`rounded-full min-h-[40px] text-sm font-medium whitespace-nowrap transition-all ${
                active
                  ? 'text-on-accent font-semibold shadow-md'
                  : 'text-slate-300 hover:text-white'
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
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      {sourceTab === 'youtube' && (
        <section className="space-y-3">
          {!query.trim() ? (
            <div className="glass-panel rounded-[28px] p-6 text-center">
              <Search className="h-6 w-6 mx-auto text-slate-400 mb-2" />
              <p className="text-sm text-slate-300">
                Search songs, artists, albums, or lyrics across the catalog.
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Live demo catalog — type a lyric phrase like &ldquo;mirror floor&rdquo; or &ldquo;prism&rdquo;.
              </p>
            </div>
          ) : null}

          {youtubeResults.length === 0 ? (
            <div className="glass-panel rounded-[26px] p-8 text-center">
              <p className="font-display text-lg font-semibold text-white">No matches</p>
              <p className="text-sm text-slate-400 mt-1">Try another artist, title, or lyric word.</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {youtubeResults.map((track, idx) => (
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
          )}
        </section>
      )}

      {sourceTab === 'library' && (
        <section className="space-y-3">
          {libraryResults.length === 0 ? (
            <div className="glass-panel rounded-[28px] p-8 text-center">
              <p className="font-display text-lg font-semibold text-white">
                {query.trim() ? 'No saved matches' : 'No saved tracks yet'}
              </p>
              <p className="text-sm text-slate-400 mt-1">
                Like, download, or import local music to search your personal library.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {libraryResults.map((track, idx) => (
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
          )}
        </section>
      )}

      {sourceTab === 'addons' && (
        <section className="space-y-3">
          <div className="flex items-baseline justify-between px-1">
            <h2 className="font-display text-xl font-semibold text-white">Audio & Visual Addons</h2>
            <span className="text-xs text-slate-400 tabular-nums">
              {enabledAddonIds.length} active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {filteredAddons.map((addon) => {
              const enabled = enabledAddonIds.includes(addon.id);
              return (
                <button
                  key={addon.id}
                  type="button"
                  onClick={() => onToggleAddon(addon.id)}
                  aria-pressed={enabled}
                  className="glass-panel rounded-[26px] p-4 text-left flex flex-col justify-between gap-3 min-h-[138px] transition-all hover:-translate-y-0.5"
                  style={
                    enabled
                      ? {
                          borderColor: `${addon.accentHex}77`,
                          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28), 0 0 28px -10px ${addon.accentHex}88`,
                        }
                      : undefined
                  }
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-xs font-medium" style={{ color: addon.accentHex }}>
                      {addon.category}
                    </span>
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full border transition-colors ${
                        enabled
                          ? 'border-transparent text-slate-950'
                          : 'border-white/25 text-transparent'
                      }`}
                      style={enabled ? { backgroundColor: addon.accentHex } : undefined}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold text-white">
                      {addon.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {addon.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
