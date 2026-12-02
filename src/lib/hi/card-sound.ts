const QUIET_KEY = "sound:quiet";
const LOUDNESS = 1.6;
const RING_HZ = 2900;
const RING = [
  [1, 0.42, 0.34],
  [1.003, 0.28, 0.3],
  [1.594, 0.3, 0.24],
  [2.136, 0.22, 0.17],
  [2.653, 0.15, 0.12],
  [3.598, 0.09, 0.08],
] as const;
const CLICK = { frequency: 5200, q: 0.8, level: 0.7, decay: 0.018 } as const;
const THUD = { frequency: 420, q: 0.7, level: 0.22, decay: 0.035 } as const;
const LIMIT = { threshold: -12, knee: 6, ratio: 8 } as const;

const quiet = () => {
  try {
    return localStorage.getItem(QUIET_KEY) === "true";
  } catch {
    return false;
  }
};

let context: AudioContext | undefined;
let noise: AudioBuffer | undefined;

export function unlock() {
  if (quiet() || !navigator.userActivation?.hasBeenActive) return;
  context ??= new AudioContext();
  if (context.state === "suspended") void context.resume();
}

const noiseOf = (ctx: AudioContext) => {
  if (noise) return noise;
  noise = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.1), ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return noise;
};

const envelope = (ctx: AudioContext, out: AudioNode, at: number, level: number, decay: number) => {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(level, at + 0.001);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  gain.connect(out);
  return gain;
};

const burst = (
  ctx: AudioContext,
  out: AudioNode,
  at: number,
  { frequency, q, level, decay }: { frequency: number; q: number; level: number; decay: number },
) => {
  const source = ctx.createBufferSource();
  source.buffer = noiseOf(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = frequency;
  filter.Q.value = q;
  source.connect(filter).connect(envelope(ctx, out, at, level, decay));
  source.start(at, Math.random() * 0.05);
  source.stop(at + decay + 0.01);
};

export function clink(strength: number) {
  unlock();
  if (!context || context.state !== "running" || quiet() || strength < 0.05) return;
  const ctx = context;
  const now = ctx.currentTime;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = LIMIT.threshold;
  limiter.knee.value = LIMIT.knee;
  limiter.ratio.value = LIMIT.ratio;
  limiter.connect(ctx.destination);
  const out = ctx.createGain();
  out.gain.value = LOUDNESS * Math.min(1, strength);
  out.connect(limiter);
  burst(ctx, out, now, CLICK);
  burst(ctx, out, now, THUD);
  const pitch = RING_HZ * (0.94 + Math.random() * 0.12);
  for (const [ratio, level, decay] of RING) {
    const tone = ctx.createOscillator();
    tone.frequency.value = pitch * ratio;
    tone.connect(envelope(ctx, out, now, level, decay));
    tone.start(now);
    tone.stop(now + decay + 0.01);
  }
}
