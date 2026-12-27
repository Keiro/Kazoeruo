// できたときのエフェクト（紙ふぶき・花火・星・キャラクター）
import { svg } from './art.js';
import { sfx } from './audio.js';
import { randInt, shuffle } from './logic.js';

const COLORS = ['#ee3b32', '#ffd23c', '#2f86ea', '#4caf3f', '#ff9a1f', '#ffffff', '#ff7ab8'];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let canvas, g, bits = [], frame = 0, last = 0, W = 0, H = 0;

export function initFx() {
  canvas = document.getElementById('fx');
  g = canvas.getContext('2d');
  const fit = () => {
    const d = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    canvas.width = W * d; canvas.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
  };
  addEventListener('resize', fit);
  fit();
}

function run(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  g.clearRect(0, 0, W, H);
  bits = bits.filter((b) => (b.life -= dt) > 0 && b.y < H + 40);
  for (const b of bits) {
    b.vy += b.fall * dt;
    b.vx *= 1 - b.drag * dt; b.vy *= 1 - b.drag * dt;
    b.x += b.vx * dt; b.y += b.vy * dt; b.spin += b.turn * dt;
    g.save();
    g.globalAlpha = Math.min(1, b.life * 2.5);
    g.translate(b.x, b.y); g.rotate(b.spin); g.fillStyle = b.color;
    if (b.kind === 'paper') { g.scale(1, Math.cos(b.spin * 2.3)); g.fillRect(-b.r, -b.r * 0.6, b.r * 2, b.r * 1.2); }
    else if (b.kind === 'star') { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? b.r * 0.45 : b.r, a = (i * Math.PI) / 5; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } g.fill(); }
    else { g.beginPath(); g.arc(0, 0, b.r, 0, 7); g.fill(); }
    g.restore();
  }
  frame = bits.length ? requestAnimationFrame(run) : 0;
  if (!frame) g.clearRect(0, 0, W, H);
}
function add(list) {
  if (calm.matches) list = list.slice(0, 12);
  bits.push(...list);
  if (bits.length > 700) bits.splice(0, bits.length - 700);
  if (!frame) { last = performance.now(); frame = requestAnimationFrame(run); }
}
const R = (a, b) => a + Math.random() * (b - a);
const bit = (o) => ({ kind: 'paper', r: R(5, 11), color: COLORS[randInt(0, COLORS.length - 1)], spin: R(0, 6), turn: R(-7, 7), life: 2.6, fall: 620, drag: 1.1, ...o });

export function confetti() {
  const v = Math.min(1300, H * 1.5);
  for (const [x, dir] of [[0, 1], [W, -1]]) add(Array.from({ length: 70 }, () => bit({ x, y: H * 0.75, vx: dir * R(80, W * 1.1), vy: -R(v * 0.4, v) })));
}
export function burst(x, y, n = 14, kind = 'star') {
  add(Array.from({ length: n }, () => { const a = R(0, 6.3), s = R(80, 320); return bit({ kind, x, y, r: R(4, 9), vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.7, fall: 200 }); }));
}
export function fireworks(times = 5) {
  for (let i = 0; i < times; i++) setTimeout(() => {
    const x = R(W * 0.15, W * 0.85), y = R(H * 0.12, H * 0.5), color = COLORS[i % COLORS.length];
    sfx.boom();
    add(Array.from({ length: 54 }, (_, k) => { const a = (k / 54) * 6.283, s = k % 2 ? 330 : 200; return bit({ kind: k % 2 ? 'dot' : 'star', color, x, y, r: k % 2 ? 4 : 7, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1.3, fall: 130, drag: 1.6 }); }));
  }, i * 330);
}
export function starRain() {
  add(Array.from({ length: 80 }, () => bit({ kind: 'star', x: R(0, W), y: R(-H * 0.9, -10), vx: R(-20, 20), vy: R(200, 340), r: R(8, 16), life: 2.7, fall: 90, drag: 0.1, color: Math.random() < 0.7 ? '#ffd23c' : '#fff' })));
}

// キャラクターがお祝いに出てくる
const SHOWS = [
  { cls: 'jump', art: ['trex'], fx: confetti },
  { cls: 'dance', art: ['redrobot', 'robot'], fx: starRain },
  { cls: 'dash', art: ['car', 'police', 'fire'], fx: confetti },
  { cls: 'launch', art: ['rocket'], fx: () => fireworks(4) },
  { cls: 'jump', art: ['tric', 'trex'], fx: () => fireworks(4) },
  { cls: 'dash', art: ['train'], fx: starRain },
];
let deck = [];
export function celebrate() {
  if (!deck.length) deck = shuffle(SHOWS);
  const show = deck.pop();
  show.fx();
  const el = document.createElement('div');
  el.className = `show ${show.cls}`;
  el.innerHTML = show.art.map((a, i) => `<span style="--i:${i}">${svg(a)}</span>`).join('');
  document.getElementById('party').append(el);
  setTimeout(() => el.remove(), 2600);
}
export function clearFx() {
  bits = [];
  document.getElementById('party').textContent = '';
}
