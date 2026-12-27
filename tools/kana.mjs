const VOWEL = { ア: 'アカサタナハマヤラワガザダバパャァ', イ: 'イキシチニヒミリギジヂビピィ', ウ: 'ウクスツヌフムユルグズヅブプュゥ', エ: 'エケセテネヘメレゲゼデベペェ', オ: 'オコソトノホモヨロヲゴゾドボポョォ' };
const vowelOf = (ch) => Object.keys(VOWEL).find((v) => VOWEL[v].includes(ch));
// ひらがな・カタカナ・長音のゆれをそろえて比べる
export function normalize(kana) {
  let out = '';
  for (let ch of kana.replace(/[ぁ-ん]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60))) {
    if (!/[ァ-ヶー]/.test(ch)) continue;
    const v = vowelOf(out.at(-1) ?? '');
    if (ch === 'ー' && v) ch = v;
    if (ch === 'ウ' && v === 'オ') ch = 'オ';
    if (ch === 'イ' && v === 'エ') ch = 'エ';
    if (ch === 'ヲ') ch = 'オ';
    if (ch === 'ヂ') ch = 'ジ';
    if (ch === 'ヅ') ch = 'ズ';
    out += ch;
  }
  return out;
}
