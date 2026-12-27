// 画面づくりの小さな道具
import { sfx, hush } from './audio.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const stage = () => $('#stage');

export function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

// 画面を切りかえると、前の画面の「待ち」はすべて止まる
let screen = new AbortController();
export function newScreen() {
  screen.abort();
  hush();
  screen = new AbortController();
  return screen.signal;
}
export class Left extends Error {}

export const wait = (ms, signal) => new Promise((ok, ng) => {
  if (signal.aborted) return ng(new Left());
  const t = setTimeout(() => { signal.removeEventListener('abort', off); ok(); }, ms);
  const off = () => { clearTimeout(t); ng(new Left()); };
  signal.addEventListener('abort', off, { once: true });
});
// 途中で画面が変わったら、その先へ進まない
export async function still(promise, signal) {
  const v = await promise;
  if (signal.aborted) throw new Left();
  return v;
}
// start(resolve) を、画面が変わるまで待つ
export const until = (signal, start) => new Promise((ok, ng) => {
  if (signal.aborted) return ng(new Left());
  signal.addEventListener('abort', () => ng(new Left()), { once: true });
  start(ok);
});

// 幼児の指でもすぐ反応するように、押した瞬間に動かす（キーボードも使える）
export function onTap(node, fn) {
  node.addEventListener('pointerdown', (e) => { if (e.button > 0) return; e.preventDefault(); fn(e); });
  node.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); fn(e); } });
}
export function replay(node, cls) {
  node.classList.remove(cls);
  void node.offsetWidth;
  node.classList.add(cls);
}
export const center = (node) => { const r = node.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
export function wobble(node) { sfx.boing(); replay(node, 'wobble'); }
