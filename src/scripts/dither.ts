// What a scene knows about the dot it is shading.
interface Dot {
  x: number; // column, counted in dots
  y: number; // row, counted in dots
  u: number; // 0 at the left edge, 1 at the right
  v: number; // 0 at the top, 1 at the bottom
  w: number; // canvas width in dots
  h: number; // canvas height in dots
  t: number; // seconds since the page loaded
  pointer: number; // 0 when the pointer is at the left of the window, 1 at the right
}

// A scene returns a brightness from 0 (background) to 1 (accent colour).
type Scene = (d: Dot) => number;

const DOT = 4; // size of one dot in CSS pixels. Larger is chunkier and faster.
const FRAME_MS = 33; // about 30 frames a second

// randomizer
function random(i: number, j: number) {
  const n = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

// Sky with a sun in it.
function sky(d: Dot, horizon: number) {
  const radius = Math.min(d.w, d.h) * 0.18;
  const sunX = (0.35 + (d.pointer - 0.5) * 0.25) * d.w;
  const sunY = 0.34 * d.h;
  const distance = Math.hypot(d.x - sunX, d.y - sunY);
  if (distance < radius) return 1;
  const glow = Math.max(0, 1 - distance / (radius * 3.5)) * 0.4;
  return 0.06 + (0.3 * d.v) / horizon + glow;
}

// homepage: Two ridges of hills under a sun.
const hills: Scene = (d) => {
  const near =
    0.82 + 0.05 * Math.sin(d.u * 3.5 - d.t * 0.1) + 0.02 * Math.sin(d.u * 21);
  if (d.v > near) {
    const grass = Math.sin(d.u * 60 + d.v * 90) > 0.6 ? 0.12 : 0;
    return 0.05 + (0.1 * (d.v - near)) / (1 - near) + grass;
  }
  const far =
    0.62 + 0.07 * Math.sin(d.u * 5 + d.t * 0.15) + 0.03 * Math.sin(d.u * 14);
  if (d.v > far) return 0.5 - (0.35 * (d.v - far)) / (1 - far);
  return sky(d, 0.62);
};

const frac = (n: number) => n - Math.floor(n);
// Distance to a box with rounded corners. Negative means inside.
const box = (X: number, Y: number, cx: number, cy: number, halfW: number, halfH: number, r = 0) => {
  const qx = Math.abs(X - cx) - halfW + r, qy = Math.abs(Y - cy) - halfH + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
};
// Distance to a straight line from (ax, ay) to (bx, by).
const line = (X: number, Y: number, ax: number, ay: number, bx: number, by: number) => {
  const px = X - ax, py = Y - ay, dx = bx - ax, dy = by - ay;
  const k = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - dx * k, py - dy * k);
};
// How much to shrink a scene so that a drawing "width" wide still fits in a narrow
// canvas. 1 means no shrinking. Widths are in the same units as X and Y below.
const fit = (d: Dot, width: number) => Math.min(1, d.w / d.h / width);
// A zig-zag from 0 to 1 and back, used for mountain ridges.
const zigzag = (n: number) => Math.abs(frac(n) - 0.5) * 2;

// The scenes below all work in the same units: X and Y are 0 at the centre of the
// canvas, Y runs from -0.5 (top) to 0.5 (bottom), and X uses the same scale, so
// shapes keep their proportions whatever the canvas shape.

