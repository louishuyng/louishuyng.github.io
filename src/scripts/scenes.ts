import type { Paint, Scene, View } from './dither';
import { type C, type Point, RED, TAU, backdrop, clamp, disc, ease, fbm, glow, grey, hash, line, mix, noise, ramp, ring, sideFade, star } from './draw';

/** `step` runs from 0 to the number of trace steps: 1.5 is halfway through the second step. */
export type Frame = { step: number; before: boolean };
type Story = (view: View, frame: () => Frame) => Paint;

export const STORY_SIZE = { w: 480, h: 170 };

/* RegASK: a climber saves at the ledge, then a storm knocks them off the wall. */
const RIDGE: Point[] = [[0, 158], [36, 150], [110, 128], [150, 104], [192, 92], [230, 91], [262, 66], [300, 50], [330, 34], [352, 24], [372, 36], [410, 66], [440, 78], [480, 112]];
function ground(x: number) {
  const i = Math.max(1, RIDGE.findIndex(([px]) => px >= x));
  const [x0, y0] = RIDGE[i - 1], [x1, y1] = RIDGE[i];
  return mix(y0, y1, (x - x0) / (x1 - x0)) + (noise(x / 7, 3) - 0.5) * 5;
}
function climber(c: C, x: number, y: number, stride: number, turn: number) {
  const swing = Math.sin(stride) * 4;
  c.save();
  c.translate(x, y);
  c.translate(0, -9);
  c.rotate(turn);
  c.translate(0, 9);
  c.lineCap = 'round';
  for (const [colour, width, head] of [['#000', 7, 5.5], ['#fff', 2.6, 3.2]] as const) {
    line(c, [[swing, 0], [0, -8], [-swing, 0]], colour, width);
    line(c, [[0, -8], [1.5, -15]], colour, width + 0.8);
    line(c, [[1, -14], [7, -12 - swing * 0.6]], colour, width);
    disc(c, 2.5, -19.5, head, colour);
  }
  c.fillStyle = RED;
  c.fillRect(-6, -16, 5, 8);
  c.restore();
}
const climb: Story = (view, frame) => {
  const heights = new Map<number, number>();
  const wall = backdrop(view, (x, y) => {
    const column = Math.floor(x * 2);
    if (!heights.has(column)) heights.set(column, ground(Math.min(479, x)));
    const depth = y - heights.get(column)!;
    if (depth < 0) return star(x, y) * clamp(-depth / 20);
    const relief = fbm(x / 24, y / 20) - fbm((x + 3) / 24, (y + 3) / 20);
    const snow = depth < 9 + noise(x / 5, 9) * 16 && y < 82 ? 95 : 0;
    const rim = depth < 2 ? 120 : 0;
    return (92 + relief * 620 + snow + rim) * clamp(1.05 - depth / 105) * sideFade(x, 480);
  });
  return (c, time) => {
    const { step, before } = frame();
    c.putImageData(wall, 0, 0);

    let x: number, turn = 0, hop = 0;
    const slip = ease(2.25, before ? 2.95 : 2.6, step);
    if (step < 1) x = mix(36, 205, step);
    else if (step < 2) x = mix(205, 292, clamp((step - 1.35) / 0.65));
    else if (step < 3 || before) {
      x = mix(292, before ? 40 : 240, slip);
      const tumbling = slip > 0 && slip < 1;
      turn = before ? (slip < 1 ? -slip * TAU * 3 : -Math.PI / 2) : tumbling ? -slip * 1.6 : 0;
      hop = tumbling ? Math.abs(Math.sin(slip * (before ? 16 : 5))) * 12 : 0;
    } else x = mix(240, 350, clamp((step - 3) / 0.85)) - ease(3.8, 3.95, step) * 8;

    const storm = ease(1.5, 2.1, step) * (1 - ease(3, 3.6, step) * 0.8);
    if (storm > 0) {
      c.globalAlpha = storm;
      for (let i = 0; i < 11; i++) {
        const cx = 236 + i * 15 + Math.sin(time * 0.5 + i) * 5;
        const cy = 13 + hash(i) * 11;
        disc(c, cx, cy, 13 + hash(i + 20) * 9, ramp(c, 0, cy - 18, 0, cy + 18, 175, 42));
      }
      for (let i = 0; i < 60; i++) {
        const fall = (hash(i) + time * (0.9 + hash(i + 90) * 0.6)) % 1;
        const rx = 218 + hash(i + 40) * 200 - fall * 34;
        const ry = 30 + fall * 100;
        if (ry < ground(rx)) line(c, [[rx, ry], [rx - 3, ry + 8]], grey(150), 0.8);
      }
      c.globalAlpha = 1;
    }
    if (step > 2.12 && step < 2.42) {
      const bolt: Point[] = Array.from({ length: 8 }, (_, i) => [mix(306, 296, i / 7) + (i % 2 ? 9 : -6) * (i < 7 ? 1 : 0), mix(24, ground(296) - 6, i / 7)]);
      line(c, bolt, '#000', 6);
      line(c, bolt, '#fff', 2.4);
      glow(c, 296, ground(296) - 6, 44, 0.8);
    }

    const saved = step > 1.2;
    const reach = Math.max(36, Math.min(x, 208));
    const rope: Point[] = [];
    for (let rx = 36; rx <= reach; rx += 4) rope.push([rx, ground(rx) - 3]);
    const y = ground(x) - hop;
    if (!(before && slip > 0)) line(c, rope, RED, 1.4);
    if (saved) {
      const ay = ground(208);
      line(c, [[208, ay + 2], [208, ay - 25]], '#000', 5);
      line(c, [[208, ay + 2], [208, ay - 25]], '#fff', 1.6);
      c.fillStyle = RED;
      c.beginPath();
      c.moveTo(208, ay - 25);
      c.lineTo(224 + Math.sin(time * 5) * 1.5, ay - 20);
      c.lineTo(208, ay - 14);
      c.fill();
      if (!before || slip === 0) {
        const taut = slip > 0 && step < 3 ? 0 : 10;
        c.strokeStyle = RED;
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(208, ay - 8);
        c.quadraticCurveTo((208 + x) / 2, (ay + y) / 2 - 8 + taut, x, y - 10);
        c.stroke();
      } else {
        line(c, [[208, ay - 8], [214, ay - 3], [212, ay + 5], [217, ay + 12]], RED, 1.6);
      }
    }
    if (step > 3.85) {
      const up = ease(3.85, 4, step);
      const top = ground(358);
      line(c, [[358, top], [358, top - 22 * up]], '#fff', 1.6);
      c.fillStyle = RED;
      c.beginPath();
      c.moveTo(358, top - 22 * up);
      for (let i = 0; i <= 8; i++) c.lineTo(358 + i * 3, top - 22 * up + Math.sin(time * 6 - i * 0.7) * 1.4);
      for (let i = 8; i >= 0; i--) c.lineTo(358 + i * 3, top - 22 * up + 11 + Math.sin(time * 6 - i * 0.7) * 1.4);
      c.fill();
    }
    climber(c, x, y, x * 0.4, turn);
  };
};

