// docs/ のゲームを Android（Fire タブレット）用のアプリにする。Gradle は使わず、Android SDK の道具だけで作る。
//   npm run apk              dist/kazoeruo.apk を作る
//   npm run apk -- install   作って、USBでつないだ端末に入れる
//   DEBUG=1 をつけると、Mac の Chrome（chrome://inspect）から中を見られる版になる
import { execFile } from 'node:child_process';
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const root = fileURLToPath(new URL('..', import.meta.url));
const work = join(root, '.cache/apk'), out = join(root, 'dist/kazoeruo.apk');
const run = async (cmd, ...args) => {
  try { return (await promisify(execFile)(cmd, args, { cwd: work, maxBuffer: 1 << 26 })).stdout; } catch (e) { throw new Error(`${cmd}\n${e.stdout ?? ''}${e.stderr ?? e.message}`); }
};

const sdk = [process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT, join(homedir(), 'Library/Android/sdk'), '/opt/homebrew/share/android-commandlinetools'].find((d) => d && existsSync(join(d, 'build-tools')));
if (!sdk) throw new Error('Android SDK が見つかりません。ANDROID_HOME を設定してください');
const newest = async (dir) => join(sdk, dir, (await readdir(join(sdk, dir))).filter((n) => /^[\w-]*\d[\d.]*$/.test(n)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).at(-1));
const tools = await newest('build-tools'), android = join(await newest('platforms'), 'android.jar');
const tool = (name) => join(tools, name);

await rm(work, { recursive: true, force: true });
for (const d of ['assets', 'classes', 'dex', '../../dist']) await mkdir(join(work, d), { recursive: true });

// ゲーム本体。ブラウザのためだけのファイルは入れない
const WEB_ONLY = ['sw.js', 'manifest.webmanifest', '.nojekyll', 'icon-180.png', 'icon-512.png'];
await cp(join(root, 'docs'), join(work, 'assets/www'), { recursive: true, filter: (f) => ![...WEB_ONLY, '.DS_Store'].some((n) => f.endsWith(`/${n}`)) });
const cut = async (file, ...lines) => {
  const path = join(work, 'assets/www', file);
  let text = await readFile(path, 'utf8');
  for (const line of lines) {
    if (!line.test(text)) throw new Error(`${file} に、アプリでは消すはずの行がありません: ${line}`);
    text = text.replace(line, '');
  }
  await writeFile(path, text);
};
await cut('index.html', /\s*<li>ホーム画面に追加.*<\/li>/, /\s*<link rel="manifest".*>/, /\s*<link rel="apple-touch-icon".*>/);
await cut('js/main.js', /^ *offline\(\);\n/m); // Service Worker の登録。アプリは最初から通信なしで動く
await cp(join(root, 'android/res'), join(work, 'res'), { recursive: true });
await mkdir(join(work, 'res/drawable-nodpi'));
await cp(join(root, 'docs/icons/icon-512.png'), join(work, 'res/drawable-nodpi/icon.png'));

await run(tool('aapt2'), 'compile', '--dir', 'res', '-o', 'res.zip');
await run(tool('aapt2'), 'link', '-I', android, '--manifest', join(root, 'android/AndroidManifest.xml'), '-A', 'assets', '--java', 'gen', '-o', 'app.apk', ...(process.env.DEBUG ? ['--debug-mode'] : []), 'res.zip');
await run('javac', '--release', '11', '-encoding', 'utf-8', '-classpath', android, '-d', 'classes', 'gen/jp/kazoeruo/app/R.java', join(root, 'android/src/jp/kazoeruo/app/MainActivity.java'));
const classes = (await readdir(join(work, 'classes'), { recursive: true })).filter((f) => f.endsWith('.class')).map((f) => join('classes', f));
await run(tool('d8'), '--release', '--min-api', '28', '--lib', android, '--output', 'dex', ...classes);
await run('zip', '-qj', 'app.apk', 'dex/classes.dex');
await run(tool('zipalign'), '-f', '4', 'app.apk', out);

// 署名の鍵。同じ鍵で作らないと、入っているアプリに上書きできない
const key = process.env.KEYSTORE ?? join(homedir(), '.android/debug.keystore');
if (!existsSync(key)) await run('keytool', '-genkeypair', '-keystore', key, '-storepass', 'android', '-keypass', 'android', '-alias', 'androiddebugkey', '-dname', 'CN=Android Debug,O=Android,C=US', '-keyalg', 'RSA', '-keysize', '2048', '-validity', '10950');
await run(tool('apksigner'), 'sign', '--ks', key, '--ks-pass', `pass:${process.env.KEYSTORE_PASS ?? 'android'}`, out);
console.log(`できました: ${out}`);

if (process.argv[2] === 'install') {
  await run(join(sdk, 'platform-tools/adb'), 'install', '-r', out);
  console.log('端末に入れました');
}
