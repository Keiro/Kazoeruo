// 本物のChromeで、全モード×全レベルを最後まで遊ぶテスト。
//   npm run test:play            ぜんぶ
//   SHOTS=フォルダ をつけると、各画面の写真を残す
import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { serve } from '../tools/serve.mjs';
import { LINES } from '../tools/lines.mjs';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SHOTS = process.env.SHOTS;
const SCREENS = { phone: [375, 667], land: [740, 360], tablet: [1024, 768], mac: [1440, 860], small: [320, 568] };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
if (SHOTS) await mkdir(SHOTS, { recursive: true });

const server = await serve(0, '127.0.0.1');
const url = `http://127.0.0.1:${server.address().port}/`;
const profile = await mkdtemp(join(tmpdir(), 'kazoeruo-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((ok, ng) => {
  let log = '';
  chrome.stderr.on('data', (d) => { log += d; const m = log.match(/ws:\/\/\S+/); if (m) ok(m[0]); });
  chrome.on('exit', () => ng(new Error(log)));
  setTimeout(() => ng(new Error('Chromeが起動しません')), 15000).unref();
});
const ws = new WebSocket(wsUrl);
await new Promise((ok) => { ws.onopen = ok; });
let id = 0;
const waiting = new Map(), handlers = new Map();
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) { const { ok, ng } = waiting.get(m.id); waiting.delete(m.id); if (m.error) ng(new Error(m.error.message)); else ok(m.result); } else handlers.get(m.sessionId)?.(m);
};
const send = (method, params = {}, sessionId) => new Promise((ok, ng) => { waiting.set(++id, { ok, ng }); ws.send(JSON.stringify({ id, method, params, sessionId })); });

// 声と待ち時間を早回しにする
const SPEED = SHOTS ? 5 : 16;
const FAST = `window.__said=[];{const A=window.AudioContext;window.AudioContext=class extends A{constructor(...a){super(...a);window.__ctx=this;window.__allowed=navigator.userActivation.isActive}}}window.__shows=0;addEventListener('DOMContentLoaded',()=>new MutationObserver((l)=>{for(const m of l)window.__shows+=m.addedNodes.length}).observe(document.getElementById('party'),{childList:true}));{const t=window.setTimeout;window.setTimeout=(f,ms,...a)=>t(f,(ms||0)/${SPEED},...a);
const s=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){this.playbackRate.value=${SPEED};return s.apply(this,a)}}`;

async function open(name, screen) {
  const { browserContextId } = await send('Target.createBrowserContext');
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const errors = [];
  handlers.set(sessionId, (m) => {
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
  });
  const [width, height] = SCREENS[screen];
  const cdp = (method, params) => send(method, params, sessionId);
  await cdp('Runtime.enable'); await cdp('Page.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true });
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: FAST });
  await cdp('Page.navigate', { url });
  const run = async (expression) => {
    const r = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(`${name}: ${r.exceptionDetails.exception?.description}`);
    return r.result.value;
  };
  const until = async (expression, what, ms = 15000) => {
    for (const end = Date.now() + ms; Date.now() < end; await sleep(25)) { const v = await run(expression); if (v) return v; }
    throw new Error(`${name}: ${what ?? expression} を待っても来ない`);
  };
  const tapAt = async (x, y) => {
    await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  // 指が本当に届く場所か（ほかの物に隠れていないか、画面の外でないか）も確かめる
  const tap = async (sel, i = 0) => {
    const p = await run(`(()=>{const e=document.querySelectorAll(${JSON.stringify(sel)})[${i}];if(!e)return null;const r=e.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2;const h=document.elementFromPoint(x,y);return{x,y,hit:!!h&&(e===h||e.contains(h))}})()`);
    if (!p?.hit) throw new Error(`${name}: ${sel}[${i}] が押せない ${JSON.stringify(p)}`);
    await tapAt(p.x, p.y);
  };
  const shot = async (label) => {
    if (!SHOTS) return;
    const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
    await writeFile(join(SHOTS, `${label}.png`), Buffer.from(data, 'base64'));
  };
  return { name, screen, run, until, tap, tapAt, shot, errors, close: () => send('Target.closeTarget', { targetId }) };
}