/* PerxTech: a bank file runs through extract, transform and load. */
const pipeline: Story = (view, frame) => {
  const hall = backdrop(view, (x, y) => {
    const floor = y > 142 ? 80 * clamp(1 - (y - 142) / 26) * (0.7 + 0.6 * noise(x / 9, y / 2)) : 0;
    return floor * sideFade(x, 480);
  });
  const CY = 88;
  return (c, time) => {
    const { step, before } = frame();
    c.putImageData(hall, 0, 0);
    const bore = before ? 5 : 21;

    // bank
    c.fillStyle = ramp(c, 0, 40, 0, 66, 235, 120);
    c.beginPath();
    c.moveTo(8, 66);
    c.lineTo(53, 38);
    c.lineTo(98, 66);
    c.fill();
    disc(c, 53, 56, 5, '#000');
    c.fillStyle = grey(190);
    c.fillRect(10, 68, 86, 5);
    for (let i = 0; i < 5; i++) {
      c.fillStyle = ramp(c, 15 + i * 17, 0, 25 + i * 17, 0, 235, 130, 26);
      c.fillRect(15 + i * 17, 75, 10, 53);
    }
    c.fillStyle = grey(200);
    c.fillRect(8, 129, 90, 5);
    c.fillStyle = grey(120);
    c.fillRect(2, 135, 102, 6);

    // pipe
    const wall = bore + 8;
    c.fillStyle = ramp(c, 0, CY - wall, 0, CY + wall, 230, 90, 30, 60, 140);
    c.fillRect(100, CY - wall, 254, wall * 2);
    c.fillStyle = '#000';
    c.fillRect(100, CY - bore, 254, bore * 2);
    for (const x of [104, 160, 300, 346]) {
      c.fillStyle = ramp(c, 0, CY - wall - 5, 0, CY + wall + 5, 255, 150, 60, 90, 180);
      c.fillRect(x, CY - wall - 5, 8, 8);
      c.fillRect(x, CY + wall - 3, 8, 8);
    }

    // data: loose on the way in, in lanes on the way out
    const front = mix(98, 356, clamp(step / 3));
    const count = before ? 26 : 420;
    for (let i = 0; i < count; i++) {
      const x = 98 + ((hash(i) + time * (before ? 0.05 : 0.22 + hash(i + 7) * 0.05)) % 1) * 258;
      if (x > front) continue;
      const tidy = ease(222, 262, x);
      const loose = (hash(i + 300) - 0.5) * 2 * (bore - 3) + Math.sin(time * 4 + i) * 1.6;
      const lanes = before ? 1 : 5;
      const lane = lanes === 1 ? 0 : (i % lanes - 2) * 8;
      const size = mix(1 + hash(i + 50) * 2.4, 3, tidy);
      c.fillStyle = tidy > 0.5 ? RED : grey(130 + hash(i) * 125);
      c.fillRect(x, CY + mix(loose, lane, tidy) - size / 2, tidy > 0.5 ? 5 : size, size);
    }

    // transform wheel
    c.save();
    c.translate(238, CY);
    disc(c, 0, 0, 46, '#000');
    c.rotate(time * (before ? 0.25 : 1.5) * (step > 0.8 ? 1 : 0.1));
    for (let i = 0; i < 12; i++) {
      c.rotate(TAU / 12);
      c.fillStyle = grey(200);
      c.fillRect(-5, -44, 10, 9);
    }
    c.restore();
    disc(c, 238, CY, 37, ramp(c, 212, CY - 30, 262, CY + 30, 245, 120, 24));
    disc(c, 238, CY, 27, '#000');
    c.save();
    c.translate(238, CY);
    c.rotate(time * (before ? 0.25 : 1.5) * (step > 0.8 ? 1 : 0.1));
    for (let i = 0; i < 5; i++) {
      c.rotate(TAU / 5);
      line(c, [[0, 0], [0, -29]], grey(185), 5);
    }
    c.restore();
    disc(c, 238, CY, 9, ramp(c, 230, CY - 8, 246, CY + 8, 255, 80));
    disc(c, 238, CY, 3.5, step > 1 ? RED : '#000');

    // store: the slow pipeline fills a twentieth of it in the same number of steps
    c.fillStyle = ramp(c, 354, 0, 466, 0, 210, 120, 45);
    c.fillRect(354, 34, 112, 108);
    c.fillStyle = '#000';
    c.fillRect(360, 40, 100, 96);
    const filled = Math.round(ease(2.7, 4, step) * 120 * (before ? 1 / 20 : 1));
    for (let i = 0; i < 120; i++) {
      const x = 363 + (i % 12) * 8;
      const y = 127 - Math.floor(i / 12) * 9.4;
      const landing = i === filled - 1 && step < 4;
      c.fillStyle = i < filled ? (landing ? '#fff' : RED) : grey(40);
      c.fillRect(x, y, 6, 6.5);
    }
  };
};

