{
// ===== ここを かえると あそびかたが かわる =====
const START = 12;           // さいしょの 置き場の 数（3・4・6・12 の どれか）
const PRICE = { 12: 300, 6: 180, 4: 130, 3: 100 };       // 置き場の ねだん（円）
const PAY = 200;            // テラリウムを あげた とき、かならず もらえる お金
const PAY_KIND = 20;        // かざりの 種類が 1つ ふえると いくら ふえるか（8種類まで）
const PAY_EACH = 5;         // かざりが 1つ ふえると いくら ふえるか（20こまで）
const BONUS = 2;            // お願いに ぴったりだと 何倍に なるか
const MAX = 90;             // 1つの テラリウムに いくつまで おけるか

const $ = id => document.getElementById(id), cv = $('cv'), main = cv.getContext('2d'), stage = $('stage'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const copy = d => JSON.parse(JSON.stringify(d));
g = main;

// ================= お願い ================= [せりふ, ぴったりか しらべる]
const has = (...ks) => d => d.o.some(o => ks.includes(o.t)), count = (k, n) => d => d.o.filter(o => o.t === k).length >= n, sky = (...ks) => d => ks.includes(d.sky) && !POTS[d.pot][3], pot = k => d => d.pot === k, all = (...f) => d => f.every(q => q(d));
const WISH = [
  ['恐竜がいるのがほしい！', has('kyoryu', 'tetsu')], ['魚がおよいでるのがほしい！', has('sakana', 'same')], ['花が3つ以上ほしい！', count('hana', 3)], ['夜のけしきがいいな', sky('yoru', 'uchu', 'hanabi')], ['雪がふってるのがいいな', sky('yuki')],
  ['乗りものを入れて！', has('rocket', 'fune', 'ufo', 'sensui', ...KURUMA)], ['きのこが2つほしい！', count('kinoko', 2)], ['海の中みたいなのがいい！', sky('umi')], ['お化けがいるのがほしい！', has('obake')], ['かざり10個でにぎやかに！', d => d.o.length >= 10],
  ['車が道路を走るのがいい！', d => d.o.some(o => KURUMA.includes(o.t) && near(d, o.x, o.y))], ['池がある和風のがいい！', has('ike')], ['森の動物が3種類ほしい！', d => new Set(d.o.filter(o => MORI10.includes(o.t)).map(o => o.t)).size >= 3], ['海の動物が2種類ほしい！', d => new Set(d.o.filter(o => UMI5.includes(o.t)).map(o => o.t)).size >= 2], ['雪山がいいな', has('yama')], ['かんらん車に乗りたい！', has('kanran')], ['赤い橋がほしい！', has('hashi')], ['富士山が見たい！', has('fuji')],
  ['丸い入れものがいいな', pot('ball')], ['ハートの入れものがいい！', pot('heart')], ['星の入れものがいい！', pot('hoshigata')], ['猫がいるのがほしい！', has('neko')], ['うさぎが2ひきほしい！', count('usagi', 2)], ['火山がドーン！がいい', has('kazan')],
  ['宇宙人に会いたい！', has('uchu')], ['花火を見たいな', sky('hanabi')], ['溶岩の地面がいい！', d => d.g === 'yougan'], ['お城に住みたい！', has('oshiro')], ['虹が見たいな', has('niji')], ['雨とカエルがいい！', all(sky('ame'), has('kaeru'))], ['チョコの地面がいい！', d => d.g === 'choko'], ['宝箱をかくして！', has('takara')], ['雪だるまがほしい！', has('yukidaruma')], ['ペンギンが3びきほしい！', count('penguin', 3)],
];
const THANKS = ['うわー、すごい！', 'ありがとう！', '宝物にする！', 'かっこいい！', 'きれい！', '天才だ！'], WHO = ['青い人', '赤い人'];
const newWish = other => { let i; do i = Math.random() * WISH.length | 0; while (i === other); return i; };

// ================= 記録（この ブラウザの 中だけ） =================
/* racks = 置き場の 大きさの ならび / items = 作った もの（s 置き場の 番号、または 部屋の x,y）
   hand = できたけど、まだ どこにも おいていない もの / draft = 作っている とちゅう */
const KEY = 'iori-original-terra-craft';
let save = { racks: [START], items: [], money: 0, wish: [0, 2], given: 0, id: 1, hand: null, draft: null, night: false };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.items) && Array.isArray(s.racks)) save = { ...save, ...s }; } catch (e) {}
save.wish = save.wish.map(w => WISH[w] ? w : 0);
let warned = 0;
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); warned = 0; } catch (e) { if (!warned++) toast('記録がいっぱい！ だれかにあげると空くよ', 3); } };
const total = () => save.racks.reduce((a, b) => a + b, 0), shelved = () => save.items.filter(i => i.s !== undefined);
const freeSlot = () => { const used = new Set(shelved().map(i => i.s)), n = total(); for (let i = 0; i < n; i++) if (!used.has(i)) return i; return -1; };

// ================= 音 =================
let ac, out, noise, mute = false;
function audioOn() {
  try {
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    ac = new (window.AudioContext || window.webkitAudioContext)(); try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}   // マナーモードでも鳴るように
    out = ac.createGain(); out.gain.value = .7; out.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { ac = null; }
}
function tone(type, f0, f1, len, vol, wait = 0) { if (!ac || mute) return; const t = ac.currentTime + wait, o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v); v.connect(out); o.start(t); o.stop(t + len); }
function hiss(type, f0, f1, len, vol, wait = 0) { if (!ac || mute) return; const t = ac.currentTime + wait, s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noise; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f); f.connect(v); v.connect(out); s.start(t, Math.random() * .4, len); }
const SND = {   // 名前: [つぎに 鳴らすまでの 時間, 鳴らしかた]
  pop: [0, () => tone('sine', 420, 980, .1, .5)], ok: [0, () => { tone('sine', 880, 890, .12, .35); tone('sine', 1320, 1330, .25, .35, .09); }], set: [0, () => { tone('triangle', 240, 120, .1, .6); tone('sine', 880, 900, .15, .2, .06); }], dig: [.16, () => hiss('lowpass', 1600, 400, .16, .8)], pen: [.09, () => hiss('highpass', 2500, 5000, .08, .18)], paper: [0, () => hiss('highpass', 1800, 4200, .25, .4)], no: [0, () => { tone('sine', 300, 180, .18, .4); }],
  fan: [0, () => [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, .32, .4, i * .09))], coin: [0, () => { for (let i = 0; i < 6; i++) { tone('square', 988, 988, .06, .12, i * .1); tone('square', 1319, 1319, .16, .12, i * .1 + .05); } }], don: [0, () => { tone('sine', 150, 50, .35, .9); hiss('lowpass', 900, 200, .3, .6); [659, 880, 1175].forEach((f, i) => tone('triangle', f, f, .25, .3, .2 + i * .08)); }],
};
const last = {}; function snd(n) { const s = SND[n], now = performance.now() / 1000; if (now - (last[n] || 0) < s[0]) return; last[n] = now; s[1](); }