// A to-do list that ticks itself off, one row at a time.
const checklist: Scene = (d) => {
  const z = fit(d, 0.68);
  const X = (d.u - 0.5) * d.w / d.h / z - (d.pointer - 0.5) * 0.04, Y = (d.v - 0.5) / z, t = d.t;
  if (box(X, Y, 0, 0, 0.31, 0.4, 0.03) >= 0) return 0.05;
  let sh = 0.14;
  if (box(X, Y, -0.1, -0.33, 0.16, 0.016, 0.008) < 0) sh = 0.75;       // title
  const rowH = 0.115, top = -0.24, i = Math.floor((Y - top) / rowH);
  if (i < 0 || i > 4) return sh;
  const cy = top + (i + 0.5) * rowH;
  const done = i < Math.floor(frac(t / 9) * 7);                        // rows tick one by one, then reset
  const b = box(X, Y, -0.22, cy, 0.03, 0.03, 0.008);
  if (b < 0) sh = done ? 1 : b > -0.009 ? 0.85 : 0.14;
  if (done && (line(X, Y, -0.235, cy, -0.224, cy + 0.012) < 0.005 || line(X, Y, -0.224, cy + 0.012, -0.203, cy - 0.014) < 0.005)) sh = 0.1;
  const len = 0.2 + 0.2 * random(i, 5);
  if (X > -0.15 && X < -0.15 + len && Math.abs(Y - (cy - 0.012)) < 0.011) sh = done ? 0.3 : 0.8;
  if (X > -0.15 && X < -0.15 + len * 0.6 && Math.abs(Y - (cy + 0.02)) < 0.007) sh = done ? 0.22 : 0.32;
  return sh;
};

// A winding path to a flag on the horizon, with milestones that light up in turn.
const pathCentre = (k: number, p: number) => 0.2 * Math.sin(k * 5 + 0.6) * (0.25 + 0.75 * k) + p * 0.1 * k;
const path: Scene = (d) => {
  const z = fit(d, 0.62);
  const X = (d.u - 0.5) * d.w / d.h / z, Y = (d.v - 0.5) / z, t = d.t, p = d.pointer - 0.5, horizon = -0.12;
  if (Y < horizon) {
    const sun = Math.hypot(X - 0.14, Y + 0.3);
    let sh = sun < 0.07 ? 1 : 0.08 + 0.3 * (Y + 0.5) / (horizon + 0.5) + Math.max(0, 1 - sun / 0.3) * 0.35;
    if (Y > horizon - 0.03 - 0.03 * Math.sin(X * 9 + 1) - 0.015 * Math.sin(X * 23)) sh = 0.3;
    const fx = pathCentre(0, p);
    if (Math.abs(X - fx) < 0.004 && Y > horizon - 0.14) sh = 0.95;
    const fly = X - fx;
    if (fly > 0 && fly < 0.06 && Math.abs(Y - (horizon - 0.12) - 0.006 * Math.sin(fly * 90 - t * 5)) < 0.02 * (1 - fly / 0.09)) sh = 1;
    return sh;
  }
  const k = (Y - horizon) / (0.5 - horizon), off = Math.abs(X - pathCentre(k, p)), half = 0.01 + 0.1 * k;
  if (off < half) return off < half * 0.07 && frac(1.2 / (k + 0.12) + t * 0.6) < 0.5 ? 0.1 : 0.8 - 0.15 * k;
  if (off < half * 1.12) return 0.05;
  const lit = Math.floor(t / 1.5) % 4;
  const stones = [0.72, 0.42, 0.18];
  for (let i = 0; i < 3; i++) {
    const m = stones[i], r = 0.015 + 0.025 * m;
    const q = Math.hypot(X - (pathCentre(m, p) + 0.06 + 0.13 * m), Y - (horizon + m * (0.5 - horizon)));
    if (q < r) return i < lit || q > r * 0.6 ? 0.95 : 0.08;
  }
  return 0.1 + 0.22 * k + (Math.sin(X * 70 / (0.4 + k) + k * 40) > 0.75 ? 0.1 : 0);
};

