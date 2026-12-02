const QUIET_KEY = "sound:quiet";
const LOUDNESS = 1;
const RING_HZ = 1460;
const MODES = [
  [1, 0.56, 0.59],
  [1.284, 0.4, 0.3],
  [1.875, 1, 0.51],
  [2.76, 0.8, 0.26],
  [3.91, 1, 0.26],
  [4.62, 0.5, 0.32],
  [5.31, 0.5, 0.39],
  [7.97, 0.45, 0.33],
] as const;
const MODE_LEVEL = 0.15;
const TWIN = { offset: 0.012, share: 0.7 } as const;
const THUMP = { frequency: 170, level: 0.15, fade: 0.1 } as const;
const TICK = { cutoff: 3000, length: 0.02, level: 1 } as const;
const RATTLE = { most: 5, soonest: 0.02, latest: 0.11, fade: 0.6 } as const;
const LIFT = { frequency: 2800, q: 1.2, level: 0.5, rise: 0.12, fall: 0.03, ring: 0.2 } as const;
const LIMIT = { threshold: -6, knee: 3, ratio: 20, attack: 0, release: 0.1 } as const;

let context: AudioContext | undefined;
let noise: AudioBuffer | undefined;

const quiet = () => {
  try {
    return localStorage.getItem(QUIET_KEY) === "true";
  } catch {
    return false;
  }
};

export function unlock() {
  if (quiet() || !navigator.userActivation?.hasBeenActive) return;
  context ??= new AudioContext();
  if (context.state === "suspended") void context.resume();
}

const ready = () => {
  unlock();
  if (!context || context.state !== "running" || quiet()) return;
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = LIMIT.threshold;
  limiter.knee.value = LIMIT.knee;
  limiter.ratio.value = LIMIT.ratio;
  limiter.attack.value = LIMIT.attack;
  limiter.release.value = LIMIT.release;
  limiter.connect(context.destination);
  const out = context.createGain();
  out.gain.value = LOUDNESS;
  out.connect(limiter);
  return { ctx: context, out };
};

const noiseOf = (ctx: AudioContext) => {
  if (noise) return noise;
  noise = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.5), ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return noise;
};

const tone = (
  ctx: AudioContext,
  out: AudioNode,
  at: number,
  frequency: number,
  level: number,
  fade: number,
) => {
  const oscillator = ctx.createOscillator();
  oscillator.frequency.value = frequency;
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(0, at);
  envelope.gain.linearRampToValueAtTime(level, at + 0.002);
  envelope.gain.setTargetAtTime(0, at + 0.002, fade / 6.9);
  oscillator.connect(envelope).connect(out);
  oscillator.start(at);
  oscillator.stop(at + fade + 0.05);
};

const ring = (ctx: AudioContext, out: AudioNode, at: number, level: number, pitch: number) => {
  for (const [ratio, share, fade] of MODES) {
    const struck = level * share * MODE_LEVEL * (0.3 + Math.random() * 0.7);
    tone(ctx, out, at, pitch * ratio, struck, fade);
    tone(ctx, out, at, pitch * ratio * (1 + TWIN.offset), struck * TWIN.share, fade);
  }
};

const tick = (ctx: AudioContext, out: AudioNode, at: number, level: number) => {
  const source = ctx.createBufferSource();
  source.buffer = noiseOf(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = TICK.cutoff;
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(level * TICK.level, at);
  envelope.gain.setTargetAtTime(0, at, TICK.length / 3);
  source.connect(filter).connect(envelope).connect(out);
  source.start(at, Math.random() * 0.4);
  source.stop(at + TICK.length * 2);
};

export function clink(strength: number) {
  const sound = ready();
  if (!sound || strength < 0.05) return;
  const { ctx, out } = sound;
  const force = Math.min(1, strength);
  const pitch = RING_HZ * (0.97 + Math.random() * 0.06);
  const hits = 1 + Math.round(force * RATTLE.most * Math.random());
  let at = ctx.currentTime;
  for (let index = 0; index < hits; index++) {
    const level = force * RATTLE.fade ** index * (index ? 0.5 + Math.random() * 0.5 : 1);
    ring(ctx, out, at, level, pitch);
    tick(ctx, out, at, level);
    tone(ctx, out, at, THUMP.frequency, level * THUMP.level, THUMP.fade);
    at += RATTLE.soonest + Math.random() * (RATTLE.latest - RATTLE.soonest);
  }
}

export function lift() {
  const sound = ready();
  if (!sound) return;
  const { ctx, out } = sound;
  const at = ctx.currentTime;
  const source = ctx.createBufferSource();
  source.buffer = noiseOf(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(LIFT.frequency * 0.8, at);
  filter.frequency.linearRampToValueAtTime(LIFT.frequency, at + LIFT.rise);
  filter.Q.value = LIFT.q;
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(0, at);
  envelope.gain.linearRampToValueAtTime(LIFT.level, at + LIFT.rise);
  envelope.gain.setTargetAtTime(0, at + LIFT.rise, LIFT.fall / 3);
  source.connect(filter).connect(envelope).connect(out);
  source.start(at, Math.random() * 0.3);
  source.stop(at + LIFT.rise + LIFT.fall * 2);
  ring(ctx, out, at + LIFT.rise, LIFT.ring, RING_HZ);
}
