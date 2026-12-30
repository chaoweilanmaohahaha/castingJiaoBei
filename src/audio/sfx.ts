import type { Outcome } from '../game/types';

export type SfxName = 'clack' | 'clackSoft' | 'sheng' | 'xiao' | 'yin' | 'li' | 'ui';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let enabled = true;

export function setSfxEnabled(value: boolean): void {
  enabled = value;
}

export function outcomeSfx(outcome: Outcome): SfxName {
  return outcome;
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try {
      ctx = new Ctor();
    } catch {
      return null;
    }
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function noiseBuffer(c: AudioContext): AudioBuffer {
  if (noise) return noise;
  const len = Math.floor(c.sampleRate * 0.3);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  noise = buf;
  return buf;
}

interface PingOptions {
  freq: number;
  endFreq?: number;
  type?: OscillatorType;
  gain: number;
  attack?: number;
  decay: number;
}

function ping(c: AudioContext, t: number, opts: PingOptions): void {
  if (!master) return;
  const osc = c.createOscillator();
  osc.type = opts.type ?? 'sine';
  osc.frequency.setValueAtTime(opts.freq, t);
  const attack = opts.attack ?? 0.004;
  const tail = attack + opts.decay;
  if (opts.endFreq) osc.frequency.exponentialRampToValueAtTime(opts.endFreq, t + tail);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, opts.gain), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + tail);
  osc.connect(g);
  g.connect(master);
  osc.start(t);
  osc.stop(t + tail + 0.05);
}

interface BurstOptions {
  freq: number;
  q?: number;
  type?: BiquadFilterType;
  gain: number;
  decay: number;
}

function burst(c: AudioContext, t: number, opts: BurstOptions): void {
  if (!master) return;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  const filter = c.createBiquadFilter();
  filter.type = opts.type ?? 'bandpass';
  filter.frequency.value = opts.freq;
  filter.Q.value = opts.q ?? 1;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, opts.gain), t + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, t + opts.decay);
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start(t);
  src.stop(t + opts.decay + 0.05);
}

function woodClack(c: AudioContext, t: number, strength: number): void {
  burst(c, t, { freq: 1500 + strength * 600, q: 1.1, gain: 0.5 * strength, decay: 0.055 });
  ping(c, t, { freq: 310, endFreq: 175, type: 'triangle', gain: 0.32 * strength, decay: 0.07 });
  burst(c, t, { freq: 320, type: 'lowpass', q: 0.7, gain: 0.24 * strength, decay: 0.04 });
}

export function playSfx(name: SfxName): void {
  if (!enabled) return;
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime + 0.01;

  switch (name) {
    case 'clack':
      woodClack(c, t, 1);
      woodClack(c, t + 0.055, 0.72);
      break;
    case 'clackSoft':
      woodClack(c, t, 0.55);
      break;
    case 'sheng': {
      [523.25, 783.99, 1046.5, 1567.98].forEach((f, i) =>
        ping(c, t + i * 0.045, { freq: f, gain: 0.16 / (1 + i * 0.35), decay: 1.1 }),
      );
      ping(c, t, { freq: 261.63, gain: 0.12, decay: 0.7 });
      break;
    }
    case 'xiao': {
      burst(c, t, { freq: 900, q: 0.8, gain: 0.1, decay: 0.22 });
      ping(c, t + 0.02, { freq: 1046.5, type: 'triangle', gain: 0.09, decay: 0.18 });
      ping(c, t + 0.14, { freq: 1318.5, type: 'triangle', gain: 0.07, decay: 0.28 });
      break;
    }
    case 'yin': {
      ping(c, t, { freq: 196, endFreq: 98, type: 'sine', gain: 0.3, decay: 0.55 });
      ping(c, t, { freq: 146.83, endFreq: 73.42, type: 'triangle', gain: 0.16, decay: 0.45 });
      burst(c, t, { freq: 260, type: 'lowpass', q: 0.6, gain: 0.22, decay: 0.16 });
      break;
    }
    case 'li': {
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) =>
        ping(c, t + i * 0.085, { freq: f, gain: 0.13, decay: 1.3 }),
      );
      ping(c, t + 0.34, { freq: 2093, gain: 0.045, decay: 1.4 });
      break;
    }
    case 'ui':
      ping(c, t, { freq: 720, gain: 0.06, decay: 0.05 });
      break;
  }
}