// Jakarta at dusk: the National Monument in front of a low sun, with the skyline behind.
const monas: Scene = (d) => {
  const z = fit(d, 0.54);
  const X = (d.u - 0.5) * d.w / d.h / z, Y = (d.v - 0.5) / z, t = d.t, ground = 0.3;
  if (Y > ground) {
    const k = (Y - ground) / (0.5 - ground), glow = Math.max(0, 1 - Math.abs(X) / (0.1 + 0.25 * k));
    return 0.06 + 0.6 * glow * (0.5 + 0.5 * Math.sin(Y * 260 + Math.sin(X * 14 + t * 1.2) * 2 + t * 2));
  }
  const sun = Math.hypot(X - (d.pointer - 0.5) * 0.06, Y - 0.06);
  let sh = sun < 0.24 ? 1 : 0.06 + 0.22 * (Y + 0.5) / 0.8 + Math.max(0, 1 - sun / 0.6) * 0.3;
  const bx = X / 0.06 + 50, tower = Math.floor(bx);
  if (Y > ground - (0.05 + 0.2 * random(tower, 7)) * (Math.abs(X) < 0.17 ? 0.35 : 1)) {   // skyline
    sh = 0.03;
    const wx = frac(bx * 4), wy = frac(Y * 55);
    if (wx > 0.3 && wx < 0.7 && wy > 0.3 && wy < 0.7 &&
        random(Math.floor(bx * 4), Math.floor(Y * 55)) > 0.6 + 0.2 * Math.sin(t * 0.5 + tower)) sh = 0.5;
  }
  const top = -0.26, foot = 0.2;
  if (Y > top && Y < foot && Math.abs(X) < 0.009 + 0.017 * (Y - top) / (foot - top)) sh = 0.03;   // the obelisk
  if (Y >= foot && Y < 0.26 && Math.abs(X) < 0.09 - 0.04 * (Y - foot) / 0.06) sh = 0.03;         // the cup it stands in
  if (box(X, Y, 0, 0.28, 0.14, 0.02) < 0) sh = 0.03;                                             // the base
  if (box(X, Y, 0, top, 0.014, 0.006) < 0) sh = 0.03;
  const flicker = 1 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3);
  if ((X / 0.014) ** 2 + ((Y - top + 0.03) / (0.026 * flicker)) ** 2 < 1) sh = 1;                // the flame
  return sh;
};

// A rising chart with a marker that follows the pointer.
const chartLine = (k: number, t: number) => 0.22 - 0.42 * Math.pow(Math.max(0, k), 1.3) + 0.035 * Math.sin(k * 9 + t * 0.8) + 0.018 * Math.sin(k * 23 - t * 1.1);
const chart: Scene = (d) => {
  const z = fit(d, 0.66);
  const X = (d.u - 0.5) * d.w / d.h / z, Y = (d.v - 0.5) / z, t = d.t, left = -0.3, width = 0.6;
  const k = (X - left) / width, y = chartLine(k, t);
  let sh = frac(Y * 8 + 0.5) < 0.03 ? 0.16 : 0.05;
  if (Y > y) sh = 0.1 + 0.5 * Math.max(0, 1 - (Y - y) / 0.3);
  const bar = Math.floor(k * 14), tall = 0.03 + 0.09 * random(bar, 2) * (0.7 + 0.3 * Math.sin(t + bar));
  if (Y > 0.42) sh = 0.05;
  if (frac(k * 14) > 0.2 && Y > 0.42 - tall && Y < 0.42) sh = 0.8;
  if (Math.abs(Y - y) < 0.009) sh = 1;
  const mx = left + d.pointer * width, my = chartLine(d.pointer, t), q = Math.hypot(X - mx, Y - my);
  if (Math.abs(X - mx) < 0.003 && Y > my && Y < 0.42 && frac(Y * 40) < 0.5) sh = 0.7;
  if (q < 0.03) sh = q < 0.014 ? 1 : 0.05;
  return sh;
};

