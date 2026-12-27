// たしざん：左と右を、ぜんぶあわせていくつ？
import { ITEMS, askText } from '../data.js';
import { el, $, still, replay, until } from '../ui.js';
import { autoGrid, things, countable, chooser } from './parts.js';

export async function round({ stage, q, first, say, ask, signal }) {
  const [left, right] = q.pair;
  const { counter } = ITEMS[left];
  stage.append(el(`<div class="m-add">
    <div class="ask"><p>ぜんぶ あわせて ${askText(counter)}</p></div>
    <div class="sides"><div class="side"><div class="field"></div><b class="count">${q.a}</b></div><b class="plus">+</b><div class="side"><div class="field"></div><b class="count">${q.b}</b></div><b class="plus">=</b><b class="total">？</b></div>
    <div class="choices"></div></div>`));
  const fields = stage.querySelectorAll('.field');
  const groups = [things(left, q.a), things(right, q.b)];
  groups.forEach((g, i) => { fields[i].append(...g); autoGrid(fields[i], signal); });
  const nodes = groups.flat();
  const counting = countable(nodes, signal);
  ask(() => say(`add_${left}_${right}`, ...(first ? ['how_choose'] : [])));
  await until(signal, (ok) => chooser($('.choices', stage), { choices: q.choices, answer: q.sum, counting, signal }).then(ok));
  const total = $('.total', stage);
  total.textContent = q.sum;
  replay(total, 'pop');
  $('.sides', stage).classList.add('together');
  nodes.forEach((n) => replay(n, 'hop'));
  await still(say(`plus_${q.a}`, `is_${q.b}`, `ans_${q.sum}`), signal);
}