// ================= 画面の 大きさ =================
let W = 1, H = 1, dpr = 1, wide = false, S = 1, oy = 0, F = 1, fx = 0, fy = 0;     // S,oy = 部屋。F,fx,fy = 作っている 入れものの 大きさと 場所
function size() {
  W = stage.clientWidth; H = stage.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; wide = W > H * 1.05; stage.classList.toggle('wide', wide);
  S = Math.max(H / 1000, Math.min(W / ROOM, H / 850)); oy = H - 1000 * S; cam = lim(cam, ...camEnd()); layout();
  const f = $('craft').querySelector('footer'), foot = scene === 'craft' && f.offsetHeight ? f.offsetHeight : wide ? 230 : 306, top = wide ? 66 : 122, h = H - foot - top; F = Math.max(.6, Math.min(W * .96 / 166, h / 172)); fx = W / 2; fy = H - foot - 6;
}

// 絵を 切りぬいて ボタン用の 画像に する
function picture(draw, k = 1) {
  const n = 440, c = document.createElement('canvas'); c.width = c.height = n; const old = g; g = c.getContext('2d', { willReadFrequently: true }); g.lineWidth = 5; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; at(n / 2, n * .72, draw, 0, 1.25 * k);
  const d = g.getImageData(0, 0, n, n).data; g = old; let x0 = n, y0 = n, x1 = 0, y1 = 0; for (let y = 0; y < n; y += 2) for (let x = 0; x < n; x += 2) if (d[(y * n + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 = Math.max(0, x0 - 3); y0 = Math.max(0, y0 - 3); const w = x1 - x0 + 5, h = y1 - y0 + 5, o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').drawImage(c, x0, y0, w, h, 0, 0, w, h); return o.toDataURL();
}
const pics = {};

/* 小さい テラリウムは、いちど 絵に してから つかいまわす（何百こ あっても 重くならない）。
   見えている ものだけ、すこしずつ 順番に かきなおすので、ちゃんと うごいて 見える */
const cache = new Map(); let queue = [];
function small(it, x, y, k) {                          // k = 大きさ。下の まん中が x,y
  const px = Math.max(40, Math.round(k * dpr * 20) * 9); let c = cache.get(it.id);
  if (!c || c.d !== it.d || c.px < px * .7 || c.px > px * 1.6) { c = { cv: document.createElement('canvas'), d: it.d, px, t: -1 }; c.cv.width = c.cv.height = px; cache.set(it.id, c); render(c); }
  c.seen = time; queue.push(c); g.drawImage(c.cv, x - 90 * k, y - 174 * k, 180 * k, 180 * k);
}
function render(c) { const old = g, r = c.px / 180; g = c.cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.px, c.px); g.setTransform(r, 0, 0, r, c.px / 2, 174 * r); tera(time, c.d); g = old; c.t = time; }
function refresh() { if (!calm) queue.sort((a, b) => a.t - b.t).slice(0, 4).forEach(render); queue = []; if (cache.size > 90) for (const [k, c] of cache) if (time - c.seen > 2) cache.delete(k); }

// ================= あそびの ながれ =================
let scene = 'title', time = 0, bits = [], words = [], sayT = 0, demo = null, shown = save.money;
let look = null, giving = null, gift = null;           // look = 大きく 見ている もの、giving = あげようと している もの、gift = あげた ところの うごき
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
function show(name) {
  scene = name; stage.dataset.scene = name; $('toast').hidden = true; for (const id of ['title', 'shelf', 'guest', 'room', 'craft', 'look', 'shop']) $(id).hidden = id !== name;
  const nav = ['shelf', 'room'].includes(name) || (name === 'guest' && !giving); $('nav').hidden = !nav; $('hud').hidden = !['shelf', 'room', 'guest'].includes(name); document.querySelectorAll('#nav [data-go]').forEach(b => b.setAttribute('aria-current', b.dataset.go === name)); drag = null; hud(); size();
}
function hud() {
  const n = shelved().length, t = total(); $('yen').textContent = `${Math.round(shown)}円`; $('cnt').textContent = `置き場 ${n}/${t}`; $('cnt').classList.toggle('full', n >= t); $('toShop').classList.toggle('can', save.money >= PRICE[3]); $('night').textContent = save.night ? '昼にする' : '夜にする';
}
function toast(text, sec = 2) { $('toast').textContent = text; $('toast').hidden = false; sayT = sec; }
function burst(x, y, c, n = 6, v = 170) { for (let i = 0; i < n && bits.length < 200; i++) { const a = rnd(0, TAU); bits.push({ x, y, vx: cos(a) * rnd(.3, 1) * v, vy: sin(a) * rnd(.3, 1) * v - v * .5, c: Array.isArray(c) ? pick(c) : c, a: 0, r: rnd(3, 7), s: rnd(0, 6) }); } }
function party() { snd('fan'); for (let i = 0; i < 40; i++) bits.push({ x: rnd(0, W), y: rnd(-H * .3, 0), vx: rnd(-30, 30), vy: rnd(60, 200), c: pick(IRO), a: -1.2, r: rnd(4, 8), s: rnd(0, 6) }); }

// ---- 1つを 大きく 見る ----
function openLook(it, isNew = false) {
  look = { it, isNew, t: 0, from: isNew ? 'shelf' : it.s !== undefined ? 'shelf' : 'room' }; const inRoom = !isNew && it.s === undefined, full = freeSlot() < 0; show('look');
  $('lookSmall').hidden = !isNew; $('lookName').textContent = nameOf(it.d); $('aRoom').hidden = inRoom; $('aPut').hidden = !isNew && !inRoom; $('aPut').disabled = full; $('aPut').textContent = full ? '置き場いっぱい！' : '置き場に置く'; $('aBack').hidden = isNew;
}
const settleNew = it => { if (look.isNew) { save.hand = null; if (!save.items.includes(it)) save.items.push(it); } };
$('aPut').onclick = () => { const it = look.it, s = freeSlot(); if (s < 0) return; settleNew(it); it.s = s; delete it.x; delete it.y; keep(); snd('set'); look = null; show('shelf'); goSlot(s); };
$('aRoom').onclick = () => { const it = look.it; settleNew(it); delete it.s; const near = ([x, y]) => save.items.some(i => i.s === undefined && i !== it && Math.abs(i.x - x) < 105 && Math.abs(i.y - y) < 60); [it.x, it.y] = SPOTS.find(p => !near(p)) || [rnd(150, ROOM - 150), rnd(740, floorMax())]; if (it.y > 690) it.y = lim(it.y, 715, Math.max(720, floorMax())); it.hop = 1; keep(); snd('set'); look = null; camGo = it.x - W / S / 2; show('room'); toast('指で動かして、好きなところに飾ってね', 2.4); };
$('aEdit').onclick = () => openCraft(look.it, look.isNew);
$('aBack').onclick = () => { const f = look.from; look = null; show(f); };
$('aGive').onclick = () => { giving = { it: look.it, isNew: look.isNew }; openGuest(); };

// ---- お客さん ---- 青い男の人と 赤い女の人
function openGuest() { gift = null; show('guest'); $('gAsk').textContent = giving ? 'どっちの人にあげる？' : ''; $('gBack').hidden = !giving; wishes(); }
function wishes() { [0, 1].forEach(i => { const [text, f] = WISH[save.wish[i]], e = $('wish' + i), ok = giving && f(giving.it.d), p = person(i); e.innerHTML = ''; e.append(text); if (ok) e.append(el('small', '', 'ぴったり！')); e.classList.toggle('ok', !!ok); e.hidden = !!gift; e.style.left = p[0] + 'px'; e.style.top = p[1] - 226 * p[2] + 'px'; }); }
const person = i => { const k = Math.min(1.5, (H - 300) / 330, W / 330); return [W * (wide ? (i ? .64 : .36) : (i ? .75 : .25)), H - (wide ? 110 : 150), k]; };
function payOf(d) { const ks = new Set(d.o.filter(o => o.t !== 'line').map(o => o.t)); return PAY + PAY_KIND * Math.min(8, ks.size) + PAY_EACH * Math.min(20, d.o.length); }
function give(i) {
  const it = giving.it, match = WISH[save.wish[i]][1](it.d), pay = payOf(it.d) * (match ? BONUS : 1);
  save.items = save.items.filter(q => q !== it); if (giving.isNew) save.hand = null; save.money += pay; save.given++; save.wish[i] = newWish(save.wish[1 - i]); keep();
  gift = { i, it, match, pay, t: 0, step: 0 }; $('gAsk').textContent = ''; $('gBack').hidden = true; $('wish0').hidden = $('wish1').hidden = true; snd('pop');
}
function giftStep(dt) {
  const q = gift; q.t += dt; const [x, y, k] = person(q.i);
  if (q.step === 0 && q.t > .45) { q.step = 1; snd('fan'); burst(x, y - 110 * k, IRO, 18, 260); $('gAsk').textContent = q.match ? `ぴったり！ お金${BONUS}倍！` : pick(THANKS); }
  if (q.step === 1 && q.t > .8) { q.step = 2; snd('coin'); for (let n = 0; n < 16; n++) bits.push({ x, y: y - 120 * k, coin: 1, vx: rnd(-150, 150), vy: rnd(-420, -200), c: '#ffc93c', a: -.3, r: 10, s: 0 }); words.push({ x, y: y - 230 * k, s: `＋${q.pay}円`, a: -.4, big: 1 }); $('yen').classList.remove('pop'); void $('yen').offsetWidth; $('yen').classList.add('pop'); }
  if (q.t > 2.3) { gift = null; giving = null; openShop(); }
}
$('gBack').onclick = () => { const q = giving; giving = null; openLook(q.it, q.isNew); };

// ---- 置き場を 買う ----
const RACK = { 12: { name: '大きな温室', cols: 4, rows: 3 }, 6: { name: '木の棚', cols: 3, rows: 2 }, 4: { name: '石の台', cols: 4, rows: 1 }, 3: { name: '窓べの台', cols: 3, rows: 1 } };
function openShop() {
  show('shop'); shown = save.money; $('shopYen').textContent = `${save.money}円`; $('shopBox').innerHTML = '';
  for (const n of [12, 6, 4, 3]) { const b = el('button', 'rack', `<img alt="" src="${pics['r' + n] ||= picture(() => { const w = 300, h = rackH(n, w); at(-w / 2, -h, () => drawRack(n, w)); }, .7)}"><strong>＋${n}個</strong><span>${RACK[n].name}</span><em>${PRICE[n]}円</em>`); b.type = 'button'; b.dataset.n = n; b.disabled = save.money < PRICE[n]; b.onclick = () => buy(n); $('shopBox').append(b); }
}
function buy(n) {
  if (scene !== 'shop' || save.money < PRICE[n]) return; const was = total(); save.money -= PRICE[n]; save.racks.push(n); keep(); show('shelf'); const r = L[L.length - 1]; r.drop = 1; dropped = save.racks.length - 1; dropT = 1; scGo = null; sc = lim(r.y + r.h / 2 - H / 2, 0, scEnd()); snd('don');
  const m = [1000, 500, 300, 200, 100, 50].find(m => was < m && total() >= m); if (m) { party(); toast(`置き場が${m}個をこえた！`, 3); } else toast(`置き場が${n}個増えた！ 全部で${total()}個`, 2.2); if (save.hand) setTimeout(() => { if (scene === 'shelf' && save.hand) openLook(save.hand, true); }, 1200);
}
$('toShop').onclick = () => { snd('pop'); openShop(); }; $('shopBack').onclick = () => { snd('pop'); show('shelf'); };

// ================= 置き場 =================
const demoOn = () => scene === 'title' && shelved().length < 30;                // さいしょの 画面は、見本を ならべる
let L = [], LH = 0, sc = 0, scV = 0, scGo = null, dropped = -1, dropT = 0;     // L = 棚の 場所、sc = スクロール
const cell = (n, w) => { const R = RACK[n], sw = (w - 20) / R.cols; return [sw, Math.min(sw * 1.12, 150) + 8]; }, head = n => n === 12 ? 46 : n === 3 ? 26 : 16, rackH = (n, w) => head(n) + RACK[n].rows * cell(n, w)[1] + 14;
function layout() {
  const cols = Math.max(1, Math.min(4, Math.floor((W - 12) / 350))), cw = Math.min(430, (W - 12 - 14 * (cols + 1)) / cols), x0 = (W - cols * cw - (cols - 1) * 14) / 2, ys = Array(cols).fill(134); let start = 0;
  L = (demoOn() ? Array(12).fill(12) : save.racks).map(n => { const c = ys.indexOf(Math.min(...ys)), r = { n, x: x0 + c * (cw + 14), y: ys[c], w: cw, h: rackH(n, cw), start }; ys[c] += r.h + 20; start += n; return r; }); LH = Math.max(...ys) + 110; sc = lim(sc, 0, scEnd());
}
const scEnd = () => Math.max(0, LH - H), slotAt = (r, i) => { const R = RACK[r.n], [sw, sh] = cell(r.n, r.w); return [r.x + 10 + (i % R.cols + .5) * sw, r.y + head(r.n) + ((i / R.cols | 0) + 1) * sh - 2, sw, sh]; };
function goSlot(s) { const r = L.find(r => s < r.start + r.n); if (!r) return; sc = lim(slotAt(r, s - r.start)[1] - H * .5, 0, scEnd()); const [x, y] = slotAt(r, s - r.start); burst(x, y - sc - 40, IRO, 12, 200); }
function drawRack(n, w) {                              // 左上が 0,0
  const R = RACK[n], h = rackH(n, w), [sw, sh] = cell(n, w), t = head(n); g.save(); g.lineWidth = 4; g.strokeStyle = INK;
  if (n === 12) { poly('#e8f7f0', 1, [2, 34], [w * .16, 4], [w * .84, 4], [w - 2, 34]); g.lineWidth = 3; for (const q of [.3, .5, .7]) { g.beginPath(); g.moveTo(w * (.5 + (q - .5) * 1.35), 34); g.lineTo(w * q, 4); g.stroke(); } g.lineWidth = 4; box(3, 32, w - 6, h - 34, 6, '#bfe6da'); g.save(); g.lineWidth = 3; g.strokeStyle = '#fff'; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(10 + i * sw, 36); g.lineTo(10 + i * sw, h - 6); g.stroke(); } g.restore(); }
  if (n === 6) { box(3, 3, w - 6, h - 6, 8, '#8a5636'); box(10, 10, w - 20, h - 20, 3, '#e9bd82', 0); }
  if (n === 4) { box(6, 6, w - 12, h - 12, 12, '#77878f'); g.save(); g.globalAlpha = .35; for (let i = 0; i < 12; i++) oval(20 + i * 67 % (w - 40), 18 + i * 31 % (h - 40), 9, 5, '#c9d4d8', 0); g.restore(); }
  if (n === 3) { box(4, 14, w - 8, h - 18, 4, '#fff'); box(13, 23, w - 26, h - 36, 2, '#9fdcf0'); oval(w * .3, 46, 26, 9, '#fff', 0); oval(w * .72, 62, 32, 10, '#fff', 0); g.fillStyle = '#fff'; for (const q of [1 / 3, 2 / 3]) g.fillRect(w * q - 4, 23, 8, h - 36); for (let i = 0; i < 9; i++) { const x = 4 + i * (w - 8) / 9, q = (w - 8) / 9; path(`M${x} 6L${x + q} 6L${x + q} 24A${q / 2} 11 0 0 1 ${x} 24Z`, i % 2 ? '#fffaf0' : '#e2543c'); } }
  const c = { 12: '#fffaf0', 6: '#a86a3c', 4: '#aab7be', 3: '#c99257' }[n]; for (let i = 1; i <= R.rows; i++) box(5, t + i * sh - 5, w - 10, 11, 4, c); g.restore();
}
function drawShelf() {
  // うしろは 大きな 温室の かべ
  g.fillStyle = '#1f6458'; g.fillRect(0, 0, W, H); g.fillStyle = '#287566'; const p = 120, o = -(sc * .4 % p); for (let y = o - p; y < H + p; y += p) for (let x = (W % p) / 2 - p; x < W; x += p) { g.beginPath(); g.roundRect(x + 5, y + 5, p - 10, p - 10, 8); g.fill(); }
  const items = scene === 'title' ? (!demoOn() ? shelved() : demo ||= Array.from({ length: 144 }, (_, i) => ({ id: 'd' + i, d: omakase(i), s: i }))) : shelved(), at_ = new Map(items.map(i => [i.s, i]));
  for (const r of L) {
    if (r.y - sc > H + 40 || r.y + r.h - sc < -40) continue; const d = L.indexOf(r) === dropped ? dropT : 0, up = d > 0 ? -Math.abs(cos((1 - d) * Math.PI * 2.5)) * d * d * 260 : 0;
    at(r.x, r.y - sc + up, () => drawRack(r.n, r.w));
    for (let i = 0; i < r.n; i++) { const [x, y0, sw, sh] = slotAt(r, i), y = y0 - sc + up, it = at_.get(r.start + i); if (y < -10 || y - sh > H + 10) continue;
      if (it) { const k = Math.min(sw * .95 / 170, (sh - 10) / 166), h = it.hop || 0; small(it, x, y - 3 - sin(h * Math.PI) * 16, k); }
      else { g.save(); g.strokeStyle = 'rgba(59,52,48,.3)'; g.lineWidth = 3; g.setLineDash([6, 7]); oval(x, y - sh * .42, sw * .27, sw * .27, 'rgba(255,255,255,.25)'); g.setLineDash([]); g.lineWidth = 5; for (const [a, b] of [[8, 0], [0, 8]]) { g.beginPath(); g.moveTo(x - a, y - sh * .42 - b); g.lineTo(x + a, y - sh * .42 + b); g.stroke(); } g.restore(); } }
  }
}
function shelfTap(x, y) {
  y += sc; for (const r of L) if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) for (let i = 0; i < r.n; i++) { const [cx, by, sw, sh] = slotAt(r, i); if (Math.abs(x - cx) < sw / 2 && y > by - sh && y <= by + 6) { const it = shelved().find(q => q.s === r.start + i); snd('pop'); if (it) openLook(it); else openCraft(); return; } }
}