// 画面からはみ出している物、重なって読めない物を探す
const LAYOUT = `(()=>{const bad=[];for(const e of document.querySelectorAll('.ask,.thing,.num,.ok,.supply,.round-btn,.card,.levels button,.side,.go,.paper,.count,.total,.carrier>.art,.cast .art')){const r=e.getBoundingClientRect();if(r.width<20||r.height<16){bad.push((e.className.baseVal??e.className)+' 見えない');continue}if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)bad.push(e.className+' はみ出し '+[r.left,r.top,r.right,r.bottom].map(Math.round))}
for(const e of document.querySelectorAll('.ask p,.levels button,.card .label,.go,.num,.total')){if(e.scrollWidth>e.clientWidth+2)bad.push(e.className+' 文字あふれ '+e.textContent)}
const f=document.querySelectorAll('.thing');if(f.length){const r=f[0].getBoundingClientRect();if(Math.min(r.width,r.height)<26)bad.push('絵が小さい '+Math.round(r.width)+'x'+Math.round(r.height)+' '+f.length+'こ')}
return bad})()`;
const answer = `(()=>{const m=document.querySelector('.play main').firstElementChild;if(!m)return null;if(m.matches('.m-add'))return [...m.querySelectorAll('.count')].reduce((s,e)=>s+Number(e.textContent),0);return m.querySelectorAll('.thing').length})()`;

async function playThrough(mode, level, screen) {
  const p = await open(`${mode}/${level}/${screen}`, screen);
  const label = `${mode}-${level}-${screen}`;
  const layout = async (where) => { const bad = await p.run(LAYOUT); if (bad.length) p.errors.push(`${where}: ${bad.slice(0, 4).join(' / ')}`); };
  await p.until(`!!document.querySelector('.go')`, 'あそぶボタン');
  if (mode === 'count') await p.shot(`title-${screen}`);
  await p.tap('.go');
  await p.until(`document.body.dataset.screen==='home'`);
  await p.until(`window.__ctx?.state==='running'`, '音が出せる状態', 3000);
  // iPhoneは、指を離したとき（click など）の中でしか音を許可しない
  if (!(await p.run('window.__allowed'))) p.errors.push('音の準備が、許可された操作の外で行われた');
  await p.tap(`.levels button[data-id=${level}]`);
  await sleep(60);
  await layout('えらぶ画面');
  if (mode === 'count') await p.shot(`home-${screen}`);
  await p.tap(`.card.${mode}`);
  const rounds = mode === 'trace' ? 3 : 5;
  for (let q = 0; q < rounds; q++) {
    await p.until(`document.querySelector('.play main')?.dataset.q==='${q}'&&document.querySelector('.thing,.dot,.supply')&&[...document.querySelectorAll('.thing')].every(e=>!e.getAnimations().length)`, `${q + 1}問目`);
    await layout(`${q + 1}問目`);
    const last = q === rounds - 1;
    if (mode === 'count') {
      const n = await p.run(answer);
      for (let i = 0; i < n; i++) {
        await p.tap('.thing', i);
        if (i === 0 && n > 1) { await p.tap('.thing', 0); if (await p.run(`document.querySelector('.big').textContent`) !== '1') p.errors.push('同じ物を2回かぞえた'); }
        if (last && i === n - 2) await p.shot(label);
      }
    } else if (mode === 'quiz' || mode === 'add') {
      const n = await p.run(answer);
      if (q === 1) { // わざとまちがえる
        await p.tap(`.num:not([data-n="${n}"])`);
        await p.until(`document.querySelectorAll('.thing.done').length===${n}`, 'いっしょに数えなおす');
        if (Number(await p.run(`Math.max(...[...document.querySelectorAll('.badge')].map(e=>+e.textContent))`)) !== n) p.errors.push('数えなおしの数が違う');
        if (mode === 'add') await p.shot(`${label}-retry`);
      }
      if (last) await p.shot(label);
      if (mode === 'add') await p.run(`{const e=document.querySelector('.total');new MutationObserver(()=>{window.__total=e.textContent}).observe(e,{childList:true})}`);
      await p.tap(`.num[data-n="${n}"]`);
      if (mode === 'add') { const t = await p.until('window.__total', '合計の表示'); await p.run('window.__total=null'); if (Number(t) !== n) p.errors.push(`合計の表示が違う ${t}≠${n}`); }
    } else if (mode === 'load') {
      const n = parseInt(await p.run(`document.querySelector('.order').firstChild.textContent`), 10);
      const over = q === 1 ? 1 : 0;
      for (let i = 0; i < n - 1; i++) await p.tap('.supply');
      if (q === 0 && n > 1) { await p.tap('.ok'); await sleep(40); if (await p.run(`document.querySelectorAll('.road i.on').length`)) p.errors.push('足りないのに正解になった'); }
      for (let i = 0; i < 1 + over; i++) await p.tap('.supply');
      if (over) { await p.tap('.ok'); await sleep(40); await p.tap('.bed .thing', n); }
      await p.until(`[...document.querySelectorAll('.thing')].every(e=>!e.getAnimations().length)`);
      await layout(`${q + 1}問目（のせた後）`);
      if (last) await p.shot(label);
      await p.tap('.ok');
    } else {
      const spots = await p.run(`[...document.querySelectorAll('.dot circle')].map(e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width]})`);
      if (spots[0][2] < 22) p.errors.push(`点が小さい ${spots[0][2]}`);
      await p.tapAt(...spots[Math.floor(spots.length / 2)].slice(0, 2)); // じゅんばんを飛ばす
      if (await p.run(`document.querySelectorAll('.dot.done').length`)) p.errors.push('飛ばしても進んだ');
      for (const [i, [x, y]] of spots.entries()) {
        if (i === spots.length - 1) { // さいごの1つの前に、ここまで全部つながったか
          const done = await p.run(`document.querySelectorAll('.dot.done').length`);
          if (done !== i) throw new Error(`${p.name}: 点がつながらない ${done}/${i}`);
          if (last) await p.shot(label);
        }
        await p.tapAt(x, y);
      }
      if (last && SHOTS) { await p.until(`!!document.querySelector('.open')`); await sleep(500); await p.shot(`${label}-open`); }
    }
    await p.until(`window.__shows>=${q + 1}`, 'お祝い');
    if (q === 0 && SHOTS) { await sleep(420); await p.shot(`${label}-party`); }
  }
  await p.until(`document.body.dataset.screen==='finale'`, 'さいごの画面');
  await sleep(500);
  await layout('さいごの画面');
  await p.shot(`finale-${screen}`);
  await p.tap('.go', 0); // もういっかい
  await p.until(`document.body.dataset.screen==='play'`);
  await p.tap('.back');
  await p.until(`document.body.dataset.screen==='home'`);
  const said = await p.run('window.__said');
  for (const k of new Set(said)) if (!LINES[k]) p.errors.push(`知らない声 ${k}`);
  for (const k of [`m_${mode}`, level]) if (!said.includes(k)) p.errors.push(`話していない ${k}`);
  if (!said.some((k) => k.startsWith('praise_')) || !said.some((k) => k.startsWith('finish_'))) p.errors.push('ほめていない');
  await p.close();
  return p;
}

