// 絵を かく きほんの 道具と、入れもの、空、地面、かざりの 絵
const INK = '#3b3430', TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => { t = lim(t); return t * t * (3 - 2 * t); }, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
let g;                                     // いま かいている canvas
const paint = (c, line) => { if (c) { g.fillStyle = c; g.fill(); } if (line) g.stroke(); };
const oval = (x, y, a, b, c, line = 1, r = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, TAU); paint(c, line); };
const box = (x, y, w, h, r, c, line = 1) => { g.beginPath(); g.roundRect(x, y, Math.max(0, w), Math.max(0, h), r); paint(c, line); };
const poly = (c, line, ...p) => { g.beginPath(); p.forEach(q => g.lineTo(q[0], q[1])); g.closePath(); paint(c, line); };
const path = (d, c, line = 1) => { const p = new Path2D(d); if (c) { g.fillStyle = c; g.fill(p); } if (line) g.stroke(p); };
const wire = (c, w, ...p) => { g.save(); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); p.forEach(q => g.lineTo(q[0], q[1])); g.stroke(); g.restore(); };
const at = (x, y, f, r = 0, sx = 1, sy = sx) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(sx, sy); f(); g.restore(); };
const star = (x, y, r, c, n = 5, k = .45, a = 0, line = 0) => poly(c, line, ...Array.from({ length: n * 2 }, (_, i) => { const q = i % 2 ? r * k : r, b = a - Math.PI / 2 + i * Math.PI / n; return [x + cos(b) * q, y + sin(b) * q]; }));
const WOOD = '#c99257', WOOD2 = '#a87340', IRON = '#8d9aa3', IRON2 = '#66747e', RED = '#cf4a34', BLUE = '#2f5c86', GOLD = '#e0a92e', MOSS = '#7da044', MOSS2 = '#5a7d34', SOIL = '#6d4a35', GLASS = 'rgba(190,228,232,.42)';

function mossy(x, y, r, c = MOSS) { g.beginPath(); for (let i = 0; i <= 10; i++) { const a = Math.PI + i * Math.PI / 10, q = r * (i % 2 ? 1.06 : .94); g.lineTo(x + cos(a) * q, y + sin(a) * q * .75); } g.closePath(); paint(c, 1); g.save(); g.lineWidth = 3; g.strokeStyle = MOSS2; for (const [a, b] of [[-.4, -.3], [.1, -.5], [.4, -.2]]) { g.beginPath(); g.moveTo(x + a * r, y + b * r); g.lineTo(x + a * r + 4, y + b * r - 7); g.stroke(); } g.restore(); }
function rock(x, y, r, c = '#9aa09a') { poly(c, 1, [x - r, y], [x - r * .8, y - r * .6], [x - r * .1, y - r * .95], [x + r * .7, y - r * .65], [x + r, y]); }
function grass(x, y, h, c = MOSS, t = 0) { g.save(); g.lineCap = 'round'; for (const k of [-1, 0, 1]) for (const [col, w] of [[INK, 11], [c, 6]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x + k * 5, y); g.quadraticCurveTo(x + k * 7, y - h * .6, x + k * 15 + sin(t * 1.6 + k) * 5, y - h * (1 - Math.abs(k) * .25)); g.stroke(); } g.restore(); }

// ---- 小さい 生きもの ----
function fish(x, y, s, c, d = 1, t = 0) { at(x, y, () => { const w = sin(t * 9) * 4; poly(c, 1, [-12, 0], [-27, -11 + w], [-22, 0], [-27, 11 + w]); oval(0, 0, 17, 10, c); oval(8, -2, 2.6, 2.6, INK, 0); }, 0, s * d, s); }
function bubbles(x, y, h, t, n = 4) { g.save(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; for (let i = 0; i < n; i++) { const k = (t * .35 + i / n) % 1; g.beginPath(); g.arc(x + sin(k * 9 + i) * 5, y - h * k, 2 + i % 3 * 1.6, 0, TAU); g.stroke(); } g.restore(); }
function jelly(x, y, s, c, t) { at(x, y + sin(t * 1.5) * 7, () => { g.save(); g.lineWidth = 4; g.strokeStyle = c; for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(i * 7, 0); for (let k = 1; k < 5; k++) g.lineTo(i * 7 + sin(t * 3 + k + i) * 4, k * 9); g.stroke(); } g.restore(); const q = 1 + sin(t * 3) * .07; g.beginPath(); g.ellipse(0, 0, 22 * q, 24 / q, 0, Math.PI, TAU); g.closePath(); paint(c, 1); oval(-7, -8, 2.4, 3, INK, 0); oval(7, -8, 2.4, 3, INK, 0); }, 0, s); }
function fern(x, y, s, c, t) { at(x, y, () => { for (const a of [-1, -.5, 0, .5, 1]) at(0, 0, () => { wire(MOSS2, 4, [0, 0], [0, -44]); for (let i = 1; i < 5; i++) for (const d of [-1, 1]) oval(d * 6, -i * 10, 7, 3.4, c, 0, d * -.5); }, a + sin(t + a) * .05); }, 0, s); }
const kinoko = (x, y, s, c) => at(x, y, () => { box(-7, -26, 14, 28, 6, '#f6eedb'); path('M-24-22Q-22-50 0-50T24-22Q0-14-24-22Z', c); oval(-9, -34, 4, 4, '#fff', 0); oval(8, -38, 4, 4, '#fff', 0); oval(12, -26, 3, 3, '#fff', 0); }, 0, s);
const saboten = (x, y, s, c) => at(x, y, () => { box(-9, -52, 18, 54, 9, '#6fa05a'); box(-26, -38, 10, 20, 5, '#6fa05a'); box(16, -44, 10, 22, 5, '#6fa05a'); box(-22, -26, 14, 8, 4, '#6fa05a', 0); box(8, -30, 14, 8, 4, '#6fa05a', 0); star(0, -54, 9, c, 6, .5); }, 0, s);
const screw = (x, y, r, c) => { g.save(); g.lineWidth = 2.5; oval(x, y, r, r, c); oval(x, y, r * .3, r * .3, INK, 0); g.restore(); };

const wheel = x => oval(x, -5, 7, 7, '#4d5960');
// 森の 動物の もと。ear 0 丸い耳、1 とがった耳 / hana 口の まわりの 色 / tail しっぽの 先の 色 / kuma 目の まわりの 色 / kao 顔の 色
function doubutsu(c, t, { ear, hana, tail, kuma, kao, big = 1 }) { at(0, 0, () => { g.lineWidth = 4;
  if (tail) at(-10, -6, () => { path('M2 2Q-28 4-28-16Q-28-30-18-30Q-10-16 4-10Z', c); path('M-28-16Q-28-30-18-30Q-14-24-12-20Q-20-20-28-16Z', tail); }, sin(t * 3) * .12);
  if (ear === 0) for (const d of [-1, 1]) oval(d * 11, -41, 6, 6, c); if (ear === 1) for (const d of [-1, 1]) poly(c, 1, [d * 15, -32], [d * 14, -50], [d * 2, -39]);
  oval(0, -12, 15, 13, c); oval(0, -9, 8, 8, hana, 0); oval(0, -30, 16, 13, c); if (kao) oval(0, -28, 11, 9, kao, 0); oval(0, -25, 8, 6, hana, 0); if (kuma) for (const d of [-1, 1]) oval(d * 7, -31, 5, 5, kuma, 0, d * .5);
  for (const d of [-1, 1]) { if (kuma) oval(d * 6, -31, 2.8, 3, '#fff', 0); if (t % 3.3 < .12) wire(INK, 2, [d * 6 - 2, -31], [d * 6 + 2, -31]); else oval(d * 6, -31, 2.1, 2.8, INK, 0); } oval(0, -27, 3, 2.2, INK, 0); }, 0, big); }

/* かざり。下の まん中が 0,0、高さは だいたい 45。draw(c, t) の c は 色。
   c0 = さいしょの 色（ある ものは、色を かえられる） / up = 地面から どのくらい うかせて おくか
   run = 道路や 線路に のせると 走る / swim = 左右に およぐ / s = さいしょの 大きさ */