// ================= 部屋 ================= 高さ 1000、横 ROOM
const ROOM = 1500, SURF = [[70, 400, 640, .92], [520, 900, 560, 1], [980, 1420, 250, .82], [980, 1420, 430, .82], [980, 1420, 612, .85]];   // かざれる 台：左、右、高さ、大きさ
const SPOTS = [[610, 560], [810, 560], [1080, 430], [1200, 430], [1320, 430], [1080, 250], [1320, 250], [1200, 250], [1080, 612], [1320, 612], [1200, 612], [150, 640], [320, 640], [710, 560], [450, 760], [950, 770], [700, 800], [250, 800], [1200, 800], [1400, 780], [80, 850], [580, 850], [820, 860], [1070, 870]];
let cam = 420, camV = 0, camGo = null;
const camEnd = () => { const v = W / S; return v >= ROOM ? [(ROOM - v) / 2, (ROOM - v) / 2] : [0, ROOM - v]; }, floorMax = () => 1000 - 104 / S;
const scaleAt = i => { const s = SURF.find(s => s[2] === i.y && i.x >= s[0] && i.x <= s[1]); return s ? s[3] : mix(.95, 1.35, lim((i.y - 670) / 330)); };
function settle(i) { i.x = lim(i.x, 60, ROOM - 60); if (i.y > 690) { i.y = lim(i.y, 715, Math.max(720, floorMax())); return; } const s = SURF.filter(s => i.x > s[0] - 40 && i.x < s[1] + 40).sort((a, b) => Math.abs(a[2] - i.y) - Math.abs(b[2] - i.y))[0]; if (s && Math.abs(s[2] - i.y) < 190) { i.x = lim(i.x, s[0], s[1]); i.y = s[2]; } else i.y = 725; }
function room() {
  const n = save.night; g.save(); g.lineWidth = 5; g.fillStyle = '#f7b25c'; g.fillRect(-900, -900, 3300, 1560); g.fillStyle = '#f4a446'; for (let x = -900; x < 2400; x += 90) g.fillRect(x, -900, 45, 1560);
  box(-900, 640, 3300, 26, 0, '#fffaf0'); g.fillStyle = '#b8703f'; g.fillRect(-900, 666, 3300, 1200); g.fillStyle = '#a86236'; for (let i = 0; i < 9; i++) g.fillRect(-900, 706 + i * i * 7 + i * 34, 3300, 5);
  // 窓
  box(560, 130, 300, 260, 10, '#fffaf0'); box(578, 148, 264, 224, 4, n ? '#26356b' : '#9fdcf0'); g.save(); g.beginPath(); g.rect(581, 151, 258, 218); g.clip(); if (n) { for (let i = 0; i < 14; i++) star(590 + i * 67 % 240, 160 + i * 37 % 150, 5 + sin(time * 3 + i) * 2, '#fff3c0', 4, .35); oval(790, 200, 24, 24, '#fff3c0', 0); } else { oval(640 + sin(time * .2) * 20, 215, 46, 17, '#fff', 0); oval(770 + sin(time * .2) * 20, 250, 52, 18, '#fff', 0); } path('M560 380Q640 290 720 340T860 320L860 390Z', n ? '#2f5a4a' : '#8dbb4e', 0); g.restore(); box(702, 148, 14, 224, 0, '#fffaf0'); for (const [x, d] of [[540, 1], [880, -1]]) path(`M${x} 118L${x + d * 74} 118Q${x + d * 66} 260 ${x + d * 8} 400L${x - d * 6} 400Z`, '#2f93a8'); box(520, 106, 380, 16, 8, '#8a5636');
  // 机
  box(540, 566, 22, 170, 4, '#8a5636'); box(858, 566, 22, 170, 4, '#8a5636'); box(505, 556, 410, 26, 8, '#c99257'); box(740, 582, 110, 60, 6, '#e0a46a'); oval(795, 612, 8, 8, GOLD);
  // 棚
  box(955, 150, 490, 530, 10, '#2c7a6b'); for (const y of [250, 430, 612]) { box(972, y - 150 + (y === 250 ? 16 : 0), 456, 150 - (y === 250 ? 16 : 0), 4, '#1f6458', 0); box(960, y - 2, 480, 16, 4, '#46a08c'); }
  // ベッド
  box(40, 540, 24, 200, 8, '#8a5636'); box(420, 610, 20, 130, 8, '#8a5636'); box(56, 636, 370, 78, 14, '#f3a5b5'); box(56, 636, 370, 22, 10, '#fffaf0'); box(64, 604, 92, 38, 16, '#fff');
  // じゅうたん
  oval(720, 830, 330, 80, '#e2543c'); oval(720, 830, 285, 62, '#ffc93c', 0); oval(720, 830, 235, 46, '#e2543c', 0); g.restore();
}
const shadow = (w, a = .2) => oval(0, 0, w, w * .16, `rgba(40,25,15,${a})`, 0);
function drawRoom() {
  const items = save.items.filter(i => i.s === undefined); g.save(); g.translate(-cam * S, oy); g.scale(S, S); room();
  if (save.night) { g.fillStyle = 'rgba(18,24,62,.58)'; g.fillRect(-900, -900, 3300, 2900); g.save(); g.globalCompositeOperation = 'lighter'; for (const i of items) { const r = 190 * scaleAt(i), y = i.y - 70 * scaleAt(i), q = g.createRadialGradient(i.x, y, 10, i.x, y, r); q.addColorStop(0, 'rgba(255,220,140,.42)'); q.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = q; g.fillRect(i.x - r, y - r, r * 2, r * 2); } g.restore(); }
  const held = drag?.it && drag.moved ? drag.it : null; for (const i of [...items].sort((a, b) => a === held ? 1 : b === held ? -1 : a.y - b.y)) { if (Math.abs(i.x - cam - W / S / 2) > W / S / 2 + 130) continue; at(i.x, i.y, () => { if (i !== held) shadow(74); at(0, -sin((i.hop || 0) * Math.PI) * 34, () => small(i, 0, 0, 1), i === held ? sin(time * 9) * .05 : 0, i === held ? 1.1 : 1); }, 0, scaleAt(i)); }
  g.restore();
}

