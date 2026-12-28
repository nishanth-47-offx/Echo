export type RepeatMode = 'off' | 'all' | 'one';

export type GenreFilter =
  | 'All'
  | 'Synthwave'
  | 'Deep House'
  | 'Ambient'
  | 'Nu-Disco'
  | 'Lo-Fi'
  | 'Electronic';

export interface LyricLine {
  time: number;
  text: string;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: Exclude<GenreFilter, 'All'>;
  year: number;
  bpm: number;
  duration: number; // seconds
  coverUrl: string;
  accentHex: string;
  accentSecondary: string;
  accentRgb: string; // e.g. "34, 232, 255"
  keyName: string;
  synthPreset: {
    baseFreqs: number[]; // root midi frequencies for chord cycle
    bassPattern: number[]; // semitone offsets
    arpPattern: number[]; // semitone offsets
    waveform: OscillatorType;
    filterCutoff: number;
    hasKick: boolean;
    hasHiHat: boolean;
    grooveSwing: number;
  };
  lyrics: LyricLine[];
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  trackIds: string[];
  createdAt: number;
}

export const GENRE_FILTERS: GenreFilter[] = [
  'All',
  'Synthwave',
  'Deep House',
  'Ambient',
  'Nu-Disco',
  'Lo-Fi',
  'Electronic',
];

