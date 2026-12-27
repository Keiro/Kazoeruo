// 通信がなくても遊べるように、ぜんぶのファイルを保存しておく。
// ファイルを変えたら VERSION を上げる（npm test が FILES のもれを確かめる）。
const VERSION = 'kazoeruo-1';
const FILES = [
  './', 'index.html', 'style.css', 'manifest.webmanifest', 'fonts/kazoeruo.woff2',
  'js/main.js', 'js/data.js', 'js/logic.js', 'js/art.js', 'js/audio.js', 'js/fx.js', 'js/ui.js',
  'js/modes/parts.js', 'js/modes/count.js', 'js/modes/add.js', 'js/modes/quiz.js', 'js/modes/load.js', 'js/modes/trace.js',
  'voice/voice.json', 'voice/voice.bin', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];
self.addEventListener('install', (e) => e.waitUntil(
  caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()),
));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('kazoeruo-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then((c) => c.match(e.request, { ignoreSearch: true })).then((hit) => hit ?? fetch(e.request)));
});
