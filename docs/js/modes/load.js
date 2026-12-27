// のせて のせて：いわれた数だけ、のせる（あげる）
import { reading } from '../data.js';
import { svg, icon } from '../art.js';
import { el, $, still, until, onTap, replay, wobble, center } from '../ui.js';
import { sfx } from '../audio.js';
import { burst } from '../fx.js';
import { autoGrid } from './parts.js';

const KINDS = {
  dump: { cargo: 'rock', word: 'のせて！', order: 'load', how: 'how_load', more: 'more_load', less: 'less_load', name: 'いわ' },
  rocket: { cargo: 'star', word: 'のせて！', order: 'load', how: 'how_load', more: 'more_load', less: 'less_load', name: 'ほし' },
  trex: { cargo: 'meat', word: 'たべたいな！', order: 'eat', how: 'how_eat', more: 'more_eat', less: 'less_eat', name: 'おにく' },
};

export async function round({ stage, q, first, say, ask, signal }) {
  const k = KINDS[q.carrier];
  const kana = reading(q.n, 'ko');
  stage.append(el(`<div class="m-load ${q.carrier}">
    <div class="ask"><p><ruby class="order">${q.n}こ<rt>${kana}</rt></ruby> ${k.word}</p></div>
    <div class="scene"><div class="bed"></div><div class="carrier">${svg(q.carrier)}<output class="big">0</output></div></div>
    <div class="tools"><button class="supply" aria-label="${k.name}を ひとつ のせる">${svg(k.cargo)}${svg(k.cargo)}${svg(k.cargo)}</button><button class="ok" aria-label="できた">${icon('ok')}</button></div></div>`));
  const bed = $('.bed', stage), big = $('.big', stage), carrier = $('.carrier .art', stage), ok = $('.ok', stage);
  const fit = autoGrid(bed, signal);
  const limit = q.n + 5;
  let locked = false;
  const show = () => {
    const n = bed.childElementCount;
    big.textContent = n;
    replay(big, 'pop');
    fit();
    return n;
  };
  const drop = (node) => {
    if (locked) return;
    node.remove();
    sfx.down();
    const n = show();
    if (n) say(`n_${n}`);
  };
  onTap($('.supply', stage), () => {
    if (locked) return;
    if (bed.childElementCount >= limit) { wobble(bed); say(k.less); return; }
    const node = el(`<button class="thing cargo" aria-label="${k.name}">${svg(k.cargo)}</button>`);
    onTap(node, () => drop(node));
    bed.append(node);
    const n = show();
    sfx.tap();
    replay(carrier, 'bump');
    if (n <= 30) say(`n_${n}`); else say(k.less);
  });
  ask(() => say(`${k.order}_${q.n}`, ...(first ? [k.how] : [])));
  await until(signal, (resolve) => onTap(ok, () => {
    if (locked) return;
    const n = bed.childElementCount;
    if (n === q.n) { locked = true; resolve(); return; }
    wobble(ok);
    say(n < q.n ? k.more : k.less);
  }));
  sfx.correct();
  burst(...center(ok), 24);
  [...bed.children].forEach((n) => replay(n, 'hop'));
  replay(carrier, 'hop');
  await still(say(`all_ko_${q.n}`), signal);
}
