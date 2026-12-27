// かぞえてみよう：タッチするたびに「いち、に、さん…」
import { ITEMS, askText } from '../data.js';
import { el, $, until, still, wait, replay } from '../ui.js';
import { autoGrid, things, countable } from './parts.js';

export async function round({ stage, q, first, say, ask, signal }) {
  const { name, counter } = ITEMS[q.item];
  stage.append(el(`<div class="m-count"><div class="ask"><p>${name}は ${askText(counter)}</p><output class="big">0</output></div><div class="field"></div></div>`));
  const field = $('.field', stage), big = $('.big', stage);
  const nodes = things(q.item, q.n);
  field.append(...nodes);
  autoGrid(field, signal);
  let done;
  const all = until(signal, (ok) => { done = ok; });
  const counting = countable(nodes, signal, (n) => {
    big.textContent = n;
    replay(big, 'pop');
    if (n === q.n) done();
  });
  ask(() => say(`q_${q.item}`, ...(first ? ['how_count'] : [])));
  await all;
  counting.locked = true;
  await still(counting.last, signal);
  await wait(200, signal);
  nodes.forEach((n) => replay(n, 'hop'));
  await still(say(`all_${counter}_${q.n}`), signal);
}
