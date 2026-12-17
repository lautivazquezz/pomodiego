import { AmbientTrackId } from '../types';

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

// Referee pea-whistle sound (kickoff / halftime / fulltime)
export function playWhistle(
  style: 'kickoff' | 'halftime' | 'fulltime' = 'kickoff',
  volume = 0.7
): void {
  const ctx = getAudioContext();
  if (!ctx || volume <= 0) return;

  const bursts =
    style === 'kickoff'
      ? [{ offset: 0, dur: 0.34 }]
      : style === 'halftime'
      ? [
          { offset: 0, dur: 0.2 },
          { offset: 0.28, dur: 0.36 },
        ]
      : [
          { offset: 0, dur: 0.16 },
          { offset: 0.22, dur: 0.16 },
          { offset: 0.44, dur: 0.48 },
        ];

  const now = ctx.currentTime;
  for (const b of bursts) {
    const start = now + b.offset;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(2720, start);
    osc2.frequency.setValueAtTime(2910, start);

    // Classic pea-whistle trill
    lfo.frequency.value = 34;
    lfoGain.gain.value = 95;
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);

    const peak = Math.min(0.22, volume * 0.22);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.025);
    gain.gain.setValueAtTime(peak * 0.9, start + b.dur - 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + b.dur);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(start);
    osc2.start(start);
    lfo.start(start);
    osc1.stop(start + b.dur + 0.02);
    osc2.stop(start + b.dur + 0.02);
    lfo.stop(start + b.dur + 0.02);
  }
}

// Ball hitting the net (low thump + crisp net swish)
export function playNetHit(volume = 0.7): void {
  const ctx = getAudioContext();
  if (!ctx || volume <= 0) return;
  const now = ctx.currentTime;

  // Thump
  const kick = ctx.createOscillator();
  const kickGain = ctx.createGain();
  kick.type = 'sine';
  kick.frequency.setValueAtTime(140, now);
  kick.frequency.exponentialRampToValueAtTime(42, now + 0.14);
  kickGain.gain.setValueAtTime(Math.min(0.4, volume * 0.4), now);
  kickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
  kick.connect(kickGain);
  kickGain.connect(ctx.destination);
  kick.start(now);
  kick.stop(now + 0.18);

  // Net swish noise
  const len = Math.floor(ctx.sampleRate * 0.22);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1800;
  filter.Q.value = 1.2;
  const nGain = ctx.createGain();
  nGain.gain.value = Math.min(0.28, volume * 0.25);
  src.connect(filter);
  filter.connect(nGain);
  nGain.connect(ctx.destination);
  src.start(now + 0.03);
}

// 16-bit Stadium Goal Fanfare + Crowd Roar
export function playGoalFanfare(volume = 0.7): void {
  const ctx = getAudioContext();
  if (!ctx || volume <= 0) return;

  playNetHit(volume);
  const now = ctx.currentTime;

  // Crowd roar swell
  const roarLen = Math.floor(ctx.sampleRate * 1.9);
  const roarBuf = ctx.createBuffer(2, roarLen, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const out = roarBuf.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < roarLen; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.05;
      b1 = 0.985 * b1 + w * 0.08;
      b2 = 0.95 * b2 + w * 0.12;
      out[i] = (b0 + b1 + b2) * 0.4;
    }
  }
  const roarSrc = ctx.createBufferSource();
  roarSrc.buffer = roarBuf;
  const roarFilter = ctx.createBiquadFilter();
  roarFilter.type = 'bandpass';
  roarFilter.frequency.setValueAtTime(750, now);
  roarFilter.frequency.linearRampToValueAtTime(1150, now + 0.5);
  roarFilter.Q.value = 0.7;

  const roarGain = ctx.createGain();
  const peakRoar = Math.min(0.28, volume * 0.25);
  roarGain.gain.setValueAtTime(0.0001, now);
  roarGain.gain.linearRampToValueAtTime(peakRoar, now + 0.25);
  roarGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);

  roarSrc.connect(roarFilter);
  roarFilter.connect(roarGain);
  roarGain.connect(ctx.destination);
  roarSrc.start(now);

  // Retro 16-bit celebratory brass arpeggio (C5 - E5 - G5 - C6!)
  const notes = [
    { f: 523.25, t: 0.08, d: 0.14 },
    { f: 659.25, t: 0.21, d: 0.14 },
    { f: 783.99, t: 0.34, d: 0.16 },
    { f: 1046.5, t: 0.5, d: 0.55 },
  ];
  for (const n of notes) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(n.f, now + n.t);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2100;

    const p = Math.min(0.14, volume * 0.13);
    g.gain.setValueAtTime(0.0001, now + n.t);
    g.gain.linearRampToValueAtTime(p, now + n.t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);

    osc.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    osc.start(now + n.t);
    osc.stop(now + n.t + n.d + 0.03);
  }
}

