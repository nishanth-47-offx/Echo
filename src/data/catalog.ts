import type { Track } from '../data/tracks';

export interface ExploreMood {
  id: string;
  label: string;
  subtitle: string;
  accentHex: string;
  accentSecondary: string;
  matchGenres: string[];
  matchMoods: string[];
}

export interface RadioStation {
  id: string;
  name: string;
  tagline: string;
  frequency: string;
  accentHex: string;
  accentSecondary: string;
  coverUrl: string;
  trackIds: string[];
}

export interface ArtistProfile {
  id: string;
  name: string;
  role: string;
  accentHex: string;
  coverUrl: string;
  trackIds: string[];
  similarTo: string;
}

export interface MusicAddon {
  id: string;
  name: string;
  description: string;
  category: 'Audio' | 'Visual' | 'Lyrics';
  accentHex: string;
  defaultEnabled: boolean;
}

export const HOME_MOOD_CHIPS = [
  'All',
  'Podcasts',
  'Romance',
  'Feel good',
  'Relax',
  'Focus',
  'Workout',
] as const;

export type HomeMoodChip = (typeof HOME_MOOD_CHIPS)[number];

export const EXPLORE_MOODS: ExploreMood[] = [
  { id: 'chill', label: 'Chill', subtitle: 'Velvet Blend', accentHex: '#60a5fa', accentSecondary: '#1e3a8a', matchGenres: ['Ambient', 'Lo-Fi'], matchMoods: ['Relax', 'Chill'] },
  { id: 'commute', label: 'Commute', subtitle: 'Neon Transit', accentHex: '#eab308', accentSecondary: '#713f12', matchGenres: ['Synthwave', 'Nu-Disco'], matchMoods: ['Feel good', 'Workout'] },
  { id: 'energize', label: 'Energize', subtitle: 'Hyper Pulse', accentHex: '#f59e0b', accentSecondary: '#9a3412', matchGenres: ['Electronic', 'Nu-Disco'], matchMoods: ['Workout', 'Energize'] },
  { id: 'feel-good', label: 'Feel good', subtitle: 'Solar Indie', accentHex: '#4ade80', accentSecondary: '#14532d', matchGenres: ['Nu-Disco', 'Synthwave'], matchMoods: ['Feel good'] },
  { id: 'focus', label: 'Focus', subtitle: 'Glass Loft', accentHex: '#94a3b8', accentSecondary: '#334155', matchGenres: ['Ambient', 'Lo-Fi'], matchMoods: ['Focus', 'Relax'] },
  { id: 'gaming', label: 'Gaming', subtitle: 'Arc Drive', accentHex: '#22e8ff', accentSecondary: '#155e75', matchGenres: ['Electronic', 'Synthwave'], matchMoods: ['Workout', 'Gaming'] },
  { id: 'party', label: 'Party', subtitle: 'Prism Club', accentHex: '#c084fc', accentSecondary: '#581c87', matchGenres: ['Deep House', 'Nu-Disco'], matchMoods: ['Party', 'Feel good'] },
  { id: 'romance', label: 'Romance', subtitle: 'Midnight Glow', accentHex: '#ff5e7e', accentSecondary: '#881337', matchGenres: ['Deep House', 'Lo-Fi'], matchMoods: ['Romance', 'Relax'] },
  { id: 'sad', label: 'Sad', subtitle: 'Rain Echo', accentHex: '#64748b', accentSecondary: '#1e293b', matchGenres: ['Ambient', 'Lo-Fi'], matchMoods: ['Relax', 'Sad'] },
  { id: 'sleep', label: 'Sleep', subtitle: 'Deep Drift', accentHex: '#818cf8', accentSecondary: '#312e81', matchGenres: ['Ambient'], matchMoods: ['Relax', 'Sleep'] },
  { id: 'workout', label: 'Workout', subtitle: 'Kinetic BPM', accentHex: '#fb923c', accentSecondary: '#7c2d12', matchGenres: ['Electronic', 'Synthwave'], matchMoods: ['Workout'] },
  { id: 'african', label: 'African', subtitle: 'Warm Rhythm', accentHex: '#22c55e', accentSecondary: '#14532d', matchGenres: ['Deep House', 'Nu-Disco'], matchMoods: ['Feel good', 'Party'] },
];

export const TRACK_MOOD_MAP: Record<string, string[]> = {
  'midnight-prism': ['Feel good', 'Workout', 'Focus', 'Podcasts'],
  'velvet-drift': ['Romance', 'Relax', 'Party', 'Chill'],
  'glass-horizon': ['Relax', 'Focus', 'Sleep', 'Podcasts'],
  'coral-overdrive': ['Feel good', 'Workout', 'Party', 'Romance'],
  'amber-echo': ['Relax', 'Focus', 'Sad', 'Chill'],
  'cobalt-pulse': ['Workout', 'Gaming', 'Energize', 'Focus'],
};

