import type { LyricLine, Track } from '../data/tracks';

export interface AutoMixPlan {
  eligible: boolean;
  reason?: string;
  compatibilityScore: number; // 0..100
  bpmDelta: number;
  energyMatch: 'High' | 'Smooth' | 'Contrast';
  recommendedCrossfadeSec: number;
  cueOutSec: number;
}

/**
 * Computes a capability-gated AutoMix transition plan between two tracks.
 */
export function computeAutoMixPlan(
  current: Track,
  next: Track,
  options: {
    karaokeEnabled?: boolean;
    listenTogetherActive?: boolean;
    isVideoTrack?: boolean;
  } = {}
): AutoMixPlan {
  if (options.karaokeEnabled) {
    return {
      eligible: false,
      reason: 'Disabled while Karaoke mode is active',
      compatibilityScore: 0,
      bpmDelta: Math.abs(current.bpm - next.bpm),
      energyMatch: 'Contrast',
      recommendedCrossfadeSec: 0,
      cueOutSec: current.duration,
    };
  }
  if (options.listenTogetherActive) {
    return {
      eligible: false,
      reason: 'Disabled during Listen Together session',
      compatibilityScore: 0,
      bpmDelta: Math.abs(current.bpm - next.bpm),
      energyMatch: 'Contrast',
      recommendedCrossfadeSec: 0,
      cueOutSec: current.duration,
    };
  }
  if (options.isVideoTrack) {
    return {
      eligible: false,
      reason: 'Unsupported on video-only tracks',
      compatibilityScore: 0,
      bpmDelta: Math.abs(current.bpm - next.bpm),
      energyMatch: 'Contrast',
      recommendedCrossfadeSec: 0,
      cueOutSec: current.duration,
    };
  }

  const bpmDelta = Math.abs(current.bpm - next.bpm);
  const sameGenre = current.genre === next.genre;
  const rawScore = Math.max(22, Math.min(99, 96 - bpmDelta * 1.45 + (sameGenre ? 8 : 0)));
  const score = Math.round(rawScore);
  const energyMatch: AutoMixPlan['energyMatch'] =
    score >= 82 ? 'High' : score >= 58 ? 'Smooth' : 'Contrast';
  const recommendedCrossfadeSec =
    energyMatch === 'High' ? 8 : energyMatch === 'Smooth' ? 5 : 3;

  return {
    eligible: true,
    compatibilityScore: score,
    bpmDelta,
    energyMatch,
    recommendedCrossfadeSec,
    cueOutSec: Math.max(0, current.duration - recommendedCrossfadeSec),
  };
}

/**
 * Reorders a queue array safely by moving item at fromIndex to toIndex.
 */
export function reorderQueueIds(ids: string[], fromIndex: number, toIndex: number): string[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= ids.length ||
    toIndex >= ids.length ||
    fromIndex === toIndex
  ) {
    return ids;
  }
  const next = [...ids];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

/**
 * Removes a track ID from the queue while keeping non-empty fallback safety optional.
 */
export function removeQueueId(ids: string[], targetId: string): string[] {
  return ids.filter((id) => id !== targetId);
}

/**
 * Formats remaining sleep timer milliseconds as MM:SS.
 */
export function formatSleepCountdown(remainingMs: number): string {
  if (!Number.isFinite(remainingMs) || remainingMs <= 0) return '0:00';
  const totalSec = Math.ceil(remainingMs / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Computes word highlight ratio [0..1] for the active lyric line respecting offset.
 */
export function getWordHighlightProgress(
  line: LyricLine,
  nextLineTime: number | undefined,
  currentTime: number,
  offsetSec: number
): number {
  const adjusted = currentTime + offsetSec;
  const start = line.time;
  const end = nextLineTime !== undefined && nextLineTime > start ? nextLineTime : start + 18;
  if (adjusted <= start) return 0;
  if (adjusted >= end) return 1;
  return (adjusted - start) / (end - start);
}

/**
 * Validates and sanitizes an external URL before opening it in a new context.
 */
export function safeExternalUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export interface ImportedSpotifyPlaylist {
  name: string;
  description: string;
  tracks: Array<{ title: string; artist: string; album?: string }>;
}

/**
 * Safely parses a Spotify playlist JSON export (supports common export shapes)
 * and rejects malformed or oversized payloads.
 */
export function parseSpotifyPlaylistJson(raw: string): ImportedSpotifyPlaylist {
  if (raw.length > 500_000) {
    throw new Error('JSON file is too large (max 500 KB).');
  }
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error('Invalid JSON syntax.');
  }
  if (!data || typeof data !== 'object') {
    throw new Error('Expected a playlist JSON object.');
  }
  const obj = data as Record<string, unknown>;
  const name =
    typeof obj.name === 'string' && obj.name.trim().length > 0
      ? obj.name.trim().slice(0, 80)
      : 'Imported Spotify Playlist';
  const description =
    typeof obj.description === 'string' && obj.description.trim().length > 0
      ? obj.description.trim().slice(0, 180)
      : 'Imported playlist metadata';

  const rawTracks = Array.isArray(obj.tracks)
    ? obj.tracks
    : Array.isArray(obj.items)
      ? obj.items
      : null;

  if (!rawTracks || rawTracks.length === 0) {
    throw new Error('No tracks array found. Include "tracks": [{ "title", "artist" }].');
  }

  const tracks: ImportedSpotifyPlaylist['tracks'] = [];
  for (const item of rawTracks.slice(0, 120)) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const inner = rec.track && typeof rec.track === 'object' ? (rec.track as Record<string, unknown>) : rec;
    const title =
      typeof inner.title === 'string'
        ? inner.title.trim()
        : typeof inner.name === 'string'
          ? inner.name.trim()
          : '';
    let artist = 'Unknown Artist';
    if (typeof inner.artist === 'string' && inner.artist.trim()) {
      artist = inner.artist.trim();
    } else if (Array.isArray(inner.artists) && inner.artists.length > 0) {
      const first = inner.artists[0];
      if (typeof first === 'string') artist = first.trim();
      else if (first && typeof first === 'object' && typeof (first as Record<string, unknown>).name === 'string') {
        artist = ((first as Record<string, unknown>).name as string).trim();
      }
    }
    const album =
      typeof inner.album === 'string'
        ? inner.album.trim()
        : inner.album && typeof inner.album === 'object' && typeof (inner.album as Record<string, unknown>).name === 'string'
          ? ((inner.album as Record<string, unknown>).name as string).trim()
          : undefined;
    if (title) {
      tracks.push({ title: title.slice(0, 100), artist: artist.slice(0, 80), album: album?.slice(0, 80) });
    }
  }

  if (tracks.length === 0) {
    throw new Error('No readable track entries found in the JSON file.');
  }

  return { name, description, tracks };
}