// The Rockies at night, with snow falling.
const rockies: Scene = (d) => {
  const X = (d.u - 0.5) * d.w / d.h, Y = d.v - 0.5, t = d.t;
  const moon = Math.hypot(X + 0.15 - (d.pointer - 0.5) * 0.08, Y + 0.32);
  let sh = moon < 0.05 ? 1 : 0.05 + 0.14 * d.v + Math.max(0, 1 - moon / 0.25) * 0.25;
  const far = 0.05 - 0.22 * zigzag(X * 1.4 + 0.15) - 0.06 * zigzag(X * 3.7 + 0.6) - 0.02 * zigzag(X * 9.3);
  if (Y > far) sh = Y - far < 0.03 + 0.035 * zigzag(X * 13) ? 0.95 : 0.4 - 0.25 * Math.min(1, (Y - far) / 0.4);
  const mid = 0.24 - 0.12 * zigzag(X * 2.1 + 0.4) - 0.04 * zigzag(X * 6.3 + 0.1);
  if (Y > mid) sh = Y - mid < 0.012 + 0.012 * zigzag(X * 17) ? 0.8 : 0.16;
  const tree = Math.floor(X * 24 + 50.3);
  if (Y > 0.4 - 0.03 * Math.sin(X * 5) - 0.05 * zigzag(X * 24 + 0.3) * (0.4 + 0.6 * random(tree, 1))) sh = 0.04;
  const column = Math.floor(d.x / 5);
  if (d.x % 5 === Math.floor(random(column, 3) * 5) &&
      frac(d.y / 40 - t * (0.08 + 0.06 * random(column, 1)) + random(column, 2)) < 0.03) sh = 1;
  return sh;
};

// A terminal window with code being typed into it.
const terminal: Scene = (d) => {
  const z = fit(d, 0.7);
  const X = (d.u - 0.5) * d.w / d.h / z - (d.pointer - 0.5) * 0.04, Y = (d.v - 0.5) / z, t = d.t;
  const edge = box(X, Y, 0, 0, 0.32, 0.36, 0.025);
  if (edge >= 0) return 0.14 + 0.1 * d.v;
  if (edge > -0.008) return 0.9;                                  // window border
  if (Y < -0.3) {
    for (let k = 0; k < 3; k++) if (Math.hypot(X + 0.27 - k * 0.04, Y + 0.33) < 0.012) return 0.05;
    return 0.6;
  }
  const s = (Y + 0.26) / 0.045, row = Math.floor(s), fy = frac(s), rows = 12, perRow = 16;
  if (row < 0 || row >= rows || X < -0.28) return 0.02;
  const typed = Math.floor(frac(t / 14) * rows * perRow * 1.15) - row * perRow;   // characters typed on this row so far
  const col = Math.floor((X + 0.28) / 0.03), indent = Math.floor(random(row, 1) * 3) * 2;
  const end = Math.min(indent + 5 + Math.floor(random(row, 2) * 9), indent + typed);
  if (typed >= 0 && typed < perRow && col === Math.max(indent, end) && fy > 0.15 && fy < 0.85 && frac(t * 1.5) < 0.6) return 1; // cursor
  if (fy < 0.22 || fy > 0.78 || col < indent || col >= end) return 0.02;
  if (random(col, row + 20) < 0.18) return 0.02;
  return random(Math.floor(col / 3), row) < 0.3 ? 1 : 0.6;
};

