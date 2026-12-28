import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { User } from 'firebase/auth';
import { Plus } from 'lucide-react';
import {
  INITIAL_ADDONS,
  type HomeMoodChip,
  type RadioStation,
} from './data/catalog';
import {
  INITIAL_PLAYLISTS,
  TRACKS,
  type Playlist,
  type RepeatMode,
  type Track,
} from './data/tracks';
import { audioEngine, type StemLevels } from './utils/audioEngine';
import { initGoogleAuth } from './utils/googleAuth';
import {
  clampEqGain,
  getNextTrackIndex,
  getPreviousAction,
} from './utils/musicLogic';
import {
  removeQueueId,
  reorderQueueIds,
  type ImportedSpotifyPlaylist,
} from './utils/playerFeatures';
import { ProfileSheet, TrackActionSheet } from './components/ActionSheet';
import { AlbumArtwork } from './components/AlbumArtwork';
import { ExploreView, RadioView } from './components/ExploreAndRadioViews';
import {
  Icon3DExplore,
  Icon3DHome,
  Icon3DLibrary,
  Icon3DRadio,
  Icon3DSearch,
  EchoLogoMark,
} from './components/Icons3D';
import {
  LibraryView,
  SearchView,
  type LibrarySectionMode,
  type SearchSourceTab,
} from './components/LibraryAndSearchViews';
import { LyricsShareModal } from './components/LyricsShareModal';
import { NowPlayingPanel } from './components/NowPlayingPanel';
import { PlayerToolsSheet, type SleepTimerMode } from './components/PlayerToolsSheet';
import { PlaylistModal } from './components/PlaylistModal';
import { PWAStatusBanner } from './components/PWAStatusBanner';
import {
  DownloadsManagerSheet,
  SettingsAndIntegrationsSheet,
  type DownloadJob,
  type IntegrationFlags,
} from './components/SettingsAndDownloadsSheet';
import { ThemePickerButton } from './components/ThemePickerButton';
import { DiscoverView, UI_THEMES, type UiThemeOption } from './components/Views';
import { YouTubeSyncSheet } from './components/YouTubeSyncSheet';

type NavView = 'home' | 'explore' | 'search' | 'library' | 'radio';

const STORAGE_KEY = 'veloa-music-state-v2';

interface PersistedState {
  likedIds: string[];
  downloadedIds: string[];
  recentIds: string[];
  playlists: Playlist[];
  enabledAddonIds: string[];
  themeId: UiThemeOption['id'];
  volume: number;
  eqGains: number[];
  lastTrackId: string;
  playbackRate: number;
  crossfadeSec: number;
  gapless: boolean;
  skipSilence: boolean;
  reducedMotion: boolean;
  wifiOnlyDownloads: boolean;
  lyricsOffsetSec: number;
  autoMixEnabled: boolean;
  karaokeEnabled: boolean;
  stems: StemLevels;
  integrations: IntegrationFlags;
}

const DEFAULT_INTEGRATIONS: IntegrationFlags = {
  lastFm: false,
  listenBrainz: false,
  discordPresence: false,
  androidAuto: true,
  wearOs: true,
  listenTogether: false,
};

const DEFAULT_STEMS: StemLevels = {
  vocal: 0.25,
  drums: 1.0,
  bass: 1.0,
  other: 0.9,
};

