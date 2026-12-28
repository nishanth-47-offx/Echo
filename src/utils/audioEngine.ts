import type { Track } from '../data/tracks';

export interface StemLevels {
  vocal: number; // 0..1
  drums: number; // 0..1
  bass: number;  // 0..1
  other: number; // 0..1
}

export interface AudioStatsSnapshot {
  engine: string;
  sampleRate: number;
  state: string;
  playbackRate: number;
  baseLatencyMs: number;
  crossfadeSec: number;
  karaokeActive: boolean;
  bpm: number;
  effectiveBpm: number;
}

/**
 * Client-side Web Audio API synthesizer engine providing real melodic playback,
 * 5-band EQ, master volume, playback speed, crossfade ramps, Karaoke stem mixing,
 * and live FFT spectrum data.
 */
class EchoAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private vocalFilter: BiquadFilterNode | null = null;
  private analyser: AnalyserNode | null = null;
  private eqFilters: BiquadFilterNode[] = [];
  private schedulerId: number | null = null;
  private step = 0;
  private activeTrack: Track | null = null;
  private isPlaying = false;
  private volume = 0.72;
  private eqGains: number[] = [2, 1, 0, 2, 3];
  private playbackRate = 1.0;
  private crossfadeSec = 0;
  private karaokeEnabled = false;
  private stems: StemLevels = { vocal: 0.25, drums: 1.0, bass: 1.0, other: 0.9 };
  private frequencyData: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(64));

  private readonly eqFrequencies = [60, 230, 910, 3600, 12000];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.34;

      // Vocal-presence attenuation notch used when Karaoke Mode is active
      this.vocalFilter = this.ctx.createBiquadFilter();
      this.vocalFilter.type = 'peaking';
      this.vocalFilter.frequency.value = 1800;
      this.vocalFilter.Q.value = 0.85;
      this.vocalFilter.gain.value = this.computeVocalNotchDb();

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.82;
      this.frequencyData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      this.eqFilters = this.eqFrequencies.map((freq, idx) => {
        const filter = this.ctx!.createBiquadFilter();
        filter.type =
          idx === 0
            ? 'lowshelf'
            : idx === this.eqFrequencies.length - 1
              ? 'highshelf'
              : 'peaking';
        filter.frequency.value = freq;
        filter.Q.value = 1.1;
        filter.gain.value = this.eqGains[idx] ?? 0;
        return filter;
      });

      // Chain: eq0 -> ... -> eq4 -> vocalFilter -> masterGain -> analyser -> destination
      for (let i = 0; i < this.eqFilters.length - 1; i += 1) {
        this.eqFilters[i].connect(this.eqFilters[i + 1]);
      }
      this.eqFilters[this.eqFilters.length - 1].connect(this.vocalFilter);
      this.vocalFilter.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Autoplay restriction handled silently until next gesture
      });
    }

    return this.ctx;
  }

  private computeVocalNotchDb(): number {
    if (!this.karaokeEnabled) return 0;
    // Map vocal stem [0..1] to [-18dB .. 0dB]
    return Math.round((this.stems.vocal - 1) * 18);
  }

  private updateVocalNotch(): void {
    if (this.vocalFilter && this.ctx) {
      this.vocalFilter.gain.setTargetAtTime(
        this.computeVocalNotchDb(),
        this.ctx.currentTime,
        0.08
      );
    }
  }

  public start(track: Track, useCrossfade = false): void {
    this.activeTrack = track;
    this.isPlaying = true;
    const ctx = this.ensureContext();
    this.stopScheduler();

    if (!ctx) return;
    if (useCrossfade && this.crossfadeSec > 0 && this.masterGain) {
      const target = this.volume * 0.34;
      const ramp = Math.min(2.4, this.crossfadeSec * 0.4);
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setValueAtTime(Math.max(0.001, target * 0.12), ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(target, ctx.currentTime + ramp);
    } else if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.34, ctx.currentTime, 0.04);
    }

    this.restartSchedulerLoop(ctx, track);
  }

  private restartSchedulerLoop(ctx: AudioContext, track: Track): void {
    this.stopScheduler();
    const effectiveBpm = Math.max(40, track.bpm * this.playbackRate);
    const eighthMs = Math.max(85, (60 / effectiveBpm / 2) * 1000);

    this.triggerStep(ctx, track, this.step);
    this.step += 1;

    this.schedulerId = window.setInterval(() => {
      if (!this.isPlaying || !this.activeTrack || !this.ctx) return;
      this.triggerStep(this.ctx, this.activeTrack, this.step);
      this.step += 1;
    }, eighthMs);
  }

  public stop(): void {
    this.isPlaying = false;
    this.stopScheduler();
  }

  public fadeOut(durationSec: number): void {
    if (!this.masterGain || !this.ctx || durationSec <= 0) return;
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(
      0.001,
      this.ctx.currentTime + Math.min(durationSec, 3)
    );
  }

  public setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.34, this.ctx.currentTime, 0.04);
    }
  }

  public setPlaybackRate(rate: number): void {
    const clamped = Math.max(0.5, Math.min(2.0, rate));
    if (clamped === this.playbackRate) return;
    this.playbackRate = clamped;
    if (this.isPlaying && this.ctx && this.activeTrack) {
      this.restartSchedulerLoop(this.ctx, this.activeTrack);
    }
  }

  public setCrossfadeSec(seconds: number): void {
    this.crossfadeSec = Math.max(0, Math.min(12, seconds));
  }

  public setKaraoke(enabled: boolean, stems: StemLevels): void {
    this.karaokeEnabled = enabled;
    this.stems = {
      vocal: Math.max(0, Math.min(1, stems.vocal)),
      drums: Math.max(0, Math.min(1, stems.drums)),
      bass: Math.max(0, Math.min(1, stems.bass)),
      other: Math.max(0, Math.min(1, stems.other)),
    };
    this.updateVocalNotch();
  }

  public setEqBand(index: number, db: number): void {
    this.eqGains[index] = db;
    const filter = this.eqFilters[index];
    if (filter && this.ctx) {
      filter.gain.setTargetAtTime(db, this.ctx.currentTime, 0.05);
    }
  }

  public setAllEqBands(gains: number[]): void {
    gains.forEach((db, idx) => this.setEqBand(idx, db));
  }

  public getStats(): AudioStatsSnapshot {
    const bpm = this.activeTrack?.bpm ?? 118;
    return {
      engine: 'Echo WebAudio Synth / 5-Band Biquad',
      sampleRate: this.ctx?.sampleRate ?? 48000,
      state: this.ctx?.state ?? 'idle',
      playbackRate: this.playbackRate,
      baseLatencyMs: this.ctx?.baseLatency ? Math.round(this.ctx.baseLatency * 1000) : 12,
      crossfadeSec: this.crossfadeSec,
      karaokeActive: this.karaokeEnabled,
      bpm,
      effectiveBpm: Math.round(bpm * this.playbackRate),
    };
  }

  public getSpectrum(barsCount: number, elapsedTime: number): number[] {
    const output: number[] = [];
    if (this.analyser && this.isPlaying) {
      this.analyser.getByteFrequencyData(this.frequencyData);
    }

    let totalEnergy = 0;
    const usefulBins = Math.floor(this.frequencyData.length * 0.72);
    for (let i = 0; i < usefulBins; i += 1) {
      totalEnergy += this.frequencyData[i];
    }
    const avgEnergy = usefulBins > 0 ? totalEnergy / usefulBins : 0;
    const hasRichSignal = avgEnergy > 18;
    const half = Math.max(1, (barsCount - 1) / 2);

    for (let i = 0; i < barsCount; i += 1) {
      if (!this.isPlaying) {
        output.push(0.14 + Math.sin(i * 0.55) * 0.05);
        continue;
      }

      const distFromCenter = Math.abs(i - half) / half;
      const centerEnvelope = 1 - distFromCenter * 0.62;
      const bpm = (this.activeTrack?.bpm ?? 118) * this.playbackRate;
      const beatPhase = elapsedTime * (bpm / 60) * Math.PI * 2;
      const harmonic =
        0.48 +
        0.28 * Math.sin(beatPhase * 0.5 + distFromCenter * 4.2) +
        0.2 * Math.sin(beatPhase + i * 0.62);

      if (hasRichSignal && this.analyser) {
        const bin = Math.min(
          this.frequencyData.length - 1,
          Math.floor(distFromCenter * usefulBins)
        );
        const realVal = this.frequencyData[bin] / 255;
        const blended = (realVal * 0.65 + harmonic * 0.35) * centerEnvelope;
        output.push(Math.max(0.18, Math.min(0.98, blended)));
      } else {
        output.push(Math.max(0.18, Math.min(0.96, harmonic * centerEnvelope)));
      }
    }

    return output;
  }

  public getEnergyLevel(elapsedTime: number): number {
    if (!this.isPlaying) return 0;
    const bars = this.getSpectrum(12, elapsedTime);
    const lowSum = bars[0] + bars[1] + bars[2] + bars[3];
    return Math.min(1, lowSum / 3.4);
  }

  private stopScheduler(): void {
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  private semiToFreq(baseFreq: number, semitones: number): number {
    return baseFreq * Math.pow(2, semitones / 12);
  }

  private triggerStep(ctx: AudioContext, track: Track, stepIndex: number): void {
    const dest = this.eqFilters[0] ?? this.masterGain ?? ctx.destination;
    const now = ctx.currentTime;
    const { synthPreset, bpm } = track;
    const effectiveBpm = Math.max(40, bpm * this.playbackRate);
    const barIdx = Math.floor(stepIndex / 8) % synthPreset.baseFreqs.length;
    const stepInBar = stepIndex % 8;
    const beatDur = 60 / effectiveBpm;
    const swingOffset = stepInBar % 2 === 1 ? synthPreset.grooveSwing * beatDur : 0;
    const t = now + swingOffset;
    const rootFreq = synthPreset.baseFreqs[barIdx];

    const otherGainScale = this.karaokeEnabled ? this.stems.other : 1.0;
    const bassGainScale = this.karaokeEnabled ? this.stems.bass : 1.0;
    const drumGainScale = this.karaokeEnabled ? this.stems.drums : 1.0;
    const leadGainScale = this.karaokeEnabled ? this.stems.vocal : 1.0;

    // Warm lush pad chord on every bar downbeat ("other" stem)
    if (stepInBar === 0 && otherGainScale > 0.02) {
      const chordOffsets = [0, 3, 7, 10];
      chordOffsets.forEach((semi, idx) => {
        const osc = ctx.createOscillator();
        const padFilter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(this.semiToFreq(rootFreq, semi + 12), t);

        padFilter.type = 'lowpass';
        padFilter.frequency.setValueAtTime(synthPreset.filterCutoff * 0.72, t);

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.065 * otherGainScale, t + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.0008, t + beatDur * 4.1);

        osc.connect(padFilter);
        padFilter.connect(gain);
        gain.connect(dest);
        osc.start(t);
        osc.stop(t + beatDur * 4.2);
      });
    }

    // Bass pulse ("bass" stem)
    if (bassGainScale > 0.02) {
      const bassSemi = synthPreset.bassPattern[stepInBar];
      const bassOsc = ctx.createOscillator();
      const bassFilter = ctx.createBiquadFilter();
      const bassGain = ctx.createGain();
      bassOsc.type = synthPreset.waveform === 'sine' ? 'sine' : 'triangle';
      bassOsc.frequency.setValueAtTime(this.semiToFreq(rootFreq * 0.5, bassSemi), t);
      bassFilter.type = 'lowpass';
      bassFilter.frequency.setValueAtTime(280, t);
      bassFilter.frequency.exponentialRampToValueAtTime(110, t + 0.22);

      bassGain.gain.setValueAtTime(0.0001, t);
      bassGain.gain.linearRampToValueAtTime(0.18 * bassGainScale, t + 0.015);
      bassGain.gain.exponentialRampToValueAtTime(0.001, t + beatDur * 0.52);

      bassOsc.connect(bassFilter);
      bassFilter.connect(bassGain);
      bassGain.connect(dest);
      bassOsc.start(t);
      bassOsc.stop(t + beatDur * 0.55);
    }

    // Melodic glass lead arpeggio ("vocal / lead" stem)
    if ((stepInBar % 2 === 0 || synthPreset.hasHiHat) && leadGainScale > 0.02) {
      const arpSemi = synthPreset.arpPattern[stepInBar];
      const arpOsc = ctx.createOscillator();
      const arpFilter = ctx.createBiquadFilter();
      const arpGain = ctx.createGain();
      arpOsc.type = synthPreset.waveform;
      arpOsc.frequency.setValueAtTime(this.semiToFreq(rootFreq, arpSemi), t);

      arpFilter.type = 'lowpass';
      arpFilter.frequency.setValueAtTime(synthPreset.filterCutoff, t);
      arpFilter.frequency.exponentialRampToValueAtTime(320, t + 0.24);

      arpGain.gain.setValueAtTime(0.0001, t);
      arpGain.gain.linearRampToValueAtTime(0.048 * leadGainScale, t + 0.01);
      arpGain.gain.exponentialRampToValueAtTime(0.0008, t + beatDur * 0.42);

      arpOsc.connect(arpFilter);
      arpFilter.connect(arpGain);
      arpGain.connect(dest);
      arpOsc.start(t);
      arpOsc.stop(t + beatDur * 0.45);
    }

    // Punchy muted kick ("drums" stem)
    if (synthPreset.hasKick && stepInBar % 2 === 0 && drumGainScale > 0.02) {
      const kick = ctx.createOscillator();
      const kickGain = ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(128, t);
      kick.frequency.exponentialRampToValueAtTime(42, t + 0.14);

      kickGain.gain.setValueAtTime(0.28 * drumGainScale, t);
      kickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

      kick.connect(kickGain);
      kickGain.connect(dest);
      kick.start(t);
      kick.stop(t + 0.22);
    }

    // Delicate filtered hi-hat shimmer ("drums" stem)
    if (synthPreset.hasHiHat && stepInBar % 2 === 1 && drumGainScale > 0.02) {
      const bufferSize = Math.floor(ctx.sampleRate * 0.04);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(7200, t);

      const hatGain = ctx.createGain();
      hatGain.gain.setValueAtTime(0.045 * drumGainScale, t);
      hatGain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);

      noise.connect(hp);
      hp.connect(hatGain);
      hatGain.connect(dest);
      noise.start(t);
    }
  }
}

export const audioEngine = new EchoAudioEngine();
