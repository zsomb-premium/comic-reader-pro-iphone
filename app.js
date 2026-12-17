'use strict';
(function () {
  var hu = /^hu/i.test(navigator.language || '');
  var S = hu ? {
    add: '＋ Hozzáadás', search: 'Keresés…', back: '‹ Könyvtár', rtl: 'Jobbról balra', ltr: 'Balról jobbra',
    empty: 'Még nincs képregény.\nNyomd meg a „Hozzáadás” gombot, és válassz\nCBZ, ZIP vagy PDF fájlokat.',
    info: function (n, mb) { return n + ' képregény · ' + mb + ' MB a készüléken'; },
    del: 'Törlöd a képregényt az alkalmazásból?\n(Az eredeti fájl megmarad.)', opening: 'Megnyitás…', adding: 'Hozzáadás: ',
    bad: 'Nem támogatott fájl (CBZ, ZIP, PDF kell): ', fail: 'Nem sikerült: ', dup: 'Már megvan: ', done: 'Kész.',
    pages: ' oldal', full: 'Elfogyott a tárhely. Törölj néhány képregényt.', cbr: 'A CBR/RAR itt nem támogatott, alakítsd CBZ-re: '
  } : {
    add: '＋ Add', search: 'Search…', back: '‹ Library', rtl: 'Right to left', ltr: 'Left to right',
    empty: 'No comics yet.\nTap “Add” and pick\nCBZ, ZIP or PDF files.',
    info: function (n, mb) { return n + ' comics · ' + mb + ' MB on this device'; },
    del: 'Remove this comic from the app?\n(The original file stays.)', opening: 'Opening…', adding: 'Adding: ',
    bad: 'Unsupported file (need CBZ, ZIP, PDF): ', fail: 'Failed: ', dup: 'Already added: ', done: 'Done.',
    pages: ' pages', full: 'Storage is full. Remove some comics.', cbr: 'CBR/RAR is not supported here, convert to CBZ: '
  };
  var $ = function (id) { return document.getElementById(id); };
  var IMG = /\.(jpe?g|png|webp|gif|avif|bmp)$/i;
  var MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', bmp: 'image/bmp' };
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdf.worker.min.js';

  /* ---------- storage ---------- */
  var dbp = new Promise(function (ok, no) {
    var r = indexedDB.open('crp-ios', 1);
    r.onupgradeneeded = function () { r.result.createObjectStore('c', { keyPath: 'id' }); };
    r.onsuccess = function () { ok(r.result); };
    r.onerror = function () { no(r.error); };
  });
  function tx(mode, fn) {
    return dbp.then(function (db) {
      return new Promise(function (ok, no) {
        var t = db.transaction('c', mode), res = fn(t.objectStore('c'));
        t.oncomplete = function () { ok(res && res.result); };
        t.onerror = t.onabort = function () { no(t.error); };
      });
    });
  }
  var all = function () { return tx('readonly', function (s) { return s.getAll(); }); };
  var get = function (id) { return tx('readonly', function (s) { return s.get(id); }); };
  var put = function (o) { return tx('readwrite', function (s) { return s.put(o); }); };
  var del = function (id) { return tx('readwrite', function (s) { return s.delete(id); }); };

  function toast(m, ms) {
    var t = $('toast'); t.textContent = m; t.hidden = false;
    clearTimeout(toast.h); toast.h = setTimeout(function () { t.hidden = true; }, ms || 2600);
  }
  function natural(a, b) { return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }); }
  function ext(n) { var m = /\.([^.]+)$/.exec(n); return m ? m[1].toLowerCase() : ''; }
  function listPages(zip) {
    return Object.keys(zip.files).filter(function (n) {
      var f = zip.files[n], base = n.split('/').pop();
      return !f.dir && IMG.test(n) && base[0] !== '.' && n.indexOf('__MACOSX') < 0;
    }).sort(natural);
  }
  function thumb(src, w, h) {
    var s = Math.min(1, 300 / Math.max(w, 1)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
    return new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', 0.8); });
  }

  /* ---------- library ---------- */
  var items = [], urls = [];
  function render() {
    urls.forEach(URL.revokeObjectURL); urls = [];
    var q = $('q').value.trim().toLowerCase(), g = $('grid');
    g.textContent = '';
    items.filter(function (c) { return !q || c.name.toLowerCase().indexOf(q) >= 0; })
      .sort(function (a, b) { return (b.seen || 0) - (a.seen || 0) || (b.added - a.added); })
      .forEach(function (c) {
        var d = document.createElement('div'); d.className = 'c';
        var im = document.createElement('div'); im.className = 'im';
        if (c.cover) { var u = URL.createObjectURL(c.cover); urls.push(u); im.style.backgroundImage = 'url(' + u + ')'; }
        var t = document.createElement('div'); t.className = 't'; t.textContent = c.name;
        var p = document.createElement('div'); p.className = 'p';
        p.innerHTML = '<i style="width:' + (c.pages > 1 ? Math.round(100 * (c.pos || 0) / (c.pages - 1)) : 0) + '%"></i>';
        var x = document.createElement('button'); x.className = 'x'; x.textContent = '×';
        x.onclick = function (e) {
          e.stopPropagation();
          if (confirm(S.del)) del(c.id).then(load);
        };
        var b = document.createElement('div'); b.className = 'b'; b.textContent = c.pages + S.pages;
        d.append(im, t, p, x, b);
        d.onclick = function () { openComic(c.id); };
        g.append(d);
      });
    $('empty').textContent = items.length ? '' : S.empty;
    var mb = Math.round(items.reduce(function (s, c) { return s + (c.size || 0); }, 0) / 1048576);
    $('info').textContent = items.length ? S.info(items.length, mb) : '';
  }
  function load() { return all().then(function (a) { items = a; render(); }); }

  function addOne(f) {
    var e = ext(f.name), id = f.name + '|' + f.size;
    if (e === 'cbr' || e === 'rar' || e === 'cb7' || e === '7z') { toast(S.cbr + f.name, 4000); return Promise.resolve(); }
    if (['cbz', 'zip', 'pdf'].indexOf(e) < 0) { toast(S.bad + f.name, 4000); return Promise.resolve(); }
    return get(id).then(function (old) {
      if (old) { toast(S.dup + f.name); return; }
      var rec = { id: id, name: f.name.replace(/\.[^.]+$/, ''), kind: e === 'pdf' ? 'pdf' : 'zip', size: f.size, added: Date.now(), pos: 0, blob: f };
      var job;
      if (rec.kind === 'zip') {
        job = JSZip.loadAsync(f).then(function (z) {
          var names = listPages(z); if (!names.length) throw new Error('no images');
          rec.pages = names.length;
          var n0 = names[0];
          return z.file(n0).async('blob').then(function (b) { return new Blob([b], { type: MIME[ext(n0)] || 'image/jpeg' }); });
        }).then(function (b) { return createImageBitmap(b); }).then(function (bm) { return thumb(bm, bm.width, bm.height); });
      } else {
        job = f.arrayBuffer().then(function (buf) { return pdfjsLib.getDocument({ data: buf }).promise; }).then(function (pdf) {
          rec.pages = pdf.numPages;
          return pdf.getPage(1).then(function (pg) {
            var vp = pg.getViewport({ scale: 1 }), s = 300 / vp.width, v2 = pg.getViewport({ scale: s });
            var c = document.createElement('canvas'); c.width = Math.round(v2.width); c.height = Math.round(v2.height);
            return pg.render({ canvasContext: c.getContext('2d'), viewport: v2 }).promise.then(function () {
              return new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', 0.8); });
            });
          }).then(function (b) { pdf.destroy(); return b; });
        });
      }
      return job.then(function (cover) { rec.cover = cover; return put(rec); });
    });
  }
  $('file').onchange = function () {
    var fs = Array.prototype.slice.call(this.files); this.value = '';
    var i = 0;
    (function next() {
      if (i >= fs.length) { $('busy').hidden = true; toast(S.done); return load(); }
      var f = fs[i++];
      $('busy').hidden = false; $('busy').textContent = S.adding + i + '/' + fs.length + ' ' + f.name;
      addOne(f).catch(function (e) {
        toast(/Quota/i.test(e && e.name || '') ? S.full : S.fail + f.name, 4000);
      }).then(next);
    })();
  };
  $('addt').textContent = S.add; $('q').placeholder = S.search; $('back').textContent = S.back;
  $('q').oninput = render;

  /* ---------- reader ---------- */
  var R = null;
  function openComic(id) {
    $('busy').hidden = false; $('busy').textContent = S.opening;
    get(id).then(function (c) {
      var p;
      if (c.kind === 'zip') {
        p = JSZip.loadAsync(c.blob).then(function (z) { return { c: c, zip: z, names: listPages(z) }; });
      } else {
        p = c.blob.arrayBuffer().then(function (b) { return pdfjsLib.getDocument({ data: b }).promise; })
          .then(function (pdf) { return { c: c, pdf: pdf }; });
      }
      return p;
    }).then(function (r) {
      R = r; R.n = Math.min(Math.max(0, r.c.pos || 0), (r.c.pages || 1) - 1); R.zoom = false; R.url = null;
      R.c.seen = Date.now();
      $('lib').hidden = true; $('rd').hidden = false; $('rd').classList.remove('hide');
      $('stage').classList.remove('zoom');
      $('ttl').textContent = r.c.name; $('sl').max = r.c.pages; setRtl(!!r.c.rtl, true);
      $('busy').hidden = true; show(R.n);
    }).catch(function () { $('busy').hidden = true; toast(S.fail + ''); });
  }
  function setRtl(v, quiet) {
    if (!R) return; R.c.rtl = v; $('rtl').textContent = v ? S.rtl : S.ltr;
    $('sl').style.direction = v ? 'rtl' : 'ltr'; if (!quiet) put(R.c);
  }
  var token = 0;
  function show(n) {
    if (!R) return;
    n = Math.min(Math.max(0, n), R.c.pages - 1); R.n = n; var my = ++token;
    $('cnt').textContent = (n + 1) + ' / ' + R.c.pages; $('sl').value = n + 1;
    R.c.pos = n; clearTimeout(show.h); show.h = setTimeout(function () { if (R) put(R.c); }, 600);
    $('stage').scrollTo(0, 0);
    if (R.zip) {
      var name = R.names[n];
      R.zip.file(name).async('blob').then(function (b) {
        if (my !== token) return;
        var u = URL.createObjectURL(new Blob([b], { type: MIME[ext(name)] || 'image/jpeg' }));
        var im = $('pg'); im.hidden = false; $('cv').hidden = true;
        var old = R.url; R.url = u; im.src = u;
        if (old) setTimeout(function () { URL.revokeObjectURL(old); }, 500);
        if (n + 1 < R.names.length) R.zip.file(R.names[n + 1]).async('blob'); // warm the next page
      });
    } else {
      R.pdf.getPage(n + 1).then(function (pg) {
        if (my !== token) return;
        var st = $('stage'), vp = pg.getViewport({ scale: 1 }), dpr = Math.min(window.devicePixelRatio || 1, 2);
        var s = Math.min(st.clientWidth / vp.width, st.clientHeight / vp.height) * (R.zoom ? 2.2 : 1) * dpr;
        s = Math.min(s, 4);
        var v = pg.getViewport({ scale: s }), cv = $('cv');
        var tmp = document.createElement('canvas'); tmp.width = Math.round(v.width); tmp.height = Math.round(v.height);
        return pg.render({ canvasContext: tmp.getContext('2d'), viewport: v }).promise.then(function () {
          if (my !== token) return;
          cv.width = tmp.width; cv.height = tmp.height; cv.getContext('2d').drawImage(tmp, 0, 0);
          cv.hidden = false; $('pg').hidden = true;
        });
      });
    }
  }
  function step(d) { show(R.n + (R.c.rtl ? -d : d)); }
  function closeReader() {
    if (!R) return;
    clearTimeout(show.h); put(R.c);
    if (R.url) URL.revokeObjectURL(R.url);
    if (R.pdf) R.pdf.destroy();
    R = null; $('pg').removeAttribute('src'); $('rd').hidden = true; $('lib').hidden = false; load();
  }
  function toggleZoom() {
    R.zoom = !R.zoom; $('stage').classList.toggle('zoom', R.zoom);
    if (R.pdf) show(R.n);
  }
  $('back').onclick = closeReader;
  $('rtl').onclick = function () { setRtl(!R.c.rtl); };
  $('prev').onclick = function () { step(-1); };
  $('next').onclick = function () { step(1); };
  $('sl').oninput = function () { show(+this.value - 1); };
  var tap = null, t0 = null;
  $('stage').addEventListener('pointerdown', function (e) { t0 = { x: e.clientX, y: e.clientY, t: Date.now() }; });
  $('stage').addEventListener('pointerup', function (e) {
    if (!t0 || !R) return; var dx = e.clientX - t0.x, dy = e.clientY - t0.y, dt = Date.now() - t0.t; t0 = null;
    if (!R.zoom && Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) { step(dx < 0 ? 1 : -1); return; }
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10 || dt > 400) return;
    if (tap) { clearTimeout(tap); tap = null; toggleZoom(); return; }
    var x = e.clientX / window.innerWidth;
    tap = setTimeout(function () {
      tap = null;
      if (R.zoom || (x > 0.3 && x < 0.7)) $('rd').classList.toggle('hide');
      else step(x >= 0.7 ? 1 : -1);
    }, 260);
  });
  document.addEventListener('keydown', function (e) {
    if (!R) return;
    if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'Escape') closeReader();
  });
  document.addEventListener('visibilitychange', function () { if (R && document.hidden) put(R.c); });
  window.addEventListener('resize', function () { if (R && R.pdf) show(R.n); });

  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
  load();
})();
