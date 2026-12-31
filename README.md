# かぞえるお

車・恐竜・ロボットといっしょに、数をかぞえるのが楽しくなる幼児向けゲームです。
iPhone・Android・Mac のブラウザで動きます。ホーム画面に追加すると全画面で遊べて、通信がなくても動きます。

## モード

| モード | 遊び方 |
|---|---|
| かぞえてみよう | 絵をタッチするたびに「いち、に、さん…」と数える |
| たしざん | 左と右の絵を、ぜんぶあわせていくつか答える（合計はかならずレベルの範囲内） |
| いくつかな？ | 絵の数を見て、3つの数字から選ぶ |
| のせて のせて | いわれた数だけ、ダンプカーやロケットにのせる・恐竜にあげる |
| じゅんばん タッチ | 1から順に点をつなぐと、乗り物や恐竜が出てくる |

レベルは「とてもやさしい（1〜10）」「やさしい（1〜20）」「ふつう（1〜30）」。
まちがえても減点はなく、いっしょに数えなおしてからもう一度えらべます。

## 手元で遊ぶ

Node.js 22 以上が必要です。追加のインストールはありません。

```sh
npm start        # http://localhost:8080 （同じWi-Fiのスマホ用のアドレスも表示）
```

## Fire タブレットのアプリにする

`docs/` の中身をそのまま入れた Android アプリ（Fire OS 7 / Android 9 以上）を作ります。通信はせず、許可も何も求めません。
JDK と Android SDK（build-tools・platforms・platform-tools）が必要です。

```sh
npm run apk              # dist/kazoeruo.apk を作る
npm run apk -- install   # 作って、USBでつないだ端末に入れる（端末のUSBデバッグをオンに）
```

- アプリの部分は `android/`、作る手順は `tools/make-apk.mjs`。ゲームを変えたら、もう一度入れ直せば上書きされます。
- 署名には `~/.android/debug.keystore` を使います。別の鍵で作ると上書きできず、いちど消してから入れ直すことになります。

## 開発

- `docs/` がゲーム本体。ビルドはなく、このフォルダをそのまま置けば動きます。
  - `js/data.js` 絵・数え方・レベル / `js/logic.js` 出題 / `js/modes/` 各モード / `js/art.js` 絵（SVG）
- 公開しているファイルを変えたら、`docs/sw.js` の `VERSION` を上げてください。上げないと、遊んだことのある端末に新しい版が届きません。

```sh
npm test             # 出題・読みかた・声のもれの確認
npm run test:play    # 本物のChromeで全モード×全レベルを最後まで遊ぶ（モード名をつけると一部だけ）
```

### 声を変える

言葉は `tools/lines.mjs` にあります。[VOICEVOX](https://voicevox.hiroshiba.jp/) を起動してから作り直します（ffmpeg も必要）。
正しい読みと照合しながら作り、`docs/voice/` に1つのファイルとしてまとめます。

```sh
npm run voice
```

## クレジット

- 音声：VOICEVOX:ずんだもん（[利用規約](https://zunko.jp/con_ongen_kiyaku.html)）。音声を再利用するときは、この規約と [VOICEVOX の規約](https://voicevox.hiroshiba.jp/term/) に従ってください。
- 書体：[Zen Maru Gothic](https://github.com/googlefonts/zen-marugothic)（SIL Open Font License 1.1、`docs/fonts/OFL.txt`）
