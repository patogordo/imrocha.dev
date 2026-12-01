// Sounds of the easter eggs, made on the spot with Web Audio like the ones of Flaggle Versus: no file to download.
// Short and low, and only called from a click or a key, which is also when browsers let them play.
let ctx: AudioContext | undefined;

function tone(ac: BaseAudioContext, from: number, start: number, dur: number, type: OscillatorType, gain: number, to = from) {
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + dur);
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + Math.min(0.015, dur / 3));
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

/** Filtered noise: pen, shell, paper, wind. `peak` is when it is loudest, from 0 to 1 */
function noise(ac: BaseAudioContext, from: number, to: number, start: number, dur: number, gain: number, peak = 0.1) {
  const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = ac.createBufferSource();
  source.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 1.5;
  filter.frequency.setValueAtTime(from, start);
  filter.frequency.exponentialRampToValueAtTime(to, start + dur);
  const amp = ac.createGain();
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + dur * peak);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  source.connect(filter).connect(amp).connect(ac.destination);
  source.start(start);
}

/** A reed (sawtooth that falls) through the two resonances of a beak */
function quack(ac: BaseAudioContext, start: number, pitch: number, dur: number, gain: number) {
  const osc = ac.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(330 * pitch, start);
  osc.frequency.linearRampToValueAtTime(400 * pitch, start + dur * 0.25);
  osc.frequency.linearRampToValueAtTime(250 * pitch, start + dur);
  const amp = ac.createGain();
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.015);
  amp.gain.setValueAtTime(gain, start + dur * 0.5);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  for (const [frequency, q] of [[1150, 3], [2300, 5]] as const) {
    const filter = ac.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = frequency * Math.sqrt(pitch);
    filter.Q.value = q;
    osc.connect(filter).connect(amp);
  }
  amp.connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

/** An answer: a step up is a yes, a step down is a no */
function yes(ac: BaseAudioContext, start: number) {
  tone(ac, 659.25, start, 0.12, "triangle", 0.13);
  tone(ac, 987.77, start + 0.08, 0.25, "triangle", 0.13);
}

function no(ac: BaseAudioContext, start: number) {
  tone(ac, 196, start, 0.12, "square", 0.045);
  tone(ac, 155.56, start + 0.1, 0.25, "square", 0.045);
}

// As long as the paper takes to come out (Receipt.vue)
const PRINT = 1.3;

export const SOUNDS = {
  /** The egg: three snaps */
  crack: (ac: BaseAudioContext, t: number) => [0, 0.045, 0.075].forEach((at, i) => noise(ac, 3800 - i * 700, 2600, t + at, 0.035, 0.22)),
  /** The pen: strokes back and forth */
  scribble: (ac: BaseAudioContext, t: number) =>
    [0, 0.14, 0.26, 0.4, 0.52].forEach((at, i) => noise(ac, i % 2 ? 4200 : 2600, i % 2 ? 2600 : 4200, t + at, 0.13, 0.19, 0.5)),
  /** The eraser */
  erase: (ac: BaseAudioContext, t: number) => [0, 0.16].forEach((at) => noise(ac, 1400, 600, t + at, 0.18, 0.26, 0.4)),
  /** The pen of the logo, a bit at a time while it moves */
  pen: (ac: BaseAudioContext, t: number) => noise(ac, 2600 + Math.random() * 1400, 3200, t, 0.13, 0.12, 0.5),
  /** Eyes opening */
  eyes: (ac: BaseAudioContext, t: number) => [0, 0.09, 0.18].forEach((at, i) => tone(ac, 380 + i * 110, t + at, 0.1, "sine", 0.13, 900 + i * 150)),
  /** The rabbit landing, once per hop (Rabbit.vue) */
  hops: (ac: BaseAudioContext, t: number) => {
    for (let i = 1; i < 7; i++) {
      tone(ac, 210, t + i * 0.5, 0.13, "sine", 0.2, 75);
      noise(ac, 900, 400, t + i * 0.5, 0.05, 0.08);
    }
  },
  /** The card machine printing, line by line */
  print: (ac: BaseAudioContext, t: number) => {
    for (let i = 0; i < 16; i++) {
      const at = t + (i * PRINT) / 16;
      tone(ac, i % 2 ? 190 : 165, at, 0.055, "square", 0.028);
      noise(ac, 2400, 1800, at, 0.05, 0.1);
    }
  },
  /** The answer, when the paper is out */
  approved: (ac: BaseAudioContext, t: number) => yes(ac, t + PRINT),
  denied: (ac: BaseAudioContext, t: number) => no(ac, t + PRINT),
  /** A guess in the flags game */
  right: yes,
  wrong: no,
  /** The duck, higher the more it is pushed */
  quack: (ac: BaseAudioContext, t: number, level = 0) => quack(ac, t, 1 + level * 0.12, 0.2, 0.22),
  /** Taking off at the screen */
  fly: (ac: BaseAudioContext, t: number) => noise(ac, 300, 3200, t, 0.95, 0.3, 0.8),
  scare: (ac: BaseAudioContext, t: number) => {
    quack(ac, t, 0.8, 0.95, 0.36);
    quack(ac, t, 0.62, 0.95, 0.3);
  },
  /** Steps and quacks going by. The one that trips (Flock.vue) falls 4.1 s in */
  flock: (ac: BaseAudioContext, t: number) => {
    for (let i = 0; i < 34; i++) noise(ac, i % 2 ? 900 : 700, 500, t + 0.2 + i * 0.15, 0.06, 0.12);
    const quacks = [0.3, 0.75, 1, 1.6, 2.1, 2.5, 3.2, 3.7, 5.4];
    quacks.forEach((at, i) => quack(ac, t + at, 1 + ((i * 7) % 5) * 0.1, 0.15, 0.09));
    tone(ac, 900, t + 4.1, 0.28, "sine", 0.06, 220);
    noise(ac, 220, 120, t + 4.38, 0.2, 0.5);
  },
};

export function playSound(kind: keyof typeof SOUNDS, level?: number) {
  if (typeof AudioContext === "undefined") return;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
    if (kind === "pen") return; // waiting to start, these would pile up and come out all at once
  }
  SOUNDS[kind](ctx, ctx.currentTime + 0.02, level);
}