// ================= 作る =================
const isGroup = t => !!GROUP[t];
let mk = null;                                         // d 中身、it 直している もの、back 戻す ため、sel えらんだ かざり
const PENS = { road: '道路', rail: '線路', river: '川', pen: '色ペン', niji: '虹ペン', iron: '鉄の線', hanko: '花スタンプ', tile: '星スタンプ', tama: 'ガラス玉', keshi: '消しゴム' }, DIG = { up: '盛る', down: 'ほる', flat: '平らに' };
function openCraft(it = null, isNew = false) {
  audioOn(); const dr = !it && save.draft; mk = { d: copy(it ? it.d : dr || blank()), it, isNew, back: [], tab: it || dr ? 'wafu' : 'pot', pen: 'road', dig: 'up', c: IRO[0], sel: null, act: null };
  show('craft'); if (dr) toast('さっきの続きだよ', 1.4); $('iro').innerHTML = ''; for (const c of IRO) { const b = el('button', 'iro'); b.type = 'button'; b.style.background = c; b.setAttribute('aria-label', '色'); b.onclick = () => { mk.c = c; mk.picked = 1; const o = mk.sel; if (isGroup(mk.tab) && o && o.c) { mark(); o.c = c; done(); } snd('pop'); marks(); }; $('iro').append(b); }
  tab(mk.tab); size();
}
const mark = () => { mk.back.push(JSON.stringify(mk.d)); if (mk.back.length > 50) mk.back.shift(); };             // 「戻す」の ために おぼえておく
function done() { if (!mk.it) { save.draft = mk.d.o.length || mk.back.length ? mk.d : null; keep(); } want(); $('undo').disabled = !mk.back.length; }
function want() { $('want').innerHTML = ''; [0, 1].forEach(i => { const [t, f] = WISH[save.wish[i]], ok = f(mk.d), e = el('span', ok ? 'ok' : ''); e.textContent = ok ? `${WHO[i]}にぴったり！` : t; $('want').append(e); if (ok && !mk['ok' + i]) snd('ok'); mk['ok' + i] = ok; }); }
function tab(name) {
  mk.tab = name; mk.sel = null; const box_ = $('tray'); box_.innerHTML = ''; box_.scrollLeft = 0; const add = (img, text, f, k, cls = '') => { const b = el('button', 'card ' + cls, `${img ? `<img alt="" src="${img}">` : ''}<span>${text}</span>`); b.type = 'button'; b.dataset.k = k; b.onclick = f; box_.append(b); };
  const mini = (key, o) => pics[key] ||= picture(() => tera(1, { ...blank('cube'), ...o }), .9);
  if (name === 'pot') { add('', 'おまかせ', () => { mark(); mk.d = omakase(); snd('fan'); burst(fx, fy - 80 * F, IRO, 16, 260); done(); marks(); }, 'any', 'go'); for (const k in POTS) add(pics['p' + k] ||= picture(() => tera(1, blank(k)), .9), POTS[k][2], () => set('pot', k), k); add('', '全部消す', () => { mark(); mk.d = blank(mk.d.pot); snd('paper'); toast('からっぽ！「戻す」で元どおり', 1.6); done(); marks(); }, 'clear'); }
  if (name === 'sky') for (const k in SKY) add(mini('s' + k, { sky: k, h: Array(21).fill(12) }), SKY[k][0], () => set('sky', k), k);
  if (name === 'gnd') for (const k in GND) add(mini('g' + k, { g: k, h: Array(21).fill(90) }), GND[k][0], () => set('g', k), k);
  if (isGroup(name)) for (const k of GROUP[name][1].split(' ')) { const T = THINGS[k]; add(pics['t' + k] ||= picture(() => T.draw(T.c0, 1.2), (T.k || 1) * 3), T.name, () => put(k), k); }
  if (name === 'pen') for (const k in PENS) add(pics['e' + k] ||= picture(() => { if (MARKS[k]) at(0, 0, () => MARKS[k].draw(k === 'tama' ? '#2f93a8' : MARKS[k].c0), 0, 3); else if (k === 'keshi') { box(-40, -50, 80, 44, 8, '#fff'); box(-10, -54, 54, 52, 6, '#2f93a8'); } else drawOne({ t: 'line', c: k === 'pen' ? '#cf4a34' : k, p: ROADS.includes(k) ? [[-40, -20], [-14, -44], [14, -20], [40, -44]] : [[-40, -20], [-20, -50], [0, -20], [20, -50], [40, -20]] }, 0); }), PENS[k], () => { mk.pen = k; snd('pop'); marks(); }, k);
  marks(); want();
}
function set(key, v) { if (mk.d[key] === v) return; mark(); mk.d[key] = v; snd('set'); burst(fx, fy - 70 * F, '#fff', 8, 200); done(); marks(); }
function marks() {                                     // えらんでいる ものに 印を つけて、下の ボタンを ならべる
  const t = mk.tab, now = { pot: mk.d.pot, sky: mk.d.sky, gnd: mk.d.g, pen: mk.pen }[t], o = mk.sel; document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); for (const b of $('tray').children) b.classList.toggle('sel', b.dataset.k === now);
  const T = $('tools'), add = (text, f, on) => { const b = el('button', on ? 'sel' : '', text); b.type = 'button'; b.onclick = f; T.append(b); }; T.innerHTML = '';
  if (t === 'gnd') for (const k in DIG) add(DIG[k], () => { mk.dig = k; snd('pop'); marks(); }, mk.dig === k);
  if (isGroup(t) && o) { const go = f => () => { mark(); f(); snd('pop'); done(); marks(); }; add('大きく', go(() => o.s = +Math.min(4, o.s * 1.2).toFixed(2))); add('小さく', go(() => o.s = +Math.max(.3, o.s / 1.2).toFixed(2))); add('回す', go(() => o.r = +(((o.r || 0) + Math.PI / 8) % TAU).toFixed(3))); add('反対', go(() => o.f = -(o.f || 1))); add('後ろ', go(() => mk.d.o.unshift(...mk.d.o.splice(mk.d.o.indexOf(o), 1)))); add('もう1個', () => { if (full()) return; mark(); const c = { ...o, x: Math.round(lim(o.x + 18, -72, 72)) }; if (c.x === o.x) c.x -= 30; const n = THINGS[o.t]?.run && near(mk.d, o.x, o.y); if (n) { c.x = o.x; c.y = o.y; c.u = (o.u ?? n.u) + 45; } mk.d.o.push(c); mk.sel = c; snd('pop'); done(); marks(); }); add('消す', () => { mark(); mk.d.o.splice(mk.d.o.indexOf(o), 1); mk.sel = null; snd('paper'); done(); marks(); }); }
  const iro = (isGroup(t) && (!o || o.c)) || (t === 'pen' && ['pen', 'hanko', 'tile', 'tama'].includes(mk.pen)); $('iro').style.visibility = iro ? '' : 'hidden'; [...$('iro').children].forEach((b, i) => b.classList.toggle('sel', IRO[i] === (isGroup(t) ? o ? o.c : mk.picked && mk.c : mk.c))); $('undo').disabled = !mk.back.length;
}
const full = () => { if (mk.d.o.length < MAX) return false; toast('もういっぱい！', 1.4); return true; };
const inPot = (x, y) => [Math.round(lim(x, -74, 74)), Math.round(lim(y, -146, -2))], freeAt = p => [(p[0] - fx) / F, (p[1] - fy) / F];
// 車を 道に のせる。anywhere = どこに 道が あっても のせる
function ride(o, anywhere) { if (!THINGS[o.t]?.run) return; if (anywhere) { const l = mk.d.o.filter(isRun).filter(l => l.p.length > 1 && lenOf(l).len >= 20); if (!l.length) { toast('「道・ペン」で道路をかくと走るよ！', 2); return; } const p = pick(pick(l).p); o.x = p[0]; o.y = p[1]; } const n = near(mk.d, o.x, o.y); if (n) o.u = +(n.u - time * SPEED).toFixed(1); }
const roomy = () => { let best = 0, far = -1; for (let i = 0; i < 9; i++) { const x = Math.round(rnd(-50, 50)), e = Math.min(99, ...mk.d.o.filter(o => THINGS[o.t]).map(o => Math.abs(o.x - x))); if (e > far) { far = e; best = x; } } return best; };       // すいている ところを さがす
function put(k) { if (full()) return; mark(); const T = THINGS[k], x = roomy(), o = { t: k, x, y: Math.round(lim(landY(mk.d, x) - (T.up || -5), -110, -4)), s: +((T.s || 1) * .8).toFixed(2) }; ride(o, true); if (T.c0) o.c = mk.picked ? mk.c : T.c0; mk.d.o.push(o); mk.sel = o; snd('pop'); burst(fx + x * F, fy + (o.y - 20) * F, o.c || GOLD, 8); done(); marks(); }
function hit(x, y, lines) {                            // さわった ところに ある もの（いちばん 手前）
  for (let i = mk.d.o.length - 1; i >= 0; i--) { const o = mk.d.o[i]; if (o.t === 'line') { if (!lines) continue; for (let j = 0; j < o.p.length; j++) { const a = o.p[j], b = o.p[j + 1] || a, q = lim(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1)); if (Math.hypot(x - mix(a[0], b[0], q), y - mix(a[1], b[1], q)) < 8) return o; } } else { const s = o.s || 1, m = MARKS[o.t], [ox, oy_] = pos_(mk.d, o, time), c = oy_ - (m ? 12 * s : 22 * s); if (Math.hypot(x - ox, y - c) < Math.max(12, (m ? 13 : 24) * s)) return o; } } return null;
}
function craftDown(p) {
  const [x, y] = freeAt(p); if (Math.abs(x) > 92 || y > 16 || y < -172) { if (mk.sel) { mk.sel = null; marks(); } return; }
  if (mk.tab !== 'gnd' && mk.tab !== 'pen') { const o = hit(x, y); if (o && !isGroup(mk.tab)) tab(Object.keys(GROUP).find(k => GROUP[k][1].split(' ').includes(o.t)) || 'iroiro'); mk.sel = o; if (o) { mark(); mk.act = { k: 'move', o, dx: pos_(mk.d, o, time)[0] - x, dy: pos_(mk.d, o, time)[1] - y, x, y }; snd('pop'); } marks(); return; }
  mark(); mk.act = { k: mk.tab === 'gnd' ? 'dig' : mk.pen, p, x: -999, y: 0 }; craftMove(p, true);
}
function craftMove(p, first) {
  const a = mk.act; if (!a) return; a.p = p; const d = mk.d, [x, y] = freeAt(p), [ix, iy] = inPot(x, y);
  if (a.k === 'move') { if (!a.did && Math.hypot(x - a.x, y - a.y) < 2.5) return; const [u, v] = inPot(x + a.dx, y + a.dy); a.o.x = u; a.o.y = v; held = a.o; a.did = 1; return; }
  if (a.k === 'dig') { if (!first && time - (a.t || 0) < .045) return; a.t = time; a.did = 1; const c = (x + 80) / 8, wt = (i, r) => Math.max(0, 1 - Math.abs(i - c) / r), avg = d.h.reduce((q, v, i) => [q[0] + v * wt(i, 3.5), q[1] + wt(i, 3.5)], [0, 0]); d.h = d.h.map((v, i) => +lim(mk.dig === 'flat' ? mix(v, avg[0] / (avg[1] || 1), wt(i, 3.2) * .6) : v + (mk.dig === 'up' ? 1 : -1) * wt(i, 3.2) * (first ? 8 : 3.4), 12, 130).toFixed(1)); snd('dig'); if (Math.random() < .4) burst(p[0], p[1], GND[d.g][1], 3, 120); return; }
  if (a.k === 'keshi') { const o = hit(x, y, true); if (o) { d.o.splice(d.o.indexOf(o), 1); a.did = 1; snd('paper'); burst(p[0], p[1], '#fff', 6, 140); } return; }
  if (['pen', 'niji', 'iron', ...ROADS].includes(a.k)) { if (first) { if (full()) return; a.l = { t: 'line', c: a.k === 'pen' ? mk.c : a.k, p: [[ix, iy], [ix, iy]] }; d.o.push(a.l); a.did = 1; } else if (a.l && Math.hypot(ix - a.x, iy - a.y) > 3 && a.l.p.length < 220) a.l.p.push([ix, iy]); else return; a.x = ix; a.y = iy; snd('pen'); return; }
  if (Math.hypot(x - a.x, y - a.y) < 22 || (!first && d.o.length >= MAX) || (first && full())) return; a.x = x; a.y = y; d.o.push({ t: a.k, x: ix, y: iy + 12, s: 1, c: mk.c }); a.did = 1; snd('pop'); burst(p[0], p[1], mk.c, 5, 120);
}
function craftUp() { const a = mk?.act; if (!a) return; mk.act = null; if (a.did) { if (a.k === 'move') { held = null; ride(a.o); snd('set'); } if (isRoad(a.l || {}) && a.k !== 'river' && !mk.d.o.some(o => KURUMA.includes(o.t))) toast('「町」の車を置くと走るよ！', 2); done(); } else mk.back.pop(); $('undo').disabled = !mk.back.length; }
$('undo').onclick = () => { if (!mk.back.length) return; mk.act = null; mk.sel = null; mk.d = JSON.parse(mk.back.pop()); snd('paper'); done(); marks(); };
$('fin').onclick = () => {
  craftUp(); if (!mk.d.o.length) { toast('なにか1つ、かざりを置いてね', 1.6); snd('no'); tab('wafu'); return; }
  let it = mk.it; const isNew = !it || mk.isNew; if (it) it.d = copy(mk.d); else { it = { id: save.id++, d: copy(mk.d) }; save.draft = null; } if (isNew) save.hand = it; mk = null; keep(); openLook(it, isNew); if (isNew) party(); else snd('ok');
};
$('quit').onclick = () => { craftUp(); const { it, isNew } = mk; if (it) { if (mk.d.o.length) it.d = copy(mk.d); mk = null; keep(); openLook(it, isNew); } else { mk = null; show('shelf'); if (save.draft) toast('続きは「作る！」でできるよ', 1.8); } };
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { snd('pop'); tab(b.dataset.t); });
function drawCraft() {
  g.fillStyle = '#ffd35c'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffdb78'; for (let y = 0, i = 0; y < fy; y += 44, i++) for (let x = i % 2 * 44; x < W + 20; x += 88) { g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); }
  g.fillStyle = '#c4683f'; g.fillRect(0, fy - 14 * F, W, H); g.fillStyle = '#d98055'; g.fillRect(0, fy - 14 * F, W, 8);
  at(fx, fy, () => { oval(0, 0, 92, 8, 'rgba(60,25,10,.25)', 0); tera(time, mk.d); const o = mk.sel; if (o && isGroup(mk.tab)) { const s = o.s || 1, [ox, oy_] = pos_(mk.d, o, time); g.save(); g.lineWidth = 3; g.setLineDash([7, 6]); g.lineDashOffset = -time * 20; for (const c of ['#fff', INK]) { g.strokeStyle = c; g.beginPath(); g.arc(ox, oy_ - 22 * s, 30 * s, 0, TAU); g.stroke(); g.lineDashOffset -= 6.5; } g.restore(); } }, 0, F);
}

