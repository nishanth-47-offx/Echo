import { useState } from 'react';
import {
  Activity,
  Gauge,
  Mic2,
  Moon,
  Sparkles,
  Speaker,
  X,
} from 'lucide-react';
import type { Track } from '../data/tracks';
import type { AudioStatsSnapshot, StemLevels } from '../utils/audioEngine';
import { computeAutoMixPlan, formatSleepCountdown } from '../utils/playerFeatures';

export type SleepTimerMode = 'off' | 'track' | number;

export interface PlayerToolsSheetProps {
  currentTrack: Track;
  nextTrack: Track;
  playbackRate: number;
  crossfadeSec: number;
  gapless: boolean;
  skipSilence: boolean;
  sleepTimerMode: SleepTimerMode;
  sleepRemainingMs: number;
  autoMixEnabled: boolean;
  karaokeEnabled: boolean;
  karaokePreparing: boolean;
  stems: StemLevels;
  audioOutput: string;
  stats: AudioStatsSnapshot;
  eqGains: number[];
  onClose: () => void;
  onChangePlaybackRate: (rate: number) => void;
  onChangeCrossfade: (sec: number) => void;
  onToggleGapless: () => void;
  onToggleSkipSilence: () => void;
  onSetSleepTimer: (mode: SleepTimerMode) => void;
  onToggleAutoMix: () => void;
  onToggleKaraoke: () => void;
  onChangeStem: (key: keyof StemLevels, val: number) => void;
  onChangeOutput: (output: string) => void;
}

const SLEEP_OPTIONS: Array<{ label: string; value: SleepTimerMode }> = [
  { label: 'Off', value: 'off' },
  { label: '5m', value: 5 },
  { label: '15m', value: 15 },
  { label: '30m', value: 30 },
  { label: '45m', value: 45 },
  { label: '60m', value: 60 },
  { label: 'End track', value: 'track' },
];

const OUTPUT_OPTIONS = ['Device Speaker', 'Bluetooth Headphones', 'USB DAC / Wired', 'Cast Receiver'];
const SPEED_OPTIONS = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];

