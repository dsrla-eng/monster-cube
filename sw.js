/* 몬스터 큐브 — 인터넷 없이 열기. 게임 파일을 한 묶음으로 담아 두고, 새 판은 묶음째로 바꾼다.
   이 파일은 build.py가 만든다. 직접 고치지 않는다. */
const NAME = 'mc-51f7835c66', FILES = {"./": "4a6e032cac", "app.css": "9ecfbf004d", "fonts/jua.woff2": "4128363c70", "fonts/noto.woff2": "e0acd82b1d", "icons/apple-180.png": "37fa6219eb", "icons/icon-192.png": "e469488204", "icons/icon-512.png": "a96b64d377", "icons/mask-192.png": "cf8037e250", "icons/mask-512.png": "cb1e86cbfb", "js/app.js": "cafbc12cd9", "js/dog.js": "fdeee655ba", "js/game.js": "473e666260", "js/gen.js": "fbf0222150", "js/idea.js": "b0947d9b0b", "js/mk.js": "61382aaef8", "js/mochi.js": "3d16b0f8dc", "js/mons.js": "3531c8686e", "js/ref.js": "bf7f9cbb79", "js/skill.js": "fa79ec51aa", "manifest.webmanifest": "63e8c41e4d", "style.css": "8d73fc900a"};
// 받은 파일의 지문이 맞는지 하나하나 확인한다. 막 올린 직후라 옛 파일이 섞여 오면 이번에는 그만두고 다음에 다시 받는다
const print = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 5).map(x => x.toString(16).padStart(2, '0')).join('');
const take = async (c, u, h) => { const r = await fetch(u + '?v=' + h, { cache: 'no-store' }); if (!r.ok || await print(await r.clone().arrayBuffer()) !== h) throw new Error('다시 받기 ' + u); await c.put(u, r); };
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => Promise.all(Object.entries(FILES).map(([u, h]) => take(c, u, h)))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('mc-') && x !== NAME).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(NAME).then(c => c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true })).then(m => m || fetch(r)));
});