/* Sakani: a searchlight looks for homes. The slow version checks every house in turn. */
type House = { x: number; y: number; w: number; h: number; row: number; dome: boolean };
const HOUSES: House[] = [0, 1, 2].flatMap(row =>
  Array.from({ length: 9 - row }, (_, i) => {
    const seed = row * 20 + i;
    const w = 27 + hash(seed) * 9 + row * 4;
    return { x: 104 + i * (39 + row * 5.5) + row * 7 + hash(seed + 5) * 4, y: 112 + row * 22, w, h: 22 + hash(seed + 9) * 16 + row * 3, row, dome: hash(seed + 13) > 0.68 };
  }));
const MATCHES = [6, 13, 18];
const search: Story = (view, frame) => {
  const night = backdrop(view, (x, y) => {
    const mx = (x - 414) / 27, my = (y - 34) / 27;
    const d = mx * mx + my * my;
    if (d < 1) {
      const shade = clamp(-mx * 0.75 - my * 0.35 + Math.sqrt(1 - d) * 0.45);
      return shade * 255 * (0.65 + fbm(x / 9, y / 9) * 0.7);
    }
    const dune = 92 + Math.sin(x / 46) * 6 + Math.sin(x / 19 + 2) * 2;
    if (y < dune) return star(x, y) * (y < dune - 8 ? 1 : 0);
    const sand = 34 + 74 * clamp(Math.sin((y - dune) / 3.2 + Math.sin(x / 17) * 2.4) * 0.5 + 0.3);
    return sand * clamp(1.15 - (y - dune) / 90) * sideFade(x, 480);
  });
  return (c, time) => {
    const { step, before } = frame();
    c.putImageData(night, 0, 0);
    const lamp: Point = [46, 34];
    const scan = clamp(step - 1);
    const checked = scan * HOUSES.length;
    const current = Math.min(HOUSES.length - 1, Math.floor(checked));
    const targets = step < 1 ? [] : before ? (step < 2 ? [current] : MATCHES) : MATCHES;
    const spread = before ? 1 : ease(1, 1.5, step);

    const beams = (alpha: number) => targets.forEach(index => {
      c.globalAlpha = alpha;
      const house = HOUSES[index];
      const hx = mix(lamp[0] + 60, house.x + house.w / 2, spread);
      const hy = mix(lamp[1] + 10, house.y - house.h / 2, spread);
      const angle = Math.atan2(hy - lamp[1], hx - lamp[0]);
      const px = -Math.sin(angle) * 19, py = Math.cos(angle) * 19;
      const light = c.createLinearGradient(lamp[0], lamp[1], hx, hy);
      light.addColorStop(0, 'rgba(255,255,255,.75)');
      light.addColorStop(1, 'rgba(255,255,255,.22)');
      c.fillStyle = light;
      c.beginPath();
      c.moveTo(...lamp);
      c.lineTo(hx + px, hy + py);
      c.lineTo(hx - px, hy - py);
      c.fill();
      c.globalAlpha = 1;
    });
    beams(0.8);

    HOUSES.forEach((house, index) => {
      const { x, y, w, h, row, dome } = house;
      const lit = targets.includes(index) && spread > 0.8;
      const match = MATCHES.indexOf(index);
      const found = match >= 0 && (before ? checked > index + 0.5 : step > 1.6 + match * 0.12);
      const tone = lit ? 245 : 88 + row * 26;
      c.fillStyle = '#000';
      c.fillRect(x - 2, y - h - 2, w + 4, h + 3);
      if (dome) disc(c, x + w * 0.4, y - h, w * 0.27, ramp(c, x, 0, x + w * 0.8, 0, tone, tone * 0.3));
      c.fillStyle = ramp(c, 0, y - h, 0, y, tone, tone * 0.55);
      c.fillRect(x, y - h, w * 0.72, h);
      c.fillStyle = grey(tone * 0.28);
      c.fillRect(x + w * 0.72, y - h, w * 0.28, h);
      for (let i = 0; i < 4; i++) {
        c.fillStyle = found ? RED : '#000';
        c.fillRect(x + 4 + (i % 2) * w * 0.33, y - h + 6 + Math.floor(i / 2) * 11, 5, 6);
      }
      if (found) {
        const drop = ease(2 + match * 0.15, 2.45 + match * 0.15, step);
        if (drop > 0) {
          const py = y - h - 9 - (1 - drop) * 26 + Math.sin(time * 2.5 + match) * 1.5;
          const px = x + w * 0.4;
          c.fillStyle = '#000';
          c.beginPath();
          c.arc(px, py - 7, 9, 0, TAU);
          c.fill();
          c.fillStyle = RED;
          c.beginPath();
          c.arc(px, py - 7, 6.5, Math.PI * 0.85, Math.PI * 0.15);
          c.lineTo(px, py + 5);
          c.fill();
          disc(c, px, py - 7, 2.3, '#000');
        }
      }
    });

    beams(0.4);

    // tower
    c.fillStyle = ramp(c, 33, 0, 60, 0, 240, 150, 30);
    c.beginPath();
    c.moveTo(38, 46);
    c.lineTo(54, 46);
    c.lineTo(61, 158);
    c.lineTo(31, 158);
    c.fill();
    c.fillStyle = '#000';
    for (const y of [68, 94, 120]) c.fillRect(44, y, 4, 9);
    c.fillStyle = grey(215);
    c.fillRect(33, 43, 26, 4);
    c.fillRect(36, 20, 20, 3);
    disc(c, 46, 20, 8, ramp(c, 38, 0, 54, 0, 230, 60));
    line(c, [[38, 23], [38, 43]], grey(190), 1.5);
    line(c, [[54, 23], [54, 43]], grey(190), 1.5);
    const power = ease(0, 0.9, step);
    glow(c, ...lamp, 26 * power + 1, 0.7 * power, '255,0,0');
    disc(c, ...lamp, 3 + power * 2.5, power > 0.2 ? RED : grey(120));
  };
};

