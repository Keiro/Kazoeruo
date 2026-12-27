// いくつかのモードで使う部品
import { ITEMS } from '../data.js';
import { svg } from '../art.js';
import { el, onTap, wobble, replay, wait, still, center, Left } from '../ui.js';
import { say, sfx } from '../audio.js';
import { bestGrid } from '../logic.js';
import { burst } from '../fx.js';

// 箱の大きさに合わせて並べる。画面を回転しても並べ直す。
export function autoGrid(box, signal) {
  const fit = () => {
    const n = box.childElementCount;
    if (!n) return;
    const g = bestGrid(n, box.clientWidth, box.clientHeight, 1.15);
    const size = Math.min(g.size, 170);
    box.style.gridTemplateColumns = `repeat(${g.cols}, ${Math.floor(size)}px)`;
    box.style.gridAutoRows = `${Math.floor(size / 1.15)}px`;
    box.style.setProperty('--badge', `${Math.max(17, Math.min(34, size * 0.36))}px`);
  };
  const ro = new ResizeObserver(fit);
  ro.observe(box);
  signal.addEventListener('abort', () => ro.disconnect(), { once: true });
  fit();
  return fit;
}

export const things = (item, n) => Array.from({ length: n }, (_, i) =>
  el(`<button class="thing" style="--d:${(i % 10) * 35}ms;--tilt:${((i * 37) % 9) - 4}deg" aria-label="${ITEMS[item].name}">${svg(item)}<b class="badge"></b></button>`));

// タッチでかぞえる。同じものは2回かぞえない。
export function countable(nodes, signal, onCount = () => {}) {
  const state = { count: 0, demo: null, last: Promise.resolve() };
  const mark = (node) => {
    state.count++;
    node.classList.add('done');
    node.querySelector('.badge').textContent = state.count;
    replay(node, 'hop');
    sfx.count(state.count);
    burst(...center(node), 7);
    state.last = say(`n_${state.count}`);
    onCount(state.count);
    return state.last;
  };
  state.clear = () => {
    state.count = 0;
    nodes.forEach((n) => { n.classList.remove('done', 'hop'); n.querySelector('.badge').textContent = ''; });
    onCount(0);
  };
  state.stopDemo = () => { state.demo?.abort(); state.demo = null; };
  // おてほん：1つずつ声に出してかぞえる
  state.showHow = async () => {
    state.stopDemo();
    const demo = state.demo = new AbortController();
    const off = () => demo.abort();
    signal.addEventListener('abort', off, { once: true });
    try {
      state.clear();
      for (const node of nodes) {
        await wait(120, demo.signal);
        await still(mark(node), demo.signal);
      }
    } catch (e) { if (!(e instanceof Left)) throw e; }
    finally { signal.removeEventListener('abort', off); if (state.demo === demo) state.demo = null; }
  };
  nodes.forEach((node) => onTap(node, () => {
    if (signal.aborted || state.demo || state.locked) return;
    if (node.classList.contains('done')) return wobble(node);
    mark(node);
  }));
  return state;
}

// 3つの数字から選ぶ。まちがえたら、いっしょにかぞえてから選び直す。
export function chooser(row, { choices, answer, counting, signal, onRight }) {
  let tries = 0, solved = false;
  const buttons = choices.map((n) => el(`<button class="num" data-n="${n}">${n}</button>`));
  row.append(...buttons);
  return new Promise((resolve) => buttons.forEach((b) => onTap(b, async () => {
    if (solved || signal.aborted || b.classList.contains('no')) return;
    counting.stopDemo();
    if (Number(b.dataset.n) === answer) {
      solved = counting.locked = true;
      buttons.forEach((x) => x.classList.toggle('faded', x !== b));
      b.classList.add('yes');
      sfx.correct();
      burst(...center(b), 24);
      onRight?.();
      resolve();
      return;
    }
    b.classList.add('no');
    wobble(b);
    tries++;
    counting.clear();
    const talk = say(tries % 2 ? 'retry_1' : 'retry_2');
    const gate = counting.demo = new AbortController(); // 話しているあいだは数えるタッチを止める
    await talk;
    if (solved || signal.aborted || counting.demo !== gate) return;
    counting.showHow();
  })));
}
