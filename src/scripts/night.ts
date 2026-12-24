import type { Scene } from './dither';
import { type C, type Point, RED, TAU, backdrop, clamp, disc, ease, glow, grey, hash, line, mix, noise, ramp, ring } from './draw';

/* Hero: 3 am. Servers fail, a robot on a rail swaps them, and the engineer sleeps on. */

export const NIGHT_SIZE = { w: 460, h: 460 };

const RACK_X = [18, 126, 234, 342];
const RACK_Y = 46;
const UNIT = { w: 92, h: 27, pitch: 31 };
const RAIL_Y = 34;
const AWAY = 530;
const SWAP_SECONDS = 1.1;
const QUEUE_LIMIT = 10;
const AUTO_BREAK_SECONDS = 7;

type Unit = { x: number; y: number; broken: number | null; healed: number | null };
const units: Unit[] = RACK_X.flatMap(x => Array.from({ length: 11 }, (_, row) => ({ x, y: RACK_Y + row * UNIT.pitch, broken: null, healed: null })));
// The bed hides the rest, so only these can fail.
const reachable = units.filter(({ x, y }) => y < 180 || ((x === RACK_X[0] || x === RACK_X[3]) && y < 300));

function drawUnit(c: C, unit: Unit, index: number, time: number) {
  const { x, y } = unit;
  const down = unit.broken !== null;
  const flicker = down && Math.sin((time - unit.broken!) * 9) > -0.2;
  c.fillStyle = ramp(c, 0, y, 0, y + UNIT.h, 118, 62, 40);
  c.fillRect(x, y, UNIT.w, UNIT.h);
  c.fillStyle = grey(175);
  c.fillRect(x, y, UNIT.w, 1.7);
  c.fillStyle = '#000';
  for (let i = 0; i < 6; i++) c.fillRect(x + 7 + i * 8, y + 7, 5, 14);
  c.fillRect(x + 59, y + 6, 27, 6);
  c.fillRect(x + 59, y + 15, 27, 6);
  if (down) {
    c.fillStyle = `rgba(255,0,0,${flicker ? 0.85 : 0.35})`;
    c.fillRect(x, y, UNIT.w, UNIT.h);
    line(c, [[x + 38, y + 7], [x + 53, y + 20]], '#000', 4);
    line(c, [[x + 53, y + 7], [x + 38, y + 20]], '#000', 4);
    return;
  }
  for (let i = 0; i < 6; i++) {
    const on = Math.sin(time * (1.5 + hash(index * 7 + i) * 6) + hash(index + i * 31) * TAU) > 0.1;
    c.fillStyle = on ? '#fff' : grey(50);
    c.fillRect(x + 61 + (i % 3) * 8, y + 7.4 + Math.floor(i / 3) * 9, 4, 3.4);
  }
  const fresh = unit.healed === null ? 0 : 1 - clamp((time - unit.healed) / 1.4);
  if (fresh > 0) {
    c.fillStyle = `rgba(255,255,255,${fresh})`;
    c.fillRect(x, y, UNIT.w, UNIT.h);
  }
}