// ================= えがく =================
function drawLook() { g.fillStyle = '#2c7a6b'; g.fillRect(0, 0, W, H); const y = H * (wide ? .74 : .64), s = Math.min(W / 200, H / (wide ? 270 : 330)), k = ease(look.t * 4), n = 14; g.fillStyle = '#358c7a'; for (let i = 0; i < n; i++) { const a = i * TAU / n + time * .12, r = W + H; g.beginPath(); g.moveTo(W / 2, y - 70 * s); g.lineTo(W / 2 + cos(a) * r, y + sin(a) * r); g.lineTo(W / 2 + cos(a + .22) * r, y + sin(a + .22) * r); g.fill(); } oval(W / 2, y + 3, 96 * s, 13 * s, '#c99257'); at(W / 2, y, () => tera(time, look.it.d), 0, s * k * (1 + sin(lim(look.t * 2) * Math.PI) * .12)); }
function drawGuest() {
  const [, py, k] = person(0), gy = py - 40 * k; g.fillStyle = '#8fdcf2'; g.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) { const x = (i * 170 + time * 9) % (W + 200) - 100; oval(x, 120 + i % 2 * 60, 46, 15, '#fff', 0); oval(x + 12, 110 + i % 2 * 60, 24, 17, '#fff', 0); }
  g.fillStyle = '#7cc05a'; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 8; i++) g.lineTo(W * i / 8, gy - 40 - sin(i * 1.3) * 26); g.lineTo(W, H); g.fill(); g.fillStyle = '#f0d79a'; g.fillRect(0, gy, W, H); g.fillStyle = '#dfc07a'; g.fillRect(0, gy, W, 7);
  for (let i = 0; i < 2; i++) { const [x, y, k] = person(i), mine = gift && gift.i === i && gift.t > .45, away = gift && gift.i !== i; g.save(); if (away) g.globalAlpha = .45; at(x, y, () => { shadow(46); hito(time + i * 1.3, i, { joy: mine ? 1 : 0, hold: gift && gift.i === i ? 0 : 0 }); }, 0, k); g.restore(); }
  const it = giving?.it; if (it) { const s = Math.min(W / 420, H / 760) * 1.05, y0 = H - 16; if (!gift) at(W / 2, y0 + sin(time * 3) * 4, () => tera(time, it.d), 0, s); else { const [x, y, k] = person(gift.i), q = ease(gift.t / .45), up = gift.t > .45 ? -Math.abs(sin(time * 9)) * 26 * k : 0; at(mix(W / 2, x, q), mix(y0, y - 222 * k, q) - sin(q * Math.PI) * 60 + up, () => tera(time, it.d), 0, mix(s, .62 * k, q)); } }
}
function draw() {
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineWidth = 5; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
  if (scene === 'craft') drawCraft(); else if (scene === 'look') drawLook(); else if (scene === 'guest') drawGuest(); else if (scene === 'room') drawRoom(); else drawShelf(); refresh();
  for (const b of bits) { g.save(); g.globalAlpha = 1 - Math.max(0, b.a); g.translate(b.x, b.y); if (b.coin) { g.lineWidth = 3; oval(0, 0, 11 * Math.abs(cos(time * 9 + b.vx)) + 1, 11, b.c); } else { g.rotate(b.s + b.a * 5); g.fillStyle = b.c; g.fillRect(-b.r, -b.r * .6, b.r * 2, b.r * 1.2); } g.restore(); }
  g.save(); g.textAlign = 'center'; for (const w of words) { g.font = `${w.big ? 40 : 20}px "Mochiy Pop One",sans-serif`; g.lineWidth = w.big ? 11 : 7; g.globalAlpha = lim((1 - w.a) * 3); const x = lim(w.x, 100, W - 100), y = Math.max(w.y, 150) - ease(w.a + .4) * 26; g.strokeStyle = INK; g.strokeText(w.s, x, y); g.fillStyle = w.big ? '#ffc93c' : '#fffaf0'; g.fillText(w.s, x, y); } g.restore();
}
function step(dt) {
  time += dt; if (sayT > 0 && (sayT -= dt) <= 0) $('toast').hidden = true;
  for (const b of bits) { b.a += dt * 1.4; b.vy += (b.coin ? 700 : 420) * dt; b.x += b.vx * dt; b.y += b.vy * dt; } bits = bits.filter(b => b.a < 1); for (const w of words) w.a += dt * .8; words = words.filter(w => w.a < 1);
  if (shown !== save.money && !(gift && gift.step < 2)) { shown = Math.abs(save.money - shown) < 2 ? save.money : shown + (save.money - shown) * Math.min(1, dt * 5); $('yen').textContent = `${Math.round(shown)}円`; }
  if (dropT > 0) dropT = Math.max(0, dropT - dt * 1.3); if (look) look.t += dt; if (gift) giftStep(dt);
  if (scene === 'title' && !calm) sc = (1 - cos(time * .15)) * .5 * scEnd(); if (scene === 'craft' && mk.act?.k === 'dig') craftMove(mk.act.p, false);
  if (scene === 'shelf' && !drag) { sc = lim(sc + scV * dt, 0, scEnd()); scV *= Math.pow(.05, dt); }
  if (scene === 'room') { if (camGo !== null) { camGo = lim(camGo, ...camEnd()); cam += (camGo - cam) * Math.min(1, dt * 6); if (Math.abs(camGo - cam) < 1) camGo = null; } else if (!drag) { cam = lim(cam + camV * dt, ...camEnd()); camV *= Math.pow(.04, dt); }
    if (drag?.it && drag.moved) { const e = 46; if (drag.sx < e) cam -= 520 * dt; if (drag.sx > W - e) cam += 520 * dt; cam = lim(cam, ...camEnd()); drag.it.x = cam + drag.sx / S; drag.it.y = (drag.sy - oy) / S + 60; } }
  for (const i of save.items) if (i.hop) i.hop = Math.max(0, i.hop - dt * 2.4);
}

