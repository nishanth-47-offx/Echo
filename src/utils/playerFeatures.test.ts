import assert from 'node:assert/strict';
import test from 'node:test';
import { TRACKS } from '../data/tracks.ts';
import {
  computeAutoMixPlan,
  formatSleepCountdown,
  getWordHighlightProgress,
  parseSpotifyPlaylistJson,
  removeQueueId,
  reorderQueueIds,
  safeExternalUrl,
} from './playerFeatures.ts';

test('computeAutoMixPlan gates out when karaoke is enabled', () => {
  const plan = computeAutoMixPlan(TRACKS[0], TRACKS[1], { karaokeEnabled: true });
  assert.equal(plan.eligible, false);
  assert.match(plan.reason ?? '', /Karaoke/i);
});

test('computeAutoMixPlan computes compatible BPM transition', () => {
  const plan = computeAutoMixPlan(TRACKS[0], TRACKS[1]);
  assert.equal(plan.eligible, true);
  assert.equal(plan.bpmDelta, Math.abs(TRACKS[0].bpm - TRACKS[1].bpm));
  assert.ok(plan.compatibilityScore >= 50);
  assert.ok(plan.recommendedCrossfadeSec >= 3);
});

test('reorderQueueIds and removeQueueId update queue safely', () => {
  const ids = ['a', 'b', 'c', 'd'];
  assert.deepEqual(reorderQueueIds(ids, 0, 2), ['b', 'c', 'a', 'd']);
  assert.deepEqual(reorderQueueIds(ids, -1, 2), ids);
  assert.deepEqual(removeQueueId(ids, 'b'), ['a', 'c', 'd']);
});

test('formatSleepCountdown formats milliseconds as MM:SS', () => {
  assert.equal(formatSleepCountdown(0), '0:00');
  assert.equal(formatSleepCountdown(65_000), '1:05');
  assert.equal(formatSleepCountdown(900_000), '15:00');
});

test('getWordHighlightProgress clamps ratio with offset', () => {
  const line = { time: 10, text: 'Echo neon light' };
  assert.equal(getWordHighlightProgress(line, 20, 5, 0), 0);
  assert.equal(getWordHighlightProgress(line, 20, 15, 0), 0.5);
  assert.equal(getWordHighlightProgress(line, 20, 25, 0), 1);
  assert.equal(getWordHighlightProgress(line, 20, 12, 3), 0.5);
});

test('safeExternalUrl allows https and rejects javascript scheme', () => {
  assert.equal(safeExternalUrl('https://music.youtube.com/playlist?list=PL1'), 'https://music.youtube.com/playlist?list=PL1');
  assert.equal(safeExternalUrl('javascript:alert(1)'), null);
  assert.equal(safeExternalUrl('not-a-url'), null);
});

test('parseSpotifyPlaylistJson parses valid export and rejects bad payload', () => {
  const parsed = parseSpotifyPlaylistJson(
    JSON.stringify({
      name: 'Night Drive',
      description: 'My favs',
      tracks: [{ name: 'Midnight Prism', artists: [{ name: 'Kira Vance' }] }],
    })
  );
  assert.equal(parsed.name, 'Night Drive');
  assert.equal(parsed.tracks.length, 1);
  assert.equal(parsed.tracks[0].title, 'Midnight Prism');
  assert.equal(parsed.tracks[0].artist, 'Kira Vance');
  assert.throws(() => parseSpotifyPlaylistJson('invalid{json'));
});