function drawRobot(c: C, x: number, y: number, dead: boolean, busy: number, time: number) {
  const reach = y - 14;
  line(c, [[x, RAIL_Y], [x, reach]], '#000', 13);
  line(c, [[x - 4, RAIL_Y], [x - 4, reach]], grey(225), 1.8);
  line(c, [[x + 4, RAIL_Y], [x + 4, reach]], grey(225), 1.8);
  for (let at = RAIL_Y + 6; at < reach - 4; at += 8) line(c, [[x - 4, at], [x + 4, at + 5]], grey(170), 1.2);
  c.fillStyle = '#000';
  c.fillRect(x - 23, RAIL_Y - 9, 46, 17);
  c.fillStyle = ramp(c, 0, RAIL_Y - 7, 0, RAIL_Y + 6, 255, 130);
  c.fillRect(x - 21, RAIL_Y - 7, 42, 13);
  for (const side of [-12, 12]) disc(c, x + side, RAIL_Y - 7, 4, '#000');
  for (const side of [-12, 12]) disc(c, x + side, RAIL_Y - 7, 2.6, '#fff');

  const grip = busy > 0 ? Math.sin(busy * Math.PI) * 5 : 0;
  c.fillStyle = '#000';
  c.fillRect(x - 51, y - 18, 102, 48);
  c.fillStyle = ramp(c, x - 48, 0, x + 48, 0, 255, 185, 110);
  c.fillRect(x - 48, y - 15, 96, 11);
  c.fillRect(x - 49 - grip, y - 6, 6, 31);
  c.fillRect(x + 43 + grip, y - 6, 6, 31);
  c.fillStyle = '#000';
  c.fillRect(x - 15, y - 13, 30, 7);
  const look = Math.sin(time * 2.2) * 7;
  c.fillStyle = busy > 0 ? '#fff' : RED;
  c.fillRect(x - 6 + look, y - 11.5, 4, 4);
  c.fillRect(x + 2 + look, y - 11.5, 4, 4);

  c.fillStyle = dead ? 'rgb(150,0,0)' : ramp(c, 0, y, 0, y + 24, 235, 140);
  c.fillRect(x - 41, y - 1, 82, 25);
  c.fillStyle = '#000';
  for (let i = 0; i < 6; i++) c.fillRect(x - 35 + i * 8, y + 5, 5, 13);
  if (busy > 0) {
    for (let i = 0; i < 9; i++) {
      const life = (hash(i) + time * 2.6) % 1;
      const angle = hash(i + 30) * TAU;
      c.fillStyle = i % 2 ? '#fff' : RED;
      c.fillRect(x - 46 + (i % 2) * 92 + Math.cos(angle) * life * 24, y + 8 + Math.sin(angle) * life * 20 + life * life * 16, 2.4, 2.4);
    }
  }
}