// Sad retro descending notes when England scores on abandon
export function playConcededSound(volume = 0.7): void {
  const ctx = getAudioContext();
  if (!ctx || volume <= 0) return;
  const now = ctx.currentTime;
  const notes = [
    { f: 349.23, t: 0, d: 0.22 },
    { f: 311.13, t: 0.22, d: 0.22 },
    { f: 277.18, t: 0.44, d: 0.45 },
  ];
  for (const n of notes) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(n.f, now + n.t);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;

    const p = Math.min(0.12, volume * 0.11);
    g.gain.setValueAtTime(0.0001, now + n.t);
    g.gain.linearRampToValueAtTime(p, now + n.t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);

    osc.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    osc.start(now + n.t);
    osc.stop(now + n.t + n.d + 0.03);
  }
}

interface ActiveTrack {
  stop: () => void;
  setVolume: (vol: number) => void;
}

class StadiumAmbientEngine {
  private tracks: Partial<Record<AmbientTrackId, ActiveTrack>> = {};

  private createNoiseBuffer(ctx: AudioContext, type: 'white' | 'pink' | 'brown'): AudioBuffer {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);

    for (let channel = 0; channel < 2; channel++) {
      const output = buffer.getChannelData(channel);
      if (type === 'white') {
        for (let i = 0; i < bufferSize; i++) {
          output[i] = (Math.random() * 2 - 1) * 0.35;
        }
      } else if (type === 'pink') {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.969 * b2 + white * 0.153852;
          b3 = 0.8665 * b3 + white * 0.3104856;
          b4 = 0.55 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.016898;
          output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055;
          b6 = white * 0.115926;
        }
      } else {
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 1.8;
        }
      }
    }
    return buffer;
  }

  public startTrack(id: AmbientTrackId, volume: number): void {
    if (this.tracks[id]) {
      this.tracks[id]?.setVolume(volume);
      return;
    }

    const ctx = getAudioContext();
    if (!ctx) return;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(Math.max(0.0001, volume * 0.45), ctx.currentTime + 0.35);
    masterGain.connect(ctx.destination);

    if (id === 'stadium' || id === 'rain' || id === 'radio' || id === 'locker') {
      const noiseKind =
        id === 'locker' ? 'brown' : id === 'radio' ? 'white' : 'pink';
      const source = ctx.createBufferSource();
      source.buffer = this.createNoiseBuffer(ctx, noiseKind);
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      let lfo: OscillatorNode | null = null;
      let lfoGain: GainNode | null = null;

      if (id === 'stadium') {
        filter.type = 'bandpass';
        filter.frequency.value = 540;
        filter.Q.value = 0.65;
        // Organic stadium crowd wave modulation
        lfo = ctx.createOscillator();
        lfoGain = ctx.createGain();
        lfo.frequency.value = 0.14;
        lfoGain.gain.value = 140;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
      } else if (id === 'rain') {
        filter.type = 'bandpass';
        filter.frequency.value = 1250;
        filter.Q.value = 0.5;
      } else if (id === 'radio') {
        // Warm nostalgic AM sports radio band-limited crackle
        filter.type = 'bandpass';
        filter.frequency.value = 1650;
        filter.Q.value = 2.6;
        lfo = ctx.createOscillator();
        lfoGain = ctx.createGain();
        lfo.frequency.value = 0.45;
        lfoGain.gain.value = 220;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
      } else {
        // Locker room warm calm brown noise
        filter.type = 'lowpass';
        filter.frequency.value = 380;
      }

      source.connect(filter);
      filter.connect(masterGain);
      source.start();

      this.tracks[id] = {
        setVolume: (v) => {
          masterGain.gain.setTargetAtTime(Math.max(0.0001, v * 0.45), ctx.currentTime, 0.08);
        },
        stop: () => {
          masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.1);
          setTimeout(() => {
            try {
              source.stop();
              lfo?.stop();
              source.disconnect();
              filter.disconnect();
              masterGain.disconnect();
            } catch {
              // ignore
            }
          }, 260);
        },
      };
    } else if (id === 'crowd') {
      // Hinchada argentina: distant crowd bed + steady stadium bombo rhythm (bum-bum, bum-bum-bum)
      const bed = ctx.createBufferSource();
      bed.buffer = this.createNoiseBuffer(ctx, 'pink');
      bed.loop = true;
      const bedFilter = ctx.createBiquadFilter();
      bedFilter.type = 'bandpass';
      bedFilter.frequency.value = 680;
      bedFilter.Q.value = 0.9;
      const bedGain = ctx.createGain();
      bedGain.gain.value = 0.5;
      bed.connect(bedFilter);
      bedFilter.connect(bedGain);
      bedGain.connect(masterGain);
      bed.start();

      // Subtle rhythmic stadium bombo drum pattern (8 steps, 110 BPM feel)
      const pattern = [1, 0, 1, 0, 1, 1, 0, 1];
      let step = 0;
      const timerId = window.setInterval(() => {
        if (pattern[step % pattern.length]) {
          const now = ctx.currentTime;
          const drum = ctx.createOscillator();
          const dg = ctx.createGain();
          drum.type = 'sine';
          drum.frequency.setValueAtTime(92, now);
          drum.frequency.exponentialRampToValueAtTime(42, now + 0.14);
          dg.gain.setValueAtTime(0.32, now);
          dg.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
          drum.connect(dg);
          dg.connect(masterGain);
          drum.start(now);
          drum.stop(now + 0.19);
        }
        step++;
      }, 270);

      this.tracks[id] = {
        setVolume: (v) => {
          masterGain.gain.setTargetAtTime(Math.max(0.0001, v * 0.45), ctx.currentTime, 0.08);
        },
        stop: () => {
          window.clearInterval(timerId);
          masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12);
          setTimeout(() => {
            try {
              bed.stop();
              bed.disconnect();
              bedFilter.disconnect();
              masterGain.disconnect();
            } catch {
              // ignore
            }
          }, 260);
        },
      };
    } else if (id === 'lofi') {
      const freqs = [174.61, 220.0, 261.63, 329.63];
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 640;

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.18;
      lfoGain.gain.value = 170;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      const oscs = freqs.map((f, i) => {
        const osc = ctx.createOscillator();
        osc.type = i % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.value = f;
        osc.detune.value = (i - 1.5) * 4;
        const oscGain = ctx.createGain();
        oscGain.gain.value = 0.09;
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();
        return osc;
      });

      filter.connect(masterGain);

      this.tracks[id] = {
        setVolume: (v) => {
          masterGain.gain.setTargetAtTime(Math.max(0.0001, v * 0.45), ctx.currentTime, 0.08);
        },
        stop: () => {
          masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15);
          setTimeout(() => {
            try {
              oscs.forEach((o) => o.stop());
              lfo.stop();
              filter.disconnect();
              masterGain.disconnect();
            } catch {
              // ignore
            }
          }, 280);
        },
      };
    }
  }

  public stopTrack(id: AmbientTrackId): void {
    const track = this.tracks[id];
    if (track) {
      track.stop();
      delete this.tracks[id];
    }
  }

  public setTrackVolume(id: AmbientTrackId, volume: number): void {
    this.tracks[id]?.setVolume(volume);
  }

  public stopAll(): void {
    (Object.keys(this.tracks) as AmbientTrackId[]).forEach((id) => this.stopTrack(id));
  }
}

export const ambientEngine = new StadiumAmbientEngine();