const only = process.argv.slice(2); // 例: node test/play.mjs count load
const jobs = [];
const screens = Object.keys(SCREENS);
const modes = ['count', 'add', 'quiz', 'load', 'trace'].filter((m) => !only.length || only.includes(m));
modes.forEach((m, i) => ['lv10', 'lv20', 'lv30'].forEach((l, j) => jobs.push([m, l, screens[(i + j) % screens.length]])));
// いちばん窮屈な組み合わせは必ず見る
for (const m of modes) for (const s of ['small', 'land', 'phone']) if (!jobs.some((x) => x[0] === m && x[1] === 'lv30' && x[2] === s)) jobs.push([m, 'lv30', s]);

let failed = 0;
const start = Date.now(), total = jobs.length;
await Promise.all(Array.from({ length: 9 }, async () => {
  for (let job; (job = jobs.shift());) {
    try {
      const p = await playThrough(...job);
      if (p.errors.length) failed++;
      console.log(`${p.errors.length ? '✗' : '✓'} ${p.name}${p.errors.map((e) => `\n    ${e}`).join('')}`);
    } catch (e) { failed++; console.log(`✗ ${job.join('/')}\n    ${e.message}`); }
  }
}));
console.log(`${total - failed}/${total} できた（${Math.round((Date.now() - start) / 1000)}秒）`);
ws.close(); chrome.kill(); server.close();
await Promise.race([new Promise((ok) => chrome.on('exit', ok)), sleep(4000)]);
await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
process.exit(failed ? 1 : 0);
