// The album's sounds, drawn in code. `note` is the recipe behind Muỗi's own action sounds (art/sounds/export.py there): a tone
// that falls into place with grit on its attack. Around it: foil, glue, paper, a mosquito and a distorted guitar.

const RATE = 44100;
const LATEST = 150; // ms: a sound this late would no longer match what is on screen

type Layer = { at: number; samples: Float32Array; level: number };

const length = (ms: number) => Math.round((ms * RATE) / 1000);
const mix = (from: number, to: number, t: number) => from + (to - from) * t;
const layer = (at: number, ms: number, level: number, draw: (t: number, u: number, i: number) => number): Layer => {
  const samples = new Float32Array(length(ms));
  for (let i = 0; i < samples.length; i++) samples[i] = draw(i / RATE, i / (samples.length - 1), i);
  return { at, samples, level };
};

// The same noise on every visit, so each sound is one we have checked.
function dice(seed: number) {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

function note(at: number, ms: number, from: number, to: number, level: number, edge: number): Layer {
  const roll = dice(from + ms), decay = ms * .00019;
  let hiss = 0;
  return layer(at, ms, level, (t, u) => {
    const phase = 2 * Math.PI * (to * t + (from - to) * decay * (1 - Math.exp(-t / decay)));
    const shape = Math.sin(Math.min(1, t / .0024) * Math.PI / 2) ** 2 * Math.exp(-4.1 * u) * Math.min(1, (1 - u) * 5) ** 2;
    hiss = .77 * hiss + .23 * (roll() * 2 - 1);
    const grit = Math.sin(2.71 * phase) + .55 * Math.sin(1.47 * phase) + hiss * 1.35;
    return shape * (Math.sin(phase + .25 * Math.exp(-22 * u) * Math.sin(2 * phase)) + edge * Math.exp(-6 * u) * grit);
  });
}

// A band of frequencies cut out of a signal, with a centre that can move.
function band(width: number) {
  let low = 0, mid = 0;
  return (input: number, centre: number) => {
    const g = Math.tan(Math.PI * centre / RATE), a = 1 / (1 + g * (g + width));
    const high = (input - (g + width) * mid - low) * a;
    const next = g * high + mid;
    mid = g * high + next;
    const out = g * next + low;
    low = g * next + out;
    return next * width;
  };
}

// Foil, glue: many tiny snaps, `rate` of them a second, each a few milliseconds long.
function crackle(at: number, ms: number, level: number, rate: [number, number], centre: [number, number], snap: number): Layer {
  const roll = dice(ms + rate[0]), filter = band(.9);
  let force = 0;
  return layer(at, ms, level, (_, u) => {
    if (roll() < mix(...rate, u) / RATE) force = Math.max(force, .25 + .75 * roll() ** 2);
    force *= Math.exp(-1000 / (snap * RATE));
    return filter((roll() * 2 - 1) * force, mix(...centre, u)) * Math.min(1, u * 12, (1 - u) * 9);
  });
}

// Paper meeting paper: a dull knock with a flat, bright slap on top.
function slap(at: number, weight: number): Layer[] {
  const roll = dice(97 + weight), filter = band(1.3);
  return [
    layer(at, 130, .9, (t, u) => Math.sin(2 * Math.PI * (weight * t + weight * .022 * (1 - Math.exp(-t / .014)))) * Math.exp(-t / .032) * Math.min(1, t / .001, (1 - u) * 6)),
    layer(at, 70, 1, (t, u) => filter(roll() * 2 - 1, mix(2300, 1100, u)) * (Math.exp(-t / .0075) + .5 * Math.exp(-(((t - .013) / .003) ** 2))) * (1 - u)),
  ];
}

// A mosquito that comes closer, until something shuts it up.
function whine(at: number, ms: number): Layer {
  const filter = band(.8);
  let phase = 0;
  return layer(at, ms, .5, (t, u) => {
    phase += (mix(560, 690, u) + 16 * Math.sin(2 * Math.PI * 27 * t)) / RATE;
    const saw = 2 * (phase % 1) - 1;
    return filter(saw, 1900) * (.12 + .88 * u ** 2) * (.8 + .2 * Math.sin(2 * Math.PI * 41 * t)) * Math.min(1, u * 8, (1 - u) * 40);
  });
}

// Two strings a fifth apart and the octave, plucked together and overdriven.
function chord(at: number, ms: number, root: number, muted: boolean): Layer {
  const roll = dice(root * 10);
  const strings = [1, 1.498, 2.003].map(ratio => Float32Array.from({ length: Math.round(RATE / (root * ratio)) }, () => roll() * 2 - 1));
  const keep = muted ? .955 : .9965;
  let soft = 0;
  return layer(at, ms, 1, (t, u, i) => {
    let sum = 0;
    for (const string of strings) {
      const here = i % string.length, next = (here + 1) % string.length;
      sum += string[here];
      string[here] = keep * (string[here] + string[next]) / 2;
    }
    soft += .34 * (Math.tanh(sum * 2.6) - soft);
    return soft * Math.min(1, t / .002, (1 - u) * (muted ? 8 : 2.5));
  });
}

// Peak in dB below full scale, then the layers. The levels sit where Muỗi's do.
const recipes = {
  crinkle: [-20, () => [crackle(0, 210, 1, [420, 260], [5200, 3900], 1.1)]],
  tear: [-14, () => [crackle(0, 430, 1, [380, 1900], [2100, 4700], 1.9), crackle(40, 380, .45, [90, 240], [900, 1500], 4), ...slap(405, 260).map(part => ({ ...part, level: part.level * .5 }))]],
  flick: [-16, () => [note(0, 59, 925, 570, 1, .22), crackle(0, 26, .5, [2600, 900], [3600, 2600], 1)]],
  pop: [-13, () => [note(0, 46, 1190, 565, .6, .28), note(14, 104, 430, 860, 1, .15)]],
  slap: [-10, () => slap(0, 118)],
  thud: [-11, () => slap(0, 84)],
  whine: [-17, () => [whine(0, 760)]],
  peel: [-15, () => [crackle(0, 190, 1, [240, 1300], [900, 3100], 2.4), note(168, 56, 640, 1180, .5, .2)]],
  open: [-14, () => [note(0, 68, 1190, 565, .6, .28), note(18, 109, 430, 970, 1, .17)]],
  shut: [-14, () => [note(0, 73, 540, 355, 1, .22), note(31, 54, 699, 490, .65, .24)]],
  missing: [-13, () => [note(0, 89, 416, 315, 1, .44), note(104, 106, 345, 255, .91, .48)]],
  encore: [-10, () => [chord(0, 92, 110, true), chord(95, 92, 110, true), chord(190, 180, 130.8, true), chord(380, 180, 146.8, true), chord(570, 1300, 110, false), ...slap(570, 84)]],
} satisfies Record<string, [number, () => Layer[]]>;

export type Sound = keyof typeof recipes;
export const names = Object.keys(recipes) as Sound[];

export function render(name: Sound) {
  const [peak, draw] = recipes[name];
  const layers = draw();
  const sound = new Float32Array(Math.max(...layers.map(({ at, samples }) => length(at) + samples.length)));
  for (const { at, samples, level } of layers) samples.forEach((value, i) => sound[length(at) + i] += value * level);
  const gain = 10 ** (peak / 20) / sound.reduce((top, value) => Math.max(top, Math.abs(value)), 0);
  return sound.map(value => value * gain);
}

// Browsers keep a page silent until the first click, tap or key, so the sound card is only asked for then.
let audio: AudioContext | undefined, ready: Promise<void> | undefined;
let on = true;
const played = new Map<Sound, number>();
const buffers = new Map<Sound, AudioBuffer>();

function buffer(name: Sound) {
  if (!buffers.has(name)) {
    const samples = render(name), made = new AudioBuffer({ length: samples.length, sampleRate: RATE });
    made.copyToChannel(samples, 0);
    buffers.set(name, made);
  }
  return buffers.get(name)!;
}

function wake() {
  if (!on || audio?.state === 'running') return;
  audio ??= new AudioContext({ latencyHint: 'interactive' });
  ready = audio.resume().catch(() => {});
}
for (const gesture of ['pointerdown', 'pointerup', 'keydown']) addEventListener(gesture, wake, { capture: true });

/** Plays a sound after `delay` ms, `steps` semitones higher. */
export async function play(name: Sound, { delay = 0, steps = 0 } = {}) {
  const asked = performance.now();
  if (!on || !ready || asked - (played.get(name) ?? -Infinity) < 35) return;
  played.set(name, asked);
  await ready;
  const late = performance.now() - asked;
  if (!on || late > LATEST || audio!.state !== 'running') return;
  const source = new AudioBufferSourceNode(audio!, { buffer: buffer(name), playbackRate: 2 ** (steps / 12) });
  source.connect(audio!.destination);
  source.start(audio!.currentTime + Math.max(0, delay - late) / 1000);
}

const KEY = 'sound';
export function soundSwitch(button: HTMLButtonElement) {
  // Drawn one by one after load, so the first click does not wait for them.
  names.forEach((name, i) => setTimeout(buffer, 600 + i * 50, name));
  try { on = localStorage.getItem(KEY) !== 'off'; } catch { /* Storage may be blocked: sound stays on. */ }
  const show = () => button.setAttribute('aria-pressed', String(on));
  button.onclick = () => {
    on = !on;
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* Keep the choice for this page only. */ }
    show();
    if (!on) return void audio?.suspend();
    wake();
    play('open');
  };
  show();
}