// A pumpjack nodding on the prairie, with the Rockies on the horizon.
const pumpjack: Scene = (d) => {
  const z = fit(d, 0.6);
  const X = (d.u - 0.5) * d.w / d.h / z, Y = (d.v - 0.5) / z, t = d.t, ground = 0.27;
  const sun = Math.hypot(X - 0.17 - (d.pointer - 0.5) * 0.1, Y + 0.3);
  let sh = sun < 0.07 ? 1 : 0.07 + 0.28 * d.v + Math.max(0, 1 - sun / 0.3) * 0.35;
  const ridge = 0.2 - 0.07 * zigzag(X * 1.9 + 0.3) - 0.03 * zigzag(X * 5.3);
  if (Y > ridge) sh = Y - ridge < 0.012 ? 0.75 : 0.3;                        // distant mountains
  if (Y > ground) return 0.08 + (Math.sin(X * 80 + Y * 120) > 0.5 ? 0.14 : 0) * (0.4 + (Y - ground) * 3);
  const turn = t * 1.3, tilt = 0.26 * Math.sin(turn);
  const px = 0.02, py = -0.02, cos = Math.cos(tilt), sin = Math.sin(tilt);
  const headX = px + 0.2 * cos, headY = py + 0.2 * sin;                     // front end of the beam
  const tailX = px - 0.17 * cos, tailY = py - 0.17 * sin;                   // back end of the beam
  const crankX = -0.15, crankY = 0.17;
  const armX = crankX + 0.05 * Math.cos(turn - 1.57), armY = crankY + 0.05 * Math.sin(turn - 1.57);
  const steel = 0.92;
  if (line(X, Y, px, py, -0.07, ground) < 0.009 || line(X, Y, px, py, 0.11, ground) < 0.009) sh = steel;   // A-frame
  if (line(X, Y, -0.045, 0.14, 0.085, 0.14) < 0.006) sh = steel;
  if (line(X, Y, tailX, tailY, armX, armY) < 0.006) sh = steel;                                             // connecting arm
  if (Math.hypot(X - crankX, Y - crankY) < 0.065) sh = 0.45;                                                // crank
  if (line(X, Y, crankX, crankY, armX, armY) < 0.014) sh = steel;
  if (box(X, Y, -0.15, 0.245, 0.07, 0.025) < 0) sh = 0.6;                                                   // motor housing
  if (line(X, Y, headX, headY, 0.225, ground) < 0.004) sh = steel;                                          // rod
  if (box(X, Y, 0.225, ground - 0.02, 0.016, 0.02) < 0) sh = steel;                                         // wellhead
  if (line(X, Y, tailX, tailY, headX, headY) < 0.014) sh = steel;                                           // beam
  if (line(X, Y, headX + 0.012 * sin, headY - 0.05, headX - 0.012 * sin, headY + 0.06) < 0.02) sh = steel;  // horsehead
  if (Math.hypot(X - px, Y - py) < 0.012) sh = 0.1;
  return sh;
};

// A window with a title bar. Returns -1 outside the window, otherwise a brightness.
// kind 0 types code, kind 1 shows moving bars, kind 2 shows a moving wave.
const win = (X: number, Y: number, t: number, cx: number, cy: number, hw: number, hh: number, kind: number) => {
  const edge = box(X, Y, cx, cy, hw, hh, 0.02);
  if (edge >= 0) return -1;
  if (edge > -0.008) return 0.9;
  const lx = X - cx + hw, ly = Y - cy + hh;
  if (ly < 0.06) {
    for (let k = 0; k < 3; k++) if (Math.hypot(lx - 0.04 - k * 0.035, ly - 0.033) < 0.011) return 0.05;
    return 0.6;
  }
  const W = 2 * hw, H = 2 * hh - 0.06, y = ly - 0.06;
  if (kind === 1) {
    const n = Math.max(3, Math.floor(W / 0.06)), i = Math.floor(lx / W * n), f = frac(lx / W * n);
    const level = (H - 0.05) * (0.25 + 0.75 * Math.abs(Math.sin(t * 1.2 + i * 1.9)));
    return f > 0.25 && f < 0.85 && y > H - 0.025 - level && y < H - 0.025 ? 0.9 : 0.02;
  }
  if (kind === 2) {
    const mid = H / 2 + H * 0.3 * Math.sin(lx * 28 - t * 3) * Math.sin(lx * 7 + t);
    return Math.abs(y - mid) < 0.008 ? 1 : frac(y * 12) < 0.08 ? 0.12 : 0.02;
  }
  const rowH = 0.045, rows = Math.floor((H - 0.03) / rowH), perRow = Math.floor((W - 0.07) / 0.03);
  const s = (y - 0.025) / rowH, row = Math.floor(s), fy = frac(s), col = Math.floor((lx - 0.04) / 0.03);
  if (row < 0 || row >= rows || col < 0 || col >= perRow) return 0.02;
  const typed = Math.floor(frac(t / (rows * 1.2)) * rows * perRow * 1.15) - row * perRow;
  const indent = Math.floor(random(row, 1) * 3) * 2;
  const end = Math.min(indent + 4 + Math.floor(random(row, 2) * Math.max(2, perRow - 8)), indent + typed, perRow - 1);
  if (typed >= 0 && typed < perRow && col === Math.max(indent, end) && fy > 0.15 && fy < 0.85 && frac(t * 1.5) < 0.6) return 1;
  if (fy < 0.22 || fy > 0.78 || col < indent || col >= end) return 0.02;
  if (random(col, row + 20) < 0.18) return 0.02;
  return random(Math.floor(col / 3), row) < 0.3 ? 1 : 0.6;
};

