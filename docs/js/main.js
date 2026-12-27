import { LEVELS, MODES, QUESTIONS, PRAISE_COUNT, FINISH_COUNT } from './data.js';
import { makeQuestions, shuffle } from './logic.js';
import { svg, icon } from './art.js';
import { loadVoice, unlock, say, sfx, prepare } from './audio.js';
import { initFx, celebrate, clearFx, confetti, fireworks } from './fx.js';
import { $, el, stage, newScreen, onTap, wait, still, Left } from './ui.js';
import * as count from './modes/count.js';
import * as add from './modes/add.js';
import * as quiz from './modes/quiz.js';
import * as load from './modes/load.js';
import * as trace from './modes/trace.js';

const ROUNDS = { count, add, quiz, load, trace };
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* 保存できなくても遊べる */ } },
};
let level = LEVELS.find((l) => l.id === store.get('kazoeruo.level')) ?? LEVELS[0];
const bag = {};
// 同じほめ言葉が続かないように、シャッフルして順番に使う
const pick = (name, n) => { if (!bag[name]?.length) bag[name] = shuffle(Array.from({ length: n }, (_, i) => `${name}_${i + 1}`)); return bag[name].pop(); };
const show = (node, name) => { clearFx(); document.body.dataset.screen = name; stage().replaceChildren(node); };
const quiet = (p) => p.catch((e) => { if (!(e instanceof Left)) { console.error(e); home(); } });

function title() {
  newScreen();
  show(el(`<div class="title">
    <h1 aria-label="かぞえるお">${[...'かぞえるお'].map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}</h1>
    <div class="cast"><span>${svg('trex')}</span><span>${svg('car')}</span><span>${svg('robot')}</span></div>
    <div class="start"><div class="loading"><i></i></div></div></div>`), 'title');
  const slot = $('.start');
  const boot = () => {
    slot.innerHTML = '<div class="loading" role="progressbar" aria-label="よみこみちゅう"><i></i></div>';
    loadVoice((p) => { const bar = $('.loading i'); if (bar) bar.style.width = `${p * 100}%`; }).then(() => {
      slot.innerHTML = `<button class="go">${icon('play')}あそぶ</button>`;
      // 音を出す許可は「指を離したとき」にしかもらえないので、ここだけ click を使う
      $('.go').addEventListener('click', () => { unlock(); sfx.correct(); home(true); });
      offline();
    }, (e) => {
      console.error(e);
      slot.innerHTML = `<p>よみこめませんでした</p><button class="go">${icon('again')}もういちど</button>`;
      onTap($('.go'), boot);
    });
  };
  boot();
}

const CARD = {
  count: () => [1, 2, 3].map((n) => `<span class="mini">${svg('car')}<b>${n}</b></span>`).join(''),
  add: () => `${svg('apple')}<b class="sign">+</b>${svg('mikan')}`,
  quiz: () => `${svg('trex')}<b class="sign">？</b>`,
  load: () => `${svg('dump')}<span class="falling">${svg('rock')}</span>`,
  trace: () => '<svg class="art" viewBox="0 0 120 70"><path d="M16 54L38 18 66 48 100 16" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round" stroke-dasharray="1 12" stroke-linecap="round"/><g fill="#ffd23c"><circle cx="16" cy="54" r="13"/><circle cx="38" cy="18" r="13"/><circle cx="66" cy="48" r="13"/><circle cx="100" cy="16" r="13"/></g><g fill="#17324d" font-size="17" text-anchor="middle"><text x="16" y="60">1</text><text x="38" y="24">2</text><text x="66" y="54">3</text><text x="100" y="22">4</text></g></svg>',
};

