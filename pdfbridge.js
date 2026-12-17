/* Comic Reader Pro – PDF pages drawn in the window with pdf.js (used by the Windows version; the back end never
   decodes a PDF). pdf.js is loaded on first use. Pages become blob: pictures the reader shows like any other page. */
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
  const MAX_URLS = 120;

  function entry(id) {
    const e = docs.get(id);
    if (!e) throw new Error('A PDF nincs megnyitva');
    return e;
  }

  async function openPdf(m, src) {
    const task = m.getDocument(options(src));
    let pwd = false;
    task.onPassword = () => { pwd = true; task.destroy(); };
    try {
      return await task.promise;
    } catch (e) {
      if (pwd || (e && e.name === 'PasswordException')) throw new Error('Jelszóval védett PDF (nem támogatott)');
      throw new Error('Hibás vagy nem támogatott PDF fájl');
    }
  }

  async function canvasOf(page, quarters, longest) {
    const rotation = (page.rotate + 90 * (quarters || 0)) % 360;
    const base = page.getViewport({scale: 1, rotation});
    let s = longest / Math.max(base.width, base.height);
    const maxPx = 30e6;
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
    /** Opens the PDF of comic c; tells the back end its page count and page sizes. */
    async open(c, h) {
      const m = await load();
      PDFB.close(c.id);
      const pdf = await openPdf(m, window.CRP_IOS ? {data: await window.CRP_IOS.pdfBytes(c.id)} : h.url('file', {id: c.id}));
      const n = pdf.numPages, w = new Array(n), hh = new Array(n);
      for (let i = 0; i < n; i += 40) {
        const part = [];
        for (let j = i; j < Math.min(n, i + 40); j++) {
          part.push(pdf.getPage(j + 1).then(p => {
            const v = p.view, pw = v[2] - v[0], ph = v[3] - v[1];
            const turned = p.rotate % 180 !== 0;
            w[j] = Math.max(1, Math.round((turned ? ph : pw) * 2));
            hh[j] = Math.max(1, Math.round((turned ? pw : ph) * 2));
            p.cleanup();
          }));
        }
        await Promise.all(part);
      }
      docs.set(c.id, {pdf, urls: new Map(), order: []});
      const r = await h.api('pdfinfo', {id: c.id, pages: n, w, h: hh});
      return {pages: n, rot: r.rot || [], sizes: {w, h: hh}};
    },

    /** A page as a blob: URL of a JPEG whose longer side is about `max` pixels (quarters = the comic's own rotation). */
    render(id, n, max, quarters) {
      const e = entry(id);
      const longest = Math.max(200, Math.min(max || 1600, 6000));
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
      while (e.order.length > MAX_URLS) {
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

    async jpegBase64(id, n, max, quarters) {
      const e = entry(id);
      const page = await e.pdf.getPage(n + 1);
      const canvas = await canvasOf(page, quarters, max);
      const s = await b64(await blobOf(canvas, 'image/jpeg', 0.85));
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

    /** Draws the cover of a PDF in the library and hands it to the back end (stored in the cover pack). */
    cover(c, h) {
      return enqueue(true, async () => {
        const m = await load();
        const e = docs.get(c.id);
        const pdf = e ? e.pdf : await openPdf(m, window.CRP_IOS ? {data: await window.CRP_IOS.pdfBytes(c.id)} : h.url('file', {id: c.id}));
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
        } finally {
          if (!e) pdf.destroy();
        }
      });
    },

    close(id) {
      const e = docs.get(id);
      if (!e) return;
      docs.delete(id);
      e.urls.forEach(p => p.then(u => URL.revokeObjectURL(u), () => {}));
      try { e.pdf.destroy(); } catch (x) { /* already gone */ }
    }
  };
  window.PDFB = PDFB;
})();
