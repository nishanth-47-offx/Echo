import test from 'node:test';
import assert from 'node:assert/strict';
import { TRACKS } from '../data/tracks';
import {
  EXPLORE_MOODS,
  filterByExploreMood,
  filterByHomeMood,
  searchTracksWithLyrics,
} from '../data/catalog';
import {
  clampEqGain,
  filterTracks,
  formatTime,
  getActiveLyricIndex,
  getNextTrackIndex,
  getPreviousAction,
  getProgressRatio,
} from './musicLogic';

test('formatTime formats seconds cleanly and clamps negative values', () => {
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(-12), '0:00');
  assert.equal(formatTime(65), '1:05');
  assert.equal(formatTime(214.9), '3:34');
});

test('filterTracks filters by query and genre accurately', () => {
  const velvet = filterTracks(TRACKS, 'velvet', 'All');
  assert.equal(velvet.length, 1);
  assert.equal(velvet[0].id, 'velvet-drift');

  const ambient = filterTracks(TRACKS, '', 'Ambient');
  assert.equal(ambient.length, 1);
  assert.equal(ambient[0].id, 'glass-horizon');

  const none = filterTracks(TRACKS, 'ambient', 'Synthwave');
  assert.equal(none.length, 0);
});

test('getNextTrackIndex respects repeatMode and shuffle', () => {
  assert.equal(
    getNextTrackIndex({ currentIndex: 5, length: 6, repeatMode: 'off', shuffle: false, isManualSkip: false }),
    null
  );
  assert.equal(
    getNextTrackIndex({ currentIndex: 5, length: 6, repeatMode: 'all', shuffle: false }),
    0
  );
  assert.equal(
    getNextTrackIndex({ currentIndex: 2, length: 6, repeatMode: 'one', shuffle: false, isManualSkip: false }),
    2
  );
  assert.equal(
    getNextTrackIndex({ currentIndex: 2, length: 6, repeatMode: 'one', shuffle: false, isManualSkip: true }),
    3
  );
  const shuffled = getNextTrackIndex({
    currentIndex: 1,
    length: 6,
    repeatMode: 'all',
    shuffle: true,
    randomValue: 0.4,
  });
  assert.notEqual(shuffled, 1);
  assert.equal(shuffled, 4);
});

test('getPreviousAction restarts track past 3 seconds and goes back otherwise', () => {
  assert.deepEqual(getPreviousAction({ currentIndex: 2, currentTime: 10, length: 6 }), {
    restart: true,
    index: 2,
  });
  assert.deepEqual(getPreviousAction({ currentIndex: 0, currentTime: 1.5, length: 6 }), {
    restart: false,
    index: 5,
  });
});

test('getActiveLyricIndex highlights matching synced lyric line', () => {
  const lyrics = [
    { time: 0, text: 'Line 1' },
    { time: 20, text: 'Line 2' },
    { time: 45, text: 'Line 3' },
  ];
  assert.equal(getActiveLyricIndex(lyrics, 0), 0);
  assert.equal(getActiveLyricIndex(lyrics, 25), 1);
  assert.equal(getActiveLyricIndex(lyrics, 90), 2);
});

test('clampEqGain and getProgressRatio enforce bounds', () => {
  assert.equal(clampEqGain(20), 12);
  assert.equal(clampEqGain(-18), -12);
  assert.equal(clampEqGain(3.6), 4);
  assert.equal(getProgressRatio(50, 100), 0.5);
  assert.equal(getProgressRatio(150, 100), 1);
  assert.equal(getProgressRatio(10, 0), 0);
});

test('filterByHomeMood and filterByExploreMood match mood metadata', () => {
  const relax = filterByHomeMood(TRACKS, 'Relax');
  assert.ok(relax.some((t) => t.id === 'glass-horizon'));
  const gamingMood = EXPLORE_MOODS.find((m) => m.id === 'gaming')!;
  const gamingTracks = filterByExploreMood(TRACKS, gamingMood);
  assert.ok(gamingTracks.some((t) => t.id === 'cobalt-pulse'));
});

test('searchTracksWithLyrics matches lyrics phrases as well as titles', () => {
  const lyricHit = searchTracksWithLyrics(TRACKS, 'mirror floor');
  assert.equal(lyricHit.length, 1);
  assert.equal(lyricHit[0].id, 'velvet-drift');
});
