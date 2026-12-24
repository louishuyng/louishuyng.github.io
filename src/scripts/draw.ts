import type { View } from './dither';

export type C = CanvasRenderingContext2D;
export type Point = [number, number];

export const TAU = Math.PI * 2;
export const RED = '#f00';
export const grey = (tone: number) => `rgb(${tone},${tone},${tone})`;
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = (from: number, to: number, x: number) => {
  const k = clamp((x - from) / (to - from));
  return k * k * (3 - 2 * k);
};
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};
export function noise(x: number, y: number) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const at = (dx: number, dy: number) => hash(ix + dx + (iy + dy) * 157);
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  return mix(mix(at(0, 0), at(1, 0), sx), mix(at(0, 1), at(1, 1), sx), sy);
}
export const fbm = (x: number, y: number) =>
  noise(x, y) * 0.5 + noise(x * 2, y * 2) * 0.26 + noise(x * 4, y * 4) * 0.15 + noise(x * 8, y * 8) * 0.09;

export function backdrop(view: View, tone: (x: number, y: number) => number) {
  const image = new ImageData(view.width, view.height);
  for (let y = 0, i = 0; y < view.height; y++) {
    for (let x = 0; x < view.width; x++, i += 4) {
      image.data[i] = image.data[i + 1] = image.data[i + 2] = tone(x / view.scale, y / view.scale);
      image.data[i + 3] = 255;
    }
  }
  return image;
}
export const sideFade = (x: number, w: number, edge = 36) => clamp(x / edge) * clamp((w - x) / edge);
export const star = (x: number, y: number) => (hash(Math.floor(x) + Math.floor(y) * 613) > 0.9975 ? 255 : 0);

export function line(c: C, points: Point[], colour: string, width = 1) {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
}
export function disc(c: C, x: number, y: number, r: number, fill: string | CanvasGradient) {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}
export function ring(c: C, x: number, y: number, r: number, colour: string | CanvasGradient, width = 1) {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.stroke();
}
export function ramp(c: C, x0: number, y0: number, x1: number, y1: number, ...tones: number[]) {
  const gradient = c.createLinearGradient(x0, y0, x1, y1);
  tones.forEach((tone, i) => gradient.addColorStop(i / (tones.length - 1), grey(tone)));
  return gradient;
}
export function glow(c: C, x: number, y: number, r: number, alpha: number, rgb = '255,255,255') {
  const gradient = c.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, `rgba(${rgb},${alpha})`);
  gradient.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = gradient;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
