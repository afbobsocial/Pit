let audioCtx: AudioContext | null = null;
let lastTickleAt = 0;

function ensureContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTickle(muted: boolean) {
  if (muted) return;
  const nowMs = Date.now();
  if (nowMs - lastTickleAt < 110) return;
  lastTickleAt = nowMs;

  const ctx = ensureContext();
  if (!ctx) return;

  const t = ctx.currentTime;
  const base = 420 + Math.random() * 380;

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc1.type = "sine";
  osc2.type = "triangle";
  osc1.frequency.setValueAtTime(base, t);
  osc1.frequency.exponentialRampToValueAtTime(base * 1.48, t + 0.055);
  osc1.frequency.exponentialRampToValueAtTime(base * 1.12, t + 0.095);

  osc2.frequency.setValueAtTime(base * 2, t);
  osc2.frequency.exponentialRampToValueAtTime(base * 2.35, t + 0.08);

  const subGain = ctx.createGain();
  subGain.gain.setValueAtTime(0.28, t);

  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.07, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);

  osc1.connect(gain);
  osc2.connect(subGain);
  subGain.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(t);
  osc2.start(t);
  osc1.stop(t + 0.12);
  osc2.stop(t + 0.12);
}

export function playPoke(muted: boolean) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;

  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(210, t);
  osc.frequency.exponentialRampToValueAtTime(540, t + 0.065);
  osc.frequency.exponentialRampToValueAtTime(320, t + 0.17);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1400, t);
  filter.frequency.exponentialRampToValueAtTime(680, t + 0.17);

  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.09, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(t);
  osc.stop(t + 0.2);
}

export function playCelebrate(muted: boolean) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;

  const t = ctx.currentTime;
  const notes = [523.25, 783.99]; // C5 -> G5
  notes.forEach((freq, i) => {
    const start = t + i * 0.075;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.065, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.24);
  });
}

export function playShuffle(muted: boolean) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;

  const t = ctx.currentTime;
  const notes = [392.0, 493.88, 659.25]; // G4 -> B4 -> E5
  notes.forEach((freq, i) => {
    const start = t + i * 0.055;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.055, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.16);
  });
}

export function playWake(muted: boolean) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;

  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(280, t);
  osc.frequency.exponentialRampToValueAtTime(620, t + 0.14);

  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.06, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(t);
  osc.stop(t + 0.2);
}

export function playLike(muted: boolean) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;

  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(480, t);
  osc.frequency.exponentialRampToValueAtTime(720, t + 0.08);

  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.06, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(t);
  osc.stop(t + 0.15);
}

export type PetReactionType = "copy" | "shuffle" | "like";

export function dispatchPetReact(type: PetReactionType) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("pit:pet-react", { detail: { type } }));
}
