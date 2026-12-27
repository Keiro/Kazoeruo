// VOICEVOX で全部の言葉を作り、docs/voice/ に1つにまとめる。
// 使い方: VOICEVOX を起動してから `npm run voice`
//   VOICEVOX_URL  エンジンの場所（既定 http://127.0.0.1:50021）
// 一度作った声は .cache/voice に残るので、2回目からは変えた言葉だけ作り直す。
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { LINES, STYLES } from './lines.mjs';
import { normalize } from './kana.mjs';

const BASE = process.env.VOICEVOX_URL ?? 'http://127.0.0.1:50021';
const SPEAKER = 3; // ずんだもん（ノーマル）
const root = new URL('..', import.meta.url);
const cacheDir = new URL('.cache/voice/', root);
const outDir = new URL('docs/voice/', root);

async function post(path, params, body) {
  const res = await fetch(`${BASE}${path}?${new URLSearchParams(params)}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${path} ${res.status} ${await res.text()}`);
  return res;
}
const query = async (text) => (await post('/audio_query', { text, speaker: SPEAKER })).json();

// 声の大きさをそろえる（短い言葉でも同じ大きさに聞こえるように、無音を除いて測る）
function level(wav) {
  const at = wav.indexOf('data') + 8;
  const pcm = new Int16Array(wav.buffer.slice(wav.byteOffset + at, wav.byteOffset + wav.length - ((wav.length - at) % 2)));
  const frames = [];
  for (let i = 0; i + 480 <= pcm.length; i += 480) {
    let e = 0;
    for (let j = 0; j < 480; j++) e += pcm[i + j] ** 2;
    if (e / 480 > 400 ** 2) frames.push(e / 480);
  }
  const rms = Math.sqrt(frames.reduce((a, b) => a + b, 0) / Math.max(1, frames.length));
  const peak = pcm.reduce((m, v) => Math.max(m, Math.abs(v)), 1);
  const gain = Math.min(5200 / rms, 31000 / peak);
  for (let i = 0; i < pcm.length; i++) pcm[i] = Math.round(pcm[i] * gain);
  return Buffer.from(pcm.buffer);
}

const toMp3 = (pcm) => new Promise((resolve, reject) => {
  const p = spawn('ffmpeg', ['-loglevel', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-', '-b:a', '56k', '-f', 'mp3', '-write_xing', '0', '-id3v2_version', '0', '-']);
  const out = [];
  p.stdout.on('data', (d) => out.push(d));
  p.stderr.on('data', (d) => process.stderr.write(d));
  p.on('error', reject);
  p.on('close', (code) => (code ? reject(new Error(`ffmpeg ${code}`)) : resolve(Buffer.concat(out))));
  p.stdin.end(pcm);
});

const misread = [];
let made = 0;
async function make(key) {
  const [text, kana, styleName] = LINES[key];
  const style = STYLES[styleName];
  const file = new URL(createHash('sha1').update(JSON.stringify([SPEAKER, text, kana, style, 2])).digest('hex') + '.mp3', cacheDir);
  try { return await readFile(file); } catch { /* まだ作っていない */ }
  let q = await query(text);
  if (normalize(q.kana) !== normalize(kana)) {
    const first = q.kana;
    q = await query(kana);
    misread.push(`${key}: 「${text}」→ ${first} / 正しくは ${kana} → かなで合成: ${q.kana}${normalize(q.kana) === normalize(kana) ? '' : ' ★まだ違う'}`);
  }
  Object.assign(q, { speedScale: style.speed, pitchScale: style.pitch, intonationScale: style.intonation, prePhonemeLength: 0.03, postPhonemeLength: 0.08, outputSamplingRate: 24000, outputStereo: false });
  const wav = Buffer.from(await (await post('/synthesis', { speaker: SPEAKER }, q)).arrayBuffer());
  const mp3 = await toMp3(level(wav));
  await writeFile(file, mp3);
  made++;
  return mp3;
}

await mkdir(cacheDir, { recursive: true });
await mkdir(outDir, { recursive: true });
const keys = Object.keys(LINES);
const clips = {};
const queue = [...keys];
await Promise.all(Array.from({ length: 3 }, async () => {
  for (let key; (key = queue.shift());) {
    clips[key] = await make(key);
    if (made && made % 50 === 0) console.log(`${keys.length - queue.length}/${keys.length}`);
  }
}));

const index = {};
let at = 0;
for (const key of keys) { index[key] = [at, clips[key].length]; at += clips[key].length; }
await writeFile(new URL('voice.bin', outDir), Buffer.concat(keys.map((k) => clips[k])));
await writeFile(new URL('voice.json', outDir), JSON.stringify(index));
console.log(`できました: ${keys.length}こ（新しく ${made}こ）, ${(at / 1e6).toFixed(1)}MB`);
if (misread.length) console.log('読みを直した言葉:\n' + misread.join('\n'));