function home(greet = false) {
  newScreen();
  show(el(`<div class="home">
    <div class="levels" role="group" aria-label="レベル">${LEVELS.map((l) => `<button data-id="${l.id}" aria-pressed="${l === level}">${l.name}<small>${l.range}</small></button>`).join('')}</div>
    <div class="cards">${MODES.map((m) => `<button class="card ${m.id}" data-id="${m.id}"><span class="pic">${CARD[m.id]()}</span><span class="label">${m.name}</span></button>`).join('')}</div>
    <button class="grown">おうちのひとへ</button></div>`), 'home');
  stage().querySelectorAll('.levels button').forEach((b) => onTap(b, () => {
    level = LEVELS.find((l) => l.id === b.dataset.id);
    store.set('kazoeruo.level', level.id);
    stage().querySelectorAll('.levels button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    sfx.tap();
    say(level.id);
  }));
  stage().querySelectorAll('.card').forEach((b) => onTap(b, () => { sfx.correct(); quiet(play(b.dataset.id)); }));
  $('.grown').addEventListener('click', () => $('#about').showModal());
  if (greet) say('title', 'home'); else say('home');
}

async function play(mode) {
  const signal = newScreen();
  const questions = makeQuestions(mode, level.max, QUESTIONS);
  const page = el(`<div class="play"><header><button class="round-btn back" aria-label="おうちに もどる">${icon('home')}</button>
    <div class="road">${questions.map(() => '<i></i>').join('')}<span class="runner">${svg('car')}</span></div>
    <button class="round-btn again" aria-label="もういちど きく">${icon('speak')}</button></header><main></main></div>`);
  show(page, 'play');
  const main = $('main', page), steps = page.querySelectorAll('.road i'), runner = $('.runner', page);
  const drive = (i) => { runner.style.setProperty('--at', i / questions.length); steps.forEach((s, k) => s.classList.toggle('on', k < i)); };
  drive(0);

  let question = () => {}, idle, nudges = 0, first = true;
  // しばらくさわらなかったら、もういちど聞く
  const rest = () => { clearTimeout(idle); if (nudges < 2) idle = setTimeout(() => { nudges++; question(); rest(); }, 16000); };
  const touched = () => { nudges = 0; rest(); };
  page.addEventListener('pointerdown', touched);
  signal.addEventListener('abort', () => clearTimeout(idle), { once: true });
  onTap($('.back', page), () => { sfx.tap(); home(); });
  onTap($('.again', page), () => { sfx.tap(); question(); });

  prepare(`m_${mode}`);
  await still(say(`m_${mode}`), signal);
  for (const [i, q] of questions.entries()) {
    main.replaceChildren();
    main.dataset.q = i;
    const ask = (fn) => { question = fn; nudges = 0; rest(); fn(); };
    await ROUNDS[mode].round({ stage: main, q, first, say, ask, signal, easy: level.max === 10 });
    clearTimeout(idle);
    question = () => {};
    first = false;
    drive(i + 1);
    celebrate();
    await Promise.all([still(say(pick('praise', PRAISE_COUNT)), signal), wait(2300, signal)]);
  }
  quiet(finale(mode));
}

async function finale(mode) {
  const signal = newScreen();
  show(el(`<div class="finale"><h2>ぜんぶ できたね！</h2>
    <div class="parade">${['police', 'trex', 'fire', 'redrobot', 'shovel', 'tric', 'dump', 'robot', 'train'].map((a, i) => `<span style="--i:${i}">${svg(a)}</span>`).join('')}</div>
    <div class="next"><button class="go">${icon('again')}もういっかい</button><button class="go sub">${icon('home')}おうち</button></div></div>`), 'finale');
  const [again, back] = stage().querySelectorAll('.go');
  onTap(again, () => { sfx.correct(); quiet(play(mode)); });
  onTap(back, () => { sfx.tap(); home(); });
  sfx.fanfare();
  confetti();
  await wait(700, signal);
  fireworks(6);
  await still(say(pick('finish', FINISH_COUNT)), signal);
  confetti();
  await wait(900, signal);
  await say('again');
}

// 幼児の遊びかたで画面が動いたり拡大したりしないように
addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => { if (!e.target.closest('dialog')) e.preventDefault(); }, { passive: false });
// 電話などで音が止められたら、次に指を離したときに戻す
for (const type of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(type, () => { if (document.body.dataset.screen !== 'title') unlock(); }, true);
const about = $('#about');
about.addEventListener('click', (e) => { if (e.target === about || e.target.closest('.close')) about.close(); });

initFx();
title();
function offline() {
  if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch((e) => console.warn('オフライン用の準備ができませんでした', e));
}
