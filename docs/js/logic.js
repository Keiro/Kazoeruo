// 出題を決めるところ。画面にはさわらない。
import { LEVELS, ITEMS, PAIRS, CARRIERS, TRACES, MODES } from './data.js';

export const randInt = (lo, hi, rnd = Math.random) => lo + Math.floor(rnd() * (hi - lo + 1));

export function shuffle(list, rnd = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(0, i, rnd);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 5問ぶんの数。小さい数から大きい数までまんべんなく、少しずつ大きくなる。
export function spread(lo, hi, count, rnd = Math.random) {
  const out = [];
  const size = (hi - lo + 1) / count;
  for (let i = 0; i < count; i++) {
    const from = lo + Math.floor(i * size);
    const to = Math.max(from, lo + Math.floor((i + 1) * size) - 1);
    out.push(randInt(from, to, rnd));
  }
  return out;
}

// 答えのほかに、近い数を2つ。かならず 1〜max の中。
export function choices(answer, max, rnd = Math.random) {
  const near = [];
  for (let d = 1; near.length < 4; d++) {
    for (const v of [answer - d, answer + d]) if (v >= 1 && v <= max) near.push(v);
  }
  return shuffle([answer, ...shuffle(near, rnd).slice(0, 2)], rnd);
}

// 合計を先に決めてから2つに分けるので、合計はかならず max 以内。
export function splitSum(sum, rnd = Math.random) {
  // 片方だけ多すぎると画面で小さくなるので、1つの山は20まで
  const a = randInt(Math.max(1, sum - 20), Math.min(20, sum - 1), rnd);
  return [a, sum - a];
}

const cycle = (list, count, rnd) => {
  const out = [];
  while (out.length < count) out.push(...shuffle(list, rnd));
  return out.slice(0, count);
};

export function makeQuestions(mode, max, count, rnd = Math.random) {
  if (!LEVELS.some((l) => l.max === max)) throw new Error(`unknown level ${max}`);
  switch (mode) {
    case 'count': {
      const items = cycle(Object.keys(ITEMS), count, rnd);
      return spread(1, max, count, rnd).map((n, i) => ({ item: items[i], n }));
    }
    case 'quiz': {
      const items = cycle(Object.keys(ITEMS), count, rnd);
      return spread(1, max, count, rnd).map((n, i) => ({ item: items[i], n, choices: choices(n, max, rnd) }));
    }
    case 'add': {
      const pairs = cycle(PAIRS, count, rnd);
      return spread(2, max, count, rnd).map((sum, i) => {
        const [a, b] = splitSum(sum, rnd);
        return { pair: pairs[i], a, b, sum, choices: choices(sum, max, rnd) };
      });
    }
    case 'load': {
      const carriers = cycle(CARRIERS, count, rnd);
      return spread(1, max, count, rnd).map((n, i) => ({ carrier: carriers[i], n }));
    }
    case 'trace':
      return cycle(TRACES, 3, rnd).map((shape) => ({ shape, n: max }));
    default:
      throw new Error(`unknown mode ${mode}; expected ${MODES.map((m) => m.id)}`);
  }
}

// n こを w×h の中にいちばん大きく並べる。5こずつの列を優先（かぞえやすい）。
export function bestGrid(n, w, h, aspect = 1) {
  const fit = (cols) => {
    const rows = Math.ceil(n / cols);
    return { cols, rows, size: Math.min(w / cols, (h / rows) * aspect) };
  };
  let best = fit(1);
  for (let c = 2; c <= n; c++) { const g = fit(c); if (g.size > best.size) best = g; }
  if (n > 5) {
    const fives = [fit(5), fit(10)].filter((g) => g.cols <= Math.max(5, n)).sort((a, b) => b.size - a.size)[0];
    if (fives.size >= best.size * 0.72) return fives;
  }
  return best;
}