// ================= ゆび =================
let drag = null, ptr = null;
const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
cv.addEventListener('pointerdown', e => {
  if (ptr !== null) return; ptr = e.pointerId; audioOn(); const [x, y] = pos(e); try { cv.setPointerCapture(ptr); } catch (err) {}
  if (scene === 'craft') return craftDown([x, y]);
  if (scene === 'guest') { if (gift) return; for (const i of [0, 1]) { const [px, py, k] = person(i); if (Math.abs(x - px) < 75 * k && y > py - 320 * k && y < py + 20) { audioOn(); if (giving) give(i); else { snd('pop'); openCraft(); } return; } } return; }
  if (scene === 'shelf') { drag = { x0: x, y0: y, s0: sc, ly: y, lt: performance.now() }; scV = 0; }
  if (scene === 'room') { camGo = null; camV = 0; const u = cam + x / S, v = (y - oy) / S, it = save.items.filter(i => i.s === undefined).sort((a, b) => b.y - a.y).find(i => { const s = scaleAt(i); return Math.abs(u - i.x) < 80 * s && v < i.y + 12 && v > i.y - 165 * s; }); drag = { it, x0: x, y0: y, sx: x, sy: y, cam0: cam, lx: x, lt: performance.now() }; }
});
cv.addEventListener('pointermove', e => {
  if (e.pointerId !== ptr) return; const [x, y] = pos(e); if (scene === 'craft') return craftMove([x, y], false); if (!drag) return; const n = performance.now(); if (!drag.moved && Math.hypot(x - drag.x0, y - drag.y0) > 9) { drag.moved = true; if (drag.it) snd('pop'); } if (!drag.moved) return;
  if (scene === 'shelf') { sc = lim(drag.s0 - (y - drag.y0), 0, scEnd()); if (n - drag.lt > 8) { scV = lim(-(y - drag.ly) / ((n - drag.lt) / 1000), -4000, 4000); drag.ly = y; drag.lt = n; } }
  if (scene === 'room') { drag.sx = x; drag.sy = y; if (!drag.it) { cam = lim(drag.cam0 - (x - drag.x0) / S, ...camEnd()); if (n - drag.lt > 8) { camV = lim(-(x - drag.lx) / S / ((n - drag.lt) / 1000), -2600, 2600); drag.lx = x; drag.lt = n; } } }
});
const lift = e => {
  if (e.pointerId !== ptr) return; ptr = null; if (scene === 'craft') return craftUp(); const d = drag; drag = null; if (!d) return; if (d.moved && performance.now() - d.lt > 80) scV = camV = 0;
  if (scene === 'shelf' && !d.moved && e.type === 'pointerup') shelfTap(d.x0, d.y0); if (scene === 'room' && d.it) { if (d.moved) { settle(d.it); snd('set'); keep(); } else if (e.type === 'pointerup') { snd('pop'); openLook(d.it); } }
};
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
cv.addEventListener('wheel', e => { if (scene === 'shelf') sc = lim(sc + e.deltaY, 0, scEnd()); if (scene === 'room') cam = lim(cam + (e.deltaX || e.deltaY) / S, ...camEnd()); }, { passive: true });

// ================= ボタン =================
$('go').onclick = () => { audioOn(); snd('ok'); sc = 0; if (save.hand) openLook(save.hand, true); else if (!save.items.length && !save.given) openCraft(); else show('shelf'); };
$('make').onclick = () => openCraft();
document.querySelectorAll('#nav [data-go]').forEach(b => b.onclick = () => { snd('pop'); giving = null; if (b.dataset.go === 'guest') openGuest(); else show(b.dataset.go); });
$('night').onclick = () => { save.night = !save.night; keep(); hud(); snd('ok'); };
$('mute').onclick = () => { mute = !mute; $('mute').setAttribute('aria-pressed', mute); if (out) out.gain.value = mute ? 0 : .7; };
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });

new ResizeObserver(() => { size(); if (scene === 'guest') wishes(); draw(); }).observe(stage); show('title');
let prev = 0; const loop = n => { const dt = Math.min(.05, (n - prev) / 1000 || 0); prev = n; if (scene !== 'shop') { step(dt); draw(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
