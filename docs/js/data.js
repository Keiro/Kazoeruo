// ゲームと音声生成（tools/）の両方が使う、ことばと数のデータ。

export const LEVELS = [
  { id: 'lv10', max: 10, name: 'とてもやさしい', range: '1〜10' },
  { id: 'lv20', max: 20, name: 'やさしい', range: '1〜20' },
  { id: 'lv30', max: 30, name: 'ふつう', range: '1〜30' },
];
export const MAX = 30;

export const MODES = [
  { id: 'count', name: 'かぞえてみよう' },
  { id: 'add', name: 'たしざん' },
  { id: 'quiz', name: 'いくつかな？' },
  { id: 'load', name: 'のせて のせて' },
  { id: 'trace', name: 'じゅんばん タッチ' },
];

const ONES = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
const TENS = ['', 'じゅう', 'にじゅう', 'さんじゅう'];

// 助数詞ごとの、一の位の特別な読み（書いていない数はふつうの読み＋助数詞）
export const COUNTERS = {
  plain: { suffix: '', written: '', special: {}, ask: '幾つあるかな？', askKana: 'いくつあるかな' },
  ko: { suffix: 'こ', written: '個', special: { 1: 'いっこ', 6: 'ろっこ', 8: 'はっこ', 10: 'じゅっこ' }, ask: '何個あるかな？', askKana: 'なんこあるかな' },
  dai: { suffix: 'だい', written: '台', special: {}, ask: '何台あるかな？', askKana: 'なんだいあるかな' },
  hiki: { suffix: 'ひき', written: '匹', special: { 1: 'いっぴき', 3: 'さんびき', 6: 'ろっぴき', 8: 'はっぴき', 10: 'じゅっぴき' }, ask: '何匹いるかな？', askKana: 'なんびきいるかな' },
};

// 画面に出す聞きかた（例: なんこ あるかな？）
export const askText = (counter) => COUNTERS[counter].askKana.replace(/(ある|いる)/, ' $1') + '？';

export function reading(n, counter = 'plain') {
  const { suffix, special } = COUNTERS[counter];
  const ten = Math.floor(n / 10), one = n % 10;
  if (one === 0) {
    const lead = ten > 1 ? ONES[ten] : '';
    return lead + (special[10] ?? 'じゅう' + suffix);
  }
  return TENS[ten] + (special[one] ?? ONES[one] + suffix);
}

// art: art.js の絵の名前 / say: 音声生成に渡す文字（読みは name）
export const ITEMS = {
  apple: { name: 'りんご', say: 'りんご', counter: 'ko' },
  mikan: { name: 'みかん', say: 'みかん', counter: 'ko' },
  ichigo: { name: 'いちご', say: 'いちご', counter: 'ko' },
  car: { name: 'あかいくるま', say: '赤い車', counter: 'dai' },
  bluecar: { name: 'あおいくるま', say: '青い車', counter: 'dai' },
  dump: { name: 'ダンプカー', say: 'ダンプカー', counter: 'dai' },
  shovel: { name: 'ショベルカー', say: 'ショベルカー', counter: 'dai' },
  fire: { name: 'しょうぼうしゃ', say: '消防車', counter: 'dai' },
  police: { name: 'パトカー', say: 'パトカー', counter: 'dai' },
  train: { name: 'しんかんせん', say: '新幹線', counter: 'plain' },
  rocket: { name: 'ロケット', say: 'ロケット', counter: 'plain' },
  plane: { name: 'ひこうき', say: '飛行機', counter: 'plain' },
  trex: { name: 'ティラノサウルス', say: 'ティラノサウルス', counter: 'hiki' },
  tric: { name: 'トリケラトプス', say: 'トリケラトプス', counter: 'hiki' },
  robot: { name: 'あおいロボット', say: '青いロボット', counter: 'plain' },
  redrobot: { name: 'あかいロボット', say: '赤いロボット', counter: 'plain' },
};

// たしざんの左と右（助数詞が同じものどうし）
export const PAIRS = [
  ['apple', 'mikan'], ['car', 'bluecar'], ['trex', 'tric'], ['dump', 'shovel'],
  ['redrobot', 'robot'], ['fire', 'police'], ['ichigo', 'apple'], ['rocket', 'plane'],
];

// のせて のせて のお題
export const CARRIERS = ['dump', 'trex', 'rocket'];

// じゅんばん タッチ で出てくる絵
export const TRACES = ['car', 'trex', 'robot', 'rocket', 'dump', 'train'];

export const PRAISE_COUNT = 8;
export const FINISH_COUNT = 3;
export const QUESTIONS = 5;