const THINGS = {
  kusa: { name: '草', c0: '#7da044', draw(c, t) { grass(0, 0, 40, c, t); } },
  shida: { name: 'シダ', c0: '#9cc257', draw(c, t) { fern(0, 0, .85, c, t); } },
  koke: { name: 'コケ', c0: '#7da044', draw(c) { mossy(0, 0, 20, c); } },
  ishi: { name: '石', c0: '#9aa09a', draw(c) { rock(0, 0, 20, c); } },
  hana: { name: '花', c0: '#f3a5b5', draw(c, t) { at(0, 0, () => { wire(INK, 8, [0, 0], [0, -26]); wire(MOSS2, 4, [0, 0], [0, -26]); g.lineWidth = 3; oval(8, -10, 8, 4, MOSS, 1, -.5); for (let i = 0; i < 6; i++) oval(cos(i * TAU / 6) * 9, -34 + sin(i * TAU / 6) * 9, 7, 7, c); oval(0, -34, 6, 6, '#f5cf45'); }, sin(t * 1.5) * .06); } },
  kinoko: { name: 'きのこ', c0: '#cf4a34', draw(c) { kinoko(0, 0, .95, c); } },
  saboten: { name: 'サボテン', c0: '#cf4a34', draw(c) { saboten(0, 0, .85, c); } },
  yashi: { name: 'ヤシの木', c0: '#6fa84e', draw(c, t) { path('M-5 2Q-8-26 2-46L10-45Q3-24 6 2Z', WOOD); g.lineWidth = 3; for (const a of [-2.7, -2, -1.1, -.3, .35]) at(6, -46, () => path('M0 0Q14-10 27 4Q14 0 0 0Z', c), a + sin(t) * .05); } },
  ki: { name: '桜の木', c0: '#f2a9b8', draw(c) { wire(INK, 12, [0, 0], [-3, -20], [5, -34]); wire(WOOD2, 6, [0, 0], [-3, -20], [5, -34]); for (const [x, y, r] of [[-13, -34, 14], [16, -38, 14], [2, -50, 15]]) oval(x, y, r, r * .85, c); } },
  kaeru: { name: 'カエル', c0: '#8fb84c', draw(c) { g.lineWidth = 4; oval(-13, -6, 8, 6, c); oval(13, -6, 8, 6, c); oval(0, -14, 17, 14, c); oval(-8, -28, 7, 7, '#fff'); oval(8, -28, 7, 7, '#fff'); oval(-8, -28, 3, 3, INK, 0); oval(8, -28, 3, 3, INK, 0); g.beginPath(); g.arc(0, -16, 7, .3, 2.8); g.stroke(); } },
  penguin: { name: 'ペンギン', c0: '#3a4656', draw(c, t) { at(0, 0, () => { g.lineWidth = 4; oval(0, -22, 17, 21, c); oval(2, -18, 11, 15, '#fff', 0); oval(-3, -30, 2.4, 3, INK, 0); oval(7, -30, 2.4, 3, INK, 0); poly('#f0a02e', 0, [-2, -26], [9, -26], [4, -20]); box(-13, -3, 12, 6, 3, '#f0a02e', 0); box(3, -3, 12, 6, 3, '#f0a02e', 0); }, sin(t * 3) * .08); } },
  kyoryu: { name: '恐竜', c0: '#6fa8a0', draw(c, t) { g.lineWidth = 4; const q = sin(t) * 2; path('M-15-11Q-30-9-38-20Q-34-1-14 0Z', c); box(-15, -8, 9, 10, 3, c); box(6, -8, 9, 10, 3, c); path(`M10-18Q16-36 ${14 + q}-52L${26 + q}-52Q28-28 18-8Z`, c); oval(0, -14, 20, 13, c); oval(24 + q, -54, 11, 8, c); oval(27 + q, -56, 2.2, 2.6, INK, 0); } },
  katatsumuri: { name: 'カタツムリ', c0: '#b9764a', draw(c) { g.lineWidth = 4; box(-18, -9, 40, 10, 5, '#e6c08b'); wire(INK, 3.5, [18, -8], [25, -21]); wire(INK, 3.5, [14, -8], [16, -21]); oval(-3, -18, 14, 14, c); g.lineWidth = 3; g.beginPath(); g.arc(-3, -18, 6, 0, 4.6); g.stroke(); } },
  kani: { name: 'カニ', c0: '#e0603c', draw(c) { g.lineWidth = 4; for (const s of [-1, 1]) { wire(INK, 4, [s * 10, -6], [s * 20, 1]); wire(INK, 4, [s * 12, -10], [s * 23, -7]); oval(s * 21, -21, 8, 7, c); } oval(0, -12, 17, 11, c); oval(-5, -16, 2.4, 3, INK, 0); oval(5, -16, 2.4, 3, INK, 0); } },
  sakana: { name: '魚', c0: '#f0953a', up: 45, swim: 1, draw(c, t) { g.lineWidth = 4; fish(5, -12, 1.1, c, 1, t); } },
  kame: { name: 'カメ', c0: '#5f8a4a', up: 30, swim: 1, draw(c, t) { g.lineWidth = 4; oval(-14, -5, 8, 4, '#a5c468', 1, .5 + sin(t * 3) * .3); oval(12, -4, 8, 4, '#a5c468', 1, -.5); oval(24, -14, 9, 8, '#a5c468'); oval(0, -14, 20, 13, c); star(0, -14, 8, '#d9e6a0', 6, .6); oval(27, -16, 2, 2.4, INK, 0); } },
  kurage: { name: 'クラゲ', c0: '#c9b9f3', up: 50, draw(c, t) { jelly(0, -22, .8, c, t); } },
  same: { name: 'サメ', c0: '#7f9fb5', up: 40, swim: 1, draw(c, t) { g.lineWidth = 4; const w = sin(t * 6) * 3; path(`M-24-14L-40${-26 + w}L-36-13L-40${w}L-22-9Z`, c); poly(c, 1, [-8, -22], [0, -38], [8, -21]); path('M-26-13Q-6-32 34-15Q20 2 0 1Q-16 0-26-13Z', c); path('M-12-5Q10-2 27-10Q14 0 0-1Z', '#fff', 0); oval(20, -17, 2.4, 3, INK, 0); } },
  uchu: { name: '宇宙人', c0: '#9fd46a', draw(c, t) { at(0, sin(t * 2) * 2, () => { g.lineWidth = 4; box(-8, -14, 16, 16, 6, c); oval(0, -26, 15, 14, c); oval(-6, -27, 3.4, 5, INK, 0, .3); oval(6, -27, 3.4, 5, INK, 0, -.3); wire(INK, 3.5, [0, -40], [0, -48]); oval(0, -49, 4, 4, GOLD); }); } },
  rocket: { name: 'ロケット', c0: '#cf4a34', draw(c) { g.lineWidth = 4; poly(c, 1, [-9, -18], [-20, 0], [-7, -3]); poly(c, 1, [9, -18], [20, 0], [7, -3]); path('M-11-2Q-17-32 0-54Q17-32 11-2Z', '#f6f3ea'); oval(0, -28, 6, 6, '#7fc4d6'); } },
  fune: { name: '船', c0: '#cf4a34', up: 30, draw(c, t) { at(0, 0, () => { g.lineWidth = 4; wire(INK, 5, [0, -10], [0, -46]); poly(c, 1, [4, -46], [4, -16], [26, -16]); path('M-26-12L28-12L18 2L-16 2Z', WOOD2); }, sin(t * 1.4) * .07); } },
  kazan: { name: '火山', c0: '#7b5a50', draw(c, t) { g.lineWidth = 4; poly(c, 1, [-34, 0], [-10, -44], [10, -44], [34, 0]); path(`M-10-44L10-44L7-30Q6-22 8-${20 - sin(t * 2) * 3}Q2-18 0-28Q-4-14-8-28Z`, '#ff7a2f'); oval(0, -44, 10, 3.4, '#ffd04a'); } },
  torii: { name: '鳥居', c0: '#cf4a34', draw(c) { g.lineWidth = 4; for (const x of [-20, 13]) box(x, -40, 7, 42, 1, c); box(-24, -34, 48, 6, 1, c); path('M-33-52Q0-44 33-52L30-42Q0-37-30-42Z', c); } },
  ie: { name: '家', c0: '#2f93a8', draw(c) { g.lineWidth = 4; box(-19, -26, 38, 27, 2, '#f6eedb'); poly(c, 1, [-27, -24], [0, -48], [27, -24]); box(-5, -15, 11, 16, 1, WOOD2); oval(12, -14, 3.5, 3.5, '#ffd04a', 0); } },
  andon: { name: 'あんどん', k: 0.32, draw(_, t) { const v = 0, h = 0, COL = [['#cf4a34', '#f0b429']]; box(-44, -10, 88, 10, 3, '#4d5960'); g.save(); g.shadowColor = '#ffb347'; g.shadowBlur = 22 + h * 40 + sin(t * 3) * 4; box(-40, -128, 80, 118, 4, '#ffe6ae'); g.restore(); for (const y of [-98, -42]) for (const x of [-18, 18]) { for (let k = 0; k < 5; k++) oval(x + cos(k * TAU / 5) * 8, y + sin(k * TAU / 5) * 8, 6, 5, COL[v][0], 0); oval(x, y, 4, 4, GOLD, 0); } for (const x of [-42, 0, 42]) wire('#4d5960', 7, [x, -128], [x, -8]); wire('#4d5960', 7, [-42, -70], [42, -70]); box(-52, -138, 104, 13, 4, '#4d5960'); g.save(); g.lineWidth = 7; g.strokeStyle = '#4d5960'; g.beginPath(); g.arc(0, -138, 19, Math.PI, TAU); g.stroke(); g.restore(); } },
  tetsu: { name: '鉄の恐竜', k: 0.42, draw(_, t) { const v = 0, h = 0, COL = [['#cf4a34', '#f0b429']]; const c = ['#6c97a8', '#c9734a', '#7f9c5a'][v], c2 = '#dfe6e8'; path('M-30-50Q-70-46-88-84Q-60-70-32-84Z', c); box(-26, -30, 24, 30, 5, c); box(12, -30, 24, 30, 5, c); box(-32, -10, 34, 12, 5, '#59656d'); box(8, -10, 34, 12, 5, '#59656d'); for (let i = 0; i < 4; i++) poly(GOLD, 1, [-34 + i * 18, -84 - i * 5], [-28 + i * 18, -104 - i * 6], [-16 + i * 18, -88 - i * 5]); box(-38, -90, 82, 66, 24, c); oval(6, -46, 24, 16, c2); at(38, -96, () => { box(-10, -22 + h * -4, 62, 28, 9, c); at(-2, 4, () => box(0, 0, 50, 14, 6, c), h * .5); for (let i = 0; i < 4; i++) poly('#fff', 0, [14 + i * 9, 4], [23 + i * 9, 4], [18 + i * 9, 13]); oval(14, -15, 7, 7, '#fff'); oval(16, -15, 3, 3, INK, 0); }, -.08 - h * .25); box(40, -66, 22, 9, 4, c); for (const [x, y] of [[-24, -74], [-24, -40], [32, -74], [-14, -20], [24, -20]]) screw(x, y, 6, '+', .4); } },
  kibori: { name: '木のクマ', k: 0.34, draw(_, t) { const v = 0, h = 0, COL = [['#cf4a34', '#f0b429']]; const c = ['#a86a3c', '#6f4a34', '#cf9a5c'][v], l = '#e6c08b'; box(-64, -14, 128, 14, 5, '#7b4f30'); oval(-34, -20, 20, 13, c); oval(34, -20, 20, 13, c); oval(0, -48, 44, 38, c); oval(0, -42, 26, 24, l, 0); oval(-28, -122 - h * 4, 13, 13, c); oval(28, -122 - h * 4, 13, 13, c); oval(0, -96 - h * 4, 41, 35, c); oval(0, -84 - h * 4, 19, 14, l); oval(-16, -104 - h * 4, 4, 5, INK, 0); oval(16, -104 - h * 4, 4, 5, INK, 0); oval(0, -90 - h * 4, 7, 5, INK, 0); at(6, -54, () => { fish(0, 0, 1.15, '#8fb3bd', 1, t * (1 + h * 3)); }, -.5); oval(-24, -50, 14, 10, c); oval(28, -58, 14, 10, c); g.save(); g.lineWidth = 2.5; g.strokeStyle = 'rgba(40,20,10,.4)'; for (const [x, y] of [[-34, -70], [34, -34], [-30, -30], [-8, -122], [12, -120]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y + 8); g.stroke(); } g.restore(); } },
  hoshi: { name: '星', c0: '#f5cf45', up: 85, draw(c) { g.lineWidth = 4; star(0, -22, 22, c, 5, .5, 0, 1); oval(-6, -22, 2.2, 3, INK, 0); oval(6, -22, 2.2, 3, INK, 0); } },
  tsuki: { name: '月', c0: '#ffe9a0', up: 90, draw(c) { g.lineWidth = 4; path('M8-44A22 22 0 1 0 20-10A18 18 0 0 1 8-44Z', c); } },
  taiyou: { name: '太陽', c0: '#f0953a', up: 90, draw(c, t) { g.lineWidth = 4; star(0, -22, 26, '#f5cf45', 12, .72, t * .4, 1); oval(0, -22, 15, 15, c); oval(-5, -24, 2, 2.6, INK, 0); oval(5, -24, 2, 2.6, INK, 0); g.beginPath(); g.arc(0, -20, 6, .4, 2.7); g.stroke(); } },
  kumo: { name: '雲', c0: '#fffaf0', up: 90, draw(c, t) { at(sin(t) * 2, 0, () => { g.lineWidth = 4; g.beginPath(); for (const [x, y, r] of [[-16, -14, 11], [0, -22, 15], [17, -14, 11], [2, -11, 12]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.stroke(); g.fillStyle = c; g.fill(); }); } },
  niji: { name: '虹', up: 40, draw() { g.save(); for (const [i, c] of [INK, '#cf4a34', '#f0953a', '#f5cf45', '#7da044', '#2f93a8', '#8a5aa0', INK].entries()) { g.lineWidth = 5; g.lineCap = 'butt'; g.strokeStyle = c; g.beginPath(); g.arc(0, 0, 44 - i * 4, Math.PI, TAU); g.stroke(); } g.restore(); } },
  neko: { name: '猫', c0: '#f0953a', draw(c, t) { g.lineWidth = 4; at(14, -8, () => { wire(INK, 11, [0, 0], [10, -10], [9, -24]); wire(c, 5, [0, 0], [10, -10], [9, -24]); }, sin(t * 3) * .15); oval(0, -12, 16, 13, c); poly(c, 1, [-14, -30], [-13, -47], [-2, -38]); poly(c, 1, [14, -30], [13, -47], [2, -38]); oval(0, -29, 16, 13, c); oval(-6, -30, 2.2, 3, INK, 0); oval(6, -30, 2.2, 3, INK, 0); poly('#e0607a', 0, [-3, -26], [3, -26], [0, -23]); } },
  usagi: { name: 'うさぎ', c0: '#fffaf0', draw(c, t) { const h = Math.abs(sin(t * 3)) * 4; at(0, -h, () => { g.lineWidth = 4; oval(-7, -45, 5, 13, c, 1, -.1); oval(7, -45, 5, 13, c, 1, .15); oval(0, -11, 14, 12, c); oval(0, -27, 14, 12, c); oval(-5, -28, 2.2, 3, INK, 0); oval(5, -28, 2.2, 3, INK, 0); oval(0, -23, 2.4, 2, '#e0607a', 0); }); } },
  obake: { name: 'お化け', c0: '#fffaf0', up: 20, draw(c, t) { at(0, sin(t * 2) * 4, () => { g.lineWidth = 4; path('M-18-4L-18-26A18 18 0 0 1 18-26L18-4L10-10L4-3L-4-10L-10-3Z', c); oval(-6, -28, 3, 4, INK, 0); oval(6, -28, 3, 4, INK, 0); oval(0, -18, 4, 3, '#e0607a', 0); }); } },
  yukidaruma: { name: '雪だるま', c0: '#cf4a34', draw(c) { g.lineWidth = 4; oval(0, -13, 17, 14, '#fff'); oval(0, -34, 12, 11, '#fff'); box(-12, -27, 24, 6, 3, c); poly(c, 1, [-10, -42], [10, -42], [7, -54], [-7, -54]); oval(-4, -35, 2, 2, INK, 0); oval(4, -35, 2, 2, INK, 0); oval(0, -14, 2, 2, INK, 0); } },
  densha: { name: '電車', c0: '#2f93a8', run: 1, s: .75, draw(c, t) { g.lineWidth = 4; for (const x of [-20, -8, 8, 20]) oval(x, -4, 5, 5, '#66747e'); box(-32, -36, 64, 30, 7, c); box(-32, -18, 64, 6, 0, '#fffaf0', 0); g.lineWidth = 3; for (const x of [-26, -10, 6]) box(x, -31, 12, 10, 2, '#fff3b0'); oval(27, -14, 3, 3, '#f5cf45', 0); } },
  kuruma: { name: '車', c0: '#f5cf45', run: 1, s: .75, draw(c) { g.lineWidth = 4; path('M-18-18L-11-34L10-34L20-18Z', '#bfe8f4'); box(-30, -20, 60, 14, 6, c); oval(-16, -5, 7, 7, '#4d5960'); oval(16, -5, 7, 7, '#4d5960'); oval(27, -14, 3, 3, '#fffaf0', 0); } },
  ufo: { name: 'UFO', c0: '#aab7be', up: 75, draw(c, t) { at(sin(t * 1.5) * 4, 0, () => { poly('rgba(255,240,140,.45)', 0, [-10, -14], [10, -14], [20, 14], [-20, 14]); g.lineWidth = 4; oval(0, -28, 14, 13, '#bfe8f4'); oval(0, -19, 30, 9, c); for (let i = -1; i < 2; i++) oval(i * 15, -18, 3, 3, (t * 3 | 0) % 3 === i + 1 ? '#f5cf45' : '#cf4a34', 0); }); } },
  oshiro: { name: 'お城', c0: '#f3a5b5', draw(c) { g.lineWidth = 4; for (const x of [-26, 14]) { box(x, -36, 12, 38, 1, '#fffaf0'); poly(c, 1, [x - 4, -35], [x + 6, -54], [x + 16, -35]); } box(-15, -26, 30, 28, 1, '#fffaf0'); poly(c, 1, [-18, -25], [0, -48], [18, -25]); path('M-6 2L-6-10A6 6 0 0 1 6-10L6 2Z', WOOD2); } },
  takara: { name: '宝箱', c0: '#a87340', draw(c) { g.lineWidth = 4; for (const [x, y] of [[-10, -24], [0, -28], [10, -24]]) oval(x, y, 7, 7, '#f5cf45'); path('M-22-26Q-20-46 0-46T22-26Z', c); box(-22, -20, 44, 21, 3, c); box(-5, -22, 10, 12, 2, GOLD); } },
  // ---- 森の 動物（10種類。うさぎは 上に ある） ----
  kuma: { name: 'クマ', c0: '#8a5636', draw(c, t) { doubutsu(c, t, { ear: 0, hana: '#e6c08b', big: 1.12 }); } },
  kitsune: { name: 'キツネ', c0: '#f0953a', draw(c, t) { doubutsu(c, t, { ear: 1, hana: '#fffaf0', tail: '#fffaf0' }); } },
  tanuki: { name: 'タヌキ', c0: '#a08060', draw(c, t) { doubutsu(c, t, { ear: 0, hana: '#e9dcc0', tail: '#4d3c30', kuma: '#4d3c30' }); } },
  risu: { name: 'リス', c0: '#c9743a', draw(c, t) { g.lineWidth = 4; at(-10, -4, () => path('M4 0Q-26 0-22-26Q-20-48-2-44Q10-40 0-30Q-8-22 6-12Z', c), sin(t * 3) * .06); doubutsu(c, t, { ear: 0, hana: '#fbe3c0', big: .8 }); oval(9, -10, 5, 6, '#8a5636'); } },
  shika: { name: 'シカ', c0: '#c98f56', draw(c, t) { g.lineWidth = 4; for (const x of [-17, -8, 6, 14]) box(x, -14, 6, 15, 2, c); oval(0, -20, 21, 11, c); for (const x of [-10, -2, 6]) oval(x, -24, 2, 2, '#fff', 0); at(16, -24, () => { for (const d of [-1, 1]) for (const w of [[INK, 6], ['#e6c08b', 2.5]]) { wire(...w, [3, -20], [3 + d * 7, -32], [3 + d * 5, -42]); wire(...w, [3 + d * 7, -32], [3 + d * 13, -36]); } path('M-7 4L-3-18L9-18L9 2Z', c); oval(7, -16, 11, 8, c); oval(9, -18, 2.2, 2.8, INK, 0); oval(16, -14, 2.4, 2, INK, 0); }, sin(t * 1.5) * .08); } },
  inoshishi: { name: 'イノシシ', c0: '#7b5a45', draw(c, t) { const h = Math.abs(sin(t * 6)) * 2; g.lineWidth = 4; for (const x of [-18, -8, 4, 12]) box(x, -9, 7, 10, 2, c); at(0, -h, () => { oval(-3, -19, 24, 14, c); for (let i = -2; i < 2; i++) wire('#e6c08b', 2.5, [i * 8 - 2, -27], [i * 8 + 4, -25]); poly(c, 1, [6, -28], [9, -40], [16, -28]); oval(16, -17, 13, 11, c); oval(28, -14, 5, 7, '#f0b7a5'); oval(18, -21, 2.2, 2.8, INK, 0); path('M20-8Q26-6 26-15L21-12Z', '#fff'); }); } },
  harinezumi: { name: 'ハリネズミ', c0: '#7b6250', draw(c, t) { g.lineWidth = 4; for (const x of [-9, 6]) box(x, -5, 7, 6, 2, '#e6c08b'); star(-3, -17, 22, c, 13, .72, 0, 1); oval(14, -11, 12, 9, '#f3dcb5'); oval(26, -10, 3, 3, INK, 0); oval(14, -14, 2.2, 2.8, INK, 0); } },
  fukurou: { name: 'フクロウ', c0: '#a08060', draw(c, t) { g.lineWidth = 4; const b = t % 2.6 < .15; poly(c, 1, [-16, -34], [-15, -48], [-3, -39]); poly(c, 1, [16, -34], [15, -48], [3, -39]); oval(0, -21, 18, 21, c); oval(0, -13, 10, 11, '#f6e3c0', 0); for (const d of [-1, 1]) { oval(d * 7, -28, 8, 8, '#fff'); if (!b) oval(d * 7, -28, 3.6, 3.6, INK, 0); } poly('#f0b429', 0, [-3, -24], [3, -24], [0, -18]); } },
  saru: { name: 'サル', c0: '#9a6a45', draw(c, t) { at(-12, -6, () => { for (const w of [[INK, 9], [c, 4]]) wire(...w, [0, 0], [-10, -6], [-12, -18], [-6, -24]); }, sin(t * 3) * .15); oval(-15, -30, 6, 6, '#f3c9a5'); oval(15, -30, 6, 6, '#f3c9a5'); doubutsu(c, t, { hana: '#f3c9a5', kao: '#f3c9a5' }); } },
  // ---- 森 ----
  momi: { name: 'もみの木', c0: '#4f8a5b', draw(c) { g.lineWidth = 4; box(-5, -10, 10, 12, 1, WOOD2); poly(c, 1, [-22, -8], [0, -34], [22, -8]); poly(c, 1, [-17, -24], [0, -48], [17, -24]); poly(c, 1, [-12, -39], [0, -60], [12, -39]); } },
  ookii: { name: '大きな木', c0: '#6fa84e', s: 1.4, draw(c, t) { g.lineWidth = 4; path('M-7 2Q-3-14-9-28L9-28Q3-14 8 2Z', WOOD2); at(0, -28, () => { g.beginPath(); for (const [x, y, r] of [[-14, -4, 13], [14, -4, 13], [0, -16, 16]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.stroke(); g.fillStyle = c; g.fill(); }, sin(t) * .03); } },
  kirikabu: { name: '切りかぶ', c0: '#a87340', draw(c) { g.lineWidth = 4; path('M-18-20L-22 2L22 2L18-20Z', c); oval(0, -21, 18, 7, '#f0cf9a'); g.lineWidth = 2; oval(0, -21, 9, 3.4, null); } },
  donguri: { name: 'どんぐり', c0: '#c98a45', s: .7, draw(c) { g.lineWidth = 5; path('M-13-26Q-13-4 0 0Q13-4 13-26Z', c); path('M-18-24Q-16-42 0-42T18-24Q0-18-18-24Z', '#7b5a45'); wire(INK, 6, [0, -42], [3, -49]); } },
  // ---- 和風 ----
  ike: { name: '池', c0: '#4fb0cf', s: 1.6, draw(c, t) { g.lineWidth = 4; for (let i = 0; i < 13; i++) { const a = i * TAU / 13; oval(cos(a) * 32, -11 + sin(a) * 10, 6, 4.5, i % 2 ? '#b9b2a5' : '#8f9791'); } oval(0, -11, 30, 9, c); g.save(); g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,255,255,.75)'; const q = t * .5 % 1; g.globalAlpha *= 1 - q; g.beginPath(); g.ellipse(-8, -11, 14 * q + 1, 4 * q + .5, 0, 0, TAU); g.stroke(); g.restore(); g.lineWidth = 2; for (const [i, k] of ['#ee6438', '#fffaf0'].entries()) { const a = t * .7 + i * 3; fish(cos(a) * 17, -11 + sin(a) * 4, .3, k, sin(a) > 0 ? -1 : 1, t); } oval(17, -15, 5, 2.4, '#7da044', 0); } },
  matsu: { name: '松', c0: '#4f8a4a', draw(c) { for (const w of [[INK, 12], [WOOD2, 6]]) wire(...w, [0, 0], [-5, -16], [6, -30], [0, -44]); g.lineWidth = 4; for (const [x, y, r] of [[-17, -24, 15], [20, -32, 15], [-2, -48, 18]]) path(`M${x - r} ${y}Q${x - r} ${y - 14} ${x} ${y - 14}T${x + r} ${y}Q${x} ${y + 5} ${x - r} ${y}Z`, c); } },
  momiji: { name: 'もみじ', c0: '#e0572c', draw(c, t) { THINGS.ki.draw(c); for (let i = 0; i < 3; i++) { const q = (t * .25 + i / 3) % 1; star(-18 + i * 18 + sin(t * 2 + i) * 5, -36 + q * 34, 5, c, 5, .5, t + i); } } },
  take: { name: '竹', c0: '#86a855', draw(c, t) { g.lineWidth = 3.5; for (const [x, h] of [[-12, 46], [0, 58], [12, 40]]) at(x, 0, () => { box(-4, -h, 8, h, 2, c); for (let y = 12; y < h; y += 13) wire(INK, 2.5, [-4, -y], [4, -y]); oval(9, -h + 6, 9, 3, '#a5c468', 1, -.4); }, sin(t + x) * .04); } },
  toro: { name: '石どうろう', c0: '#a9aca6', draw(c, t) { g.lineWidth = 4; box(-14, -6, 28, 8, 2, c); box(-5, -24, 10, 18, 1, c); box(-13, -40, 26, 17, 2, c); box(-7, -37, 14, 11, 2, t % 2 < 1 ? '#ffd04a' : '#ffc02a'); path('M-22-39Q-6-44 0-56Q6-44 22-39Z', c); } },
  hashi: { name: '赤い橋', c0: '#cf4a34', s: 1.3, draw(c) { g.lineWidth = 4; path('M-38 0Q0-32 38 0L30 0Q0-20-30 0Z', c); for (const [x, y] of [[-29, -6], [-12, -14], [6, -14], [23, -6]]) box(x, y - 14, 6, 15, 1, c); for (const w of [[INK, 8], [c, 3.4]]) { g.save(); g.strokeStyle = w[0]; g.lineWidth = w[1]; g.beginPath(); g.moveTo(-34, -17); g.quadraticCurveTo(0, -44, 34, -17); g.stroke(); g.restore(); } } },
  tou: { name: '五重の塔', c0: '#4d5960', s: 1.3, draw(c) { g.lineWidth = 3; for (let i = 0; i < 5; i++) { const w = 17 - i * 2, y = -i * 11; box(-w * .62, y - 9, w * 1.24, 10, 0, i % 2 ? '#fffaf0' : '#e8856a'); path(`M${-w - 5} ${y - 7}Q0 ${y - 13} ${w + 5} ${y - 7}L${w * .6} ${y - 14}L${-w * .6} ${y - 14}Z`, c); } wire(INK, 3, [0, -58], [0, -68]); } },
  shishi: { name: 'ししおどし', c0: '#a9c26a', draw(c, t) { const k = t * .3 % 1, r = k < .8 ? -.3 + k * .15 : mix(-.18, .45, sin((k - .8) / .2 * Math.PI)); g.lineWidth = 4; oval(16, -4, 17, 6, '#6fbccb'); rock(-22, 0, 9); box(-4, -24, 6, 24, 2, '#7b9a4a'); at(-1, -23, () => box(-22, -5, 42, 10, 4, c), r); } },
  koi: { name: 'コイ', c0: '#ee6438', up: 14, swim: 1, draw(c, t) { g.lineWidth = 4; fish(5, -12, 1.1, '#fffaf0', 1, t); oval(9, -15, 7, 5, c, 0); oval(-3, -9, 5, 4, c, 0); oval(14, -14, 2.4, 2.4, INK, 0); } },
  fuji: { name: '富士山', c0: '#5a7fb0', s: 1.6, draw(c) { g.lineWidth = 3; path('M-40 0Q-14-16-9-40L9-40Q14-16 40 0Z', c); path('M-9-40L9-40Q11-30 15-22L8-27L3-19L-3-27L-9-20L-15-22Q-11-30-9-40Z', '#fff'); } },
  noren: { name: 'お茶屋さん', c0: '#2f4f8a', draw(c, t) { g.lineWidth = 4; box(-22, -28, 44, 30, 1, '#e9bd82'); path('M-32-26L-20-46L20-46L32-26Z', '#4d5960'); box(-14, -14, 28, 16, 0, '#5c3526', 0); for (let i = 0; i < 3; i++) box(-15 + i * 10, -24, 10, 11 + sin(t * 2 + i) * 1.5, 0, c); } },
  // ---- 海 ----
  sango: { name: 'サンゴ', c0: '#f08aa0', draw(c) { for (const w of [[INK, 12], [c, 6]]) { wire(...w, [0, 0], [0, -42]); wire(...w, [0, -12], [-16, -22], [-17, -36]); wire(...w, [0, -18], [15, -28], [16, -42]); } } },
  kaisou: { name: '海草', c0: '#4f9a6a', draw(c, t) { for (const x of [-10, 2, 13]) for (const w of [[INK, 10], [c, 5]]) wire(...w, ...Array.from({ length: 7 }, (_, i) => [x + sin(t * 2 + i * .9 + x) * i * .9, -i * (x === 2 ? 8 : 6)])); } },
  kai: { name: '貝', c0: '#f7c9b0', s: .8, draw(c) { g.lineWidth = 4; path('M-7 0L-22-20Q-20-38 0-38T22-20L7 0Z', c); g.lineWidth = 2.5; for (const x of [-11, 0, 11]) { g.beginPath(); g.moveTo(x * .3, -2); g.lineTo(x, -33); g.stroke(); } } },
  sensui: { name: '潜水かん', c0: '#f5cf45', up: 45, swim: 1, draw(c, t) { g.lineWidth = 4; box(-6, -40, 14, 14, 3, c); wire(INK, 4, [4, -40], [4, -48], [12, -48]); at(-32, -16, () => oval(0, 0, 3, 10 * Math.abs(cos(t * 9)) + 1, '#8d9aa3')); oval(0, -16, 29, 14, c); for (const x of [-10, 4, 18]) oval(x, -17, 5, 5, '#9bdbe6'); } },
  // ---- 雪山 ----
  yama: { name: '雪山', c0: '#7f95a8', s: 1.7, draw(c) { g.lineWidth = 3; poly(c, 1, [-38, 0], [-8, -50], [6, -28], [14, -38], [38, 0]); poly('#fff', 1, [-20, -30], [-8, -50], [2, -34], [-3, -28], [-8, -34], [-13, -26]); poly('#fff', 1, [7, -30], [14, -38], [22, -26], [15, -29]); } },
  yukiki: { name: '雪の木', c0: '#4f8a5b', draw(c) { THINGS.momi.draw(c); poly('#fff', 0, [-9, -45], [0, -58], [9, -45], [3, -48], [-3, -44]); poly('#fff', 0, [-13, -28], [-7, -36], [0, -30], [8, -36], [13, -28], [5, -30], [-3, -26]); poly('#fff', 0, [-17, -12], [-10, -20], [0, -14], [10, -20], [17, -12], [6, -14], [-5, -10]); } },
  kamakura: { name: 'かまくら', c0: '#ffd04a', draw(c, t) { g.lineWidth = 4; path('M-28 1Q-30-38 0-38T28 1Z', '#fff'); path('M-11 1Q-12-20 0-20T11 1Z', '#7f95a8'); oval(0, -7, 4, 5 + sin(t * 8), c, 0); } },
  shirokuma: { name: 'シロクマ', c0: '#fffdf6', draw(c, t) { doubutsu(c, t, { ear: 0, hana: '#e8eef2', big: 1.12 }); } },
  sori: { name: 'そり', c0: '#cf4a34', run: 1, s: .75, draw(c) { for (const w of [[INK, 8], ['#e6c08b', 3.4]]) wire(...w, [-26, -2], [22, -2], [31, -10], [28, -18]); g.lineWidth = 4; box(-22, -16, 40, 9, 3, c); oval(-3, -26, 9, 11, '#2f93a8'); oval(-3, -41, 8, 8, '#f7cfaa'); path('M-12-42Q-10-54 0-52Q6-50 6-42Z', '#f5cf45'); oval(0, -40, 1.6, 2, INK, 0); } },
  tsurara: { name: 'つらら', c0: '#bfe8f7', up: 80, draw(c) { g.lineWidth = 4; poly(c, 1, [-24, -44], [-18, -16], [-11, -40], [-3, 0], [6, -40], [13, -20], [24, -44]); } },
  // ---- 町 ---- run = 道路や 線路の 上を 走る
  biru: { name: 'ビル', c0: '#8fa9bd', draw(c, t) { g.lineWidth = 4; box(-17, -58, 34, 60, 2, c); for (let i = 0; i < 9; i++) box(-12 + i % 3 * 9, -52 + (i / 3 | 0) * 13, 6, 8, 0, (i * 7 + (t * .7 | 0)) % 5 ? '#fff3b0' : '#4d5960', 0); box(-5, -11, 10, 13, 0, '#4d5960'); } },
  mise: { name: 'お店', c0: '#e2543c', draw(c) { g.lineWidth = 4; box(-24, -36, 48, 38, 2, '#fffaf0'); box(-18, -16, 20, 12, 1, '#9fdcf0'); box(7, -16, 11, 18, 1, WOOD2); for (let i = 0; i < 6; i++) path(`M${-27 + i * 9}-34L${-18 + i * 9}-34L${-18 + i * 9}-22A4.5 4.5 0 0 1 ${-27 + i * 9}-22Z`, i % 2 ? '#fff' : c); } },
  kanran: { name: 'かんらん車', c0: '#e2543c', s: 1.4, draw(c, t) { g.lineWidth = 3; for (const d of [-1, 1]) wire(INK, 4, [0, -34], [d * 15, 0]); g.save(); g.strokeStyle = c; g.beginPath(); g.arc(0, -34, 23, 0, TAU); g.stroke(); g.restore(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * .6, x = cos(a) * 23, y = -34 + sin(a) * 23; wire(c, 2, [0, -34], [x, y]); g.lineWidth = 2.5; box(x - 5, y - 2, 10, 9, 3, IRO[i]); } } },
  shingou: { name: '信号', draw(c, t) { g.lineWidth = 4; box(-3, -36, 6, 38, 1, '#8d9aa3'); box(-20, -52, 40, 16, 7, '#4d5960'); const n = t * .5 % 3 | 0; ['#4fbf7a', '#f5cf45', '#ef5a42'].forEach((k, i) => oval(-12 + i * 12, -44, 4.6, 4.6, i === n ? k : '#2f383d', 0)); } },
  hito: { name: '人', c0: '#2f93a8', s: .8, draw(c, t) { const s = sin(t * 5) * 3; g.lineWidth = 4; box(-8 + s, -12, 7, 13, 2, '#4d5960'); box(1 - s, -12, 7, 13, 2, '#4d5960'); box(-11, -30, 22, 20, 6, c); oval(0, -40, 11, 11, '#f7cfaa'); path('M-12-41Q-11-54 0-54T12-41Q0-47-12-41Z', '#5c3526'); oval(-4, -39, 1.7, 2.2, INK, 0); oval(4, -39, 1.7, 2.2, INK, 0); } },
  basu: { name: 'バス', c0: '#7da044', run: 1, s: .75, draw(c) { g.lineWidth = 4; box(-34, -38, 68, 32, 6, c); for (let i = 0; i < 4; i++) box(-29 + i * 15, -32, 11, 11, 2, '#bfe8f4', 0); box(-34, -17, 68, 5, 0, '#fffaf0', 0); wheel(-19); wheel(19); } },
  torakku: { name: 'トラック', c0: '#2f93a8', run: 1, s: .75, draw(c) { g.lineWidth = 4; box(-34, -36, 42, 28, 3, '#fffaf0'); path('M10-8L10-30L22-30L32-18L32-8Z', c); box(16, -25, 9, 8, 1, '#bfe8f4', 0); wheel(-20); wheel(20); } },
  patoka: { name: 'パトカー', run: 1, s: .75, draw(c, t) { g.lineWidth = 4; box(-5, -41, 10, 8, 3, t * 6 % 2 < 1 ? '#ef3a2a' : '#ffb0a5'); path('M-18-18L-11-34L10-34L20-18Z', '#bfe8f4'); box(-30, -20, 60, 14, 6, '#fffaf0'); box(-29, -13, 58, 6, 2, '#3f3a3c', 0); wheel(-16); wheel(16); } },
  shoubou: { name: '消防車', run: 1, s: .75, draw(c, t) { g.lineWidth = 4; box(20, -42, 9, 7, 3, t * 6 % 2 < 1 ? '#ef3a2a' : '#ffb0a5'); box(-34, -30, 66, 23, 4, '#e2392a'); box(16, -35, 17, 28, 4, '#e2392a'); box(20, -31, 10, 10, 1, '#bfe8f4', 0); for (const y of [-36, -31]) wire('#dfe6e8', 3, [-32, y], [12, y]); for (let x = -28; x < 12; x += 8) wire('#dfe6e8', 2, [x, -36], [x, -31]); wheel(-19); wheel(19); } },
};
// ペンで かざる もよう（かざりの 一らんには 出さない）
const MARKS = {
  hanko: { c0: '#cf4a34', draw(c) { for (let k = 0; k < 6; k++) oval(cos(k * TAU / 6) * 8, -12 + sin(k * TAU / 6) * 8, 5.4, 3.8, c, 0, k * TAU / 6); oval(0, -12, 4, 4, c === '#f5cf45' ? '#fffaf0' : '#f5cf45', 0); } },
  tile: { c0: '#2f93a8', draw(c) { g.lineWidth = 3; star(0, -12, 13, c, 8, .74, 0, 1); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(0, -12, 5, 0, TAU); g.stroke(); } },
  tama: { c0: '#2f93a8', draw(c) { g.save(); g.globalAlpha *= .55; oval(0, -12, 12, 12, c, 0); g.restore(); g.lineWidth = 2.5; oval(0, -12, 12, 12, null); g.strokeStyle = '#fff'; g.beginPath(); g.arc(0, -12, 8, 3.4, 4.5); g.stroke(); } },
};

// ---- 入れもの ---- [ガラスの 形, 台や ふた, 名前]。open = ガラスなし
const POTS = {
  dome: ['M-66-14L-66-84A66 66 0 0 1 66-84L66-14Z', () => { box(-78, -16, 156, 16, 6, WOOD2); oval(0, -152, 8, 7, GOLD); }, 'ドーム'],
  cube: ['M-72-6L-72-136L72-136L72-6Z', () => { box(-78, -14, 156, 14, 4, '#4d5960'); box(-78, -144, 156, 11, 4, '#4d5960'); }, '四角'],
  ball: ['M-30-14A68 68 0 1 1 30-14Z', () => { box(-42, -16, 84, 16, 6, '#8a5636'); }, '丸'],
  jar: ['M-62-6Q-68-6-68-20L-68-108Q-68-128-46-132L46-132Q68-128 68-108L68-20Q68-6 62-6Z', () => { box(-50, -148, 100, 18, 6, '#c08b5a'); }, 'びん'],
  hexa: ['M-42-6L-78-74L-42-142L42-142L78-74L42-6Z', () => { for (const w of [[INK, 12], ['#c99b3f', 6]]) wire(...w, [-42, -6], [-78, -74], [-42, -142], [42, -142], [78, -74], [42, -6], [-42, -6]); }, '六角'],
  suisou: ['M-76-10L-76-128L76-128L76-10Z', () => { box(-81, -16, 162, 16, 5, WOOD); box(-81, -138, 162, 12, 5, INK); }, '水そう'],
  house: ['M-70-6L-70-92L0-152L70-92L70-6Z', () => { for (const w of [[INK, 11], ['#fffaf0', 5]]) { wire(...w, [-70, -6], [-70, -92], [0, -152], [70, -92], [70, -6], [-70, -6]); wire(...w, [-70, -92], [70, -92]); } }, 'おうち'],
  denkyu: ['M-26-26Q-28-44-48-62A66 66 0 1 1 48-62Q28-44 26-26Z', () => { box(-28, -30, 56, 11, 5, '#aab7be'); box(-24, -20, 48, 11, 5, '#8d9aa3'); box(-34, -10, 68, 10, 4, '#4d5960'); }, '電球'],
  shizuku: ['M0-158Q66-88 66-62A62 58 0 0 1 -66-62Q-66-88 0-158Z', () => { box(-46, -12, 92, 12, 6, '#2f93a8'); }, 'しずく'],
  tamago: ['M0-154C44-154 70-92 70-62A70 58 0 0 1 -70-62C-70-92-44-154 0-154Z', () => { path('M-58-22L-46-10L-32-22L-16-9L0-22L16-9L32-22L46-10L58-22L48 0L-48 0Z', '#f3a5b5'); }, 'たまご'],
  hoshigata: ['M0-158L24-110L78-102L40-64L48-8L0-34L-48-8L-40-64L-78-102L-24-110Z', () => { box(-60, -12, 120, 12, 6, GOLD); }, '星'],
  heart: ['M0-8C-30-34-78-62-78-104C-78-150-20-154 0-118C20-154 78-150 78-104C78-62 30-34 0-8Z', () => { box(-34, -13, 68, 13, 6, RED); }, 'ハート'],
  dai: ['M-80-8L-80-165L80-165L80-8Z', () => { box(-82, -14, 164, 14, 6, WOOD2); }, 'ガラスなし', 1],
};

// ---- 色 ----
const IRO = ['#cf4a34', '#f0953a', '#f5cf45', '#7da044', '#2f93a8', '#2f4f8a', '#8a5aa0', '#f3a5b5', '#fffaf0', '#3f3a3c'];

// ---- 空（うしろの けしき） ----
const fall = (t, n, v, f) => { for (let i = 0; i < n; i++) { const q = (t * v + i * .137) % 1; f(-78 + i * 47 % 158, -165 + q * 165, i); } };
const SKY = {
  hiru: ['昼', '#cdeef5', t => { for (const [x, y] of [[-40, -112], [36, -128]]) at(x + sin(t * .4 + x) * 5, y, () => { oval(-9, 0, 11, 7, '#fff', 0); oval(4, -4, 13, 10, '#fff', 0); oval(15, 1, 9, 6, '#fff', 0); }); }],
  yuyake: ['夕焼け', '#f9b27c', () => { box(-90, -90, 180, 100, 0, '#f58f6c', 0); oval(20, -84, 24, 24, '#ffe08a', 0); box(-90, -62, 180, 70, 0, '#d9688a', 0); }],
  yoru: ['夜', '#26356b', t => { for (let i = 0; i < 14; i++) star(-70 + i * 41 % 140, -150 + i * 29 % 100, 3 + sin(t * 3 + i) * 1.2, '#fff3c0', 4, .35); oval(38, -118, 14, 14, '#fff3c0', 0); oval(44, -122, 12, 12, '#26356b', 0); }],
  uchu: ['宇宙', '#33205c', t => { oval(-30, -60, 60, 24, 'rgba(230,110,190,.3)', 0, -.4); for (let i = 0; i < 18; i++) star(-74 + i * 53 % 148, -155 + i * 37 % 130, 2.6 + sin(t * 4 + i) * 1.2, i % 3 ? '#fff' : '#9be7f2', 4, .35); g.save(); g.lineWidth = 3; oval(34, -116, 14, 14, '#f0953a'); g.beginPath(); g.ellipse(34, -116, 25, 7, -.3, 0, TAU); g.stroke(); g.restore(); }],
  umi: ['海の中', '#5cc0d8', t => { for (let i = 0; i < 3; i++) poly('rgba(255,255,255,.18)', 0, [-60 + i * 45 + sin(t + i) * 6, -170], [-40 + i * 45 + sin(t + i) * 6, -170], [-20 + i * 45, 0], [-60 + i * 45, 0]); bubbles(48, -30, 110, t, 5); bubbles(-50, -30, 90, t + 1.4, 3); }],
  ame: ['雨', '#93abc0', t => { fall(t, 18, 1.1, (x, y) => wire('#e4f4fb', 3, [x, y], [x - 3, y + 11])); }],
  yuki: ['雪', '#a9c9e6', t => fall(t, 22, .13, (x, y, i) => oval(x + sin(t + i) * 5, y, 3, 3, '#fff', 0))],
  sakura: ['花ふぶき', '#fbdfe6', t => fall(t, 18, .15, (x, y, i) => oval(x + sin(t + i) * 9, y, 5, 3, '#ee8fa8', 0, t + i))],
  hanabi: ['花火', '#1f2a4d', t => { for (let i = 0; i < 3; i++) { const q = (t * .5 + i / 3) % 1, n = Math.floor(t * .5 + i / 3); for (let k = 0; k < 10; k++) { const a = k * TAU / 10, r = ease(q * 1.5) * 34; g.save(); g.globalAlpha *= 1 - q; oval([-36, 30, 0][i] + cos(a) * r, [-112, -96, -132][i] + sin(a) * r, 4, 4, IRO[(n * 3 + i * 2) % 5], 0); g.restore(); } } }],
  shima: ['しましま', '#f6e39a', () => { for (let x = -84; x < 90; x += 28) box(x, -175, 14, 180, 0, '#f3a5b5', 0); }],
};
// ---- 地面 ---- [名前, 色, もようの 色, うごき]
const GND = { tsuchi: ['土', '#8a6248', '#6d4a35'], kusa: ['草', '#8dbb4e', '#6b9440'], suna: ['砂', '#ecd193', '#d3ae66'], yuki: ['雪', '#fbfdff', '#c9dcea'], mizu: ['水', '#49a9cc', '#a8e0ef', 1], yougan: ['溶岩', '#dd5327', '#ffc33f', 1], ishi: ['石', '#a3a49f', '#7f827e'], tsukinoji: ['月の砂', '#cfc8da', '#a59cb8'], choko: ['チョコ', '#5c3526', '#f3a5b5'], ichigo: ['いちご', '#ef7f94', '#fff3c0'] };

const thing = o => THINGS[o.t] || MARKS[o.t];
const blank = (pot = 'dome') => ({ pot, sky: 'hiru', g: 'tsuchi', h: Array(21).fill(34), o: [] });      // からっぽ。h は 地面の 高さ（左から 右へ 21こ）
const landY = (d, x) => { const q = lim((x + 80) / 8, 0, 19.999), i = q | 0; return -mix(d.h[i], d.h[i + 1], q - i); };
const NIJI = ['#cf4a34', '#f0953a', '#f5cf45', '#7da044', '#2f93a8', '#8a5aa0'];
// ---- 道 ---- 指で かいた 線の 上を、車が 走る
const ROADS = ['road', 'rail', 'river'], isRoad = o => o.t === 'line' && ROADS.includes(o.c), isRun = o => o.t === 'line' && (o.c === 'road' || o.c === 'rail');
function trace(p) { g.beginPath(); g.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(...p[p.length - 1]); }
function drawRoad(o, t) {
  g.save(); trace(o.p); const go = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  if (o.c === 'road') { go(INK, 23); go('#6b7480', 18); g.setLineDash([7, 8]); g.lineCap = 'butt'; go('#fff', 2.4); }
  if (o.c === 'rail') { g.lineCap = 'butt'; g.setLineDash([4, 6]); go('#8a5636', 18); g.setLineDash([]); go(INK, 11); go('#dfe6e8', 8); go('#a9865f', 4.5); }
  if (o.c === 'river') { go(INK, 21); go('#4fb0cf', 16); g.setLineDash([9, 15]); g.lineDashOffset = -t * 22; go('#c4edf5', 2.6); }
  g.restore();
}
const lens = new WeakMap();                            // 線の 長さを おぼえておく
function lenOf(o) { let c = lens.get(o); if (!c || c.n !== o.p.length) { const a = [0]; for (let i = 1; i < o.p.length; i++) a.push(a[i - 1] + Math.hypot(o.p[i][0] - o.p[i - 1][0], o.p[i][1] - o.p[i - 1][1])); c = { n: o.p.length, a, len: a[a.length - 1] }; lens.set(o, c); } return c; }
function near(d, x, y) {                               // いちばん 近い 道と、その 上の 場所
  let best = null; for (const o of d.o) if (isRun(o)) { const { a, len } = lenOf(o); if (len < 20) continue; for (let i = 0; i < o.p.length - 1; i++) { const [p, q] = [o.p[i], o.p[i + 1]], l = a[i + 1] - a[i], k = l ? lim(((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1])) / l / l) : 0, e = Math.hypot(x - mix(p[0], q[0], k), y - mix(p[1], q[1], k)); if (!best || e < best.e) best = { o, e, u: a[i] + l * k }; } } return best && best.e < 24 ? best : null;
}
const SPEED = 34;                                      // 車の はやさ
let held = null;                                       // いま 指で もっている かざり（走らない）
function pos_(d, o, t) {                               // いま どこに いるか [x, y, 左右, かたむき]
  const T = THINGS[o.t]; if (!T || o === held || !d) return [o.x, o.y, o.f || 1, o.r || 0];
  if (T.swim) { const a = t * .7 + o.x; return [lim(o.x + sin(a) * 14, -78, 78), o.y + sin(a * 1.7) * 2, cos(a) > 0 ? 1 : -1, o.r || 0]; }
  const n = T.run && near(d, o.x, o.y); if (!n) return [o.x, o.y, o.f || 1, o.r || 0];
  const { a, len } = lenOf(n.o), p = n.o.p, z = p[p.length - 1], loop = Math.hypot(p[0][0] - z[0], p[0][1] - z[1]) < 18, m = loop ? len : len * 2; let u = (((o.u ?? n.u) + t * SPEED) % m + m) % m, f = 1; if (!loop && u > len) { u = len * 2 - u; f = -1; }
  let i = 0; while (i < a.length - 2 && a[i + 1] < u) i++; const k = a[i + 1] - a[i] ? (u - a[i]) / (a[i + 1] - a[i]) : 0, at_ = u => { let i = 0; while (i < a.length - 2 && a[i + 1] < u) i++; const l = a[i + 1] - a[i], k = l ? (u - a[i]) / l : 0; return [mix(p[i][0], p[i + 1][0], k), mix(p[i][1], p[i + 1][1], k)]; };
  const A = at_(Math.max(0, u - 6)), B = at_(Math.min(len, u + 6)), dx = (B[0] - A[0]) * f, dy = (B[1] - A[1]) * f, face = dx < 0 ? -1 : 1; return [mix(p[i][0], p[i + 1][0], k), mix(p[i][1], p[i + 1][1], k) + 3, face, Math.atan2(dy * face, Math.abs(dx))];
}
function drawOne(o, t, d) {
  if (isRoad(o)) return drawRoad(o, t);
  if (o.t === 'line') { if (o.c === 'iron') { wire(INK, 10, ...o.p); wire('#aab7be', 5, ...o.p); } else if (o.c === 'niji') NIJI.forEach((c, i) => wire(c, 3.4, ...o.p.map(p => [p[0], p[1] + i * 3 - 7]))); else wire(o.c, 6, ...o.p); return; }
  const T = thing(o), s = o.s || 1; if (!T) return; const [x, y, f, r] = pos_(d, o, t), run = T.run && d && o !== held && near(d, o.x, o.y), k = T.k || 1, c = run ? 0 : 22;     // 走る ものは タイヤの ところで かたむく
  at(x, y - c * s, () => at(0, c, () => T.draw(o.c, t + o.x + 200), 0, k), r, s * f, s);
}
// テラリウム 1つの 絵。下の まん中が 0,0、だいたい 横 166・高さ 166
function tera(t, d) {
  const P = POTS[d.pot] || POTS.dome, S = SKY[d.sky] || SKY.hiru, G = GND[d.g] || GND.tsuchi, p = new Path2D(P[0]);
  g.save(); g.lineWidth = 5; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
  g.save(); g.clip(p); if (!P[3]) { g.fillStyle = S[1]; g.fillRect(-90, -175, 180, 180); g.save(); S[2](t); g.restore(); }
  const w = i => d.h[i] + (G[3] ? sin(t * 2 + i) * 2 : 0); g.beginPath(); g.moveTo(-90, 10); g.lineTo(-90, -w(0)); for (let i = 0; i < 21; i++) { const x = -80 + i * 8, n = w(Math.min(20, i + 1)); g.quadraticCurveTo(x, -w(i), x + 4, -(w(i) + n) / 2); } g.lineTo(90, -w(20)); g.lineTo(90, 10); g.closePath();
  paint(G[1], 1); g.save(); g.clip(); for (let i = 0; i < 26; i++) { const x = -78 + i * 37 % 156, y = -4 - i * 23 % 100; oval(x + (G[3] ? sin(t + i) * 4 : 0), y, G[3] ? 9 : 3.4, G[3] ? 2 : 2.4, G[2], 0); } g.restore();
  for (const road of [true, false]) for (const o of d.o) if (isRoad(o) === road) { g.save(); drawOne(o, t, d); g.restore(); } g.restore();      // 道は いちばん 下
  if (!P[3]) { g.stroke(p); wire('rgba(255,255,255,.85)', 5, [-46, -98], [-46, -78]); } P[1](); g.restore();
}
// できた ものの 名前。空と、いちばん 多い かざりから つける
function nameOf(d) { const n = {}; for (const o of d.o) if (THINGS[o.t]) n[o.t] = (n[o.t] || 0) + 1; const k = Object.keys(n).sort((a, b) => n[b] - n[a])[0], s = { hiru: '', shima: 'しましまの' }[d.sky] ?? SKY[d.sky][0] + 'の'; return `${s}${k ? THINGS[k].name + 'の' : s ? '' : 'ひみつの'}テラリウム`; }

// ---- かざりの なかま ---- 画面の タブに なる
const GROUP = {
  wafu: ['和風', 'ike hashi koi torii ki matsu momiji take toro shishi tou noren andon fuji'],
  mori: ['森', 'kuma kitsune tanuki usagi risu shika inoshishi harinezumi fukurou saru ookii momi kirikabu kinoko donguri kusa shida koke hana ishi'],
  umi: ['海', 'sakana same kame kurage kani sango kaisou kai sensui fune takara'],
  yuki: ['雪山', 'yama yukiki kamakura yukidaruma penguin shirokuma sori tsurara'],
  machi: ['町', 'kuruma basu torakku patoka shoubou densha ie biru mise kanran shingou hito oshiro'],
  iroiro: ['ほか', 'kyoryu tetsu kazan saboten yashi kaeru katatsumuri neko kibori obake uchu rocket ufo hoshi tsuki taiyou kumo niji'],
};
const MORI10 = GROUP.mori[1].split(' ').slice(0, 10), UMI5 = GROUP.umi[1].split(' ').slice(0, 5), KURUMA = Object.keys(THINGS).filter(k => THINGS[k].run);

// ---- おまかせ ---- [空, 地面, かざり, 道]
const THEMES = [['hiru', 'kusa', 'biru mise ie kanran', 'road'], ['umi', 'suna', 'sakana kame kurage same kani sango kaisou'], ['sakura', 'kusa', 'ike torii ki toro hashi'], ['hiru', 'kusa', MORI10.join(' ')], ['yuki', 'yuki', 'yama yukiki kamakura penguin shirokuma yukidaruma'], ['uchu', 'tsukinoji', 'uchu rocket ufo hoshi'], ['yuyake', 'kusa', 'ie biru shingou ookii', 'rail'], ['hiru', 'tsuchi', 'kyoryu shida yashi kazan tetsu'], ['yuyake', 'kusa', 'momiji matsu tou noren shishi'], ['yoru', 'tsuchi', 'fukurou kitsune tanuki kinoko andon'], ['hanabi', 'mizu', 'fune oshiro torii'], ['yuyake', 'suna', 'saboten yashi taiyou'], ['shima', 'ichigo', 'neko oshiro hana hoshi usagi'], ['yoru', 'yuki', 'yama yukiki kamakura', 'road']];
function omakase(i = Math.random() * THEMES.length | 0) {
  const [sky, gr, list, road] = THEMES[i % THEMES.length], d = blank(pick(Object.keys(POTS).slice(0, 11))), a = rnd(0, 6); d.sky = sky; d.g = gr; d.h = d.h.map((_, i) => Math.round((road ? 46 : 38) + sin(i * .5 + a) * 7));
  if (road) d.o.push({ t: 'line', c: road, p: Array.from({ length: 24 }, (_, i) => [Math.round(-76 + i * 6.6), Math.round(-24 + sin(i * .35 + a) * 5)]) });
  const ks = list.split(' ').sort(() => Math.random() - .5).slice(0, 4), xs = [-42, -14, 14, 42]; ks.sort((a, b) => (THINGS[b].s || 1) - (THINGS[a].s || 1)).forEach((t, i) => { const T = THINGS[t], x = Math.round(xs[(i * 3 + 1) % 4] + rnd(-5, 5)), o = { t, x, y: Math.round(landY(d, x) - (T.up || (road ? -2 : -8 - i * 3))), s: +(rnd(.8, 1.05) * Math.min(1.3, T.s || 1)).toFixed(2) }; if (T.c0) o.c = Math.random() < .7 ? T.c0 : pick(IRO); d.o.push(o); });
  if (road) for (const t of road === 'rail' ? ['densha'] : [pick(KURUMA), pick(KURUMA)]) { const n = Math.round(rnd(3, 20)), p = d.o[0].p[n], o = { t, x: p[0], y: p[1], s: .6 }; if (THINGS[t].c0) o.c = pick(IRO.slice(0, 7)); d.o.push(o); }
  return d;
}

// ---- もらいに 来る 2人 ---- 青い男の人、赤い女の人。足もとが 0,0
function hito(t, who, { joy = 0, hold = 0 } = {}) {
  const c = who ? '#d9382c' : '#2c62c9', l = who ? '#f0685a' : '#5a8ce8', y = -Math.abs(sin(t * 9)) * joy * 26, b = t % 3.1 < .12, s = sin(t * 2) * 1.5;
  for (const d of [-1, 1]) box(d * 13 - 10, -62 + y, 20, 62 + (joy ? 0 : 0), 9, c);
  at(0, y + s, () => {
    const arm = d => at(d * 30, -124, () => box(-9, -4, 18, 64, 9, c), -d * (.22 + joy * 2.3 + hold * .9));
    arm(-1); arm(1);
    if (who) { path('M-22-134Q0-142 22-134L48-52Q0-40-48-52Z', c); oval(0, -92, 5, 5, l, 0); oval(0, -76, 5, 5, l, 0); } else { box(-30, -138, 60, 88, 16, c); box(-6, -134, 12, 40, 4, l, 0); }
    if (who) path('M-34-168Q-44-214 0-214T34-168Q46-138 34-136Q-0-128-34-136Q-46-140-34-168Z', '#a82318');
    oval(0, -172, 32, 31, c); if (who) path('M-32-172Q-34-208 0-208T32-172Q14-190-8-192Q-20-186-32-172Z', '#a82318'); else path('M-32-176Q-34-208 0-208T32-176Q20-192-4-190Q-20-190-32-176Z', '#1c4391');
    for (const d of [-1, 1]) { if (b || joy > .4) { g.save(); g.lineWidth = 4; g.beginPath(); g.arc(d * 12, -168, 6, Math.PI, TAU); g.stroke(); g.restore(); } else { oval(d * 12, -170, 7, 8, '#fff', 0); oval(d * 12 + 1, -169, 4, 5, INK, 0); } oval(d * 21, -158, 5, 3.5, who ? '#ffb0a5' : '#a9c6ff', 0); }
    if (joy > .2) path('M-10-160Q0-140 10-160Z', '#fff'); else { g.save(); g.lineWidth = 4; g.beginPath(); g.arc(0, -162, 8, .4, 2.7); g.stroke(); g.restore(); }
  });
}
