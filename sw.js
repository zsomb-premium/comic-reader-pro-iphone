/* Comic Reader – service worker: keeps the app files for offline use, serves the packed assets (assets.pack) and asks the
   page for pictures that live in its database (api/page, api/cover, api/file). */
const V = "crp-ios-4.3-d87e840905", PREFIX = "crp-ios-";   // Pro and Light on one address keep their own caches
const FILES = {"app-icon-128.png": "1524a22418308105", "app-icon-64.png": "78e5d1fa8247fcf6", "app.css": "d03ccdbcdde7d267", "app.js": "1adacd3461791d09", "assets.pack": "42b67af1d8a4fee4", "backend.js": "065db818d5617c2f", "i18n.js": "f214a7e661ecd674", "icon-180.png": "1569924917c6d20e", "icon-192.png": "460f47bf454c9b0d", "icon-512.png": "5d08e12973c84bb6", "icons.js": "b7acafbf62ac648c", "index.html": "c31e83dccee135ad", "ios.css": "6d53d90eb7f0a3e7", "jszip.min.js": "acc7e41455a80765", "keys.js": "61f7228be186a25c", "libarchive.js": "7948329343f4039e", "libarchive.wasm": "8a66066ed3ea1e6d", "manifest.webmanifest": "4b6a5b4ad7300d10", "pdfbridge.js": "2e07bdd48172f8ab", "reader.js": "2811ca65c14d7119", "worker-bundle.js": "552fd4c4e96e677b"};   // name -> the beginning of its SHA-256
const SCOPE = new URL('./', self.location.href).pathname;
let packP = null;

async function right(buf, want) {
  if (!self.crypto || !crypto.subtle) return true;
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
  return Array.from(h.slice(0, 8), b => b.toString(16).padStart(2, '0')).join('') === want;
}
/** Puts one file into the cache of this version. Soon after an update the browser or the server may still have an older copy of it:
    it is asked for again under a new address, and an update with a wrong or missing file is put off to the next start. */
async function take(c, name, update) {
  for (let n = 0; ; n++) {
    const r = await fetch(new Request(n ? name + '?v=' + V + '-' + n : name, {cache: 'reload'}));
    if (!r.ok) throw new Error(name + ' ' + r.status);
    const buf = await r.arrayBuffer(), good = await right(buf, FILES[name]);
    if (!good && n < 2) continue;
    if (!good && update) throw new Error('old copy of ' + name);
    const answer = () => new Response(buf, {headers: {'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream'}});
    await c.put(name, answer());
    if (name === 'index.html') await c.put('./', answer());
    return;
  }
}
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V), update = (await caches.keys()).some(k => k !== V && k.startsWith(PREFIX));
    try { await Promise.all(Object.keys(FILES).map(f => take(c, f, update))); } catch (err) { await caches.delete(V); throw err; }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x.startsWith(PREFIX)).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});

function pack() {
  if (!packP) {
    packP = caches.open(V).then(c => c.match('assets.pack')).then(r => r.arrayBuffer()).then(buf => {
      const n = new DataView(buf).getUint32(0, true);
      const index = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
      return {buf, index, base: 4 + n};
    });
    packP.catch(() => { packP = null; });
  }
  return packP;
}
async function fromPack(path) {
  const p = await pack(), e = p.index[path];
  if (!e) return null;
  return new Response(p.buf.slice(p.base + e[0], p.base + e[0] + e[1]), {headers: {'Content-Type': e[2], 'Cache-Control': 'max-age=86400'}});
}
async function askPage(event, url) {
  let client = event.clientId ? await self.clients.get(event.clientId) : null;
  if (!client) { const all = await self.clients.matchAll({type: 'window'}); client = all[0]; }
  if (!client) return new Response('', {status: 503});
  const res = await new Promise(ok => {
    const ch = new MessageChannel();
    const t = setTimeout(() => ok({status: 504}), 60000);
    ch.port1.onmessage = m => { clearTimeout(t); ok(m.data); };
    client.postMessage({type: 'crp-get', url}, [ch.port2]);
  });
  if (res.status !== 200 || !res.blob) return new Response('', {status: res.status || 500});
  const range = event.request.headers.get('range');
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range), size = res.blob.size;
    if (m) {
      let from = m[1] === '' ? Math.max(0, size - Number(m[2])) : Number(m[1]);
      let to = m[1] === '' || m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
      if (from > to || from >= size) return new Response('', {status: 416, headers: {'Content-Range': 'bytes */' + size}});
      return new Response(res.blob.slice(from, to + 1), {status: 206, headers: {'Content-Type': res.type, 'Content-Range': 'bytes ' + from + '-' + to + '/' + size, 'Accept-Ranges': 'bytes'}});
    }
  }
  return new Response(res.blob, {headers: {'Content-Type': res.type, 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes'}});
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin || !u.pathname.startsWith(SCOPE)) return;
  const rel = u.pathname.slice(SCOPE.length);
  if (rel === 'api/page' || rel === 'api/cover' || rel === 'api/file') { event.respondWith(askPage(event, req.url)); return; }
  if (rel === 'api/alive') { event.respondWith(new Response('yes')); return; }              // (see lookAround in bridge.js)
  if (rel.startsWith('api/') && rel !== 'api/pattern') { event.respondWith(new Response('', {status: 404})); return; }      // (nothing for the web server)
  if (rel === 'api/pattern') {
    const kind = u.searchParams.get('k') || 'dots', th = u.searchParams.get('theme') === 'light' ? 'l' : 'd';
    const s = Math.max(1, Math.min(4, Math.floor(Number(u.searchParams.get('s') || 2) + 0.5)));
    event.respondWith(fromPack('pattern/' + kind + '_' + th + '_' + s + '.png').then(r => r || new Response('', {status: 404})));
    return;
  }
  if (rel.startsWith('pdfjs/') || rel.startsWith('fonts/') || rel.startsWith('i18n/') || rel.startsWith('pattern/') || rel.startsWith('quiz/')) {
    event.respondWith(fromPack(rel).then(r => r || new Response('', {status: 404})));
    return;
  }
  event.respondWith(caches.match(req, {ignoreSearch: true}).then(r => r || fetch(req)));
});