export function createNight(spriteUrl: string, onLoad: () => void, onFix: () => void) {
  const queue: Unit[] = [];
  const robot = { x: AWAY, y: RAIL_Y + 26, dead: false, swap: 0 };
  let hovered: Unit | undefined;
  let clock = 0;
  let quiet = AUTO_BREAK_SECONDS - 2;

  const sprite = new Image();
  sprite.onload = onLoad;
  sprite.src = spriteUrl;

  const unitAt = (x: number, y: number) => reachable.find(unit => x >= unit.x && x <= unit.x + UNIT.w && y >= unit.y && y <= unit.y + UNIT.h);
  function fail(unit?: Unit) {
    if (!unit || unit.broken !== null || queue.length >= QUEUE_LIMIT) return;
    unit.broken = clock;
    unit.healed = null;
    queue.push(unit);
  }
  function failAny() {
    const healthy = reachable.filter(unit => unit.broken === null);
    fail(healthy[Math.floor(Math.random() * healthy.length)]);
  }

  function advance(dt: number, time: number) {
    quiet = queue.length ? 0 : quiet + dt;
    if (quiet > AUTO_BREAK_SECONDS) failAny();
    const speed = 270 * (1 + queue.length * 0.3) * dt;
    const toward = (from: number, to: number) => (Math.abs(to - from) <= speed ? to : from + Math.sign(to - from) * speed);
    const top = RAIL_Y + 26;
    const job = robot.dead ? undefined : queue[0];
    const goalX = job ? job.x + UNIT.w / 2 : AWAY;
    if (robot.x !== goalX) {
      if (robot.y !== top) robot.y = toward(robot.y, top);
      else robot.x = toward(robot.x, goalX);
      return;
    }
    if (!job) {
      robot.dead = false;
      return;
    }
    if (robot.y !== job.y + 2) {
      robot.y = toward(robot.y, job.y + 2);
      return;
    }
    robot.swap += dt / SWAP_SECONDS;
    if (robot.swap < 1) return;
    robot.swap = 0;
    robot.dead = true;
    job.broken = null;
    job.healed = time;
    queue.shift();
    onFix();
  }

  const scene: Scene = view => {
    const { scale } = view;
    const wall = backdrop(view, (x, y) => (y > RAIL_Y - 3 && y < RAIL_Y + 3 ? (y < RAIL_Y ? 190 : 80) : noise(x / 3, y / 60) * 22));
    const quilt = document.createElement('canvas');
    quilt.width = view.width;
    quilt.height = view.height;
    const hem = (x: number) => 368 + ((x - 230) / 230) ** 2 * 34 + (noise(x / 34, 5) - 0.5) * 12;
    const cloth = backdrop(view, (x, y) => {
      const depth = y - hem(x);
      if (depth < 0) return 0;
      if (depth < 19) return 255 * Math.sin(((depth + 3) / 24) * Math.PI) ** 0.6 * (0.86 + noise(x / 9, y / 5) * 0.2);
      const reach = (depth - 19) / 78;
      const size = 30 + reach * 16;
      const u = (x - 230) / size, v = depth / (size * 0.62);
      const a = Math.abs(((u + v) % 1 + 1) % 1 - 0.5) * 2, b = Math.abs(((u - v) % 1 + 1) % 1 - 0.5) * 2;
      const puff = Math.sqrt(clamp(1 - a) * clamp(1 - b)) * 1.5;
      const fold = (noise(x / 40 + 3, y / 70) - 0.5) * 90;
      return clamp(depth / 34) * (58 + puff * 165 + fold) * (1 - reach * 0.35);
    });
    for (let y = 0, i = 3; y < view.height; y++) {
      for (let x = 0; x < view.width; x++, i += 4) if (y / scale < hem(x / scale)) cloth.data[i] = 0;
    }
    quilt.getContext('2d')!.putImageData(cloth, 0, 0);

    return (c, time) => {
      // Two canvases never share this scene, so the scene clock can live here.
      const dt = Math.min(0.1, Math.max(0, time - clock));
      clock = time;
      if (dt > 0) advance(dt, time);
      const breath = Math.sin(time * 1.35) * 0.5 + 0.5;
      const cell = (units: number) => Math.round(units * scale) / scale;

      c.putImageData(wall, 0, 0);
      for (const x of RACK_X) {
        c.fillStyle = '#000';
        c.fillRect(x - 6, RACK_Y - 5, UNIT.w + 12, 400);
        line(c, [[x - 4, RACK_Y - 4], [x - 4, 400]], grey(120), 1.6);
        line(c, [[x + UNIT.w + 4, RACK_Y - 4], [x + UNIT.w + 4, 400]], grey(70), 1.6);
      }
      units.forEach((unit, i) => drawUnit(c, unit, i, time));

      if (hovered && hovered.broken === null) {
        const { x, y } = hovered, r = x + UNIT.w, b = y + UNIT.h;
        for (const [cx, cy, sx, sy] of [[x - 3, y - 3, 1, 1], [r + 3, y - 3, -1, 1], [x - 3, b + 3, 1, -1], [r + 3, b + 3, -1, -1]]) {
          line(c, [[cx + sx * 11, cy], [cx, cy], [cx, cy + sy * 9]], RED, 2.6);
        }
      }
      for (const unit of queue) {
        const cx = unit.x + UNIT.w / 2, cy = unit.y + UNIT.h / 2;
        glow(c, cx, cy, 66, 0.4, '255,0,0');
        for (let i = 0; i < 5; i++) {
          const life = (i / 5 + time * 0.45) % 1;
          disc(c, cx + (hash(i + unit.x) - 0.5) * 46 + Math.sin(time * 2 + i) * 4, unit.y - life * 40, 4 + life * 8, `rgba(200,200,200,${0.5 * (1 - life)})`);
        }
      }
      if (robot.x < AWAY) drawRobot(c, robot.x, robot.y, robot.dead, robot.swap, time);

      // wall clock
      c.fillStyle = '#000';
      c.fillRect(192, 2, 76, 24);
      c.strokeStyle = grey(190);
      c.lineWidth = 1.7;
      c.strokeRect(193, 3, 74, 22);
      c.fillStyle = RED;
      c.font = 'bold 18px monospace';
      c.textAlign = 'center';
      c.fillText(`03${time % 2 < 1.2 ? ':' : ' '}${String(7 + (Math.floor(time / 60) % 50)).padStart(2, '0')}`, 230, 20.5);

      // pillow
      c.fillStyle = '#000';
      c.beginPath();
      c.roundRect(34, 212, 392, 190, 64);
      c.fill();
      const down = c.createRadialGradient(230, 270, 60, 230, 300, 215);
      down.addColorStop(0, grey(120));
      down.addColorStop(0.55, grey(215));
      down.addColorStop(1, grey(105));
      c.fillStyle = down;
      c.beginPath();
      c.moveTo(48, 236);
      c.quadraticCurveTo(230, 204, 412, 236);
      c.quadraticCurveTo(436, 310, 414, 400);
      c.lineTo(46, 400);
      c.quadraticCurveTo(24, 310, 48, 236);
      c.fill();
      const creases: Point[][] = [[[58, 250], [82, 262], [104, 268]], [[52, 300], [78, 300], [98, 294]], [[402, 250], [380, 262], [362, 266]], [[408, 304], [386, 302], [366, 296]], [[64, 346], [88, 338], [104, 326]], [[396, 348], [376, 340], [360, 328]]];
      creases.forEach(crease => line(c, crease, grey(20), 2));

      // sleeper
      const size = 262, sx = 230 - size * 0.5, sy = cell(158 - breath * 2.4);
      c.fillStyle = '#000';
      c.beginPath();
      ([[0.08, 0.05], [0.2, -0.045], [0.25, 0.0], [0.34, -0.085], [0.41, -0.025], [0.52, -0.075], [0.56, 0.0], [0.66, 0.08], [0.5, 0.2], [0.1, 0.16]] as Point[])
        .forEach(([x, y], i) => (i ? c.lineTo(sx + x * size, sy + y * size) : c.moveTo(sx + x * size, sy + y * size)));
      c.fill();
      // the artwork stops at the right shoulder
      const shoulder: Point[] = [[0.9, 0.68], [0.99, 0.69], [1.07, 0.76], [1.12, 0.88], [1.14, 1], [0.9, 1]];
      c.beginPath();
      shoulder.forEach(([x, y], i) => (i ? c.lineTo(sx + x * size, sy + y * size) : c.moveTo(sx + x * size, sy + y * size)));
      c.fillStyle = 'rgb(200,0,0)';
      c.fill();
      line(c, shoulder.slice(1, 5).map(([x, y]) => [sx + x * size, sy + y * size]), '#000', 3);
      if (sprite.complete && sprite.naturalWidth) c.drawImage(sprite, sx, sy, size, size);

      // blanket, lifted by each breath
      const strip = 4;
      for (let x = 0; x < view.width; x += strip) {
        const away = (x / scale - 230) / 120;
        const lift = Math.round(breath * 7 * Math.exp(-away * away) * scale);
        c.drawImage(quilt, x, 0, strip, view.height, x / scale, -lift / scale, strip / scale, (view.height + lift) / scale);
      }

      // snore bubble
      const r = 3 + ease(0, 1, breath) * 13;
      const bx = sx + size * 0.655 + r * 0.8, by = sy + size * 0.52 + r * 0.55;
      disc(c, bx, by, r + 1.6, '#000');
      disc(c, bx, by, r, grey(70));
      ring(c, bx, by, r - 0.8, '#fff', 1.8);
      if (r > 7) disc(c, bx - r * 0.38, by - r * 0.38, r * 0.2, '#fff');

      for (let i = 0; i < 3; i++) {
        const life = (time * 0.17 + i / 3) % 1;
        const s = mix(6, 17, life);
        const x = 338 + life * 46 + Math.sin(life * 7 + i) * 7, y = 214 - life * 128;
        const z: Point[] = [[x - s / 2, y - s / 2], [x + s / 2, y - s / 2], [x - s / 2, y + s / 2], [x + s / 2, y + s / 2]];
        c.globalAlpha = clamp(life * 8) * clamp((1 - life) * 4);
        line(c, z, '#000', 8);
        line(c, z, RED, 3.2);
        c.globalAlpha = 1;
      }

      const edges: [number, number, number, number][] = [[0, 0, 34, 0], [460, 0, 426, 0], [0, 460, 0, 424]];
      for (const [x0, y0, x1, y1] of edges) {
        const fade = c.createLinearGradient(x0, y0, x1, y1);
        fade.addColorStop(0, '#000');
        fade.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = fade;
        c.fillRect(0, 0, 460, 460);
      }
    };
  };

  return {
    scene,
    failAny,
    failAt: (x: number, y: number) => fail(unitAt(x, y)),
    hover: (x: number, y: number) => {
      hovered = unitAt(x, y);
      return Boolean(hovered);
    },
  };
}
