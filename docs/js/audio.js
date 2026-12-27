// 声（事前生成したVOICEVOXの音声）と効果音。
let ctx, index, pack, voiceGain, sfxGain;
let current = null; // いま話している声
const cache = new Map();

// 声のファイルを読みこむ。progress(0〜1)
export async function loadVoice(progress = () => {}) {
  const [i, res] = await Promise.all([fetch('voice/voice.json').then((r) => r.json()), fetch('voice/voice.bin')]);
  if (!res.ok) throw new Error(`voice.bin ${res.status}`);
  const total = Math.max(...Object.values(i).map(([at, len]) => at + len));
  if (res.body?.getReader) {
    const buf = new Uint8Array(total);
    const reader = res.body.getReader();
    let at = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf.set(value.subarray(0, total - at), at);
      at += value.length;
      progress(Math.min(1, at / total));
    }
    if (at < total) throw new Error('voice.bin is short');
    pack = buf.buffer;
  } else pack = await res.arrayBuffer();
  index = i;
  progress(1);
}

// 指を離したとき（click）の中で呼ぶ。iPhoneは、それ以外では音を出させてくれない
export function unlock() {
  if (!ctx) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* 古いSafari */ }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    voiceGain = ctx.createGain(); voiceGain.gain.value = 1.15;
    sfxGain = ctx.createGain(); sfxGain.gain.value = 0.32;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -4; limiter.ratio.value = 12;
    voiceGain.connect(limiter); sfxGain.connect(limiter); limiter.connect(ctx.destination);
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) { hush(); ctx.suspend().catch(() => {}); } else ctx.resume().catch(() => {});
});

function clip(key) {
  if (!cache.has(key)) {
    const at = index?.[key];
    if (!at) { console.error('声がありません:', key); return Promise.resolve(null); }
    const bytes = pack.slice(at[0], at[0] + at[1]);
    const p = new Promise((ok, ng) => ctx.decodeAudioData(bytes, ok, ng)).catch((e) => { console.error(key, e); return null; });
    cache.set(key, p);
    if (cache.size > 80) cache.delete(cache.keys().next().value);
  }
  return cache.get(key);
}
export const prepare = (...keys) => { if (ctx && pack) keys.forEach(clip); };

export function hush() {
  const c = current;
  current = null;
  if (!c) return;
  try { c.src?.stop(); } catch { /* もう止まっている */ }
  c.done();
}

// 声を順番に話す。新しく呼ぶと前の声は止まる。話しおわるか、止められたら終わる。
export async function say(...keys) {
  hush();
  if (!ctx || !pack) return;
  const me = { src: null, done: () => {} };
  current = me;
  const clips = keys.map(clip);
  window.__said?.push(...keys); // テスト用
  for (const p of clips) {
    const buffer = await p;
    if (current !== me) return;
    if (!buffer) continue;
    await new Promise((resolve) => {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(voiceGain);
      const timer = setTimeout(resolve, buffer.duration * 1000 + 400); // 音が止められても先へ進む
      me.src = src;
      me.done = () => { clearTimeout(timer); resolve(); };
      src.onended = me.done;
      src.start();
    });
    if (current !== me) return;
  }
  current = null;
}

function tone(freq, at, len, { type = 'sine', vol = 1, to } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(sfxGain);
  o.start(t); o.stop(t + len + 0.02);
}
const SCALE = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319];
export const sfx = {
  tap: () => tone(500, 0, 0.12, { to: 800, vol: 0.6 }),
  // 数えるたびに音が上がっていく
  count: (n) => { const f = SCALE[(n - 1) % 10]; tone(f, 0, 0.22, { type: 'triangle', vol: 0.55 }); tone(f * 2, 0, 0.12, { vol: 0.2 }); },
  boing: () => tone(190, 0, 0.28, { to: 95, type: 'triangle', vol: 0.7 }),
  down: () => tone(620, 0, 0.18, { to: 300, vol: 0.5 }),
  correct: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.085, 0.3, { type: 'triangle', vol: 0.7 })),
  fanfare: () => [[523, 0], [523, 0.14], [523, 0.28], [698, 0.42], [880, 0.62], [784, 0.82], [1047, 1.0]].forEach(([f, t]) => { tone(f, t, 0.36, { type: 'triangle', vol: 0.7 }); tone(f / 2, t, 0.36, { type: 'square', vol: 0.1 }); }),
  boom: () => tone(150, 0, 0.45, { to: 45, vol: 0.9 }),
};