export function PlayerToolsSheet({
  currentTrack,
  nextTrack,
  playbackRate,
  crossfadeSec,
  gapless,
  skipSilence,
  sleepTimerMode,
  sleepRemainingMs,
  autoMixEnabled,
  karaokeEnabled,
  karaokePreparing,
  stems,
  audioOutput,
  stats,
  eqGains,
  onClose,
  onChangePlaybackRate,
  onChangeCrossfade,
  onToggleGapless,
  onToggleSkipSilence,
  onSetSleepTimer,
  onToggleAutoMix,
  onToggleKaraoke,
  onChangeStem,
  onChangeOutput,
}: PlayerToolsSheetProps) {
  const [section, setSection] = useState<'controls' | 'automix' | 'karaoke' | 'stats'>('controls');

  const autoMixPlan = computeAutoMixPlan(currentTrack, nextTrack, {
    karaokeEnabled,
  });

  return (
    <div
      className="fixed inset-0 z-[55] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Audio and playback tools"
      onClick={onClose}
    >
      <div
        className="glass-panel w-full sm:max-w-md max-h-[88vh] flex flex-col rounded-t-[32px] sm:rounded-[30px] p-5 pb-7 sm:pb-5 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="gloss-sheen" aria-hidden="true" />
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20 sm:hidden" aria-hidden="true" />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="font-display text-lg font-bold text-white">Audio Studio & Tools</h2>
            <p className="text-xs text-slate-400 truncate max-w-[260px]">
              {currentTrack.title} · {currentTrack.artist}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close audio tools"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/8 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Sub-nav pills */}
        <div className="relative z-10 grid grid-cols-4 gap-1 rounded-2xl bg-black/35 border border-white/10 p-1 mb-4">
          {(
            [
              { id: 'controls', label: 'Playback', icon: Gauge },
              { id: 'automix', label: 'AutoMix', icon: Sparkles },
              { id: 'karaoke', label: 'Karaoke', icon: Mic2 },
              { id: 'stats', label: 'Stats', icon: Activity },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = section === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSection(id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-medium transition-all ${
                  active ? 'bg-white/14 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" style={active ? { color: currentTrack.accentHex } : undefined} />
                {label}
              </button>
            );
          })}
        </div>

        {/* Scrollable body */}
        <div className="relative z-10 flex-1 overflow-y-auto no-scrollbar space-y-4 pr-0.5">
          {section === 'controls' && (
            <>
              {/* Sleep timer */}
              <div className="rounded-2xl bg-black/30 border border-white/10 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Moon className="h-4 w-4" style={{ color: currentTrack.accentHex }} />
                    Sleep timer
                  </span>
                  {typeof sleepTimerMode === 'number' && sleepRemainingMs > 0 && (
                    <span className="font-mono text-xs tabular-nums" style={{ color: currentTrack.accentHex }}>
                      {formatSleepCountdown(sleepRemainingMs)}
                    </span>
                  )}
                  {sleepTimerMode === 'track' && (
                    <span className="text-xs" style={{ color: currentTrack.accentHex }}>
                      Stops after track
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SLEEP_OPTIONS.map((opt) => {
                    const active = sleepTimerMode === opt.value;
                    return (
                      <button
                        key={String(opt.value)}
                        type="button"
                        onClick={() => onSetSleepTimer(opt.value)}
                        className={`rounded-full px-3 py-1.5 text-xs font-medium border transition-colors ${
                          active
                            ? 'text-on-accent border-transparent'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                        style={active ? { backgroundColor: currentTrack.accentHex } : undefined}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Playback Speed */}
              <div className="rounded-2xl bg-black/30 border border-white/10 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">Playback speed</span>
                  <span className="font-mono text-xs text-slate-300 tabular-nums">
                    {playbackRate.toFixed(2)}×
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SPEED_OPTIONS.map((rate) => {
                    const active = Math.abs(playbackRate - rate) < 0.01;
                    return (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => onChangePlaybackRate(rate)}
                        className={`rounded-full px-3 py-1.5 font-mono text-xs border transition-colors ${
                          active
                            ? 'text-on-accent border-transparent font-semibold'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                        style={active ? { backgroundColor: currentTrack.accentHex } : undefined}
                      >
                        {rate}×
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Crossfade + Gapless + Skip Silence */}
              <div className="rounded-2xl bg-black/30 border border-white/10 p-3.5 space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">Crossfade</span>
                    <span className="font-mono text-xs text-slate-300 tabular-nums">
                      {crossfadeSec === 0 ? 'Off' : `${crossfadeSec}s`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={12}
                    step={1}
                    value={crossfadeSec}
                    aria-label="Crossfade seconds"
                    onChange={(e) => onChangeCrossfade(Number(e.target.value))}
                    className="veloa-slider w-full"
                    style={{
                      background: `linear-gradient(90deg, ${currentTrack.accentHex} ${(crossfadeSec / 12) * 100}%, rgba(255,255,255,0.14) ${(crossfadeSec / 12) * 100}%)`,
                    }}
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div>
                    <p className="text-sm font-medium text-white">Gapless playback</p>
                    <p className="text-[11px] text-slate-400">Seamless track transitions</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={gapless}
                    onClick={onToggleGapless}
                    className="h-7 w-12 rounded-full p-0.5 transition-colors border border-white/15"
                    style={{ backgroundColor: gapless ? currentTrack.accentHex : 'rgba(255,255,255,0.1)' }}
                  >
                    <span
                      className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        gapless ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-white">Skip silence</p>
                    <p className="text-[11px] text-slate-400">Trim dead air at track ends</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={skipSilence}
                    onClick={onToggleSkipSilence}
                    className="h-7 w-12 rounded-full p-0.5 transition-colors border border-white/15"
                    style={{ backgroundColor: skipSilence ? currentTrack.accentHex : 'rgba(255,255,255,0.1)' }}
                  >
                    <span
                      className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        skipSilence ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Audio output */}
              <div className="rounded-2xl bg-black/30 border border-white/10 p-3.5 space-y-2">
                <span className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Speaker className="h-4 w-4 text-slate-300" />
                  Audio output
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {OUTPUT_OPTIONS.map((out) => {
                    const active = audioOutput === out;
                    return (
                      <button
                        key={out}
                        type="button"
                        onClick={() => onChangeOutput(out)}
                        className={`rounded-xl px-3 py-2 text-left text-xs font-medium border transition-colors ${
                          active
                            ? 'border-white/30 bg-white/14 text-white'
                            : 'border-white/8 bg-white/4 text-slate-400 hover:text-white'
                        }`}
                      >
                        {out}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-500">
                  Browser routing uses your system default output device.
                </p>
              </div>
            </>
          )}

          {section === 'automix' && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-black/30 border border-white/10 p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-base font-semibold text-white">AutoMix</h3>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-on-accent"
                        style={{ backgroundColor: currentTrack.accentHex }}
                      >
                        Beta
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Analyzes BPM and energy to plan smooth crossfade transitions.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={autoMixEnabled && autoMixPlan.eligible}
                    disabled={!autoMixPlan.eligible}
                    onClick={onToggleAutoMix}
                    className="h-7 w-12 shrink-0 rounded-full p-0.5 transition-colors border border-white/15 disabled:opacity-40"
                    style={{
                      backgroundColor:
                        autoMixEnabled && autoMixPlan.eligible
                          ? currentTrack.accentHex
                          : 'rgba(255,255,255,0.1)',
                    }}
                  >
                    <span
                      className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        autoMixEnabled && autoMixPlan.eligible ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {!autoMixPlan.eligible ? (
                  <div className="rounded-xl bg-amber-500/12 border border-amber-400/25 px-3 py-2.5 text-xs text-amber-200">
                    {autoMixPlan.reason}. Falling back to normal playback.
                  </div>
                ) : (
                  <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Next transition</span>
                      <span className="font-medium text-white truncate max-w-[190px]">
                        → {nextTrack.title}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-xl bg-black/30 p-2">
                        <p className="font-mono text-sm font-bold text-white tabular-nums">
                          {autoMixPlan.compatibilityScore}%
                        </p>
                        <p className="text-[10px] text-slate-400">Match</p>
                      </div>
                      <div className="rounded-xl bg-black/30 p-2">
                        <p className="font-mono text-sm font-bold text-white tabular-nums">
                          ±{autoMixPlan.bpmDelta}
                        </p>
                        <p className="text-[10px] text-slate-400">BPM gap</p>
                      </div>
                      <div className="rounded-xl bg-black/30 p-2">
                        <p className="font-mono text-sm font-bold text-white tabular-nums">
                          {autoMixPlan.recommendedCrossfadeSec}s
                        </p>
                        <p className="text-[10px] text-slate-400">Fade</p>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Energy profile: <strong className="text-slate-200">{autoMixPlan.energyMatch}</strong>.
                      If analysis fails on local files, Echo falls back cleanly to standard playback.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {section === 'karaoke' && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-black/30 border border-white/10 p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-semibold text-white">Karaoke Mode</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Real-time vocal reduction and stem balance without stopping playback.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={karaokeEnabled}
                    onClick={onToggleKaraoke}
                    className="h-7 w-12 shrink-0 rounded-full p-0.5 transition-colors border border-white/15"
                    style={{
                      backgroundColor: karaokeEnabled ? currentTrack.accentHex : 'rgba(255,255,255,0.1)',
                    }}
                  >
                    <span
                      className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        karaokeEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {karaokePreparing && (
                  <div className="space-y-1.5">
                    <p className="text-xs text-slate-300">Separating stem channels…</p>
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full w-3/4 rounded-full animate-pulse"
                        style={{ backgroundColor: currentTrack.accentHex }}
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-3 pt-1">
                  {(
                    [
                      { key: 'vocal', label: 'Vocals / Lead' },
                      { key: 'drums', label: 'Drums' },
                      { key: 'bass', label: 'Bass' },
                      { key: 'other', label: 'Other instruments' },
                    ] as const
                  ).map(({ key, label }) => {
                    const pct = Math.round(stems[key] * 100);
                    return (
                      <div key={key} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-200 font-medium">{label}</span>
                          <span className="font-mono text-slate-400 tabular-nums">{pct}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={pct}
                          aria-label={`${label} stem level`}
                          onChange={(e) => onChangeStem(key, Number(e.target.value) / 100)}
                          className="veloa-slider w-full"
                          style={{
                            background: `linear-gradient(90deg, ${currentTrack.accentHex} ${pct}%, rgba(255,255,255,0.14) ${pct}%)`,
                          }}
                        />
                      </div>
                    );
                  })}
                </div>

                <p className="text-[11px] text-slate-500">
                  Built-in tracks support direct 4-stem mixing; imported local files apply a live vocal-notch filter. Higher CPU usage on mobile browsers.
                </p>
              </div>
            </div>
          )}

          {section === 'stats' && (
            <div className="rounded-2xl bg-black/30 border border-white/10 p-4 space-y-2.5 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-white/8 pb-2">
                <span className="text-slate-400">Engine</span>
                <span className="text-white text-right truncate max-w-[200px]">{stats.engine}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Sample rate</span>
                <span className="text-white tabular-nums">{stats.sampleRate} Hz</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Context state</span>
                <span className="text-white">{stats.state}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Base latency</span>
                <span className="text-white tabular-nums">{stats.baseLatencyMs} ms</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Effective BPM</span>
                <span className="text-white tabular-nums">
                  {stats.effectiveBpm} ({stats.playbackRate.toFixed(2)}×)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Crossfade</span>
                <span className="text-white tabular-nums">{stats.crossfadeSec}s</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Karaoke DSP</span>
                <span className="text-white">{stats.karaokeActive ? 'Active' : 'Off'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">5-Band EQ (dB)</span>
                <span className="text-white tabular-nums">[{eqGains.join(', ')}]</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