// Code falling like rain behind the terminal.
const rain: Scene = (d) => {
  const z = fit(d, 0.7), t = d.t;
  const X = (d.u - 0.5) * d.w / d.h / z - (d.pointer - 0.5) * 0.04, Y = (d.v - 0.5) / z;
  const w = win(X, Y, t, 0, 0, 0.29, 0.27, 0);
  if (w >= 0) return w;
  if (box(X, Y, 0, 0, 0.31, 0.29, 0.03) < 0) return 0.02;          // dark gap around the window
  if (d.x % 2) return 0.03;
  const c = d.x / 2, k = frac(t * (0.12 + 0.2 * random(c, 1)) + random(c, 2) - d.v);
  if (k < 0.015) return 1;
  if (k > 0.4) return 0.04;
  return random(c, Math.floor(d.y / 2) + Math.floor(t * 4)) > 0.35 ? 0.75 * (1 - k / 0.4) : 0.04;
};

// A row of "text": blocks of random length. Returns true where there is ink.
const words = (x: number, seed: number, size: number) => x >= 0 && random(Math.floor(x / size), seed) > 0.22;

// One research paper. Returns -1 outside the sheet.
const sheet = (X: number, Y: number, t: number, seed: number) => {
  const edge = box(X, Y, 0, 0, 0.27, 0.36, 0.008);
  if (edge >= 0) return -1;
  if (edge > -0.007) return 0.9;
  const lx = X + 0.23, ly = Y + 0.32, paper = 0.12;
  if (lx < 0 || lx > 0.46) return paper;
  if (ly > 0 && ly < 0.09) {                                                    // title
    const line = Math.floor(ly / 0.045), fy = frac(ly / 0.045);
    return fy < 0.6 && lx < 0.44 * (0.6 + 0.4 * random(seed, line)) && words(lx, seed * 3 + line, 0.05) ? 1 : paper;
  }
  if (ly > 0.1 && ly < 0.115) return lx < 0.2 + 0.15 * random(seed, 9) ? 0.4 : paper;       // authors
  if (ly > 0.15 && ly < 0.34) {                                                             // abstract
    const line = Math.floor((ly - 0.15) / 0.024), fy = frac((ly - 0.15) / 0.024);
    return fy < 0.5 && lx > 0.03 && lx < 0.43 && words(lx, seed * 11 + line, 0.026) ? 0.5 : paper;
  }
  if (ly > 0.38 && ly < 0.6) {                                                              // figure
    const fx = lx / 0.46, fy = (ly - 0.38) / 0.22;
    if (fx < 0.02 || fy > 0.97) return 0.8;
    if (seed % 2) return frac(fx * 9) > 0.35 && 1 - fy < 0.15 + 0.75 * Math.abs(Math.sin(t * 0.9 + Math.floor(fx * 9) * 1.7 + seed)) ? 0.95 : paper;
    return Math.abs(1 - fy - (0.2 + 0.6 * fx + 0.12 * Math.sin(fx * 14 + t * 2 + seed))) < 0.035 ? 1 : paper;
  }
  return paper;
};