export const TRACKS: Track[] = [
  {
    id: 'midnight-prism',
    title: 'Midnight Prism',
    artist: 'Kira Vance',
    album: 'Refractions',
    genre: 'Synthwave',
    year: 2026,
    bpm: 118,
    duration: 214,
    coverUrl: '/src/assets/images/album_midnight_prism_1798454650867.jpg',
    accentHex: '#22e8ff',
    accentSecondary: '#3b82f6',
    accentRgb: '34, 232, 255',
    keyName: 'D Minor',
    synthPreset: {
      baseFreqs: [146.83, 116.54, 130.81, 110.0],
      bassPattern: [0, 0, 12, 0, 7, 0, 10, 0],
      arpPattern: [12, 15, 19, 24, 19, 15, 12, 19],
      waveform: 'sawtooth',
      filterCutoff: 1150,
      hasKick: true,
      hasHiHat: true,
      grooveSwing: 0,
    },
    lyrics: [
      { time: 0, text: 'City glass holds the afterglow' },
      { time: 18, text: 'Rain lines fracture every avenue' },
      { time: 38, text: 'Turning static into indigo' },
      { time: 58, text: 'Catch the prism sliding into view' },
      { time: 82, text: 'Neon echoes on the dashboard chrome' },
      { time: 108, text: 'No need to race the morning tide' },
      { time: 136, text: 'Every frequency feels like home' },
      { time: 164, text: 'Let the midnight prism carry us wide' },
      { time: 190, text: 'Fade softly through cyan light' },
    ],
  },
  {
    id: 'velvet-drift',
    title: 'Velvet Drift',
    artist: 'Nocturne Club',
    album: 'After Hours Vol. 3',
    genre: 'Deep House',
    year: 2026,
    bpm: 122,
    duration: 248,
    coverUrl: '/src/assets/images/album_velvet_drift_1798454649723.jpg',
    accentHex: '#c084fc',
    accentSecondary: '#7c3aed',
    accentRgb: '192, 132, 252',
    keyName: 'F# Minor',
    synthPreset: {
      baseFreqs: [185.0, 146.83, 164.81, 138.59],
      bassPattern: [0, 0, 0, 7, 0, 12, 10, 7],
      arpPattern: [12, 15, 19, 22, 19, 15, 22, 19],
      waveform: 'triangle',
      filterCutoff: 880,
      hasKick: true,
      hasHiHat: true,
      grooveSwing: 0.04,
    },
    lyrics: [
      { time: 0, text: 'Shadows bend across the mirror floor' },
      { time: 24, text: 'Slow pulse rising under violet haze' },
      { time: 52, text: 'Leave the rush beyond the velvet door' },
      { time: 80, text: 'Drift weightless through the silver phase' },
      { time: 112, text: 'Subtle chords unfold in breathing waves' },
      { time: 144, text: 'Holding rhythm till the skyline clears' },
      { time: 178, text: 'Every quiet drop the room craves' },
      { time: 214, text: 'Velvet drift until dawn appears' },
    ],
  },
  {
    id: 'glass-horizon',
    title: 'Glass Horizon',
    artist: 'Sora Takahashi',
    album: 'Quiet Architecture',
    genre: 'Ambient',
    year: 2025,
    bpm: 84,
    duration: 276,
    coverUrl: '/src/assets/images/album_glass_horizon_1798454651621.jpg',
    accentHex: '#34f5b5',
    accentSecondary: '#0ea5a4',
    accentRgb: '52, 245, 181',
    keyName: 'A Major',
    synthPreset: {
      baseFreqs: [220.0, 164.81, 185.0, 146.83],
      bassPattern: [0, 0, 7, 7, 0, 0, 12, 7],
      arpPattern: [12, 16, 19, 24, 21, 16, 19, 12],
      waveform: 'sine',
      filterCutoff: 1400,
      hasKick: false,
      hasHiHat: false,
      grooveSwing: 0,
    },
    lyrics: [
      { time: 0, text: 'Pale mist gathers on the tidal glass' },
      { time: 30, text: 'Arches mirror where the ocean sleeps' },
      { time: 65, text: 'Hours shimmer as the clouds drift past' },
      { time: 102, text: 'Still reflections in the quiet deep' },
      { time: 140, text: 'Emerald light along the water edge' },
      { time: 180, text: 'Breath aligned with every gentle swell' },
      { time: 222, text: 'Nothing hurried past this crystal ledge' },
      { time: 252, text: 'Only clear horizon softly held' },
    ],
  },
  {
    id: 'coral-overdrive',
    title: 'Coral Overdrive',
    artist: 'Luka & The Tide',
    album: 'Warm Telemetry',
    genre: 'Nu-Disco',
    year: 2026,
    bpm: 114,
    duration: 198,
    coverUrl: '/src/assets/images/album_coral_overdrive_1798454651810.jpg',
    accentHex: '#ff5e7e',
    accentSecondary: '#f97316',
    accentRgb: '255, 94, 126',
    keyName: 'C Minor',
    synthPreset: {
      baseFreqs: [130.81, 155.56, 174.61, 196.0],
      bassPattern: [0, 12, 0, 10, 0, 7, 10, 12],
      arpPattern: [12, 19, 15, 22, 24, 19, 15, 12],
      waveform: 'sawtooth',
      filterCutoff: 1580,
      hasKick: true,
      hasHiHat: true,
      grooveSwing: 0.05,
    },
    lyrics: [
      { time: 0, text: 'Solar static sparking on the quay' },
      { time: 20, text: 'Spin the dial past the sunset line' },
      { time: 44, text: 'Coral reflections dancing on the sea' },
      { time: 68, text: 'Every bassline locked right into time' },
      { time: 96, text: 'Windows open to the harbor breeze' },
      { time: 124, text: 'Ruby headlights painting curves in flame' },
      { time: 152, text: 'Turn it higher through the warm harmonies' },
      { time: 176, text: 'Night remembers every glowing frame' },
    ],
  },
  {
    id: 'amber-echo',
    title: 'Amber Echo',
    artist: 'Maren Sol',
    album: 'Late Tape Study',
    genre: 'Lo-Fi',
    year: 2025,
    bpm: 92,
    duration: 184,
    coverUrl: '/src/assets/images/album_amber_echo_1798454651486.jpg',
    accentHex: '#ffb347',
    accentSecondary: '#ea580c',
    accentRgb: '255, 179, 71',
    keyName: 'G Major',
    synthPreset: {
      baseFreqs: [196.0, 164.81, 130.81, 146.83],
      bassPattern: [0, 0, 7, 0, 5, 0, 7, 12],
      arpPattern: [12, 16, 19, 23, 19, 14, 16, 12],
      waveform: 'triangle',
      filterCutoff: 740,
      hasKick: true,
      hasHiHat: false,
      grooveSwing: 0.08,
    },
    lyrics: [
      { time: 0, text: 'Filament glows beside the window sill' },
      { time: 22, text: 'Soft dust floating in a golden arc' },
      { time: 48, text: 'Cassette reels spinning slow and still' },
      { time: 76, text: 'Warm chords blooming in the gentle dark' },
      { time: 108, text: 'Pages turning with the evening rain' },
      { time: 138, text: 'Quiet echoes lingering on air' },
      { time: 162, text: 'Looping softly till we dream again' },
    ],
  },
  {
    id: 'cobalt-pulse',
    title: 'Cobalt Pulse',
    artist: 'Darius K.',
    album: 'Concentric',
    genre: 'Electronic',
    year: 2026,
    bpm: 128,
    duration: 232,
    coverUrl: '/src/assets/images/album_cobalt_pulse_1798454651949.jpg',
    accentHex: '#4f8bff',
    accentSecondary: '#06b6d4',
    accentRgb: '79, 139, 255',
    keyName: 'E Minor',
    synthPreset: {
      baseFreqs: [164.81, 130.81, 146.83, 123.47],
      bassPattern: [0, 0, 12, 0, 7, 0, 12, 10],
      arpPattern: [12, 19, 24, 19, 15, 22, 19, 12],
      waveform: 'sawtooth',
      filterCutoff: 1380,
      hasKick: true,
      hasHiHat: true,
      grooveSwing: 0,
    },
    lyrics: [
      { time: 0, text: 'Rings of sapphire expand into space' },
      { time: 20, text: 'Precision heartbeat counting every bar' },
      { time: 44, text: 'Electric currents hold a steady pace' },
      { time: 72, text: 'Cutting pathways underneath the stars' },
      { time: 104, text: 'Sub bass surges through the curved glass frame' },
      { time: 136, text: 'Focused motion never losing stride' },
      { time: 168, text: 'Every pulse ignites a cobalt flame' },
      { time: 202, text: 'Ride the signal to the other side' },
    ],
  },
];

export const INITIAL_PLAYLISTS: Playlist[] = [
  {
    id: 'neon-night-drive',
    name: 'Neon Night Drive',
    description: 'Glossy synth grooves and electric low-end for midnight roads.',
    trackIds: ['midnight-prism', 'cobalt-pulse', 'coral-overdrive'],
    createdAt: 1735000000000,
  },
  {
    id: 'glass-focus',
    name: 'Glass Focus',
    description: 'Lush ambient spaces and warm late-night tape loops.',
    trackIds: ['glass-horizon', 'amber-echo', 'velvet-drift'],
    createdAt: 1735086400000,
  },
];
