// じゅんばん タッチ：1からじゅんばんに、点をつなぐ
import { svg, box, OUTLINES } from '../art.js';
import { el, $, still, wait, until, replay } from '../ui.js';
import { sfx } from '../audio.js';
import { burst } from '../fx.js';

const NS = 'http://www.w3.org/2000/svg';
const NAMES = { car: 'くるま', trex: 'きょうりゅう', robot: 'ロボット', rocket: 'ロケット', dump: 'ダンプカー', train: 'しんかんせん' };

export function points(shape, n) {
  const path = document.createElementNS(NS, 'path');
  path.setAttribute('d', OUTLINES[shape]);
  const len = path.getTotalLength();
  return Array.from({ length: n }, (_, i) => { const p = path.getPointAtLength((len * i) / n); return [p.x, p.y]; });
}

export async function round({ stage, q, first, say, ask, signal, easy }) {
  const [bx, by, bw, bh] = box(q.shape);
  const pad = 12;
  stage.append(el(`<div class="m-trace"><div class="ask"><p>1から じゅんばんに タッチしてね</p></div><div class="paper"><svg class="board" viewBox="${bx - pad} ${by - pad} ${bw + pad * 2} ${bh + pad * 2}">
    <g class="secret">${svg(q.shape).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><polyline class="line" fill="none"/><g class="dots"></g></svg></div></div>`));
  const board = $('.board', stage), line = $('.line', stage), layer = $('.dots', stage), title = $('.ask p', stage);
  const pts = points(q.shape, q.n);
  let gap = Infinity;
  pts.forEach((a, i) => pts.forEach((b, j) => { if (i < j) gap = Math.min(gap, Math.hypot(a[0] - b[0], a[1] - b[1])); }));
  const dots = pts.map(([x, y], i) => {
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('transform', `translate(${x} ${y})`);
    g.innerHTML = `<g class="dot"><circle/><text text-anchor="middle" dominant-baseline="central">${i + 1}</text></g>`;
    layer.append(g);
    return g.firstChild;
  });
  let scale = 1;
  const fit = () => {
    scale = board.getScreenCTM()?.a || 1;
    const r = Math.min(26 / scale, Math.max(gap * 0.5, 13 / scale));
    dots.forEach((d) => { d.firstChild.setAttribute('r', r); d.lastChild.setAttribute('font-size', r * 1.15); });
    line.setAttribute('stroke-width', 7 / scale);
  };
  const ro = new ResizeObserver(fit);
  ro.observe(board);
  signal.addEventListener('abort', () => ro.disconnect(), { once: true });
  fit();

  let next = 0, last, hint;
  const point = () => {
    clearTimeout(hint);
    dots.forEach((d) => d.classList.remove('next'));
    if (next < q.n) hint = setTimeout(() => dots[next]?.classList.add('next'), easy || next === 0 ? 0 : 3500);
  };
  signal.addEventListener('abort', () => clearTimeout(hint), { once: true });
  point();
  ask(() => (next === 0 ? say(...(first ? ['how_trace'] : ['next_1'])) : next < q.n && say(`next_${next + 1}`)));
  await until(signal, (done) => board.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (next >= q.n) return;
    const m = board.getScreenCTM().inverse();
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
    const far = pts.map(([x, y]) => Math.hypot(x - p.x, y - p.y) * scale);
    const near = far.indexOf(Math.min(...far));
    if (near === next ? far[near] < 60 : far[next] < 26) {
      const d = dots[next];
      d.classList.remove('next');
      d.classList.add('done');
      next++;
      line.setAttribute('points', pts.slice(0, next).join(' '));
      sfx.count(next);
      burst(e.clientX, e.clientY, 8);
      last = say(`n_${next}`);
      point();
      if (next === q.n) done();
    } else if (far[near] < 45 && near > next) {
      sfx.boing();
      replay(dots[near], 'shake');
      dots[next].classList.add('next');
      say(`next_${next + 1}`);
    }
  }));
  line.setAttribute('points', [...pts, pts[0]].join(' '));
  await still(last, signal);
  await wait(150, signal);
  stage.firstChild.classList.add('open');
  title.textContent = `${NAMES[q.shape]}だ！`;
  sfx.correct();
  await still(say(`tada_${q.shape}`), signal);
}
