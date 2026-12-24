// Draws greyscale canvas scenes as 1-bit ordered dither: grey becomes ink dots, red becomes accent dots.

export type View = { width: number; height: number; scale: number };
export type Paint = (c: CanvasRenderingContext2D, time: number) => void;
export type Scene = (view: View) => Paint;

type Plate = {
  canvas: HTMLCanvasElement;
  units: { w: number; h: number };
  scene: Scene;
  view?: View;
  paint?: Paint;
  buffer: CanvasRenderingContext2D;
  output?: ImageData;
  ink: number[];
  accent: number[];
};

const FRAME_MS = 32;
const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42,
  48, 16, 56, 24, 50, 18, 58, 26,
  12, 44, 4, 36, 14, 46, 6, 38,
  60, 28, 52, 20, 62, 30, 54, 22,
  3, 35, 11, 43, 1, 33, 9, 41,
  51, 19, 59, 27, 49, 17, 57, 25,
  15, 47, 7, 39, 13, 45, 5, 37,
  63, 31, 55, 23, 61, 29, 53, 21,
].map(level => (level + 0.5) * 4);

const root = document.documentElement;
const plates = new Map<Element, Plate>();
const visible = new Set<Plate>();
let time = 0;
let last = 0;
let request = 0;

function readColours(plate: Plate) {
  const style = getComputedStyle(plate.canvas);
  const rgb = (name: string) => {
    const hex = style.getPropertyValue(name).trim().slice(1);
    const full = hex.length === 3 ? [...hex].map(digit => digit + digit).join('') : hex;
    return [0, 2, 4].map(at => parseInt(full.slice(at, at + 2), 16));
  };
  plate.ink = rgb('--ink');
  plate.accent = rgb('--accent');
}

function fit(plate: Plate) {
  const cssWidth = plate.canvas.clientWidth;
  if (!cssWidth) return;
  const width = Math.round(cssWidth / (cssWidth < 600 ? 1 : 2));
  if (plate.view?.width === width) return;
  const scale = width / plate.units.w;
  const height = Math.round(plate.units.h * scale);
  plate.canvas.width = plate.buffer.canvas.width = width;
  plate.canvas.height = plate.buffer.canvas.height = height;
  plate.view = { width, height, scale };
  plate.output = new ImageData(width, height);
  plate.paint = plate.scene(plate.view);
}

function render(plate: Plate) {
  fit(plate);
  if (!plate.view || !plate.paint || !plate.output) return;
  const { width, height, scale } = plate.view;
  const c = plate.buffer;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.fillStyle = '#000';
  c.fillRect(0, 0, width, height);
  c.setTransform(scale, 0, 0, scale, 0, 0);
  plate.paint(c, time);

  const source = c.getImageData(0, 0, width, height).data;
  const target = plate.output.data;
  for (let y = 0, i = 0; y < height; y++) {
    const row = (y & 7) << 3;
    for (let x = 0; x < width; x++, i += 4) {
      if (source[i] <= BAYER[row | (x & 7)]) {
        target[i + 3] = 0;
        continue;
      }
      // The share of red picks the ink through a shifted copy of the same matrix, so red light fades instead of ending in a hard edge.
      const redness = (source[i] - source[i + 2]) / source[i];
      const colour = redness * 260 > BAYER[(((y + 3) & 7) << 3) | ((x + 5) & 7)] ? plate.accent : plate.ink;
      target[i] = colour[0];
      target[i + 1] = colour[1];
      target[i + 2] = colour[2];
      target[i + 3] = 255;
    }
  }
  plate.canvas.getContext('2d')!.putImageData(plate.output, 0, 0);
}

function tick(now: number) {
  request = 0;
  if (!root.classList.contains('playing')) return;
  if (now - last >= FRAME_MS) {
    time += Math.min(now - last, 100) / 1000;
    last = now;
    visible.forEach(render);
  }
  schedule();
}

function schedule() {
  if (!request && visible.size && root.classList.contains('playing')) request = requestAnimationFrame(tick);
}

export function redraw() {
  visible.forEach(render);
  schedule();
}

const sight = new IntersectionObserver(entries => {
  entries.forEach(({ target, isIntersecting }) => {
    const plate = plates.get(target)!;
    if (isIntersecting) visible.add(plate);
    else visible.delete(plate);
  });
  redraw();
}, { rootMargin: '80px' });
const resize = new ResizeObserver(redraw);

new MutationObserver(() => {
  plates.forEach(readColours);
  redraw();
}).observe(root, { attributeFilter: ['class', 'data-theme'] });

export function mount(canvas: HTMLCanvasElement, units: { w: number; h: number }, scene: Scene) {
  const buffer = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const plate: Plate = { canvas, units, scene, buffer, ink: [], accent: [] };
  readColours(plate);
  plates.set(canvas, plate);
  sight.observe(canvas);
  resize.observe(canvas);
}
