/* Comic Reader Pro – PDF pages drawn in the window with pdf.js. The desktop back end reads the PDFs that are made of one picture
   per page by itself (scans); everything else is drawn here. pdf.js is loaded on first use. Pages become blob: pictures the
   reader shows like any other page. */
'use strict';
(function () {
  let lib = null;
  function load() {
    if (!lib) {
      lib = import('./pdfjs/pdf.min.mjs').then(m => {
        m.GlobalWorkerOptions.workerSrc = 'pdfjs/pdf.worker.min.mjs';
        return m;
      });
      lib.catch(() => { lib = null; });
    }
    return lib;
  }
  function options(src) {
    return {
      ...(typeof src === 'string' ? {url: src} : src), cMapUrl: 'pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: 'pdfjs/standard_fonts/',
      wasmUrl: 'pdfjs/wasm/', iccUrl: 'pdfjs/iccs/', isEvalSupported: false, enableXfa: false, useSystemFonts: false
    };
  }

  // ---- drawing queue: pages first (the newest request first), small pictures (thumbnails, covers) when idle
  const queues = [[], []];
  let running = 0;
  function pump() {
    while (running < 2) {
      const job = queues[0].pop() || queues[1].shift();
      if (!job) break;
      running++;
      job().then(() => {}, () => {}).then(() => { running--; pump(); });
    }
  }
  function enqueue(low, fn) {
    return new Promise((resolve, reject) => {
      queues[low ? 1 : 0].push(() => fn().then(resolve, reject));
      pump();
    });
  }

  const docs = new Map(); // id -> {pdf, urls: Map, order: []}
  const memLimit = () => (window.App && window.App.memLimit ? window.App.memLimit() : 0);
  const maxUrls = () => { const l = memLimit(); return l ? Math.max(24, Math.min(120, Math.round(l / 16))) : 120; };  // finished pages kept per document

  function entry(id) {
    const e = docs.get(id);
    if (!e) throw new Error('A PDF nincs megnyitva');
    return e;
  }

  // The document is closed through its loading task: newer versions of pdf.js have no destroy() on the document itself. (Without
  // this every opened PDF stayed in the memory together with its worker.)
  function closePdf(pdf) {
    try { Promise.resolve(pdf._task.destroy()).catch(() => {}); } catch (e) { /* already gone */ }
  }
  // one worker for all the covers (starting one takes longer than drawing a small page); it ends after a while without work
  let coverWorker = null, workerTimer = 0;
  function workerFor(m) {
    clearTimeout(workerTimer);
    if (!coverWorker || coverWorker.destroyed) coverWorker = new m.PDFWorker({name: 'covers'});
    return coverWorker;
  }
  function workerIdle() {
    clearTimeout(workerTimer);
    workerTimer = setTimeout(() => { if (coverWorker) { coverWorker.destroy(); coverWorker = null; } }, 20000);
  }

  /** Where the file is: an address of the back end; on the iPhone the file itself, read in pieces as they are needed. */
  async function source(m, id, h) {
    if (!window.CRP_IOS) return h.url('file', {id});
    const file = await window.CRP_IOS.file(id);
    class Pieces extends m.PDFDataRangeTransport {
      requestDataRange(from, to) { file.slice(from, to).arrayBuffer().then(b => this.onDataRange(from, new Uint8Array(b)), () => this.abort()); }
    }
    return {range: new Pieces(file.size, null), rangeChunkSize: 262144};
  }
  async function openPdf(m, src, worker) {
    const o = options(src);
    if (o.url || o.range) { o.disableAutoFetch = true; o.disableStream = true; } // only the parts that are needed, not the whole file
    if (worker) o.worker = worker;
    const task = m.getDocument(o);
    let pwd = false;
    task.onPassword = () => { pwd = true; task.destroy(); };
    try {
      const pdf = await task.promise;
      pdf._task = task;
      return pdf;
    } catch (e) {
      if (pwd || (e && e.name === 'PasswordException')) throw new Error('Jelszóval védett PDF (nem támogatott)');
      throw new Error('Hibás vagy nem támogatott PDF fájl');
    }
  }

  async function canvasOf(page, quarters, longest) {
    const rotation = (page.rotate + 90 * (quarters || 0)) % 360;
    const base = page.getViewport({scale: 1, rotation});
    let s = longest / Math.max(base.width, base.height);
    const lim = memLimit();  // memory limit (Settings): pages stay within ~12000 px per MB
    const maxPx = lim ? lim * 12000 : 30e6;
    if (base.width * s * base.height * s > maxPx) s = Math.sqrt(maxPx / (base.width * base.height));
    const vp = page.getViewport({scale: s, rotation});
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.ceil(vp.width));
    canvas.height = Math.max(1, Math.ceil(vp.height));
    const ctx = canvas.getContext('2d', {alpha: false});
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({canvasContext: ctx, viewport: vp, background: '#ffffff'}).promise;
    page.cleanup();
    return canvas;
  }
  const blobOf = (canvas, type, q) => new Promise((res, rej) => canvas.toBlob(b => (b ? res(b) : rej(new Error('kép'))), type, q));
  function b64(blob) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result).split(',')[1] || '');
      r.onerror = () => rej(r.error);
      r.readAsDataURL(blob);
    });
  }

  const PDFB = {
    /**
     * Opens the PDF of comic c; tells the back end its page count and page sizes. The reader gets it as soon as the sizes of the
     * first shown pages are known (the others are taken to be alike); onSizes is called when all of them are there.
     */
    async open(c, h, start, onSizes) {
      const m = await load();
      PDFB.close(c.id);
      const pdf = await openPdf(m, await source(m, c.id, h));
      const n = pdf.numPages, w = new Array(n), hh = new Array(n);
      const size = j => pdf.getPage(j + 1).then(p => {
        const v = p.view, pw = v[2] - v[0], ph = v[3] - v[1];
        const turned = p.rotate % 180 !== 0;
        w[j] = Math.max(1, Math.round((turned ? ph : pw) * 2));
        hh[j] = Math.max(1, Math.round((turned ? pw : ph) * 2));
        p.cleanup();
      });
      const first = Math.max(0, Math.min(n - 1, start || 0)), some = [];
      for (let j = Math.max(0, first - 1); j < Math.min(n, first + 3); j++) some.push(size(j));
      if (n) await Promise.all(some);
      const e = {pdf, urls: new Map(), order: []};
      docs.set(c.id, e);
      const tell = () => h.api('pdfinfo', {id: c.id, pages: n, w, h: hh});
      const guess = a => Array.from(a, v => v || a[first] || 1);
      const rest = [];
      for (let j = 0; j < n; j++) if (!w[j]) rest.push(j);
      let r;
      if (rest.length) {
        r = await h.api('pdfinfo', {id: c.id, pages: n, w: guess(w), h: guess(hh)});
        (async () => {
          for (let i = 0; i < rest.length && docs.get(c.id) === e; i += 40) {
            await Promise.all(rest.slice(i, i + 40).map(size));
            await new Promise(x => setTimeout(x, 0)); // the page on the screen comes first
          }
          if (docs.get(c.id) !== e) return;
          await tell();
          if (onSizes) onSizes({w, h: hh});
        })().catch(() => {});
      } else {
        r = await tell();
      }
      return {pages: n, rot: r.rot || [], sizes: {w: guess(w), h: guess(hh)}};
    },

    /** A page as a blob: URL of a JPEG whose longer side is about `max` pixels (quarters = the comic's own rotation). */
    render(id, n, max, quarters) {
      const e = entry(id);
      const longest = Math.max(200, Math.min(max || 1600, 6000));
      // (canvasOf also keeps the page inside the memory limit's pixel budget, so a retry with a huge size cannot blow it up)
      const key = n + '/' + (quarters || 0) + '/' + longest;
      const have = e.urls.get(key);
      if (have) return have;
      const p = enqueue(longest <= 400, async () => {
        const page = await e.pdf.getPage(n + 1);
        const canvas = await canvasOf(page, quarters, longest);
        const blob = await blobOf(canvas, 'image/jpeg', 0.9);
        canvas.width = canvas.height = 0;
        return URL.createObjectURL(blob);
      });
      e.urls.set(key, p);
      e.order.push(key);
      while (e.order.length > maxUrls()) {
        const old = e.order.shift(), op = e.urls.get(old);
        e.urls.delete(old);
        if (op) op.then(u => URL.revokeObjectURL(u), () => {});
      }
      p.catch(() => { e.urls.delete(key); });
      return p;
    },

    /** Fills an <img> when it comes into view (page overview). */
    lazy(img, id, n, max, quarters, root) {
      if (!('IntersectionObserver' in window)) { PDFB.render(id, n, max, quarters).then(u => { img.src = u; }, () => {}); return; }
      const io = new IntersectionObserver(es => {
        if (!es.some(x => x.isIntersecting)) return;
        io.disconnect();
        if (!docs.has(id)) return;
        PDFB.render(id, n, max, quarters).then(u => { img.src = u; }, () => {});
      }, {root: root || null, rootMargin: '300px'});
      io.observe(img);
    },

    /** A page as a JPEG (base64) for the panel finder of the back end, in the size that suits it (panel_scale in panels.cpp). */
    async panelPicture(id, n, quarters) {
      const page = await entry(id).pdf.getPage(n + 1);
      const v = page.getViewport({scale: 1, rotation: (page.rotate + 90 * (quarters || 0)) % 360});
      const canvas = await canvasOf(page, quarters, Math.max(v.width, v.height) * Math.sqrt((v.width > v.height * 1.15 ? 880000 : 430000) / (v.width * v.height)));
      const s = await b64(await blobOf(canvas, 'image/jpeg', 0.92));
      canvas.width = canvas.height = 0;
      return s;
    },

    async pngBase64(id, n, max, quarters) {
      const e = entry(id);
      const page = await e.pdf.getPage(n + 1);
      const canvas = await canvasOf(page, quarters, max);
      const s = await b64(await blobOf(canvas, 'image/png'));
      canvas.width = canvas.height = 0;
      return s;
    },

    /**
     * Draws the cover of a PDF in the library and hands it to the back end (stored in the cover pack). False when it was not
     * needed any more (c.still: is it still wanted?).
     */
    cover(c, h) {
      return enqueue(true, async () => {
        if (c.still && !c.still()) return false;
        const m = await load();
        const e = docs.get(c.id);
        const pdf = e ? e.pdf : await openPdf(m, await source(m, c.id, h), workerFor(m));
        try {
          const page = await pdf.getPage(Math.max(1, Math.min(pdf.numPages, (c.page || 0) + 1)));
          const canvas = await canvasOf(page, 0, 480);
          // fit into 320x480 like the other covers
          const k = Math.min(320 / canvas.width, 480 / canvas.height, 1);
          let out = canvas;
          if (k < 1) {
            out = document.createElement('canvas');
            out.width = Math.max(1, Math.round(canvas.width * k));
            out.height = Math.max(1, Math.round(canvas.height * k));
            const x = out.getContext('2d', {alpha: false});
            x.imageSmoothingQuality = 'high';
            x.drawImage(canvas, 0, 0, out.width, out.height);
          }
          const data = await b64(await blobOf(out, 'image/jpeg', 0.8));
          await h.api('cover/put', {id: c.id, data, pages: pdf.numPages});
          canvas.width = canvas.height = out.width = out.height = 0;
          return true;
        } finally {
          if (!e) closePdf(pdf);
          workerIdle();
        }
      });
    },

    close(id) {
      const e = docs.get(id);
      if (!e) return;
      docs.delete(id);
      e.urls.forEach(p => p.then(u => URL.revokeObjectURL(u), () => {}));
      closePdf(e.pdf);
    }
  };
  window.PDFB = PDFB;
})();
