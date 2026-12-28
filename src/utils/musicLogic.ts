import type { GenreFilter, RepeatMode, Track } from '../data/tracks';

/**
 * Formats seconds as M:SS with clamped non-negative values.
 */
export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return '0:00';
  }
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Filters tracks by search query (title, artist, album, genre) and selected genre.
 */
export function filterTracks(
  tracks: Track[],
  query: string,
  genre: GenreFilter = 'All'
): Track[] {
  const normalized = query.trim().toLowerCase();
  return tracks.filter((track) => {
    const matchesGenre = genre === 'All' || track.genre === genre;
    if (!matchesGenre) return false;
    if (!normalized) return true;
    return (
      track.title.toLowerCase().includes(normalized) ||
      track.artist.toLowerCase().includes(normalized) ||
      track.album.toLowerCase().includes(normalized) ||
      track.genre.toLowerCase().includes(normalized)
    );
  });
}

/**
 * Computes the next track index respecting shuffle, repeat mode, and queue boundaries.
 * Returns null if playback should stop at the end of the queue.
 */
export function getNextTrackIndex(params: {
  currentIndex: number;
  length: number;
  repeatMode: RepeatMode;
  shuffle: boolean;
  isManualSkip?: boolean;
  randomValue?: number;
}): number | null {
  const {
    currentIndex,
    length,
    repeatMode,
    shuffle,
    isManualSkip = false,
    randomValue = Math.random(),
  } = params;

  if (length <= 0) return null;
  if (length === 1) {
    return repeatMode === 'off' && !isManualSkip ? null : 0;
  }

  if (repeatMode === 'one' && !isManualSkip) {
    return currentIndex;
  }

  if (shuffle) {
    const offset = 1 + Math.floor(Math.min(0.999999, Math.max(0, randomValue)) * (length - 1));
    return (currentIndex + offset) % length;
  }

  const next = currentIndex + 1;
  if (next >= length) {
    return repeatMode === 'all' || isManualSkip ? 0 : null;
  }
  return next;
}

/**
 * Computes the previous track index or restarts the current track when past 3 seconds.
 */
export function getPreviousAction(params: {
  currentIndex: number;
  currentTime: number;
  length: number;
}): { restart: boolean; index: number } {
  const { currentIndex, currentTime, length } = params;
  if (length <= 0) return { restart: true, index: 0 };
  if (currentTime > 3) {
    return { restart: true, index: currentIndex };
  }
  return {
    restart: false,
    index: (currentIndex - 1 + length) % length,
  };
}

/**
 * Finds the active lyric line index for a given playback time.
 */
export function getActiveLyricIndex(
  lyrics: Array<{ time: number; text: string }>,
  currentTime: number
): number {
  if (lyrics.length === 0) return -1;
  let active = 0;
  for (let i = 0; i < lyrics.length; i += 1) {
    if (currentTime >= lyrics[i].time) {
      active = i;
    } else {
      break;
    }
  }
  return active;
}

/**
 * Clamps EQ gain values safely within [-12, 12] dB.
 */
export function clampEqGain(db: number): number {
  if (!Number.isFinite(db)) return 0;
  return Math.max(-12, Math.min(12, Math.round(db)));
}

/**
 * Computes normalized progress ratio in [0, 1].
 */
export function getProgressRatio(currentTime: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  return Math.max(0, Math.min(1, currentTime / duration));
}
