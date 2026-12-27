import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { LEVELS, MODES, ITEMS, PAIRS, CARRIERS, TRACES, COUNTERS, MAX, PRAISE_COUNT, FINISH_COUNT, reading } from '../docs/js/data.js';
import { makeQuestions, choices, splitSum, bestGrid } from '../docs/js/logic.js';
import { ART_NAMES, OUTLINES } from '../docs/js/art.js';
import { LINES } from '../tools/lines.mjs';
import { normalize } from '../tools/kana.mjs';

const docs = new URL('../docs/', import.meta.url);

test('どのレベルでも、数と答えがレベルの範囲に収まる', () => {
  for (const { max } of LEVELS) for (const { id } of MODES) for (let t = 0; t < 2000; t++) {
    for (const q of makeQuestions(id, max, 5)) {
      const answer = q.sum ?? q.n;
      assert.ok(answer >= 1 && answer <= max, `${id} ${max}: ${answer}`);
      if (id === 'add') {
        assert.equal(q.a + q.b, q.sum);
        assert.ok(q.a >= 1 && q.b >= 1 && q.a <= 20 && q.b <= 20);
        assert.equal(ITEMS[q.pair[0]].counter, ITEMS[q.pair[1]].counter);
      }
      if (q.choices) {
        assert.equal(new Set(q.choices).size, 3);
        assert.ok(q.choices.includes(answer));
        assert.ok(q.choices.every((c) => c >= 1 && c <= max), `${q.choices}`);
      }
    }
  }
});

test('1+1 も、いちばん大きい合計も出る', () => {
  assert.deepEqual(splitSum(2), [1, 1]);
  for (const { max } of LEVELS) {
    const sums = new Set();
    for (let t = 0; t < 5000; t++) makeQuestions('add', max, 5).forEach((q) => sums.add(q.sum));
    assert.equal(sums.size, max - 1);
  }
  assert.equal(choices(1, 10).length, 3);
});

test('数の読みかた', () => {
  const cases = [[4, 'plain', 'よん'], [7, 'plain', 'なな'], [9, 'plain', 'きゅう'], [14, 'plain', 'じゅうよん'], [20, 'plain', 'にじゅう'], [30, 'plain', 'さんじゅう'],
    [1, 'ko', 'いっこ'], [6, 'ko', 'ろっこ'], [18, 'ko', 'じゅうはっこ'], [30, 'ko', 'さんじゅっこ'], [3, 'hiki', 'さんびき'], [4, 'hiki', 'よんひき'], [10, 'hiki', 'じゅっぴき'], [21, 'hiki', 'にじゅういっぴき'], [27, 'dai', 'にじゅうななだい']];
  for (const [n, c, want] of cases) assert.equal(reading(n, c), want);
});

test('読みの照合は、違う読みを見のがさない', () => {
  assert.equal(normalize('ジュ\'ウ/ヨ\'ン'), normalize('じゅうよん'));
  assert.equal(normalize('セエカイ'), normalize('せいかい'));
  for (const [a, b] of [['し', 'よん'], ['しち', 'なな'], ['さんひき', 'さんびき'], ['くじゅう', 'きゅうじゅう'], ['は', 'わ']]) assert.notEqual(normalize(a), normalize(b));
});

test('ゲームが使う声が、ぜんぶそろっている', async () => {
  const index = JSON.parse(await readFile(new URL('voice/voice.json', docs)));
  const { size } = await stat(new URL('voice/voice.bin', docs));
  assert.deepEqual(Object.keys(index).sort(), Object.keys(LINES).sort());
  let end = 0;
  for (const [at, len] of Object.values(index)) { assert.equal(at, end); assert.ok(len > 1000); end = at + len; }
  assert.equal(end, size);
  const need = ['title', 'home', 'again', 'retry_1', 'retry_2', 'how_count', 'how_choose', 'how_load', 'how_eat', 'how_trace', 'more_load', 'less_load', 'more_eat', 'less_eat',
    ...LEVELS.map((l) => l.id), ...MODES.map((m) => `m_${m.id}`), ...Object.keys(ITEMS).map((i) => `q_${i}`), ...PAIRS.map((p) => `add_${p.join('_')}`), ...TRACES.map((t) => `tada_${t}`)];
  for (let i = 1; i <= PRAISE_COUNT; i++) need.push(`praise_${i}`);
  for (let i = 1; i <= FINISH_COUNT; i++) need.push(`finish_${i}`);
  for (let n = 1; n <= MAX; n++) {
    need.push(`n_${n}`, `next_${n}`, `load_${n}`, `eat_${n}`, ...Object.keys(COUNTERS).map((c) => `all_${c}_${n}`));
    if (n < MAX) need.push(`plus_${n}`, `is_${n}`);
    if (n > 1) need.push(`ans_${n}`);
  }
  assert.deepEqual(need.filter((k) => !index[k]), []);
});

test('絵がぜんぶある', () => {
  for (const a of [...Object.keys(ITEMS), ...CARRIERS, ...TRACES]) assert.ok(ART_NAMES.includes(a), a);
  for (const t of TRACES) assert.ok(OUTLINES[t], t);
});

test('並べかたは箱からはみ出さない', () => {
  for (const [w, h] of [[350, 420], [160, 380], [600, 200], [1200, 600]]) for (let n = 1; n <= 35; n++) {
    const g = bestGrid(n, w, h, 1.15);
    assert.ok(g.cols * g.rows >= n);
    assert.ok(g.cols * g.size <= w + 1 && (g.rows * g.size) / 1.15 <= h + 1, `${n} ${w}x${h}`);
  }
});

test('オフライン用の一覧に、もれがない', async () => {
  const sw = await readFile(new URL('sw.js', docs), 'utf8');
  const files = (await readdir(docs, { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).map((f) => `${f.parentPath ?? f.path}/${f.name}`.split('/docs/')[1].replace(/^\/+/, ''));
  for (const f of files) if (!/^(sw\.js|\.nojekyll)$|OFL|DS_Store/.test(f)) assert.ok(sw.includes(`'${f}'`), f);
  for (const [, f] of sw.matchAll(/'([\w/-]+\.\w+)'/g)) assert.ok(files.includes(f), f);
});