/* Komi: one camera fans out to many screens. */
const PHONES: Point[] = Array.from({ length: 15 }, (_, i) => [326 + (i % 5) * 29, 34 + Math.floor(i / 5) * 51]);
const broadcast: Story = (view, frame) => {
  const dust = backdrop(view, (x, y) => star(x, y) * 0.8);
  const LENS: Point = [92, 85];
  const route = ([px, py]: Point, k: number): Point => {
    const at = (a: number, b: number, d: number, e: number) =>
      (1 - k) ** 3 * a + 3 * (1 - k) ** 2 * k * b + 3 * (1 - k) * k * k * d + k ** 3 * e;
    return [at(LENS[0] + 52, 210, 236, px - 11), at(LENS[1], LENS[1], py, py)];
  };
  return (c, time) => {
    const { step } = frame();
    c.putImageData(dust, 0, 0);
    const front = ease(0.9, 2.1, step);

    PHONES.forEach((phone, i) => {
      const cable: Point[] = [];
      for (let k = 0; k <= 1.001; k += 0.05) cable.push(route(phone, k));
      line(c, cable, grey(100), 1);
      for (let n = 0; n < 7; n++) {
        const k = (hash(i * 9 + n) + time * 0.42) % 1;
        if (k > front) continue;
        const [x, y] = route(phone, k);
        const [tx, ty] = route(phone, Math.max(0, k - 0.045));
        line(c, [[tx, ty], [x, y]], n % 3 ? grey(230) : RED, 1.8);
      }
    });

    // camera
    const [lx, ly] = LENS;
    const on = ease(0, 0.7, step);
    c.fillStyle = ramp(c, 0, 14, 0, 156, 165, 70, 22);
    c.beginPath();
    c.roundRect(16, 20, 140, 130, 14);
    c.fill();
    c.fillStyle = grey(130);
    c.fillRect(38, 11, 36, 9);
    disc(c, lx, ly, 59, '#000');
    disc(c, lx, ly, 56, ramp(c, lx - 40, ly - 44, lx + 40, ly + 44, 255, 90, 20, 110));
    disc(c, lx, ly, 46, '#000');
    for (let i = 0; i < 5; i++) ring(c, lx, ly, 44 - i * 3.4, grey(120 - i * 17), 1.2);
    const aperture = mix(5, 19 + Math.sin(time * 1.7) * 1.6, on);
    c.save();
    c.translate(lx, ly);
    c.rotate(on * 0.8);
    for (let i = 0; i < 7; i++) {
      c.rotate(TAU / 7);
      c.fillStyle = ramp(c, 0, -30, 14, -6, 185 - i * 12, 30);
      c.beginPath();
      c.moveTo(aperture, -aperture * 0.5);
      c.lineTo(27, -14);
      c.lineTo(27, 14);
      c.lineTo(aperture * 0.6, aperture * 0.8);
      c.fill();
    }
    c.restore();
    disc(c, lx, ly, aperture * 0.92, '#000');
    glow(c, lx, ly, aperture * 1.5, 0.95 * on, '255,0,0');
    c.save();
    c.translate(lx - 17, ly - 21);
    c.rotate(-0.7);
    c.scale(1, 0.45);
    disc(c, 0, 0, 11, '#fff');
    c.restore();
    disc(c, 141, 34, 4.5, Math.sin(time * 4) > -0.3 && on > 0.5 ? RED : grey(60));

    // audience
    PHONES.forEach(([x, y], i) => {
      const lit = ease(1.9 + (i % 5) * 0.12 + hash(i) * 0.2, 2.15 + (i % 5) * 0.12 + hash(i) * 0.2, step);
      c.fillStyle = '#000';
      c.fillRect(x - 13, y - 20, 26, 40);
      c.fillStyle = grey(mix(70, 235, lit));
      c.beginPath();
      c.roundRect(x - 10.5, y - 18, 21, 36, 3);
      c.fill();
      c.fillStyle = '#000';
      c.fillRect(x - 8.5, y - 14.5, 17, 28);
      if (lit <= 0) return;
      c.globalAlpha = lit;
      disc(c, x, y - 3, 6, ramp(c, x - 5, y - 8, x + 5, y + 3, 255, 70));
      disc(c, x, y - 3, 2.4 + Math.sin(time * 1.7) * 0.4, RED);
      for (let b = 0; b < 5; b++) {
        const height = 1.5 + Math.abs(Math.sin(time * 5 + b * 1.3 + i)) * 4;
        c.fillStyle = grey(225);
        c.fillRect(x - 6.5 + b * 2.8, y + 11.5 - height, 1.7, height);
      }
      c.globalAlpha = 1;
    });
  };
};

