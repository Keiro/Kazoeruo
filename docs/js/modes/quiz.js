// いくつかな？：かずを見て、すうじをえらぶ
import { ITEMS, askText } from '../data.js';
import { el, $, still, replay, until } from '../ui.js';
import { autoGrid, things, countable, chooser } from './parts.js';

export async function round({ stage, q, first, say, ask, signal }) {
  const { name, counter } = ITEMS[q.item];
  stage.append(el(`<div class="m-quiz"><div class="ask"><p>${name}は ${askText(counter)}</p></div><div class="field"></div><div class="choices"></div></div>`));
  const field = $('.field', stage);
  const nodes = things(q.item, q.n);
  field.append(...nodes);
  autoGrid(field, signal);
  const counting = countable(nodes, signal);
  ask(() => say(`q_${q.item}`, ...(first ? ['how_choose'] : [])));
  await until(signal, (ok) => chooser($('.choices', stage), { choices: q.choices, answer: q.n, counting, signal }).then(ok));
  nodes.forEach((n) => replay(n, 'hop'));
  await still(say(`all_${counter}_${q.n}`), signal);
}