export const RADIO_STATIONS: RadioStation[] = [
  {
    id: 'radio-synth',
    name: 'Prism Night Radio',
    tagline: 'Continuous synthwave & nocturnal pulse',
    frequency: '98.4 FM',
    accentHex: '#22e8ff',
    accentSecondary: '#3b82f6',
    coverUrl: '/src/assets/images/album_midnight_prism_1798454650867.jpg',
    trackIds: ['midnight-prism', 'cobalt-pulse', 'coral-overdrive'],
  },
  {
    id: 'radio-velvet',
    name: 'Velvet Room Live',
    tagline: 'Deep house chords and late-night mixes',
    frequency: '101.7 FM',
    accentHex: '#c084fc',
    accentSecondary: '#7c3aed',
    coverUrl: '/src/assets/images/album_velvet_drift_1798454649723.jpg',
    trackIds: ['velvet-drift', 'amber-echo', 'coral-overdrive'],
  },
  {
    id: 'radio-glass',
    name: 'Glass Horizon Flow',
    tagline: 'Weightless ambient & quiet study soundscapes',
    frequency: '104.2 FM',
    accentHex: '#34f5b5',
    accentSecondary: '#0ea5a4',
    coverUrl: '/src/assets/images/album_glass_horizon_1798454651621.jpg',
    trackIds: ['glass-horizon', 'amber-echo', 'velvet-drift'],
  },
  {
    id: 'radio-coral',
    name: 'Solar Disco Stream',
    tagline: 'Warm basslines and high-glow grooves',
    frequency: '107.9 FM',
    accentHex: '#ff5e7e',
    accentSecondary: '#f97316',
    coverUrl: '/src/assets/images/album_coral_overdrive_1798454651810.jpg',
    trackIds: ['coral-overdrive', 'midnight-prism', 'cobalt-pulse'],
  },
];

export const ARTISTS: ArtistProfile[] = [
  {
    id: 'kira-vance',
    name: 'Kira Vance',
    role: 'Synthwave Producer',
    accentHex: '#22e8ff',
    coverUrl: '/src/assets/images/album_midnight_prism_1798454650867.jpg',
    trackIds: ['midnight-prism'],
    similarTo: 'Darius K.',
  },
  {
    id: 'nocturne-club',
    name: 'Nocturne Club',
    role: 'Deep House Collective',
    accentHex: '#c084fc',
    coverUrl: '/src/assets/images/album_velvet_drift_1798454649723.jpg',
    trackIds: ['velvet-drift'],
    similarTo: 'Luka & The Tide',
  },
  {
    id: 'sora-takahashi',
    name: 'Sora Takahashi',
    role: 'Ambient Composer',
    accentHex: '#34f5b5',
    coverUrl: '/src/assets/images/album_glass_horizon_1798454651621.jpg',
    trackIds: ['glass-horizon'],
    similarTo: 'Maren Sol',
  },
  {
    id: 'luka-tide',
    name: 'Luka & The Tide',
    role: 'Nu-Disco Duo',
    accentHex: '#ff5e7e',
    coverUrl: '/src/assets/images/album_coral_overdrive_1798454651810.jpg',
    trackIds: ['coral-overdrive'],
    similarTo: 'Nocturne Club',
  },
  {
    id: 'maren-sol',
    name: 'Maren Sol',
    role: 'Lo-Fi Tape Artist',
    accentHex: '#ffb347',
    coverUrl: '/src/assets/images/album_amber_echo_1798454651486.jpg',
    trackIds: ['amber-echo'],
    similarTo: 'Sora Takahashi',
  },
  {
    id: 'darius-k',
    name: 'Darius K.',
    role: 'Electronic Architect',
    accentHex: '#4f8bff',
    coverUrl: '/src/assets/images/album_cobalt_pulse_1798454651949.jpg',
    trackIds: ['cobalt-pulse'],
    similarTo: 'Kira Vance',
  },
];

export const INITIAL_ADDONS: MusicAddon[] = [
  {
    id: 'neon-boost',
    name: 'Hyper Neon Aura',
    description: 'Amplifies reactive rim lighting and ambient glow intensity during playback.',
    category: 'Visual',
    accentHex: '#22e8ff',
    defaultEnabled: true,
  },
  {
    id: 'bass-enhancer',
    name: 'Sub-Bass Engine',
    description: 'Automatically lifts low-end warmth inside the live audio equalizer.',
    category: 'Audio',
    accentHex: '#c084fc',
    defaultEnabled: false,
  },
  {
    id: 'lyrics-focus',
    name: 'Synced Lyrics Glow',
    description: 'Highlights active lyric lines with neon illumination inside the player.',
    category: 'Lyrics',
    accentHex: '#ff5e7e',
    defaultEnabled: true,
  },
  {
    id: 'hd-spectrum',
    name: 'High-Density Spectrum',
    description: 'Switches the live visualizer from 34 to 52 sculpted neon bars.',
    category: 'Visual',
    accentHex: '#34f5b5',
    defaultEnabled: false,
  },
];

export function filterByHomeMood(tracks: Track[], chip: HomeMoodChip): Track[] {
  if (chip === 'All') return tracks;
  return tracks.filter((track) => (TRACK_MOOD_MAP[track.id] ?? []).includes(chip));
}

export function filterByExploreMood(tracks: Track[], mood: ExploreMood): Track[] {
  return tracks.filter(
    (track) =>
      mood.matchGenres.includes(track.genre) ||
      (TRACK_MOOD_MAP[track.id] ?? []).some((m) => mood.matchMoods.includes(m))
  );
}

export function searchTracksWithLyrics(tracks: Track[], query: string): Track[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return tracks;
  return tracks.filter(
    (t) =>
      t.title.toLowerCase().includes(normalized) ||
      t.artist.toLowerCase().includes(normalized) ||
      t.album.toLowerCase().includes(normalized) ||
      t.genre.toLowerCase().includes(normalized) ||
      t.lyrics.some((line) => line.text.toLowerCase().includes(normalized))
  );
}
