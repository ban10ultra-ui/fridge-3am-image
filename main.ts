// One Image: The Fridge at 3 A.M. — "The Pickles' Poker Night" (v2)
// Inside the fridge at 3 a.m.: the food runs a secret poker game under a
// hanging lamp, the milk stands guard, and the cake (one slice missing)
// pretends it was never touched. Programmatic PNG, Node stdlib only.
// Renders at 2x, box-downsamples to 1024x1024. Fully deterministic.
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const W = 1024, H = 1024, SS = 2, RW = W * SS, RH = H * SS;
type RGB = [number, number, number];
const buf = new Uint8ClampedArray(RW * RH * 3);

function px(x: number, y: number, c: RGB, a = 1) {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= RW || y >= RH) return;
  const i = (y * RW + x) * 3;
  if (a >= 1) { buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2]; }
  else { buf[i] = buf[i] * (1 - a) + c[0] * a; buf[i + 1] = buf[i + 1] * (1 - a) + c[1] * a; buf[i + 2] = buf[i + 2] * (1 - a) + c[2] * a; }
}
function rect(x: number, y: number, w: number, h: number, c: RGB, a = 1) {
  for (let j = Math.round(y); j < y + h; j++) for (let i = Math.round(x); i < x + w; i++) px(i, j, c, a);
}
function rrect(x: number, y: number, w: number, h: number, r: number, c: RGB, a = 1) {
  for (let j = Math.round(y); j < y + h; j++) for (let i = Math.round(x); i < x + w; i++) {
    const dx = Math.max(x + r - i, 0, i - (x + w - r - 1)), dy = Math.max(y + r - j, 0, j - (y + h - r - 1));
    if (dx * dx + dy * dy <= r * r) px(i, j, c, a);
  }
}
function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB, a = 1) {
  for (let j = Math.floor(cy - ry); j <= cy + ry; j++) for (let i = Math.floor(cx - rx); i <= cx + rx; i++) {
    const d = ((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2; if (d <= 1) px(i, j, c, a);
  }
}
function circle(cx: number, cy: number, r: number, c: RGB, a = 1) { ellipse(cx, cy, r, r, c, a); }
function poly(pts: [number, number][], c: RGB, a = 1) {
  let mn = Infinity, mx = -Infinity; for (const p of pts) { mn = Math.min(mn, p[1]); mx = Math.max(mx, p[1]); }
  for (let j = Math.floor(mn); j <= mx; j++) {
    const xs: number[] = [];
    for (let k = 0; k < pts.length; k++) {
      const [x1, y1] = pts[k], [x2, y2] = pts[(k + 1) % pts.length];
      if ((y1 <= j && y2 > j) || (y2 <= j && y1 > j)) xs.push(x1 + (j - y1) * (x2 - x1) / (y2 - y1));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let i = Math.ceil(xs[k]); i <= xs[k + 1]; i++) px(i, j, c, a);
  }
}
function line(x1: number, y1: number, x2: number, y2: number, w: number, c: RGB, a = 1) {
  const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
  for (let s = 0; s <= steps; s++) circle(x1 + (x2 - x1) * s / steps, y1 + (y2 - y1) * s / steps, w / 2, c, a);
}
function eye(x: number, y: number, r: number, look = 0) { circle(x, y, r, [255, 255, 255]); circle(x + look * r * 0.42, y, r * 0.5, [20, 20, 30]); }
function smile(x: number, y: number, r: number, c: RGB = [20, 20, 30]) { for (let t = 0.15; t < Math.PI - 0.15; t += 0.04) circle(x + Math.cos(t) * r, y + Math.sin(t) * r * 0.6, SS * 1.7, c); }
function frown(x: number, y: number, r: number, c: RGB = [20, 20, 30]) { for (let t = 0.2; t < Math.PI - 0.2; t += 0.04) circle(x + Math.cos(t) * r, y - Math.sin(t) * r * 0.6, SS * 1.7, c); }
const S = (v: number) => v * SS;

// ---------- palette ----------
const WALL: RGB = [40, 54, 86], WALLD: RGB = [20, 28, 52], SHELF: RGB = [155, 185, 210], SHELFD: RGB = [92, 118, 142];
const GLOW: RGB = [255, 226, 155], INK: RGB = [18, 22, 36];

// ---------- background: fridge interior ----------
for (let j = 0; j < RH; j++) for (let i = 0; i < RW; i++) {
  const dx = (i / SS - 512) / 560, dy = (j / SS - 120) / 540, d = Math.min(1, Math.sqrt(dx * dx + dy * dy));
  const t = d * d;
  px(i, j, [WALL[0] * (1 - t) + WALLD[0] * t + 62 * (1 - t) * (1 - t), WALL[1] * (1 - t) + WALLD[1] * t + 50 * (1 - t) * (1 - t), WALL[2] * (1 - t) + WALLD[2] * t + 18 * (1 - t) * (1 - t)]);
}
rect(0, 0, RW, S(26), [12, 16, 30]); rect(0, RH - S(26), RW, S(26), [12, 16, 30]);
rect(0, 0, S(26), RH, [12, 16, 30]); rect(RW - S(26), 0, S(26), RH, [12, 16, 30]);
rect(S(26), S(26), RW - S(52), S(6), [72, 92, 122]); rect(S(26), RH - S(32), RW - S(52), S(6), [72, 92, 122]);

// bulb glow (top centre)
for (let r = S(320); r > 0; r -= S(6)) circle(S(512), S(76), r, GLOW, 0.035);
rrect(S(472), S(36), S(80), S(26), S(10), [90, 100, 120]);
circle(S(512), S(84), S(30), [255, 246, 200]); circle(S(512), S(84), S(17), [255, 255, 245]);

// clock showing 3:00 (top right)
circle(S(896), S(116), S(56), INK); circle(S(896), S(116), S(50), [238, 243, 250]);
for (let a = 0; a < 12; a++) { const t = a * Math.PI / 6; circle(S(896) + Math.cos(t) * S(40), S(116) + Math.sin(t) * S(40), S(3.5), INK); }
line(S(896), S(116), S(896), S(86), S(6), INK);
line(S(896), S(116), S(922), S(116), S(8), [200, 40, 50]);
circle(S(896), S(116), S(5), INK);

// moon window (top left)
rrect(S(68), S(56), S(124), S(100), S(10), [14, 20, 44]);
circle(S(150), S(88), S(20), [242, 242, 212]); circle(S(161), S(81), S(17), [14, 20, 44]);
circle(S(96), S(76), S(3), [255, 255, 255]); circle(S(108), S(122), S(2.5), [255, 255, 255]); circle(S(174), S(130), S(3), [255, 255, 255]);

function shelf(y: number) { rect(S(44), S(y), S(936), S(14), SHELF); rect(S(44), S(y + 14), S(936), S(7), SHELFD); }
function shadow(x: number, y: number, rx: number) { ellipse(S(x), S(y), S(rx), S(10), [10, 14, 28], 0.35); }
shelf(318); shelf(672); shelf(950);

// ================= TOP SHELF: milk standing guard =================
shadow(218, 316, 84);
const mx = 150;
rrect(S(mx - 4), S(192), S(144), S(130), S(10), INK);
poly([[S(mx - 4), S(200)], [S(mx + 40), S(158)], [S(mx + 96), S(158)], [S(mx + 140), S(200)]], INK);
poly([[S(mx), S(196)], [S(mx + 40), S(162)], [S(mx + 96), S(162)], [S(mx + 136), S(196)]], [120, 180, 240]);
rrect(S(mx), S(196), S(136), S(122), S(8), [246, 249, 253]);
rect(S(mx), S(244), S(136), S(30), [70, 140, 220]);
eye(S(mx + 42), S(224), S(11), 1); eye(S(mx + 94), S(224), S(11), 1);
line(S(mx + 27), S(204), S(mx + 57), S(213), S(6), INK); line(S(mx + 109), S(204), S(mx + 79), S(213), S(6), INK);
line(S(mx + 54), S(292), S(mx + 82), S(292), S(6), INK); // flat, unimpressed mouth
// guard cap
poly([[S(mx + 34), S(162)], [S(mx + 102), S(162)], [S(mx + 94), S(140)], [S(mx + 42), S(140)]], [40, 70, 140]);
// crossed arms (blue sleeves so they read against the white carton) + flashlight
line(S(mx + 8), S(270), S(mx + 92), S(298), S(16), INK); line(S(mx + 8), S(270), S(mx + 92), S(298), S(10), [70, 140, 220]);
line(S(mx + 128), S(270), S(mx + 44), S(298), S(16), INK); line(S(mx + 128), S(270), S(mx + 44), S(298), S(10), [70, 140, 220]);
poly([[S(mx + 140), S(258)], [S(mx + 306), S(222)], [S(mx + 306), S(296)]], GLOW, 0.16);
rrect(S(mx + 130), S(252), S(28), S(17), S(4), [230, 60, 60]);

// jam jar caught in the beam, hands up
shadow(472, 316, 52);
rrect(S(428), S(230), S(92), S(90), S(10), INK); rrect(S(432), S(234), S(84), S(82), S(9), [195, 42, 72]);
rect(S(426), S(214), S(96), S(22), [240, 190, 60]);
eye(S(458), S(268), S(9), -1); eye(S(488), S(268), S(9), -1);
circle(S(473), S(290), S(6), INK); // "oops" mouth
line(S(434), S(258), S(402), S(226), S(9), [195, 42, 72]); line(S(512), S(258), S(544), S(226), S(9), [195, 42, 72]); // hands up!

// sleeping yogurt
shadow(720, 316, 62);
rrect(S(662), S(236), S(116), S(84), S(10), INK); rrect(S(666), S(240), S(108), S(76), S(9), [250, 202, 222]);
rect(S(666), S(240), S(108), S(18), [230, 90, 140]);
line(S(690), S(282), S(706), S(282), S(4), INK); line(S(734), S(282), S(750), S(282), S(4), INK);
smile(S(720), S(290), S(12));
for (const [zx, zy, zs] of [[792, 232, 13], [818, 206, 17], [848, 176, 21]] as const) {
  line(S(zx), S(zy), S(zx + zs), S(zy), S(5), [185, 212, 255]); line(S(zx + zs), S(zy), S(zx), S(zy + zs), S(5), [185, 212, 255]); line(S(zx), S(zy + zs), S(zx + zs), S(zy + zs), S(5), [185, 212, 255]);
}

// ================= MIDDLE: the pickles' poker game =================
// hanging poker lamp (raised clear of the egg's head)
line(S(512), S(338), S(512), S(352), S(6), [30, 36, 52]);
poly([[S(440), S(390)], [S(512), S(348)], [S(584), S(390)]], [28, 110, 70]);
ellipse(S(512), S(390), S(72), S(12), [20, 80, 50]);
circle(S(512), S(396), S(9), [255, 246, 200]);
poly([[S(452), S(396)], [S(572), S(396)], [S(710), S(600)], [S(314), S(600)]], GLOW, 0.10); // light cone

// table
rect(S(352), S(592), S(26), S(74), [58, 40, 24]); rect(S(646), S(592), S(26), S(74), [58, 40, 24]);
ellipse(S(512), S(582), S(282), S(72), [24, 84, 46]);
ellipse(S(512), S(570), S(282), S(72), [40, 138, 74]);
ellipse(S(512), S(570), S(252), S(60), [54, 164, 92]);

function card(x: number, y: number, rot: number, red: boolean) {
  const c = Math.cos(rot), s = Math.sin(rot), w = 19, h = 27;
  const pts: [number, number][] = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([a, b]) => [S(x + a * c - b * s), S(y + a * s + b * c)] as [number, number]);
  poly(pts, INK);
  const pts2: [number, number][] = [[-w + 3, -h + 3], [w - 3, -h + 3], [w - 3, h - 3], [-w + 3, h - 3]].map(([a, b]) => [S(x + a * c - b * s), S(y + a * s + b * c)] as [number, number]);
  poly(pts2, [252, 252, 250]);
  const col: RGB = red ? [212, 40, 52] : INK;
  if (red) { circle(S(x - 5), S(y - 3), S(5), col); circle(S(x + 5), S(y - 3), S(5), col); poly([[S(x - 9), S(y)], [S(x + 9), S(y)], [S(x), S(y + 11)]], col); } // heart
  else { circle(S(x - 5), S(y + 4), S(5), col); circle(S(x + 5), S(y + 4), S(5), col); poly([[S(x - 9), S(y + 1)], [S(x + 9), S(y + 1)], [S(x), S(y - 10)]], col); } // spade
}
function chips(x: number, y: number, n: number, c: RGB) {
  for (let k = 0; k < n; k++) { ellipse(S(x), S(y - k * 7), S(19), S(7), INK); ellipse(S(x), S(y - k * 7), S(16), S(5.5), c); }
}

// --- back-centre: egg, winning big (yolk belly, smug grin, shades) ---
shadow(512, 538, 60);
ellipse(S(512), S(480), S(60), S(72), INK); ellipse(S(512), S(480), S(55), S(67), [252, 250, 244]);
ellipse(S(512), S(514), S(27), S(23), [250, 180, 40]); // yolk belly
smile(S(512), S(466), S(16));
// sunglasses = the winner
rrect(S(472), S(440), S(34), S(20), S(7), INK); rrect(S(518), S(440), S(34), S(20), S(7), INK);
line(S(506), S(448), S(518), S(448), S(5), INK);
line(S(462), S(516), S(416), S(548), S(12), [252, 250, 244]); line(S(562), S(516), S(608), S(548), S(12), [252, 250, 244]);
card(424, 552, -0.25, true); card(600, 552, 0.25, false);
chips(478, 600, 6, [222, 60, 60]); chips(512, 606, 7, [60, 100, 222]); chips(546, 600, 5, [250, 200, 60]);

// --- left: pickle jar, cheerful ---
shadow(172, 604, 62);
rrect(S(116), S(448), S(116), S(156), S(14), INK); rrect(S(120), S(452), S(108), S(148), S(13), [126, 196, 116]);
rect(S(110), S(426), S(128), S(28), [202, 172, 62]);
ellipse(S(150), S(512), S(15), S(32), [72, 152, 72]); ellipse(S(196), S(522), S(15), S(28), [72, 152, 72]);
eye(S(152), S(478), S(10), 1); eye(S(196), S(478), S(10), 1); smile(S(174), S(500), S(14));
line(S(226), S(530), S(298), S(552), S(12), [126, 196, 116]);
card(306, 560, -0.3, false); card(338, 568, 0.12, true); chips(272, 602, 3, [222, 60, 60]);

// --- right: cheese wedge, losing and sweating ---
shadow(862, 604, 66);
poly([[S(792), S(602)], [S(938), S(602)], [S(938), S(458)]], INK);
poly([[S(798), S(596)], [S(932), S(596)], [S(932), S(466)]], [250, 202, 62]);
circle(S(900), S(548), S(13), [226, 166, 42]); circle(S(872), S(572), S(9), [226, 166, 42]); circle(S(914), S(508), S(10), [226, 166, 42]);
eye(S(864), S(522), S(10), -1); eye(S(902), S(522), S(10), -1); frown(S(883), S(562), S(12));
circle(S(842), S(494), S(6), [140, 202, 255]); circle(S(830), S(512), S(4.5), [140, 202, 255]);
line(S(812), S(548), S(736), S(552), S(12), [250, 202, 62]);
card(726, 562, 0.3, true); card(694, 556, -0.12, false); chips(758, 604, 1, [60, 100, 222]);

// --- front: ketchup-bottle dealer, back to us, dealing ---
rrect(S(484), S(612), S(56), S(60), S(12), INK); rrect(S(488), S(616), S(48), S(52), S(10), [212, 45, 45]);
poly([[S(498), S(616)], [S(512), S(588)], [S(526), S(616)]], [212, 45, 45]);
rect(S(503), S(576), S(18), S(14), [246, 246, 246]);
rect(S(488), S(636), S(48), S(18), [246, 246, 246]); circle(S(512), S(645), S(6), [212, 45, 45]); // label
line(S(490), S(626), S(440), S(606), S(11), [212, 45, 45]); line(S(534), S(626), S(584), S(606), S(11), [212, 45, 45]);
card(432, 602, -0.5, false);
// pot: green pickle-chip pile in the middle
chips(512, 566, 3, [84, 196, 96]); card(512, 542, 0.05, true);

// ================= BOTTOM: cake pretending it was never touched =================
shadow(272, 944, 170);
ellipse(S(272), S(932), S(178), S(24), [222, 230, 240]); ellipse(S(272), S(928), S(150), S(18), [196, 208, 222]);
// cake body (front view cylinder)
rrect(S(140), S(828), S(264), S(104), S(12), INK);
rrect(S(144), S(832), S(256), S(96), S(11), [128, 74, 42]);
rect(S(144), S(876), S(256), S(16), [250, 190, 205]); // icing layer line
ellipse(S(272), S(832), S(128), S(22), [250, 190, 205]); // icing top
// missing slice: an empty notch cut out of the top-right, pale cut face below it
poly([[S(272), S(832)], [S(396), S(822)], [S(396), S(856)]], [22, 30, 54]); // the gap where the slice was (matches the dark behind)
poly([[S(324), S(850)], [S(400), S(870)], [S(400), S(928)], [S(324), S(928)]], [252, 232, 196]); // cut face
rect(S(324), S(880), S(76), S(15), [250, 190, 205]);
line(S(272), S(832), S(324), S(850), S(5), [90, 50, 28]); line(S(324), S(850), S(324), S(928), S(5), [90, 50, 28]);
// cherry + innocent halo
circle(S(232), S(812), S(16), [212, 40, 60]); line(S(232), S(798), S(244), S(784), S(4), [60, 140, 60]);
ellipse(S(232), S(772), S(42), S(11), [255, 226, 120]); ellipse(S(232), S(772), S(30), S(6), [40, 54, 86]);
// face looking away from the missing slice
eye(S(196), S(866), S(10), -1); eye(S(234), S(866), S(10), -1); smile(S(215), S(882), S(11));
// crumbs + guilty fork
circle(S(428), S(936), S(6), [182, 122, 72]); circle(S(456), S(928), S(5), [182, 122, 72]); circle(S(482), S(940), S(6), [182, 122, 72]);
line(S(514), S(904), S(574), S(944), S(6), [204, 214, 224]);
for (let k = 0; k < 4; k++) line(S(504 + k * 7), S(890), S(513 + k * 7), S(907), S(3.5), [204, 214, 224]);
circle(S(532), S(920), S(7), [250, 190, 205]);

// leftover container pointing at the cake (the witness)
shadow(728, 944, 100);
rrect(S(638), S(824), S(188), S(118), S(12), INK); rrect(S(642), S(828), S(180), S(110), S(11), [182, 222, 237]);
rect(S(634), S(806), S(196), S(24), [90, 150, 190]);
eye(S(702), S(868), S(10), -1); eye(S(750), S(868), S(10), -1);
circle(S(726), S(890), S(6), INK); // shocked "o"
line(S(646), S(886), S(578), S(912), S(14), INK); line(S(646), S(886), S(578), S(912), S(9), [182, 222, 237]);

// warm spill + vignette
for (let r = S(430); r > 0; r -= S(8)) ellipse(S(512), S(545), r, r * 0.55, GLOW, 0.016);
for (let j = 0; j < RH; j++) for (let i = 0; i < RW; i++) {
  const dx = (i / SS - 512) / 650, dy = (j / SS - 512) / 650, d = dx * dx + dy * dy;
  if (d > 0.55) px(i, j, [6, 8, 18], Math.min(0.5, (d - 0.55) * 0.55));
}

// ---------- downsample ----------
const out = new Uint8ClampedArray(W * H * 3);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  let r = 0, g = 0, b = 0;
  for (let dj = 0; dj < SS; dj++) for (let di = 0; di < SS; di++) { const k = ((j * SS + dj) * RW + i * SS + di) * 3; r += buf[k]; g += buf[k + 1]; b += buf[k + 2]; }
  const o = (j * W + i) * 3, n = SS * SS; out[o] = r / n; out[o + 1] = g / n; out[o + 2] = b / n;
}

