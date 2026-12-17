/* Comic Reader Pro – service worker: keeps the app files for offline use, serves the packed assets (assets.pack) and asks the
   page for pictures that live in its database (api/page, api/cover, api/file). */
const V = "crp-ios-3.13-78cc87bde1";
const FILES = ["./", "app-icon-128.png", "app-icon-64.png", "app.css", "app.js", "assets.pack", "backend.js", "i18n.js", "icon-180.png", "icon-192.png", "icon-512.png", "icons.js", "index.html", "ios.css", "jszip.min.js", "keys.js", "libarchive.js", "libarchive.wasm", "manifest.webmanifest", "pdfbridge.js", "reader.js", "worker-bundle.js"];
const SCOPE = new URL('./', self.location.href).pathname;
let packP = null;

self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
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
  if (rel === 'api/pattern') {
    const kind = u.searchParams.get('k') || 'dots', th = u.searchParams.get('theme') === 'light' ? 'l' : 'd';
    const s = Math.max(1, Math.min(4, Math.floor(Number(u.searchParams.get('s') || 2) + 0.5)));
    event.respondWith(fromPack('pattern/' + kind + '_' + th + '_' + s + '.png').then(r => r || new Response('', {status: 404})));
    return;
  }
  if (rel.startsWith('pdfjs/') || rel.startsWith('fonts/') || rel.startsWith('i18n/') || rel.startsWith('pattern/')) {
    event.respondWith(fromPack(rel).then(r => r || new Response('', {status: 404})));
    return;
  }
  event.respondWith(caches.match(req, {ignoreSearch: true}).then(r => r || fetch(req)));
});