// A stack of research papers. The top one slides away to show the next.
const papers: Scene = (d) => {
  const z = fit(d, 0.7), t = d.t;
  const X = (d.u - 0.5) * d.w / d.h / z - (d.pointer - 0.5) * 0.04, Y = (d.v - 0.5) / z;
  const turn = t / 5, f = frac(turn), seed = Math.floor(turn);
  const slide = f > 0.8 ? ((f - 0.8) / 0.2) ** 2 * 1.1 : 0;
  let s = sheet(X + 0.02, Y + slide + 0.02, t, seed);                 // the paper on top
  if (s >= 0) return s;
  s = sheet(X + 0.02, Y + 0.02, t, seed + 1);                         // the next one, waiting underneath
  if (s >= 0) return s;
  if (box(X, Y, 0, 0, 0.27, 0.36, 0.008) < 0) return box(X, Y, 0, 0, 0.27, 0.36, 0.008) > -0.007 ? 0.9 : 0.2;
  if (box(X, Y, 0.02, 0.02, 0.27, 0.36, 0.008) < 0) return box(X, Y, 0.02, 0.02, 0.27, 0.36, 0.008) > -0.007 ? 0.9 : 0.3;
  return 0.06 + 0.05 * d.v;
};

// The names here are the ones you write in a markdown file's "scene" field.
// terminal, chart, pumpjack and rockies are saved for later: no page uses them yet.
const scenes: Record<string, Scene> = {
  hills,
  rain,
  papers,
  terminal,
  checklist,
  path,
  monas,
  chart,
  pumpjack,
  rockies,
};

// Turns "#ffc799" into [255, 199, 153].
function hexToRgb(value: string) {
  const n = parseInt(value.trim().slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// One Dot object is reused for every dot, so the loop creates no garbage.
const dot: Dot = { x: 0, y: 0, u: 0, v: 0, w: 0, h: 0, t: 0, pointer: 0.5 };
let pointer = 0.5;

function draw(canvas: HTMLCanvasElement, scene: Scene, seconds: number) {
  if (!canvas.clientWidth) return;
  const w = Math.max(8, Math.round(canvas.clientWidth / DOT));
  const h = Math.max(8, Math.round(canvas.clientHeight / DOT));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const context = canvas.getContext("2d");
  if (!context) return;

  const style = getComputedStyle(document.documentElement);
  const ink = hexToRgb(style.getPropertyValue("--accent"));
  const paper = hexToRgb(style.getPropertyValue("--bg"));

  const image = context.createImageData(w, h);
  const pixels = image.data;
  dot.w = w;
  dot.h = h;
  dot.t = seconds;
  dot.pointer = pointer;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      dot.x = x;
      dot.y = y;
      dot.u = x / w;
      dot.v = y / h;
      // The mask: an evenly spread threshold from 0 to 1 for this position.
      const m = 0.7548776662 * x + 0.56984029 * y;
      const threshold = m - Math.floor(m);
      const colour = scene(dot) > threshold ? ink : paper;
      const i = (y * w + x) * 4;
      pixels[i] = colour[0];
      pixels[i + 1] = colour[1];
      pixels[i + 2] = colour[2];
      pixels[i + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
}

let frame = 0;

// Finds the canvas on the current page and starts drawing the scene it names.
export function startScene() {
  cancelAnimationFrame(frame);
  const canvas = document.querySelector<HTMLCanvasElement>("#scene");
  if (!canvas) return;
  const scene = scenes[canvas.dataset.scene ?? ""] ?? hills;

  // Visitors who ask for less motion get one still picture.
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    draw(canvas, scene, 0);
    return;
  }

  let last = 0;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (now - last < FRAME_MS) return;
    last = now;
    draw(canvas, scene, now / 1000);
  };
  frame = requestAnimationFrame(tick);
}

addEventListener("pointermove", (event) => {
  pointer = event.clientX / innerWidth;
});
addEventListener("resize", startScene);