/* UOB: one sign-in key opens the vault. */
const vault: Story = (view, frame) => {
  const DX = 270, DY = 85, R = 66;
  const steel = backdrop(view, (x, y) => {
    if (x < 150) return star(x, y) * 0.5;
    const px = (x - 150) % 55, py = y % 56.7;
    const seam = px < 1.5 || py < 1.5;
    const rivet = Math.hypot(Math.min(px, 55 - px) - 6, Math.min(py, 56.7 - py) - 6) < 1.8;
    const brushed = 52 + noise(x / 40, y * 1.7) * 38;
    const light = 1.25 - Math.hypot(x - DX, y - DY) / 260;
    return (seam ? 8 : rivet ? 215 : brushed) * light * clamp((x - 150) / 40) * clamp((480 - x) / 60);
  });
  return (c, time) => {
    const { step } = frame();
    c.putImageData(steel, 0, 0);
    const unlock = ease(1, 1.95, step);
    const open = ease(2, 2.85, step);

    disc(c, DX, DY, R + 12, '#000');
    ring(c, DX, DY, R + 8, ramp(c, DX - 60, 20, DX + 60, 150, 255, 90, 170), 7);
    if (open > 0) {
      c.save();
      c.beginPath();
      c.arc(DX, DY, R + 3, 0, TAU);
      c.clip();
      for (let i = 0; i < 24; i++) {
        const angle = (i / 24) * TAU + time * 0.12;
        c.fillStyle = `rgba(255,255,255,${0.2 + hash(i) * 0.35})`;
        c.beginPath();
        c.moveTo(DX, DY);
        c.arc(DX, DY, R + 4, angle, angle + 0.13);
        c.fill();
      }
      glow(c, DX, DY, 58, 1);
      disc(c, DX, DY, 25, '#000');
      ring(c, DX, DY, 25, RED, 2.5);
      line(c, [[DX - 11, DY], [DX - 3, DY + 9], [DX + 13, DY - 9]], RED, 5);
      c.restore();
    }

    // door, hinged on its right edge
    c.save();
    c.translate(DX + R, DY);
    c.scale(mix(1, -0.42, open), 1);
    c.translate(-R, 0);
    const edge = open > 0.02 ? 5 : 0;
    disc(c, edge, 0, R, grey(38));
    disc(c, 0, 0, R, ramp(c, -46, -48, 46, 48, 245, 135, 52, 105));
    ring(c, 0, 0, R - 9, '#000', 2);
    ring(c, 0, 0, R - 24, '#000', 1.5);
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * TAU;
      const bolt = R - 16.5 - unlock * 4;
      disc(c, Math.cos(angle) * bolt, Math.sin(angle) * bolt, 4, '#000');
      disc(c, Math.cos(angle) * bolt - 0.6, Math.sin(angle) * bolt - 0.6, 2.7, i / 16 < unlock ? RED : '#fff');
    }
    c.rotate(unlock * TAU * 1.25);
    for (let i = 0; i < 5; i++) {
      c.rotate(TAU / 5);
      line(c, [[0, 0], [0, -29]], '#000', 8);
      line(c, [[0, 0], [0, -29]], grey(235), 4);
      disc(c, 0, -30, 5.5, '#000');
      disc(c, 0, -30, 4, '#fff');
    }
    disc(c, 0, 0, 12, '#000');
    disc(c, 0, 0, 10, ramp(c, -8, -8, 8, 8, 255, 90));
    disc(c, 0, 0, 3.5, step > 1 ? RED : '#000');
    c.restore();

    // phone
    c.fillStyle = ramp(c, 22, 0, 84, 0, 240, 150, 60);
    c.beginPath();
    c.roundRect(22, 26, 62, 118, 9);
    c.fill();
    c.fillStyle = '#000';
    c.fillRect(27, 36, 52, 98);
    disc(c, 53, 62, 11, ramp(c, 44, 52, 62, 72, 235, 70));
    c.fillStyle = grey(150);
    c.fillRect(35, 84, 36, 4);
    c.fillRect(35, 94, 26, 4);
    c.fillStyle = step > 0.05 ? RED : grey(110);
    c.fillRect(35, 110, 36, 12);

    // key
    if (step < 1.02) {
      const travel = ease(0.15, 1, step);
      const kx = mix(66, DX - 22, travel);
      const ky = mix(116, DY, travel) - Math.sin(travel * Math.PI) * 38;
      for (let i = 1; i < 9; i++) {
        const back = Math.max(0, travel - i * 0.035);
        c.fillStyle = grey(190 - i * 18);
        c.fillRect(mix(66, DX - 22, back) - 10, mix(116, DY, back) - Math.sin(back * Math.PI) * 38, 4, 2);
      }
      if (travel > 0) {
        c.save();
        c.translate(kx, ky);
        c.rotate((1 - travel) * -0.6);
        ring(c, -8, 0, 6.5, '#000', 8);
        line(c, [[-2, 0], [21, 0]], '#000', 8);
        ring(c, -8, 0, 6, RED, 4);
        line(c, [[-2, 0], [20, 0]], RED, 4);
        line(c, [[13, 0], [13, 7]], RED, 3);
        line(c, [[19, 0], [19, 7]], RED, 3);
        c.restore();
      }
    }
  };
};