// ---------- PNG encode ----------
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcTable[n] = c; }
function crc32(b: Uint8Array): number { let c = -1; for (let i = 0; i < b.length; i++) c = (c >>> 8) ^ crcTable[(c ^ b[i]) & 0xff]; return (c ^ -1) >>> 0; }
function chunk(type: string, data: Uint8Array): Uint8Array {
  const len = new Uint8Array(4); new DataView(len.buffer).setUint32(0, data.length);
  const td = new Uint8Array(4 + data.length); td.set(new TextEncoder().encode(type)); td.set(data, 4);
  const crc = new Uint8Array(4); new DataView(crc.buffer).setUint32(0, crc32(td));
  const r = new Uint8Array(12 + data.length); r.set(len); r.set(td, 4); r.set(crc, 8 + data.length); return r;
}
const ihdr = new Uint8Array(13); const dv = new DataView(ihdr.buffer);
dv.setUint32(0, W); dv.setUint32(4, H); ihdr[8] = 8; ihdr[9] = 2;
const raw = new Uint8Array(H * (1 + W * 3));
for (let j = 0; j < H; j++) { raw[j * (1 + W * 3)] = 0; raw.set(out.subarray(j * W * 3, (j + 1) * W * 3), j * (1 + W * 3) + 1); }
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", new Uint8Array(0))]);

let dest = "/output/entry.png";
try { mkdirSync(dirname(dest), { recursive: true }); writeFileSync(dest, png); }
catch { dest = "output/entry.png"; mkdirSync(dirname(dest), { recursive: true }); writeFileSync(dest, png); }
console.log(`wrote ${dest} ${png.length} bytes ${W}x${H}`);
