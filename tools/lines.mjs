// しゃべる言葉の一覧。 key: [合成に渡す文字, 正しい読み, 話し方]
// 漢字や数字で渡すとイントネーションが自然になる。読みは生成時に照合する。
import { ITEMS, PAIRS, COUNTERS, MAX, reading } from '../docs/js/data.js';

export const STYLES = {
  talk: { speed: 0.95, pitch: 0, intonation: 1.1 },
  count: { speed: 0.95, pitch: 0, intonation: 1.05 },
  cheer: { speed: 1.0, pitch: 0.02, intonation: 1.35 },
};

export const LINES = {};
const add = (key, text, kana, style = 'talk') => { LINES[key] = [text, kana, style]; };

for (let n = 1; n <= MAX; n++) {
  const r = reading(n);
  add(`n_${n}`, `${n}`, r, 'count');
  add(`next_${n}`, `次は、${n}！`, `つぎわ${r}`);
  if (n < MAX) {
    add(`plus_${n}`, `${n}、足す`, `${r}たす`);
    add(`is_${n}`, `${n}は`, `${r}わ`);
  }
  if (n > 1) add(`ans_${n}`, `${n}！`, r, 'cheer');
  add(`load_${n}`, `${n}個、のせて！`, `${reading(n, 'ko')}のせて`);
  add(`eat_${n}`, `${n}個、食べたいな！`, `${reading(n, 'ko')}たべたいな`);
  for (const [c, { written }] of Object.entries(COUNTERS)) {
    add(`all_${c}_${n}`, `全部で、${n}${written}！`, `ぜんぶで${reading(n, c)}`, 'cheer');
  }
}

for (const [id, { name, say, counter }] of Object.entries(ITEMS)) {
  add(`q_${id}`, `${say}は、${COUNTERS[counter].ask}`, `${name}わ${COUNTERS[counter].askKana}`);
}
for (const [a, b] of PAIRS) {
  const c = COUNTERS[ITEMS[a].counter];
  add(`add_${a}_${b}`, `${ITEMS[a].say}と、${ITEMS[b].say}。全部合わせて、${c.ask}`, `${ITEMS[a].name}と${ITEMS[b].name}ぜんぶあわせて${c.askKana}`);
}

add('title', '数えるお！', 'かぞえるお', 'cheer');
add('home', 'どれで遊ぶ？', 'どれであそぶ');
add('lv10', 'とっても優しい！', 'とってもやさしい');
add('lv20', '優しい！', 'やさしい');
add('lv30', '普通！', 'ふつう');
add('m_count', '数えてみよう！', 'かぞえてみよう', 'cheer');
add('m_add', '足し算！', 'たしざん', 'cheer');
add('m_quiz', '幾つかな？', 'いくつかな', 'cheer');
add('m_load', 'のせて、のせて！', 'のせてのせて', 'cheer');
add('m_trace', '順番、タッチ！', 'じゅんばんタッチ', 'cheer');

add('how_count', 'タッチして、数えてね！', 'タッチしてかぞえてね');
add('how_choose', '数字を、選んでね！', 'すうじをえらんでね');
add('how_load', 'のせたら、丸を押してね！', 'のせたらまるをおしてね');
add('how_eat', 'あげたら、丸を押してね！', 'あげたらまるをおしてね');
add('how_trace', '1から順番に、タッチしてね！何が、出てくるかな？', 'いちからじゅんばんにタッチしてねなにがでてくるかな');

add('retry_1', '惜しい！一緒に、数えてみよう！', 'おしいいっしょにかぞえてみよう');
add('retry_2', '大丈夫！一緒に、数えてみよう！', 'だいじょうぶいっしょにかぞえてみよう');
add('more_load', 'もう少し、のせてね！', 'もうすこしのせてね');
add('less_load', 'おっと、多いよ！タッチして、降ろしてね！', 'おっとおおいよタッチしておろしてね');
add('more_eat', 'もう少し、食べたいな！', 'もうすこしたべたいな');
add('less_eat', 'おっと、多いよ！タッチして、減らしてね！', 'おっとおおいよタッチしてへらしてね');

[['正解！凄いね！', 'せいかいすごいね'], ['やったね！大正解！', 'やったねだいせいかい'], ['ばっちり！かっこいい！', 'ばっちりかっこいい'],
  ['凄い凄い！よくできたね！', 'すごいすごいよくできたね'], ['天才！その調子！', 'てんさいそのちょうし'], ['ピンポン！大当たり！', 'ピンポンおおあたり'],
  ['最高！やるね！', 'さいこうやるね'], ['できたね！かっこいい！', 'できたねかっこいい']]
  .forEach(([t, k], i) => add(`praise_${i + 1}`, t, k, 'cheer'));
[['全部できたね！凄い！かっこいい！', 'ぜんぶできたねすごいかっこいい'], ['やったー！全部、大正解！', 'やったあぜんぶだいせいかい'], ['最後まで、よく頑張ったね！凄い！', 'さいごまでよくがんばったねすごい']]
  .forEach(([t, k], i) => add(`finish_${i + 1}`, t, k, 'cheer'));
add('again', 'もう一回、遊ぶ？', 'もういっかいあそぶ');

for (const [id, t, k] of [['car', '車だ！', 'くるまだ'], ['trex', '恐竜だ！', 'きょうりゅうだ'], ['robot', 'ロボットだ！', 'ロボットだ'],
  ['rocket', 'ロケットだ！', 'ロケットだ'], ['dump', 'ダンプカーだ！', 'ダンプカーだ'], ['train', '新幹線だ！', 'しんかんせんだ']]) {
  add(`tada_${id}`, `じゃじゃーん！${t}`, `じゃじゃあん${k}`, 'cheer');
}