/* ProductPine: the same order arrives twice. Only one parcel may reach the door. */
const conveyor: Story = (view, frame) => {
  const BELT = 118;
  const lamps = [92, 236, 380];
  const shed = backdrop(view, (x, y) => {
    let light = 0;
    for (const lx of lamps) {
      const spread = Math.max(0, y - 14) * 0.62 + 9;
      if (y > 14) light += clamp(1 - Math.abs(x - lx) / spread) * 62 * clamp(1.1 - y / 170);
    }
    const brick = y % 11 < 1 || (x + (Math.floor(y / 11) % 2) * 13) % 26 < 1 ? 0 : 20 + noise(x / 5, y / 4) * 26;
    return (y < BELT ? light + brick * (light / 42) : 0) * sideFade(x, 480);
  });
  const parcel = (c: C, x: number, y: number, turn = 0, tone = 1) => {
    c.save();
    c.translate(x, y - 17);
    c.rotate(turn);
    c.fillStyle = '#000';
    c.fillRect(-22, -23, 50, 42);
    c.fillStyle = grey(250 * tone);
    c.beginPath();
    c.moveTo(-19, -13);
    c.lineTo(-11, -21);
    c.lineTo(26, -21);
    c.lineTo(18, -13);
    c.fill();
    c.fillStyle = grey(60 * tone);
    c.beginPath();
    c.moveTo(18, -13);
    c.lineTo(26, -21);
    c.lineTo(26, 9);
    c.lineTo(18, 17);
    c.fill();
    c.fillStyle = ramp(c, -19, -13, 18, 17, 205 * tone, 125 * tone);
    c.fillRect(-19, -12, 37, 29);
    c.fillStyle = '#000';
    c.fillRect(-14, -5, 27, 14);
    c.fillStyle = '#fff';
    c.font = 'bold 11px monospace';
    c.textAlign = 'center';
    c.fillText('#41', -0.5, 6);
    c.fillStyle = RED;
    c.fillRect(-3.5, -12, 6, 5);
    c.restore();
  };
  return (c, time) => {
    const { step, before } = frame();
    c.putImageData(shed, 0, 0);
    lamps.forEach(x => {
      line(c, [[x, 0], [x, 8]], grey(150), 1.5);
      c.fillStyle = grey(220);
      c.beginPath();
      c.moveTo(x - 11, 15);
      c.lineTo(x - 4, 7);
      c.lineTo(x + 4, 7);
      c.lineTo(x + 11, 15);
      c.fill();
    });

    // door at the end of the line
    c.fillStyle = ramp(c, 404, 0, 466, 0, 220, 110);
    c.fillRect(404, 40, 62, 78);
    c.fillStyle = '#000';
    c.fillRect(410, 46, 50, 72);

    const end = before ? 2 : 3;
    const moving = step > 0 && step < end;
    const travel = moving ? step * 150 : end * 150;
    const hatch = before ? 0 : ease(1.45, 1.6, step) * (1 - ease(2.2, 2.5, step));
    c.fillStyle = ramp(c, 0, BELT, 0, BELT + 16, 235, 80, 130);
    c.fillRect(14, BELT, 256, 16);
    c.fillRect(326, BELT, 146, 16);
    c.save();
    c.translate(270, BELT);
    c.rotate(hatch * 1.35);
    c.fillStyle = grey(225);
    c.fillRect(0, 0, 56, hatch > 0 ? 6 : 16);
    c.restore();
    for (let x = 26; x < 470; x += 19) {
      if (x > 268 && x < 328) continue;
      disc(c, x, BELT + 8, 6, '#000');
      ring(c, x, BELT + 8, 4.5, grey(205), 1.5);
      const angle = travel / 7;
      line(c, [[x, BELT + 8], [x + Math.cos(angle) * 4, BELT + 8 + Math.sin(angle) * 4]], '#fff', 1.4);
    }
    for (const x of [40, 180, 440]) {
      c.fillStyle = ramp(c, x, 0, x + 10, 0, 190, 40);
      c.fillRect(x, BELT + 17, 10, 36);
    }

    let first: number, second: number, fall = 0;
    if (before) {
      first = step < 1 ? mix(-30, 128, step) : mix(128, 434, clamp((step - 1) / 0.8));
      second = step < 1 ? mix(-92, 66, step) : mix(66, 372, clamp((step - 1) / 0.8));
    } else {
      first = step < 1 ? mix(-30, 128, step) : step < 2 ? mix(128, 356, clamp((step - 1) / 0.75)) : mix(356, 434, clamp((step - 2) / 0.7));
      second = step < 1 ? mix(-92, 66, step) : mix(66, 298, clamp((step - 1) / 0.75));
      fall = clamp((step - 1.75) / 0.45);
    }
    if (fall < 1) parcel(c, second, BELT + fall * fall * 90, fall * 0.9);
    parcel(c, first, BELT);

    // scanner gate
    c.fillStyle = ramp(c, 208, 0, 244, 0, 245, 120, 40);
    c.fillRect(208, 34, 36, 26);
    c.fillStyle = ramp(c, 211, 0, 219, 0, 225, 60);
    c.fillRect(211, 60, 7, 58);
    c.fillStyle = '#000';
    c.fillRect(214, 40, 24, 13);
    const scanning = step > 1 && Math.min(Math.abs(first - 226), Math.abs(second - 226)) < 26;
    const duplicate = !before && step > 1.4 && step < 2.3;
    c.fillStyle = duplicate || scanning ? RED : grey(120);
    if (duplicate) {
      line(c, [[222, 43], [230, 50]], RED, 2.4);
      line(c, [[230, 43], [222, 50]], RED, 2.4);
    } else c.fillRect(217, 45, scanning ? 18 : 6, 3);
    if (scanning) {
      c.fillStyle = 'rgba(255,0,0,.4)';
      c.beginPath();
      c.moveTo(226, 60);
      c.lineTo(242, BELT);
      c.lineTo(210, BELT);
      c.fill();
      line(c, [[226, 60], [226 + Math.sin(time * 14) * 15, BELT]], RED, 2);
    }
    if (step > end - 0.15) {
      const count = before ? '×2' : '×1';
      c.fillStyle = RED;
      c.font = 'bold 21px monospace';
      c.textAlign = 'center';
      c.fillText(count, 435, 70);
    }
  };
};

const stories: Record<string, Story> = { climb, pipeline, search, broadcast, vault, conveyor };
export const story = (name: string, frame: () => Frame): Scene => view => stories[name](view, frame);
