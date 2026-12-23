/* Study Go — offline cache (only used when served over http/https) */
const CACHE = 'studygo-v30';
const FACES = ['normal', 'smile', 'grin', 'sparkle', 'surprise', 'question', 'sad', 'cry', 'angry', 'shy', 'sleepy', 'wink', 'panic', 'love', 'smug', 'fight'];
const FILES = ['./', 'index.html', 'css/style.css', 'js/core.js', 'js/essay.js', 'js/figures.js', 'js/maps.js', 'js/catalog.js', 'js/data/math.js', 'js/data/english.js', 'js/data/kokugo.js', 'js/data/science.js', 'js/data/science1.js', 'js/data/science2.js', 'js/data/science3.js', 'js/data/social.js', 'js/data/social-geo.js', 'js/data/social-hist1.js', 'js/data/social-hist2.js', 'js/data/social-civ.js', 'js/data/social-nyushi.js', 'js/data/elem.js', 'js/data/hs-ma.js', 'js/data/hs-ma2.js', 'js/data/hs-ma3.js', 'js/data/hs-kit.js', 'js/data/hs-ja.js', 'js/data/hs-en.js', 'js/data/hs-sc.js', 'js/data/hs-so.js', 'js/data/adv-math.js', 'js/data/adv.js', 'js/data/exam-en.js', 'js/data/exam-en-pub.js', 'js/data/exam-ma.js', 'js/data/exam-ja.js', 'js/data/exam-ja-pub.js', 'js/data/exam-ma-pub.js', 'js/data/exam-so-pub.js', 'js/data/exam-sc-pub.js', 'js/data/go-moshi.js', 'js/data/go12-ja.js', 'js/data/go12-en.js', 'js/data/go12-ma.js', 'js/data/go12-sc.js', 'js/data/go12-so.js', 'js/data/go01-ja.js', 'js/data/go01-en.js', 'js/data/go01-ma.js', 'js/data/go01-sc.js', 'js/data/go01-so.js', 'js/data/schools-nara.js', 'js/data/schools-osaka.js', 'js/data/schools-kyoto.js', 'js/data/schools-hyogo.js', 'js/data/schools-shiga.js', 'js/data/schools-wakayama.js', 'js/data/schools-mie.js', 'js/data/lessons.js', 'js/data/lessons-sc.js', 'js/data/lessons-so.js', 'js/data/lessons-elem.js', 'js/data/lessons-hs.js', 'js/data/lessons-hs2.js', 'js/data/mensetsu.js', 'js/mensetsu.js', 'js/data/season.js', 'js/data/speaking.js', 'js/data/listening.js', 'js/app.js', 'manifest.webmanifest', 'img/icon-192.png', 'img/icon-512.png', 'img/favicon-64.png', 'img/apple-touch-icon.png'].concat(FACES.map(f => `img/fuwarin/${f}.webp`));
// ブラウザに残っている古いファイルではなく、サーバーから取り直してしまう
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // network first, fall back to cache (so updates show up when online).
  // cache: 'no-cache' = いつもサーバーに新しい版がないか確かめる（GitHub Pages は10分間ブラウザに残すため）
  e.respondWith(fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then(m => m || caches.match('index.html'))));
});