function loadPersistedState(): PersistedState {
  const fallback: PersistedState = {
    likedIds: ['midnight-prism', 'glass-horizon'],
    downloadedIds: ['midnight-prism'],
    recentIds: ['midnight-prism', 'velvet-drift', 'coral-overdrive'],
    playlists: INITIAL_PLAYLISTS,
    enabledAddonIds: INITIAL_ADDONS.filter((a) => a.defaultEnabled).map((a) => a.id),
    themeId: 'burgundy',
    volume: 0.72,
    eqGains: [2, 1, 0, 2, 3],
    lastTrackId: TRACKS[0].id,
    playbackRate: 1.0,
    crossfadeSec: 0,
    gapless: true,
    skipSilence: false,
    reducedMotion: false,
    wifiOnlyDownloads: true,
    lyricsOffsetSec: 0,
    autoMixEnabled: false,
    karaokeEnabled: false,
    stems: DEFAULT_STEMS,
    integrations: DEFAULT_INTEGRATIONS,
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      likedIds: Array.isArray(parsed.likedIds) ? parsed.likedIds : fallback.likedIds,
      downloadedIds: Array.isArray(parsed.downloadedIds)
        ? parsed.downloadedIds
        : fallback.downloadedIds,
      recentIds: Array.isArray(parsed.recentIds) ? parsed.recentIds : fallback.recentIds,
      playlists:
        Array.isArray(parsed.playlists) && parsed.playlists.length > 0
          ? parsed.playlists
          : fallback.playlists,
      enabledAddonIds: Array.isArray(parsed.enabledAddonIds)
        ? parsed.enabledAddonIds
        : fallback.enabledAddonIds,
      themeId:
        parsed.themeId === 'burgundy' || parsed.themeId === 'solar' || parsed.themeId === 'emerald'
          ? parsed.themeId
          : fallback.themeId,
      volume:
        typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
          ? Math.max(0, Math.min(1, parsed.volume))
          : fallback.volume,
      eqGains:
        Array.isArray(parsed.eqGains) && parsed.eqGains.length === 5
          ? parsed.eqGains.map(clampEqGain)
          : fallback.eqGains,
      lastTrackId:
        typeof parsed.lastTrackId === 'string' &&
        TRACKS.some((t) => t.id === parsed.lastTrackId)
          ? parsed.lastTrackId
          : fallback.lastTrackId,
      playbackRate:
        typeof parsed.playbackRate === 'number' && Number.isFinite(parsed.playbackRate)
          ? Math.max(0.5, Math.min(2.0, parsed.playbackRate))
          : fallback.playbackRate,
      crossfadeSec:
        typeof parsed.crossfadeSec === 'number' && Number.isFinite(parsed.crossfadeSec)
          ? Math.max(0, Math.min(12, parsed.crossfadeSec))
          : fallback.crossfadeSec,
      gapless: typeof parsed.gapless === 'boolean' ? parsed.gapless : fallback.gapless,
      skipSilence: typeof parsed.skipSilence === 'boolean' ? parsed.skipSilence : fallback.skipSilence,
      reducedMotion: typeof parsed.reducedMotion === 'boolean' ? parsed.reducedMotion : fallback.reducedMotion,
      wifiOnlyDownloads:
        typeof parsed.wifiOnlyDownloads === 'boolean'
          ? parsed.wifiOnlyDownloads
          : fallback.wifiOnlyDownloads,
      lyricsOffsetSec:
        typeof parsed.lyricsOffsetSec === 'number' && Number.isFinite(parsed.lyricsOffsetSec)
          ? Math.max(-5, Math.min(5, parsed.lyricsOffsetSec))
          : fallback.lyricsOffsetSec,
      autoMixEnabled: Boolean(parsed.autoMixEnabled),
      karaokeEnabled: Boolean(parsed.karaokeEnabled),
      stems:
        parsed.stems && typeof parsed.stems === 'object'
          ? { ...DEFAULT_STEMS, ...parsed.stems }
          : DEFAULT_STEMS,
      integrations:
        parsed.integrations && typeof parsed.integrations === 'object'
          ? { ...DEFAULT_INTEGRATIONS, ...parsed.integrations }
          : DEFAULT_INTEGRATIONS,
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const initial = useMemo(() => loadPersistedState(), []);

  const [view, setView] = useState<NavView>('home');
  const [selectedMood, setSelectedMood] = useState<HomeMoodChip>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchSourceTab, setSearchSourceTab] = useState<SearchSourceTab>('youtube');
  const [localTracks, setLocalTracks] = useState<Track[]>([]);
  const [localAudioUrls, setLocalAudioUrls] = useState<Record<string, string>>({});
  const [queueOrderIds, setQueueOrderIds] = useState<string[]>(TRACKS.map((t) => t.id));
  const [currentTrackId, setCurrentTrackId] = useState(initial.lastTrackId);
  const [activeStationId, setActiveStationId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(initial.volume);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('all');
  const [likedIds, setLikedIds] = useState<string[]>(initial.likedIds);
  const [downloadedIds, setDownloadedIds] = useState<string[]>(initial.downloadedIds);
  const [recentIds, setRecentIds] = useState<string[]>(initial.recentIds);
  const [playlists, setPlaylists] = useState<Playlist[]>(initial.playlists);
  const [enabledAddonIds, setEnabledAddonIds] = useState<string[]>(initial.enabledAddonIds);
  const [themeId, setThemeId] = useState<UiThemeOption['id']>(initial.themeId);
  const [activePlaylistId, setActivePlaylistId] = useState<string | null>(null);
  const [activeArtistId, setActiveArtistId] = useState<string | null>(null);
  const [librarySectionMode, setLibrarySectionMode] =
    useState<LibrarySectionMode>('overview');
  const [eqGains, setEqGains] = useState<number[]>(initial.eqGains);
  const [playbackRate, setPlaybackRate] = useState<number>(initial.playbackRate);
  const [crossfadeSec, setCrossfadeSec] = useState<number>(initial.crossfadeSec);
  const [gapless, setGapless] = useState<boolean>(initial.gapless);
  const [skipSilence, setSkipSilence] = useState<boolean>(initial.skipSilence);
  const [reducedMotion, setReducedMotion] = useState<boolean>(initial.reducedMotion);
  const [wifiOnlyDownloads, setWifiOnlyDownloads] = useState<boolean>(initial.wifiOnlyDownloads);
  const [lyricsOffsetSec, setLyricsOffsetSec] = useState<number>(initial.lyricsOffsetSec);
  const [autoMixEnabled, setAutoMixEnabled] = useState<boolean>(initial.autoMixEnabled);
  const [karaokeEnabled, setKaraokeEnabled] = useState<boolean>(initial.karaokeEnabled);
  const [karaokePreparing, setKaraokePreparing] = useState<boolean>(false);
  const [stems, setStems] = useState<StemLevels>(initial.stems);
  const [integrations, setIntegrations] = useState<IntegrationFlags>(initial.integrations);
  const [audioOutput, setAudioOutput] = useState<string>('Device Speaker');
  const [sleepTimerMode, setSleepTimerMode] = useState<SleepTimerMode>('off');
  const [sleepEndsAt, setSleepEndsAt] = useState<number | null>(null);
  const [sleepRemainingMs, setSleepRemainingMs] = useState<number>(0);
  const [downloadJobs, setDownloadJobs] = useState<DownloadJob[]>([]);
  const [googleUser, setGoogleUser] = useState<User | null>(null);

  const [mobilePlayerOpen, setMobilePlayerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [youtubeOpen, setYoutubeOpen] = useState(false);
  const [downloadsOpen, setDownloadsOpen] = useState(false);
  const [shareLyricText, setShareLyricText] = useState<string | null>(null);
  const [menuTrack, setMenuTrack] = useState<Track | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [playlistModal, setPlaylistModal] = useState<{
    mode: 'create' | 'assign';
    trackId?: string;
  } | null>(null);

  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const allTracks = useMemo(() => [...localTracks, ...TRACKS], [localTracks]);

  const queueTracks = useMemo(() => {
    const map = new Map(allTracks.map((t) => [t.id, t]));
    const ordered = queueOrderIds.map((id) => map.get(id)).filter((t): t is Track => Boolean(t));
    const missing = allTracks.filter((t) => !queueOrderIds.includes(t.id));
    return [...ordered, ...missing];
  }, [allTracks, queueOrderIds]);

  const currentIndex = useMemo(
    () => Math.max(0, queueTracks.findIndex((t) => t.id === currentTrackId)),
    [queueTracks, currentTrackId]
  );
  const activeTheme = useMemo(
    () => UI_THEMES.find((t) => t.id === themeId) ?? UI_THEMES[0],
    [themeId]
  );

  const currentTrack = useMemo(() => {
    const base = queueTracks[currentIndex] ?? TRACKS[0];
    return {
      ...base,
      accentHex: activeTheme.accentHex,
      accentSecondary: activeTheme.accentSecondary,
      accentRgb: activeTheme.accentRgb,
    };
  }, [queueTracks, currentIndex, activeTheme]);
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  const hyperNeonEnabled = enabledAddonIds.includes('neon-boost');
  const hdSpectrumEnabled = enabledAddonIds.includes('hd-spectrum');
  const lyricsGlowEnabled = enabledAddonIds.includes('lyrics-focus');

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2400);
  }, []);

  // Persist user library & settings
  useEffect(() => {
    try {
      const payload: PersistedState = {
        likedIds,
        downloadedIds,
        recentIds,
        playlists,
        enabledAddonIds,
        themeId,
        volume,
        eqGains,
        lastTrackId: TRACKS.some((t) => t.id === currentTrackId)
          ? currentTrackId
          : TRACKS[0].id,
        playbackRate,
        crossfadeSec,
        gapless,
        skipSilence,
        reducedMotion,
        wifiOnlyDownloads,
        lyricsOffsetSec,
        autoMixEnabled,
        karaokeEnabled,
        stems,
        integrations,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    likedIds,
    downloadedIds,
    recentIds,
    playlists,
    enabledAddonIds,
    themeId,
    volume,
    eqGains,
    currentTrackId,
    playbackRate,
    crossfadeSec,
    gapless,
    skipSilence,
    reducedMotion,
    wifiOnlyDownloads,
    lyricsOffsetSec,
    autoMixEnabled,
    karaokeEnabled,
    stems,
    integrations,
  ]);

  useEffect(() => {
    audioEngine.setVolume(volume);
    if (htmlAudioRef.current) htmlAudioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    audioEngine.setAllEqBands(eqGains);
  }, [eqGains]);

  useEffect(() => {
    audioEngine.setPlaybackRate(playbackRate);
    if (htmlAudioRef.current) htmlAudioRef.current.playbackRate = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    audioEngine.setCrossfadeSec(crossfadeSec);
  }, [crossfadeSec]);

  useEffect(() => {
    audioEngine.setKaraoke(karaokeEnabled, stems);
  }, [karaokeEnabled, stems]);

  // Google Auth session listener (in-memory access token only)
  useEffect(() => {
    const unsub = initGoogleAuth(
      (u) => setGoogleUser(u),
      (u) => setGoogleUser(u)
    );
    return unsub;
  }, []);

  // Sleep timer countdown
  useEffect(() => {
    if (typeof sleepTimerMode !== 'number' || !sleepEndsAt) {
      setSleepRemainingMs(0);
      return undefined;
    }
    const tick = () => {
      const remaining = sleepEndsAt - Date.now();
      if (remaining <= 0) {
        audioEngine.fadeOut(1.5);
        setIsPlaying(false);
        stopAllAudio();
        setSleepTimerMode('off');
        setSleepEndsAt(null);
        setSleepRemainingMs(0);
        showToast('Sleep timer paused playback');
      } else {
        setSleepRemainingMs(remaining);
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sleepTimerMode, sleepEndsAt]);

  // Download queue progress runner
  useEffect(() => {
    const hasActive = downloadJobs.some((j) => j.status === 'downloading');
    if (!hasActive) return undefined;
    const id = window.setInterval(() => {
      setDownloadJobs((prev) => {
        const finished: string[] = [];
        const next = prev.map((job) => {
          if (job.status !== 'downloading') return job;
          const progress = Math.min(100, job.progress + 18);
          if (progress >= 100) {
            finished.push(job.trackId);
            return { ...job, progress: 100, status: 'done' as const };
          }
          return { ...job, progress };
        });
        if (finished.length > 0) {
          setDownloadedIds((old) => Array.from(new Set([...finished, ...old])));
        }
        return next;
      });
    }, 550);
    return () => window.clearInterval(id);
  }, [downloadJobs]);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      audioEngine.stop();
      Object.values(localAudioUrls).forEach((url) => URL.revokeObjectURL(url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pushRecent = useCallback((trackId: string) => {
    setRecentIds((prev) => [trackId, ...prev.filter((id) => id !== trackId)].slice(0, 16));
  }, []);

  const stopAllAudio = useCallback(() => {
    audioEngine.stop();
    if (htmlAudioRef.current) {
      htmlAudioRef.current.pause();
    }
  }, []);

  const startTrackPlayback = useCallback(
    (track: Track, resetTime = true, useFade = crossfadeSec > 0 || autoMixEnabled) => {
      setCurrentTrackId(track.id);
      if (resetTime) setCurrentTime(0);
      setIsPlaying(true);
      pushRecent(track.id);

      const localUrl = localAudioUrls[track.id];
      if (localUrl && htmlAudioRef.current) {
        audioEngine.stop();
        htmlAudioRef.current.src = localUrl;
        htmlAudioRef.current.playbackRate = playbackRate;
        if (resetTime) htmlAudioRef.current.currentTime = 0;
        htmlAudioRef.current.volume = volume;
        void htmlAudioRef.current.play().catch(() => {
          // Audio blocked silently until interaction
        });
      } else {
        if (htmlAudioRef.current) htmlAudioRef.current.pause();
        audioEngine.start(track, useFade);
      }
    },
    [autoMixEnabled, crossfadeSec, localAudioUrls, playbackRate, pushRecent, volume]
  );

  const handleTogglePlay = useCallback(() => {
    if (isPlayingRef.current) {
      setIsPlaying(false);
      stopAllAudio();
    } else {
      startTrackPlayback(currentTrack, false);
    }
  }, [currentTrack, startTrackPlayback, stopAllAudio]);

  const handlePlayTrack = useCallback(
    (track: Track) => {
      if (track.id === currentTrackId) {
        handleTogglePlay();
      } else {
        setActiveStationId(null);
        startTrackPlayback(track, true);
      }
    },
    [currentTrackId, handleTogglePlay, startTrackPlayback]
  );

  const handleTuneStation = useCallback(
    (station: RadioStation) => {
      if (activeStationId === station.id && isPlaying) {
        setIsPlaying(false);
        stopAllAudio();
        return;
      }
      setActiveStationId(station.id);
      const rest = TRACKS.map((t) => t.id).filter((id) => !station.trackIds.includes(id));
      setQueueOrderIds([...station.trackIds, ...rest]);
      const firstTrack = TRACKS.find((t) => t.id === station.trackIds[0]) ?? TRACKS[0];
      startTrackPlayback(firstTrack, true);
      showToast(`Tuned to ${station.name}`);
    },
    [activeStationId, isPlaying, showToast, startTrackPlayback, stopAllAudio]
  );

  const handleNext = useCallback(
    (isManualSkip = true) => {
      if (!isManualSkip && sleepTimerMode === 'track') {
        setIsPlaying(false);
        setCurrentTime(0);
        setSleepTimerMode('off');
        stopAllAudio();
        showToast('Sleep timer stopped after track');
        return;
      }
      const nextIdx = getNextTrackIndex({
        currentIndex,
        length: queueTracks.length,
        repeatMode,
        shuffle,
        isManualSkip,
      });
      if (nextIdx === null) {
        setIsPlaying(false);
        setCurrentTime(0);
        stopAllAudio();
        return;
      }
      startTrackPlayback(queueTracks[nextIdx], true);
    },
    [currentIndex, queueTracks, repeatMode, showToast, shuffle, sleepTimerMode, startTrackPlayback, stopAllAudio]
  );

  const handlePrev = useCallback(() => {
    const action = getPreviousAction({
      currentIndex,
      currentTime,
      length: queueTracks.length,
    });
    if (action.restart) {
      setCurrentTime(0);
      if (htmlAudioRef.current && localAudioUrls[currentTrack.id]) {
        htmlAudioRef.current.currentTime = 0;
      } else if (isPlayingRef.current) {
        audioEngine.start(currentTrack);
      }
    } else {
      startTrackPlayback(queueTracks[action.index], true);
    }
  }, [currentIndex, currentTime, currentTrack, localAudioUrls, queueTracks, startTrackPlayback]);

  // Playback progress timer for synthesized tracks
  useEffect(() => {
    if (!isPlaying || localAudioUrls[currentTrack.id]) return undefined;
    const timer = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 0.5 >= currentTrack.duration) {
          handleNext(false);
          return 0;
        }
        return prev + 0.5;
      });
    }, 500);
    return () => window.clearInterval(timer);
  }, [isPlaying, currentTrack.id, currentTrack.duration, handleNext, localAudioUrls]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'ArrowRight' && e.shiftKey) {
        e.preventDefault();
        handleNext(true);
      } else if (e.key === 'ArrowLeft' && e.shiftKey) {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Escape') {
        setMobilePlayerOpen(false);
        setPlaylistModal(null);
        setProfileOpen(false);
        setToolsOpen(false);
        setSettingsOpen(false);
        setYoutubeOpen(false);
        setDownloadsOpen(false);
        setShareLyricText(null);
        setMenuTrack(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTogglePlay, handleNext, handlePrev]);

  // MediaSession API for lock-screen / Bluetooth / headset controls
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
        album: currentTrack.album,
        artwork: currentTrack.coverUrl
          ? [{ src: currentTrack.coverUrl, sizes: '512x512', type: 'image/jpeg' }]
          : [{ src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' }],
      });
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', () => startTrackPlayback(currentTrack, false));
      navigator.mediaSession.setActionHandler('pause', () => {
        setIsPlaying(false);
        stopAllAudio();
      });
      navigator.mediaSession.setActionHandler('nexttrack', () => handleNext(true));
      navigator.mediaSession.setActionHandler('previoustrack', handlePrev);
    } catch {
      // MediaSession unsupported in restricted frames
    }
  }, [currentTrack, handleNext, handlePrev, isPlaying, startTrackPlayback, stopAllAudio]);

  const handleToggleLike = useCallback((trackId: string) => {
    setLikedIds((prev) =>
      prev.includes(trackId) ? prev.filter((id) => id !== trackId) : [trackId, ...prev]
    );
  }, []);

  const handleToggleDownload = useCallback(
    (trackId: string) => {
      setDownloadedIds((prev) => {
        const exists = prev.includes(trackId);
        showToast(exists ? 'Removed from Downloads' : 'Saved for offline listening');
        return exists ? prev.filter((id) => id !== trackId) : [trackId, ...prev];
      });
    },
    [showToast]
  );

  const handlePlayNext = useCallback(
    (trackId: string) => {
      setQueueOrderIds((prev) => {
        const filtered = prev.filter((id) => id !== trackId);
        const curPos = filtered.indexOf(currentTrackId);
        if (curPos === -1) return [trackId, ...filtered];
        const next = [...filtered];
        next.splice(curPos + 1, 0, trackId);
        return next;
      });
      showToast('Added to Play next');
    },
    [currentTrackId, showToast]
  );

  const handleToggleAddon = useCallback(
    (addonId: string) => {
      setEnabledAddonIds((prev) => {
        const isOn = prev.includes(addonId);
        const next = isOn ? prev.filter((id) => id !== addonId) : [...prev, addonId];
        if (addonId === 'bass-enhancer') {
          const gains = isOn ? [2, 1, 0, 2, 3] : [8, 6, 1, 2, 3];
          setEqGains(gains);
          audioEngine.setAllEqBands(gains);
        }
        return next;
      });
    },
    []
  );

  const handleUploadLocalFiles = useCallback(
    (files: FileList) => {
      const addedTracks: Track[] = [];
      const addedUrls: Record<string, string> = {};
      Array.from(files).forEach((file, idx) => {
        const id = `local-${Date.now()}-${idx}`;
        const url = URL.createObjectURL(file);
        addedUrls[id] = url;
        addedTracks.push({
          id,
          title: file.name.replace(/\.[^/.]+$/, ''),
          artist: 'Local file',
          album: 'Device library',
          genre: 'Electronic',
          year: new Date().getFullYear(),
          bpm: 120,
          duration: 180,
          coverUrl: '',
          accentHex: '#22e8ff',
          accentSecondary: '#4f8bff',
          accentRgb: '34, 232, 255',
          keyName: 'Local',
          synthPreset: TRACKS[0].synthPreset,
          lyrics: [{ time: 0, text: 'Playing audio file from your device.' }],
        });
      });
      setLocalAudioUrls((prev) => ({ ...prev, ...addedUrls }));
      setLocalTracks((prev) => [...addedTracks, ...prev]);
      showToast(`Imported ${addedTracks.length} local ${addedTracks.length === 1 ? 'track' : 'tracks'}`);
    },
    [showToast]
  );

  const handleCycleRepeat = useCallback(() => {
    setRepeatMode((prev) => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'));
  }, []);

  const handleEqChange = useCallback((index: number, db: number) => {
    const clamped = clampEqGain(db);
    setEqGains((prev) => {
      const next = [...prev];
      next[index] = clamped;
      return next;
    });
    audioEngine.setEqBand(index, clamped);
  }, []);

  const handleApplyEqPreset = useCallback((gains: number[]) => {
    const safe = gains.map(clampEqGain);
    setEqGains(safe);
    audioEngine.setAllEqBands(safe);
  }, []);

  const handleCreatePlaylist = useCallback(
    (name: string, description: string, initialTrackId?: string) => {
      const id = `pl-${Date.now()}`;
      const newPlaylist: Playlist = {
        id,
        name,
        description,
        trackIds: initialTrackId ? [initialTrackId] : [],
        createdAt: Date.now(),
      };
      setPlaylists((prev) => [newPlaylist, ...prev]);
      setActivePlaylistId(id);
      setLibrarySectionMode('playlist');
      setView('library');
      showToast(`Created "${name}"`);
    },
    [showToast]
  );

  const handleToggleTrackInPlaylist = useCallback((playlistId: string, trackId: string) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id !== playlistId) return pl;
        const exists = pl.trackIds.includes(trackId);
        return {
          ...pl,
          trackIds: exists
            ? pl.trackIds.filter((id) => id !== trackId)
            : [...pl.trackIds, trackId],
        };
      })
    );
  }, []);

  const handleDeletePlaylist = useCallback((playlistId: string) => {
    setPlaylists((prev) => prev.filter((pl) => pl.id !== playlistId));
    setActivePlaylistId((prev) => (prev === playlistId ? null : prev));
  }, []);

  const handleSeek = useCallback(
    (time: number) => {
      setCurrentTime(time);
      if (htmlAudioRef.current && localAudioUrls[currentTrack.id]) {
        htmlAudioRef.current.currentTime = time;
      }
    },
    [currentTrack.id, localAudioUrls]
  );

  const handleSetSleepTimer = useCallback((mode: SleepTimerMode) => {
    setSleepTimerMode(mode);
    if (typeof mode === 'number') {
      setSleepEndsAt(Date.now() + mode * 60 * 1000);
      showToast(`Sleep timer set for ${mode} min`);
    } else if (mode === 'track') {
      setSleepEndsAt(null);
      showToast('Playback will pause after this track');
    } else {
      setSleepEndsAt(null);
      showToast('Sleep timer turned off');
    }
  }, [showToast]);

  const handleToggleKaraoke = useCallback(() => {
    setKaraokeEnabled((prev) => {
      const next = !prev;
      if (next) {
        setKaraokePreparing(true);
        setAutoMixEnabled(false);
        window.setTimeout(() => setKaraokePreparing(false), 700);
        showToast('Karaoke vocal reduction enabled');
      } else {
        showToast('Exited Karaoke mode');
      }
      return next;
    });
  }, [showToast]);

  const handleImportSpotifyPlaylist = useCallback(
    (data: ImportedSpotifyPlaylist) => {
      const matchedIds = data.tracks
        .map((t) =>
          allTracks.find((tr) => tr.title.toLowerCase() === t.title.toLowerCase())?.id
        )
        .filter((id): id is string => Boolean(id));
      const newPl: Playlist = {
        id: `sp-${Date.now()}`,
        name: data.name,
        description: `${data.description} (${data.tracks.length} tracks listed)`,
        trackIds: matchedIds.length > 0 ? Array.from(new Set(matchedIds)) : [TRACKS[0].id],
        createdAt: Date.now(),
      };
      setPlaylists((prev) => [newPl, ...prev]);
      setActivePlaylistId(newPl.id);
      setLibrarySectionMode('playlist');
      setView('library');
      showToast(`Imported "${data.name}" (${data.tracks.length} items)`);
    },
    [allTracks, showToast]
  );

  const handleImportYouTubePlaylist = useCallback(
    (name: string, description: string, titles: string[]) => {
      const matchedIds = titles
        .map((title) =>
          allTracks.find((tr) => title.toLowerCase().includes(tr.title.toLowerCase()))?.id
        )
        .filter((id): id is string => Boolean(id));
      const newPl: Playlist = {
        id: `yt-${Date.now()}`,
        name,
        description: `${description} · Synced from YouTube Music (${titles.length} tracks)`,
        trackIds: matchedIds.length > 0 ? Array.from(new Set(matchedIds)) : [],
        createdAt: Date.now(),
      };
      setPlaylists((prev) => [newPl, ...prev]);
      setYoutubeOpen(false);
      setActivePlaylistId(newPl.id);
      setLibrarySectionMode('playlist');
      setView('library');
      showToast(`Synced "${name}" to Echo Library`);
    },
    [allTracks, showToast]
  );

  const handleNavSelect = useCallback(
    (nextView: NavView) => {
      if (nextView === view) {
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      }
      if (nextView === 'library') setLibrarySectionMode('overview');
      setView(nextView);
    },
    [reducedMotion, view]
  );

  const handleDownloadAll = useCallback(() => {
    const missing = TRACKS.filter((t) => !downloadedIds.includes(t.id));
    if (missing.length === 0) {
      showToast('All catalog tracks are already offline');
      return;
    }
    setDownloadJobs((prev) => {
      const existingIds = new Set(prev.map((j) => j.trackId));
      const additions = missing
        .filter((t) => !existingIds.has(t.id))
        .map((t) => ({ trackId: t.id, progress: 8, status: 'downloading' as const }));
      return [...additions, ...prev];
    });
    showToast(`Downloading ${missing.length} tracks for offline playback`);
  }, [downloadedIds, showToast]);

  const rootVars = {
    '--neon-accent': activeTheme.accentHex,
    '--neon-secondary': activeTheme.accentSecondary,
    '--neon-rgb': activeTheme.accentRgb,
    '--surface-canvas': activeTheme.canvasBg,
    '--on-accent': activeTheme.onAccentText,
    '--avatar-gradient': activeTheme.avatarGradient,
  } as CSSProperties;

  const modalTrack =
    playlistModal?.trackId
      ? allTracks.find((t) => t.id === playlistModal.trackId) ?? null
      : null;

  // 5-Tab navigation: Home | Explore | Search (middle) | Library | Radio (end right)
  const navItems: Array<{ id: NavView; label: string }> = [
    { id: 'home', label: 'Home' },
    { id: 'explore', label: 'Explore' },
    { id: 'search', label: 'Search' },
    { id: 'library', label: 'Library' },
    { id: 'radio', label: 'Radio' },
  ];

  const renderNavIcon = (id: NavView, active: boolean, size = 22) => {
    if (id === 'home') return <Icon3DHome active={active} accent={currentTrack.accentHex} size={size} />;
    if (id === 'explore') return <Icon3DExplore active={active} accent={currentTrack.accentHex} size={size} />;
    if (id === 'radio') return <Icon3DRadio active={active} accent={currentTrack.accentHex} size={size} />;
    if (id === 'library') return <Icon3DLibrary active={active} accent={currentTrack.accentHex} size={size} />;
    return <Icon3DSearch active={active} accent={currentTrack.accentHex} size={size} />;
  };

  const nextTrack =
    queueTracks[(currentIndex + 1) % Math.max(1, queueTracks.length)] ?? TRACKS[0];

  return (
    <div
      style={{ ...rootVars, backgroundColor: activeTheme.canvasBg }}
      data-playing={isPlaying ? 'true' : 'false'}
      data-track={currentTrack.id}
      data-theme={activeTheme.id}
      className={`relative min-h-screen text-[#f4f7fc] selection:bg-white/20 transition-colors duration-500 ${
        hyperNeonEnabled ? 'hyper-neon' : ''
      } ${reducedMotion ? 'reduced-motion' : ''}`}
    >
      <PWAStatusBanner />
      {/* Hidden native audio element for imported Local Music files */}
      <audio
        ref={htmlAudioRef}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => handleNext(false)}
        onLoadedMetadata={(e) => {
          const dur = e.currentTarget.duration;
          if (Number.isFinite(dur) && dur > 0) {
            setLocalTracks((prev) =>
              prev.map((t) => (t.id === currentTrackId ? { ...t, duration: Math.round(dur) } : t))
            );
          }
        }}
        className="hidden"
      />

      {/* Track-reactive futuristic holographic ambient aurora backdrop */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className={`absolute -top-44 -left-32 h-[560px] w-[560px] rounded-full transition-all duration-1000 ${
            isPlaying
              ? hyperNeonEnabled
                ? 'opacity-58 animate-aurora-drift'
                : 'opacity-42 animate-aurora-drift'
              : 'opacity-16'
          }`}
          style={{
            background: `radial-gradient(circle, ${currentTrack.accentHex}aa 0%, transparent 68%)`,
            filter: 'blur(92px)',
          }}
        />
        <div
          className={`absolute bottom-[-160px] right-[-100px] h-[560px] w-[560px] rounded-full transition-all duration-1000 ${
            isPlaying ? (hyperNeonEnabled ? 'opacity-50' : 'opacity-36') : 'opacity-12'
          }`}
          style={{
            background: `radial-gradient(circle, ${currentTrack.accentSecondary}aa 0%, transparent 68%)`,
            filter: 'blur(96px)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.22) 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />
      </div>

      {/* Mobile Compact Sticky Header (52px) — Echo branding & single Theme icon */}
      <header className="lg:hidden sticky top-0 z-30 h-[52px] flex items-center justify-between gap-2 px-4 backdrop-blur-2xl bg-[#060406]/82 border-b border-white/[0.08]">
        <button
          type="button"
          onClick={() => setView('home')}
          className="flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <EchoLogoMark size={28} accent={currentTrack.accentHex} active={isPlaying} />
          <span className="font-display text-lg font-bold tracking-tight text-white">
            Echo
          </span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {/* Single Theme Icon Menu containing 3 color combinations */}
          <ThemePickerButton
            themes={UI_THEMES}
            activeTheme={activeTheme}
            onSelectTheme={setThemeId}
            size="sm"
          />

          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            aria-label="Open profile"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-xs font-bold bg-avatar-accent border border-white/40"
          >
            {(googleUser?.email?.[0] ?? 'N').toUpperCase()}
          </button>
        </div>
      </header>

      {/* Main Responsive Shell: Full 3-Column Glass Studio on Desktop */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 pt-4 pb-28 lg:px-6 lg:py-6 lg:pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-[232px_minmax(0,1fr)_372px] xl:grid-cols-[248px_minmax(0,1fr)_400px] gap-6 items-start">
          {/* Desktop Left Futuristic Glass Navigation Rail */}
          <aside className="hidden lg:flex flex-col gap-5 sticky top-6 h-[calc(100vh-48px)]">
            <div className="glass-panel rounded-[30px] p-5 flex flex-col gap-5">
              <div className="gloss-sheen" aria-hidden="true" />
              <div className="relative z-10 flex items-center gap-3 px-1">
                <EchoLogoMark size={34} accent={currentTrack.accentHex} active={isPlaying} />
                <span className="font-display text-2xl font-bold tracking-tight text-white">
                  Echo
                </span>
              </div>

              <nav aria-label="Primary navigation" className="relative z-10 flex flex-col gap-1">
                {navItems.map((item) => {
                  const active = view === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavSelect(item.id)}
                      className={`flex items-center gap-3.5 rounded-2xl px-3.5 min-h-[46px] text-[15px] font-medium transition-all whitespace-nowrap ${
                        active
                          ? 'bg-white/[0.11] text-white'
                          : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-100'
                      }`}
                      style={
                        active
                          ? {
                              boxShadow: `inset 0 1px 0 rgba(255,255,255,0.22), 0 0 18px -6px ${currentTrack.accentHex}70`,
                            }
                          : undefined
                      }
                    >
                      {renderNavIcon(item.id, active, 25)}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Playlists Shelf in Rail */}
            <div className="glass-panel rounded-[30px] p-5 flex-1 min-h-0 flex flex-col">
              <div className="gloss-sheen" aria-hidden="true" />
              <div className="relative z-10 flex items-center justify-between mb-3 px-1">
                <h2 className="text-sm font-semibold text-slate-200">Playlists</h2>
                <button
                  type="button"
                  onClick={() => setPlaylistModal({ mode: 'create' })}
                  aria-label="Create new playlist"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.07] text-slate-200 hover:bg-white/[0.14] transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <div className="relative z-10 space-y-1.5 overflow-y-auto no-scrollbar flex-1">
                {playlists.map((pl) => {
                  const active =
                    view === 'library' &&
                    librarySectionMode === 'playlist' &&
                    activePlaylistId === pl.id;
                  const first = allTracks.find((t) => t.id === pl.trackIds[0]);
                  return (
                    <button
                      key={pl.id}
                      type="button"
                      onClick={() => {
                        setActivePlaylistId(pl.id);
                        setLibrarySectionMode('playlist');
                        setView('library');
                      }}
                      className={`flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-colors ${
                        active ? 'bg-white/[0.1]' : 'hover:bg-white/[0.05]'
                      }`}
                    >
                      <AlbumArtwork
                        src={first?.coverUrl ?? ''}
                        alt={pl.name}
                        accentHex={first?.accentHex ?? currentTrack.accentHex}
                        className="h-10 w-10 rounded-xl shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-100">
                          {pl.name}
                        </p>
                        <p className="text-xs text-slate-400 tabular-nums">
                          {pl.trackIds.length} {pl.trackIds.length === 1 ? 'track' : 'tracks'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Center Main Stage */}
          <main className="min-w-0">
            {view === 'home' && (
              <DiscoverView
                tracks={allTracks}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                likedIds={likedIds}
                downloadedIds={downloadedIds}
                recentIds={recentIds}
                selectedMood={selectedMood}
                themeId={themeId}
                onSelectTheme={setThemeId}
                onSelectMood={setSelectedMood}
                onPlayTrack={handlePlayTrack}
                onToggleLike={handleToggleLike}
                onOpenMenu={(t) => setMenuTrack(t)}
                onOpenProfile={() => setProfileOpen(true)}
                onOpenExplore={() => setView('explore')}
                onOpenArtistSearch={(artistName) => {
                  setSearchQuery(artistName);
                  setSearchSourceTab('youtube');
                  setView('search');
                }}
              />
            )}

            {view === 'explore' && (
              <ExploreView
                tracks={allTracks}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                likedIds={likedIds}
                downloadedIds={downloadedIds}
                onPlayTrack={handlePlayTrack}
                onToggleLike={handleToggleLike}
                onOpenMenu={(t) => setMenuTrack(t)}
                onOpenProfile={() => setProfileOpen(true)}
              />
            )}

            {view === 'radio' && (
              <RadioView
                tracks={TRACKS}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                activeStationId={activeStationId}
                onTuneStation={handleTuneStation}
              />
            )}

            {view === 'library' && (
              <LibraryView
                tracks={TRACKS}
                localTracks={localTracks}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                likedIds={likedIds}
                downloadedIds={downloadedIds}
                recentIds={recentIds}
                playlists={playlists}
                activePlaylistId={activePlaylistId}
                activeArtistId={activeArtistId}
                sectionMode={librarySectionMode}
                onChangeSectionMode={setLibrarySectionMode}
                onSelectPlaylist={setActivePlaylistId}
                onSelectArtist={setActiveArtistId}
                onDeletePlaylist={handleDeletePlaylist}
                onOpenCreatePlaylist={() => setPlaylistModal({ mode: 'create' })}
                onUploadLocalFiles={handleUploadLocalFiles}
                onPlayTrack={handlePlayTrack}
                onToggleLike={handleToggleLike}
                onOpenMenu={(t) => setMenuTrack(t)}
                onOpenProfile={() => setProfileOpen(true)}
              />
            )}

            {view === 'search' && (
              <SearchView
                tracks={TRACKS}
                localTracks={localTracks}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                likedIds={likedIds}
                downloadedIds={downloadedIds}
                enabledAddonIds={enabledAddonIds}
                sourceTab={searchSourceTab}
                query={searchQuery}
                onSourceTabChange={setSearchSourceTab}
                onQueryChange={setSearchQuery}
                onToggleAddon={handleToggleAddon}
                onPlayTrack={handlePlayTrack}
                onToggleLike={handleToggleLike}
                onOpenMenu={(t) => setMenuTrack(t)}
                onOpenProfile={() => setProfileOpen(true)}
              />
            )}
          </main>

          {/* Desktop Right Persistent Now Playing Stage */}
          <aside className="hidden lg:block sticky top-6 h-[calc(100vh-48px)]">
            <NowPlayingPanel
              track={currentTrack}
              queue={queueTracks}
              isPlaying={isPlaying}
              currentTime={currentTime}
              volume={volume}
              shuffle={shuffle}
              repeatMode={repeatMode}
              isLiked={likedIds.includes(currentTrack.id)}
              eqGains={eqGains}
              hdSpectrum={hdSpectrumEnabled}
              lyricsGlow={lyricsGlowEnabled}
              onTogglePlay={handleTogglePlay}
              onPrev={handlePrev}
              onNext={() => handleNext(true)}
              onSeek={handleSeek}
              onVolumeChange={setVolume}
              onToggleShuffle={() => setShuffle((prev) => !prev)}
              onCycleRepeat={handleCycleRepeat}
              onToggleLike={handleToggleLike}
              onSelectTrack={(trackId) => {
                const found = allTracks.find((t) => t.id === trackId);
                if (found) startTrackPlayback(found, true);
              }}
              onEqChange={handleEqChange}
              onApplyEqPreset={handleApplyEqPreset}
              onOpenAddToPlaylist={(trackId) => setPlaylistModal({ mode: 'assign', trackId })}
              lyricsOffsetSec={lyricsOffsetSec}
              isDownloaded={downloadedIds.includes(currentTrack.id)}
              karaokeActive={karaokeEnabled}
              autoMixActive={autoMixEnabled}
              sleepActive={sleepTimerMode !== 'off'}
              onChangeLyricsOffset={setLyricsOffsetSec}
              onOpenLyricsShare={(text) => setShareLyricText(text)}
              onOpenTools={() => setToolsOpen(true)}
              onMoveQueueItem={(fromIdx, toIdx) =>
                setQueueOrderIds((prev) => reorderQueueIds(prev, fromIdx, toIdx))
              }
              onRemoveQueueItem={(trackId) =>
                setQueueOrderIds((prev) => removeQueueId(prev, trackId))
              }
              onClearQueue={() => {
                setQueueOrderIds([currentTrack.id]);
                showToast('Cleared up next queue');
              }}
            />
          </aside>
        </div>
      </div>

      {/* Mobile 5-Tab Curved Dock matching bold Filled pill style */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-2.5 pb-safe"
      >
        <div
          className={`glass-panel mx-auto mb-2.5 max-w-[440px] h-[74px] rounded-full p-1.5 grid grid-cols-5 items-center !bg-[#12151c]/95 border border-white/[0.11] ${
            isPlaying ? 'is-glow-active' : ''
          }`}
          style={
            isPlaying
              ? {
                  borderColor: `${currentTrack.accentHex}70`,
                  boxShadow: `inset 0 1px 0 rgba(255,255,255,0.22), 0 16px 38px rgba(0,0,0,0.88), 0 0 30px -8px ${currentTrack.accentHex}88`,
                }
              : undefined
          }
        >
          {navItems.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavSelect(item.id)}
                className={`flex flex-col items-center justify-center h-[60px] gap-1 transition-all ${
                  active
                    ? 'rounded-full bg-[#242934]/95 text-white'
                    : 'rounded-full text-[#b8c2ce] hover:text-white'
                }`}
              >
                {renderNavIcon(item.id, active, 25)}
                <span
                  className={`text-[11.5px] leading-none tracking-tight ${
                    active ? 'font-bold text-white' : 'font-medium text-[#c0c9d4]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Full-Screen Curved Glossy Player Sheet */}
      {mobilePlayerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Full screen music player"
        >
          <NowPlayingPanel
            track={currentTrack}
            queue={queueTracks}
            isPlaying={isPlaying}
            currentTime={currentTime}
            volume={volume}
            shuffle={shuffle}
            repeatMode={repeatMode}
            isLiked={likedIds.includes(currentTrack.id)}
            eqGains={eqGains}
            hdSpectrum={hdSpectrumEnabled}
            lyricsGlow={lyricsGlowEnabled}
            onTogglePlay={handleTogglePlay}
            onPrev={handlePrev}
            onNext={() => handleNext(true)}
            onSeek={handleSeek}
            onVolumeChange={setVolume}
            onToggleShuffle={() => setShuffle((prev) => !prev)}
            onCycleRepeat={handleCycleRepeat}
            onToggleLike={handleToggleLike}
            onSelectTrack={(trackId) => {
              const found = allTracks.find((t) => t.id === trackId);
              if (found) startTrackPlayback(found, true);
            }}
            onEqChange={handleEqChange}
            onApplyEqPreset={handleApplyEqPreset}
            onOpenAddToPlaylist={(trackId) => setPlaylistModal({ mode: 'assign', trackId })}
            onCloseMobile={() => setMobilePlayerOpen(false)}
            isMobileSheet
            lyricsOffsetSec={lyricsOffsetSec}
            isDownloaded={downloadedIds.includes(currentTrack.id)}
            karaokeActive={karaokeEnabled}
            autoMixActive={autoMixEnabled}
            sleepActive={sleepTimerMode !== 'off'}
            onChangeLyricsOffset={setLyricsOffsetSec}
            onOpenLyricsShare={(text) => setShareLyricText(text)}
            onOpenTools={() => setToolsOpen(true)}
            onMoveQueueItem={(fromIdx, toIdx) =>
              setQueueOrderIds((prev) => reorderQueueIds(prev, fromIdx, toIdx))
            }
            onRemoveQueueItem={(trackId) =>
              setQueueOrderIds((prev) => removeQueueId(prev, trackId))
            }
            onClearQueue={() => {
              setQueueOrderIds([currentTrack.id]);
              showToast('Cleared up next queue');
            }}
          />
        </div>
      )}

      {/* Track More Options Sheet (⋮) */}
      {menuTrack && (
        <TrackActionSheet
          track={menuTrack}
          isLiked={likedIds.includes(menuTrack.id)}
          isDownloaded={downloadedIds.includes(menuTrack.id)}
          onClose={() => setMenuTrack(null)}
          onPlayNow={handlePlayTrack}
          onPlayNext={handlePlayNext}
          onToggleLike={handleToggleLike}
          onToggleDownload={handleToggleDownload}
          onAddToPlaylist={(trackId) => setPlaylistModal({ mode: 'assign', trackId })}
          onViewArtist={(artistName) => {
            setSearchQuery(artistName);
            setSearchSourceTab('youtube');
            setView('search');
          }}
        />
      )}

      {/* Profile Sheet */}
      {profileOpen && (
        <ProfileSheet
          accentHex={currentTrack.accentHex}
          likedCount={likedIds.length}
          downloadsCount={downloadedIds.length}
          localCount={localTracks.length}
          addonsEnabledCount={enabledAddonIds.length}
          googleEmail={googleUser?.email ?? null}
          onClose={() => setProfileOpen(false)}
          onOpenHistory={() => {
            setLibrarySectionMode('history');
            setView('library');
          }}
          onOpenDownloads={() => setDownloadsOpen(true)}
          onOpenAddons={() => {
            setSearchSourceTab('addons');
            setView('search');
          }}
          onOpenYouTube={() => setYoutubeOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {/* Audio Studio & Playback Tools Sheet */}
      {toolsOpen && (
        <PlayerToolsSheet
          currentTrack={currentTrack}
          nextTrack={nextTrack}
          playbackRate={playbackRate}
          crossfadeSec={crossfadeSec}
          gapless={gapless}
          skipSilence={skipSilence}
          sleepTimerMode={sleepTimerMode}
          sleepRemainingMs={sleepRemainingMs}
          autoMixEnabled={autoMixEnabled}
          karaokeEnabled={karaokeEnabled}
          karaokePreparing={karaokePreparing}
          stems={stems}
          audioOutput={audioOutput}
          stats={audioEngine.getStats()}
          eqGains={eqGains}
          onClose={() => setToolsOpen(false)}
          onChangePlaybackRate={setPlaybackRate}
          onChangeCrossfade={setCrossfadeSec}
          onToggleGapless={() => setGapless((v) => !v)}
          onToggleSkipSilence={() => setSkipSilence((v) => !v)}
          onSetSleepTimer={handleSetSleepTimer}
          onToggleAutoMix={() => setAutoMixEnabled((v) => !v)}
          onToggleKaraoke={handleToggleKaraoke}
          onChangeStem={(key, val) => setStems((prev) => ({ ...prev, [key]: val }))}
          onChangeOutput={(out) => {
            setAudioOutput(out);
            showToast(`Output set to ${out}`);
          }}
        />
      )}

      {/* Shareable Lyrics Card Modal */}
      {shareLyricText && (
        <LyricsShareModal
          track={currentTrack}
          activeLyricText={shareLyricText}
          onClose={() => setShareLyricText(null)}
        />
      )}

      {/* YouTube Music Google Sign-In Sync Sheet */}
      {youtubeOpen && (
        <YouTubeSyncSheet
          accentHex={currentTrack.accentHex}
          user={googleUser}
          onUserChange={setGoogleUser}
          onImportPlaylist={handleImportYouTubePlaylist}
          onClose={() => setYoutubeOpen(false)}
        />
      )}

      {/* Settings & Integrations Sheet */}
      {settingsOpen && (
        <SettingsAndIntegrationsSheet
          activeThemeId={themeId}
          accentHex={currentTrack.accentHex}
          reducedMotion={reducedMotion}
          wifiOnlyDownloads={wifiOnlyDownloads}
          integrations={integrations}
          downloadsCount={downloadedIds.length}
          historyCount={recentIds.length}
          onSelectTheme={setThemeId}
          onToggleReducedMotion={() => setReducedMotion((v) => !v)}
          onToggleWifiOnly={() => setWifiOnlyDownloads((v) => !v)}
          onToggleIntegration={(key) =>
            setIntegrations((prev) => ({ ...prev, [key]: !prev[key] }))
          }
          onImportSpotifyPlaylist={handleImportSpotifyPlaylist}
          onClearHistory={() => {
            setRecentIds([]);
            showToast('Cleared listening history');
          }}
          onClearAllDownloads={() => {
            setDownloadedIds([]);
            setDownloadJobs([]);
            showToast('Deleted all offline downloads');
          }}
          onOpenYouTube={() => setYoutubeOpen(true)}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {/* Offline Downloads Manager Sheet */}
      {downloadsOpen && (
        <DownloadsManagerSheet
          tracks={allTracks}
          downloadedIds={downloadedIds}
          downloadJobs={downloadJobs}
          wifiOnly={wifiOnlyDownloads}
          accentHex={currentTrack.accentHex}
          onPauseResume={(trackId) =>
            setDownloadJobs((prev) =>
              prev.map((j) =>
                j.trackId === trackId
                  ? { ...j, status: j.status === 'paused' ? 'downloading' : 'paused' }
                  : j
              )
            )
          }
          onRetry={(trackId) =>
            setDownloadJobs((prev) =>
              prev.map((j) =>
                j.trackId === trackId ? { ...j, status: 'downloading', progress: 12 } : j
              )
            )
          }
          onCancelOrDelete={(trackId) => {
            setDownloadJobs((prev) => prev.filter((j) => j.trackId !== trackId));
            setDownloadedIds((prev) => prev.filter((id) => id !== trackId));
            showToast('Removed from offline downloads');
          }}
          onDownloadAll={handleDownloadAll}
          onClose={() => setDownloadsOpen(false)}
        />
      )}

      {/* Playlist Create / Assign Sheet */}
      {playlistModal && (
        <PlaylistModal
          mode={playlistModal.mode}
          trackToAdd={modalTrack}
          playlists={playlists}
          accentHex={currentTrack.accentHex}
          onClose={() => setPlaylistModal(null)}
          onCreatePlaylist={handleCreatePlaylist}
          onToggleTrackInPlaylist={handleToggleTrackInPlaylist}
        />
      )}

      {/* Lightweight transient toast feedback */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-24 lg:bottom-8 left-1/2 -translate-x-1/2 z-[60] glass-panel rounded-full px-5 py-2.5 text-sm font-medium text-white shadow-2xl pointer-events-none"
          style={{
            borderColor: `${currentTrack.accentHex}66`,
            boxShadow: `0 10px 30px rgba(0,0,0,0.7), 0 0 22px -6px ${currentTrack.accentHex}99`,
          }}
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
