/* Comic Reader Pro – desktop reader: pages, zoom, panels, vertical (webtoon) mode, touch, mouse and keys. */
'use strict';
(function () {
  const A = window.App;
  const {$, $$, api, url, icon, esc, toast, fail} = A;
  const R = $('#reader'), stage = $('#stage'), vs = $('#vscroll'), vcol = $('#vcol'), hl = $('#hl');
  const mm = $('#minimap'), mmBox = $('#minimap .mm'), mmVp = $('#minimap .vp'), loupe = $('#loupe'), ztip = $('#zoomtip');
  const slider = $('#r-slider');
  $('#minimap .mm img').remove();

  const GAP = 28;
  const LADDER = [0.5, 0.67, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8];
  const FULL = [0, 0, 1, 1];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const VW = () => R.clientWidth || innerWidth;
  const VH = () => R.clientHeight || innerHeight;
  const dpr = () => window.devicePixelRatio || 1;
  const on = (k, d) => A.settingBool(k, d);

  // ------------------------------------------------------------------ state
  let C = null, ctx = [], N = 0, rot = [], sizes = null;
  let typical = [1000, 1500];
  const natural = new Map(), guess = new Map(), crops = new Map(), panelCache = new Map();
  let mode = 'ltr', spreads = [], spreadOf = [], cur = 0;
  let view = {s: 1, tx: 0, ty: 0};
  let spec = {mode: 'screen', z: 1};
  let sheets = new Map();
  // panel by panel: pList = the panels of the page (null: still looked for), pFree: 0 = the panel is on the screen, 1 = the reader moved or
  // zoomed by hand, 2 = the whole page was asked for (the next step goes on from the panel in all three); pWish: a step asked for while
  // the panels were looked for; hlQ: the four corners that are not darkened; hlHold: the pages are moving
  let panelMode = false, pList = null, pIdx = -1, pPage = -1, pStartAt = 'first', pFree = 0, pWish = 0, hlQ = null, hlHold = false;
  let loupeOn = false, barsShown = true, fsChanged = 0, lastAct = 0;
  let seen = new Set(), secs = 0, pagesRead = 0;

  // ------------------------------------------------------------------ helpers
  /** The address of a page; v: which version of the file (another file can get the same name). */
  function pageAddr(id, n, r, v, max, fit) {
    const p = {id: id, n: n, r: r || 0};
    if (v) p.v = v;
    if (max) p.max = max;
    if (fit) p.fit = fit;
    return url('page', p);
  }
  const pageUrl = (n, max, fit) => pageAddr(C.id, n, rot[n], C.v, max, fit);
  /** A page of 3000 pixels in a window of 1000: the back end makes it as small as it is shown (0: as it is in the file). Unpacking, drawing and
      moving it is several times quicker then. When it is zoomed the real one takes its place (see `sharpen`). */
  const fitFor = need => { const f = Math.ceil(need); return C && C.fits && !panelMode && mode !== 'vertical' && !loupeOn && f > 200 && f <= 2000 ? f : 0; };
  // PDF pages (Windows version): drawn here with pdf.js (see pdfbridge.js) instead of coming from the back end
  function setSrc(img, n, max) {
    if (C && C.pdfjs && window.PDFB) {
      const id = C.id;
      window.PDFB.render(id, n, max, rot[n] || 0).then(u => { if (C && C.id === id) img.src = u; }, () => img.dispatchEvent(new Event('error')));
      return;
    }
    img.src = pageUrl(n, max);
  }
  function srcFor(n, max) {
    return C && C.pdfjs && window.PDFB ? window.PDFB.render(C.id, n, max, rot[n] || 0) : Promise.resolve(pageUrl(n, max));
  }
  function pdfMax(px) {
    const cap = A.memSide() || 1e9;  // memory limit: no bigger render than the window may hold
    let best = 1600;
    for (const b of [1600, 2400, 3400, 4800]) {
      if (b > cap) break;
      best = b;
      if (b >= px) break;
    }
    return best;
  }
  function meta(n) {
    if (sizes && sizes.w[n] > 0) return [sizes.w[n], sizes.h[n]];
    const k = n + '_' + (rot[n] || 0);
    return natural.get(k) || guess.get(k) || typical;              // (most pages of a comic have the same shape)
  }
  function cropOf(n) {
    if (!on('crop', false)) return FULL;
    const c = crops.get(n + '_' + (rot[n] || 0));
    return Array.isArray(c) ? c : FULL;
  }
  function wantCrop(n) {
    const k = n + '_' + (rot[n] || 0);
    if (!on('crop', false) || crops.has(k) || (C && C.pdfjs)) return;
    crops.set(k, 'pending');
    const id = C.id;
    api('pageinfo?id=' + id + '&n=' + n + '&crop=1').then(r => {
      let f = [r.crop[0] / r.w, r.crop[1] / r.h, r.crop[2] / r.w, r.crop[3] / r.h];
      if (f[2] - f[0] < 0.25 || f[3] - f[1] < 0.25) f = FULL;
      crops.set(k, f);
      if (C && C.id === id && f !== FULL) scheduleRelayout();
    }).catch(() => crops.set(k, FULL));
  }
  function dirOf(o) {
    if (o.direction === 0) return 'ltr';
    if (o.direction === 1) return 'rtl';
    if (o.direction === 2) return 'vertical';
    if (o.mangaHint) return 'rtl';
    const d = A.setting('direction', 'ltr');
    return d === 'rtl' || d === 'vertical' ? d : 'ltr';
  }
  function defaultSpec() {
    const f = A.setting('fit', 'screen');
    return {mode: ['screen', 'width', 'height', 'original'].includes(f) ? f : 'screen', z: 1};
  }
  const WHOLE = () => ({mode: 'screen', z: 1});
  const nextSpec = () => panelMode ? WHOLE() : on('zoom_lock', false) ? Object.assign({}, spec) : defaultSpec();
  function activity() { lastAct = Date.now(); }

  // ------------------------------------------------------------------ spreads and geometry
  function useDouble() {
    if (panelMode || mode === 'vertical') return false;
    const d = A.setting('double', 'auto');
    return d === 'always' || (d === 'auto' && VW() > VH() * 1.1);
  }
  function isWide(n) { const m = meta(n); return m[0] > m[1] * 1.08; }
  function buildSpreads() {
    spreads = [];
    spreadOf = new Array(N);
    const dbl = useDouble(), coverAlone = on('cover_alone', true);
    for (let i = 0; i < N;) {
      let s = [i];
      if (dbl && !(i === 0 && coverAlone) && i + 1 < N && !isWide(i) && !isWide(i + 1)) s = [i, i + 1];
      s.forEach(p => { spreadOf[p] = spreads.length; });
      spreads.push(s);
      i += s.length;
    }
    // keep the existing sheet elements that still show the same pages
    const old = Array.from(sheets.values());
    sheets = new Map();
    old.forEach(el => {
      const si = spreadOf[el._first];
      if (si !== undefined && el._sig === sigOf(si) && !sheets.has(si)) sheets.set(si, el);
      else dropSheet(el);
    });
  }
  function sigOf(si) {
    const ps = spreads[si] || [];
    return ps.join(',') + '|' + mode + '|' + ps.map(n => rot[n] || 0).join(',');
  }
  function geom(si) {
    const ps = spreads[si] || [];
    const order = mode === 'rtl' ? ps.slice().reverse() : ps.slice();
    const items = order.map(n => {
      const m = meta(n), c = cropOf(n);
      return {n, c, ew: Math.max(1, m[0] * (c[2] - c[0])), eh: Math.max(1, m[1] * (c[3] - c[1]))};
    });
    const H = Math.max(1, ...items.map(i => i.eh));
    let x = 0;
    items.forEach(it => { it.x = x; it.w = it.ew * H / it.eh; it.h = H; x += it.w; });
    return {si, items, W: Math.max(1, x), H};
  }
  function fitS(g, m) {
    switch (m) {
      case 'width': return VW() / g.W;
      case 'height': return VH() / g.H;
      case 'original': return 1 / dpr();
      default: return Math.min(VW() / g.W, VH() / g.H);
    }
  }
  const minS = g => Math.min(fitS(g, 'screen') * 0.5, fitS(g, 'original'));
  const maxS = g => Math.max(fitS(g, 'screen') * 8, 4 / dpr());
  const specS = (g, sp) => clamp(sp.mode === 'custom' ? fitS(g, 'screen') * sp.z : fitS(g, sp.mode), minS(g), maxS(g));
  function bounds(g, s) {
    const w = g.W * s, h = g.H * s, W = VW(), H = VH();
    return {x: w <= W ? [(W - w) / 2, (W - w) / 2] : [W - w, 0], y: h <= H ? [(H - h) / 2, (H - h) / 2] : [H - h, 0]};
  }
  function clampV(g, v) {
    const b = bounds(g, v.s);
    return {s: v.s, tx: clamp(v.tx, b.x[0], b.x[1]), ty: clamp(v.ty, b.y[0], b.y[1])};
  }
  function startView(si, fromEnd, sp) {
    const g = geom(si), s = specS(g, sp || spec), b = bounds(g, s);
    const atRight = (mode === 'rtl') !== !!fromEnd;
    return {s, tx: atRight ? b.x[0] : b.x[1], ty: fromEnd ? b.y[0] : b.y[1]};
  }
  function curEl() { return sheets.get(cur); }
  function curG() { const el = curEl(); return el ? el._g : geom(cur); }
  function zoomRel() { return view.s / fitS(curG(), 'screen'); }
  function pannable() { const g = curG(); return g.W * view.s > VW() + 1 || g.H * view.s > VH() + 1; }

  // ------------------------------------------------------------------ sheets (one per spread)
  // Pages that are not in a sheet now but will probably be wanted soon stay here, unpacked (as many as the memory limit allows).
  const pool = new Map();           // page_rotation -> Image
  const poolSize = () => { const l = A.memLimit(); return !C || C.pdf ? 0 : l === 0 ? 8 : l < 1000 ? 0 : 3; };
  const usable = img => img && !(img.complete && !img.naturalWidth);
  function poolPut(k, img) {
    if (!usable(img)) return;
    pool.delete(k);
    pool.set(k, img);
    while (pool.size > poolSize()) pool.delete(pool.keys().next().value);
  }
  function poolTake(n) {
    const k = n + '_' + (rot[n] || 0);
    let img = pool.get(k);
    pool.delete(k);
    if (!img && prepared && prepared.id === C.id) { img = prepared.pages.get(k); prepared.pages.delete(k); }
    return usable(img) ? img : null;
  }
  /** Loads a page in advance and unpacks it, too: turning to it then costs nothing. */
  function preload(n) {
    const k = n + '_' + (rot[n] || 0);
    if (n < 0 || n >= N || pool.has(k) || poolSize() < 1 || Array.from(sheets.values()).some(el => Array.from(el.children).some(pg => pg._n === n))) return;
    const i = new Image(), el = curEl(), need = el ? Math.max(0, ...Array.from(el.children).map(pg => pg._need || 0)) : 0;
    i.decoding = 'async';
    i._fit = spec.mode === 'custom' ? 0 : fitFor(need);
    i.src = pageUrl(n, 0, i._fit);
    poolPut(k, i);
    unpack(i);
  }
  const unpack = img => { if (img.decode && !A.memLimit()) img.decode().catch(() => {}); };

  function makePage(n) {
    const pg = document.createElement('div');
    pg.className = 'pg';
    const had = C.pdf ? null : poolTake(n), img = had || document.createElement('img');
    const k = n + '_' + (rot[n] || 0);
    if (!had) pg.innerHTML = '<div class="spin"></div>';
    img.alt = '';
    img.draggable = false;
    img.decoding = 'async';
    img.style.cssText = '';
    const come = () => {
      img.style.visibility = '';
      const sp = pg.querySelector('.spin');
      if (sp) sp.remove();
      if (pg._pre) {  // it lies under the page; it goes when the page is really painted
        const pre = pg._pre, drop = () => requestAnimationFrame(() => requestAnimationFrame(() => pre.remove()));
        pg._pre = null;
        if (img.decode) img.decode().then(drop, drop); else setTimeout(drop, 300);
      }
      if (!sizes && !natural.has(k) && img.naturalWidth) {
        const m = guess.get(k);
        if (img._fit) guess.set(k, [img.naturalWidth * 3, img.naturalHeight * 3]);  // (maybe made smaller: only the shape is sure)
        else natural.set(k, [img.naturalWidth, img.naturalHeight]);
        if (img.naturalHeight > img.naturalWidth) typical = meta(n).slice();
        if (!m || Math.abs(m[0] * img.naturalHeight / (m[1] * img.naturalWidth) - 1) > 0.004) scheduleRelayout();
      }
    };
    if (had && had.complete) {
      come();
    } else {
      img.style.visibility = 'hidden';
    }
    img.onload = come;
    img.onerror = () => {
      if (!img._retry) { img._retry = 1; img._fit = 0; setSrc(img, n, 20000); return; }
      const sp = pg.querySelector('.spin');
      if (sp) sp.remove();
      if (!pg.querySelector('.err')) pg.insertAdjacentHTML('beforeend', '<div class="err">' + esc(t('Ez az oldal nem jeleníthető meg.')) + '</div>');
    };
    pg.appendChild(img);
    pg._img = img;
    pg._n = n;
    pg._key = k;
    pg._max = had ? 0 : -1;
    return pg;
  }
  /** The page is not there yet: something small and coarse at once (the cover is known already, other pages come small from the back end). */
  function showSmall(pg) {
    const n = pg._n, k = n + '_' + (rot[n] || 0);
    if (pg._pre || (pg._img.complete && pg._img.naturalWidth) || (C.pdf && n > 0)) return;
    let pre = prepared && prepared.id === C.id ? prepared.small.get(k) : null;
    if (!usable(pre)) {
      pre = new Image();
      if (n === 0 && !rot[0] && C.cover && !C.coverPage) pre.src = url('cover', {id: C.id, k: C.cover});
      else if (!C.pdf && !pg._img._fit) pre.src = url('preview', {id: C.id, n: n, r: rot[n] || 0, v: C.v});
      else return;                                               // (a page made for the screen is there as soon as a small one)
    }
    pre.alt = '';
    pre.className = 'pre';
    pre.draggable = false;
    const come = () => {
      if (!C || pg._pre !== pre || !pre.naturalWidth) return;
      const sp = pg.querySelector('.spin');
      if (sp) sp.remove();
      if (sizes || natural.has(k) || guess.has(k)) return;
      guess.set(k, [pre.naturalWidth * 4, pre.naturalHeight * 4]);
      const el = pg.parentNode;
      if (el && el === curEl()) layNow();
    };
    pre.onload = come;
    pre.onerror = () => { if (pg._pre === pre) pg._pre = null; pre.remove(); };
    pg._pre = pre;
    pg.insertBefore(pre, pg._img);
    pre.style.cssText = pg._img.style.cssText;
    pre.style.visibility = '';
    if (pre.complete) come();
  }

  function sheetFor(si) {
    let el = sheets.get(si);
    const sig = sigOf(si);
    if (el && el._sig === sig) { el._g = geom(si); return el; }
    if (el) dropSheet(el);
    el = document.createElement('div');
    el.className = 'sheet';
    el._sig = sig;
    el._first = spreads[si][0];
    el._g = geom(si);
    el._g.items.forEach(it => { el.appendChild(makePage(it.n)); wantCrop(it.n); });
    stage.appendChild(el);
    sheets.set(si, el);
    return el;
  }
  /** A sheet goes; its pages may still be of use. */
  function dropSheet(el) {
    Array.from(el.children).forEach(pg => {
      if (!pg._img || pg._max !== 0) return;
      pg._img.onload = pg._img.onerror = null;
      if (poolSize() > 0) { const k = pg._key; pg._img.remove(); poolPut(k, pg._img); }
    });
    el.remove();
  }
  function place(el, v, off) {
    if (!el) return;
    const g = el._g;
    el.style.transform = off ? 'translate3d(' + off + 'px,0,0)' : '';
    // while a page slides nothing changes inside it: then the browser has nothing to lay out
    const same = v.tx + ' ' + v.ty + ' ' + v.s;
    if (el._at === same && el._ag === g) return;
    el._at = same;
    el._ag = g;
    for (let i = 0; i < g.items.length; i++) {
      const it = g.items[i], pg = el.children[i];
      if (!pg) continue;
      const x0 = Math.round(v.tx + it.x * v.s), x1 = Math.round(v.tx + (it.x + it.w) * v.s);
      const y0 = Math.round(v.ty), y1 = Math.round(v.ty + it.h * v.s);
      pg.style.cssText = 'left:' + x0 + 'px;top:' + y0 + 'px;width:' + (x1 - x0) + 'px;height:' + (y1 - y0) + 'px';
      const c = it.c, iw = (x1 - x0) / (c[2] - c[0]), ih = (y1 - y0) / (c[3] - c[1]);
      const im = pg._img.style;
      im.width = iw + 'px';
      im.height = ih + 'px';
      im.left = (-c[0] * iw) + 'px';
      im.top = (-c[1] * ih) + 'px';
      if (pg._pre) { const q = pg._pre.style; q.width = im.width; q.height = im.height; q.left = im.left; q.top = im.top; }
      pg._need = Math.max(iw, ih) * dpr();
      if (pg._max === -1) {
        pg._max = C.pdf ? pdfMax(pg._need) : 0;
        pg._img._fit = C.pdf || spec.mode === 'original' ? 0 : fitFor(pg._need);
        if (pg._img._fit) pg._img.src = pageUrl(pg._n, 0, pg._img._fit); else setSrc(pg._img, pg._n, pg._max);
      } else if (C.pdf && pdfMax(pg._need) > pg._max) {
        scheduleUpgrade();
      } else if (pg._img._fit && pg._need > pg._img._fit * 1.12 && el === curEl()) {
        if (pg._full && pg._full.complete && pg._full.naturalWidth) sharpen(pg); else scheduleUpgrade();
      }
    }
  }
  /** The page as it is in the file takes the place of the one that was made smaller. */
  function sharpen(pg) {
    const old = pg._img, img = pg._full || new Image(), k = pg._key;
    if (!old || !old._fit || pg._sharp) return;
    pg._full = img;
    pg._sharp = true;
    const go = () => {
      pg._sharp = false;
      if (pg._img !== old || !pg.isConnected || !img.naturalWidth) return;
      img.onload = img.onerror = null;
      img.alt = '';
      img.draggable = false;
      img.style.cssText = old.style.cssText;
      img.style.visibility = '';
      pg.appendChild(img);
      pg._img = img;
      pg._full = null;
      if (!sizes) natural.set(k, [img.naturalWidth, img.naturalHeight]);
      requestAnimationFrame(() => requestAnimationFrame(() => old.remove()));
    };
    const ready = () => { if (img.decode) img.decode().then(go, go); else go(); };
    if (img.complete && img.naturalWidth) { ready(); return; }
    img.onload = ready;
    img.onerror = () => { pg._sharp = false; pg._full = null; };
    if (!img.src) { img._fit = 0; img.src = pageUrl(pg._n, 0); }
  }
  /** When the reader stays on a page the big one is fetched, too: zooming in is sharp at once. */
  let sharpTimer = 0;
  function fetchSharp() {
    clearTimeout(sharpTimer);
    if (A.memLimit()) return;
    const c = C, el = curEl();
    sharpTimer = setTimeout(() => {
      if (C !== c || curEl() !== el || !el || mode === 'vertical') return;
      Array.from(el.children).forEach(pg => {
        if (!pg._img || !pg._img._fit || pg._full) return;
        const i = pg._full = new Image();
        i.decoding = 'async';
        i._fit = 0;
        i.onload = () => { if (C === c && pg._full === i && curEl() === el && pg._need > pg._img._fit * 1.015) sharpen(pg); };  // (made a little too small)
        i.src = pageUrl(pg._n, 0);
      });
    }, 700);
  }
  let upgradeTimer = null;
  function scheduleUpgrade() {
    clearTimeout(upgradeTimer);
    upgradeTimer = setTimeout(() => {
      const el = curEl();
      if (!el || !C) return;
      if (!C.pdf) { Array.from(el.children).forEach(pg => { if (pg._img && pg._img._fit && pg._need > pg._img._fit * 1.12) sharpen(pg); }); return; }
      Array.from(el.children).forEach(pg => {
        const want = pdfMax(pg._need || 0);
        if (want <= pg._max) return;
        pg._max = want;
        srcFor(pg._n, want).then(u => {
          const pre = new Image();
          pre.onload = () => { pg._img.src = u; };
          pre.src = u;
        }, () => {});
      });
    }, C && C.pdf ? 260 : 90);
  }
  function hideSheet(el) { if (el) { el.style.visibility = 'hidden'; el.style.transform = 'translate3d(-200000px,0,0)'; } }
  function visualDir(dir) { return mode === 'rtl' ? -dir : dir; }
  // The page on the screen comes first: its neighbours are loaded when it is there (in a RAR every page has to be unpacked, and
  // four of them at once would only make the first one late).
  const sheetReady = el => !el || Array.from(el.children).every(pg => !pg._img || (pg._img.complete && pg._img.naturalWidth > 0) || pg.querySelector('.err'));
  let neighborTimer = 0;
  function prepareNeighbors() {
    const keep = new Set([cur - 1, cur, cur + 1]);
    sheets.forEach((el, si) => { if (!keep.has(si)) { sheets.delete(si); dropSheet(el); } });
    clearTimeout(neighborTimer);
    const el = curEl(), t0 = performance.now(), c = C;
    const go = () => {
      if (C !== c || curEl() !== el || mode === 'vertical') return;
      if (!sheetReady(el) && performance.now() - t0 < 1500) { neighborTimer = setTimeout(go, 12); return; }
      loadNeighbors();
    };
    go();
  }
  function loadNeighbors() {
    [cur - 1, cur + 1].forEach(si => {
      if (si < 0 || si >= spreads.length) return;
      const el = sheetFor(si);
      el._nv = entryView(si);
      place(el, el._nv, visualDir(si - cur) * (VW() + GAP));
      hideSheet(el);
    });
    preparePanels();
    // when they are there they are unpacked, too, and then the ones after them (not with a small memory limit: every picture the window
    // holds costs its decoded size)
    const c = C, at = cur, t0 = performance.now();
    const go = () => {
      if (C !== c || cur !== at || mode === 'vertical') return;
      const near = [cur + 1, cur - 1].map(si => sheets.get(si)).filter(Boolean);
      if (!near.every(sheetReady) && performance.now() - t0 < 4000) { aheadPages = setTimeout(go, 30); return; }
      near.forEach(el => Array.from(el.children).forEach(pg => { if (pg._img && pg._img.complete && pg._img.naturalWidth) unpack(pg._img); }));
      const steps = poolSize() >= 6 ? 3 : poolSize() > 0 ? 2 : 0;
      for (let d = 2; d <= steps; d++) (spreads[cur + d] || []).forEach(preload);
      fetchSharp();
    };
    clearTimeout(aheadPages);
    go();
  }
  let aheadPages = 0;

  // ------------------------------------------------------------------ animation
  let anim = null;
  const ease = t => 1 - Math.pow(1 - t, 3);
  function run(dur, step, done) {
    stopAnim();
    const t0 = performance.now(), a = {step, done, raf: 0};
    anim = a;
    const f = now => {
      if (anim !== a) return;
      const t = Math.min(1, (now - t0) / Math.max(1, dur));
      step(ease(t));
      if (t < 1) a.raf = requestAnimationFrame(f);
      else { anim = null; if (done) done(); }
    };
    a.raf = requestAnimationFrame(f);
  }
  function stopAnim() {
    const a = anim;
    if (!a) return;
    anim = null;
    cancelAnimationFrame(a.raf);
    if (a.step) a.step(1);
    if (a.done) a.done();
  }
  function animateView(to, dur, also) {
    const from = Object.assign({}, view);
    if (!on('animate', true)) dur = Math.min(dur, 90);
    run(dur, e => {
      if (also) also(e);
      setView({s: from.s + (to.s - from.s) * e, tx: from.tx + (to.tx - from.tx) * e, ty: from.ty + (to.ty - from.ty) * e});
    });
    if (anim) anim.target = to;
  }
  function fling(vx, vy) {
    stopAnim();
    let last = performance.now();
    const a = {raf: 0};
    anim = a;
    const f = now => {
      if (anim !== a) return;
      const dt = Math.min(40, now - last);
      last = now;
      const k = Math.pow(0.9962, dt);
      vx *= k; vy *= k;
      const b = bounds(curG(), view.s);
      let tx = view.tx + vx * dt, ty = view.ty + vy * dt;
      if (tx < b.x[0] || tx > b.x[1]) { tx = clamp(tx, b.x[0], b.x[1]); vx = 0; }
      if (ty < b.y[0] || ty > b.y[1]) { ty = clamp(ty, b.y[0], b.y[1]); vy = 0; }
      setView({s: view.s, tx, ty});
      if (Math.abs(vx) + Math.abs(vy) < 0.02) { anim = null; return; }
      a.raf = requestAnimationFrame(f);
    };
    a.raf = requestAnimationFrame(f);
  }

  // ------------------------------------------------------------------ view
  function setView(v) {
    view = v;
    place(curEl(), view, 0);
    afterView();
  }
  function afterView() {
    updateHl();
    updateMinimap();
    updateZoomLabel();
    stage.classList.toggle('grab', pannable());
  }
  let relayoutTimer = null;
  function scheduleRelayout() {
    clearTimeout(relayoutTimer);
    relayoutTimer = setTimeout(relayout, 40);
  }
  function layNow() { clearTimeout(relayoutTimer); relayout(); }
  /** Rebuilds the layout (new sizes, window size, double-page mode) keeping the place. */
  function relayout() {
    if (!C) return;
    if (mode === 'vertical') { vApplySizes(); return; }
    if (anim || G) { scheduleRelayout(); return; }
    const g0 = curG(), W = VW(), H = VH();
    const fx = (W / 2 - view.tx) / (g0.W * view.s), fy = (H / 2 - view.ty) / (g0.H * view.s);
    const first = curPage();
    buildSpreads();
    cur = spreadOf[first] || 0;
    const el = sheetFor(cur), g = el._g;
    const s = specS(g, spec);
    let v = {s, tx: W / 2 - fx * g.W * s, ty: H / 2 - fy * g.H * s};
    v = clampV(g, v);
    if (panelMode && pList && pPage === spreads[cur][0]) {
      el.style.visibility = '';
      place(el, v, 0);
      view = v;
      reloadPanels();
    } else {
      el.style.visibility = '';
      setView(v);
    }
    prepareNeighbors();
    updateLabels();
  }

  // ------------------------------------------------------------------ navigation
  function curPage() {
    if (mode === 'vertical') return vPage;
    const s = spreads[cur];
    return s ? Math.min.apply(null, s) : 0;
  }
  function show(si, opts) {
    opts = opts || {};
    si = clamp(si, 0, spreads.length - 1);
    stopAnim();
    const old = curEl(), oldView = Object.assign({}, view), oldSi = cur;
    if (!opts.keepSpec) spec = nextSpec();
    cur = si;
    const el = sheetFor(si);
    view = opts.view ? clampV(el._g, opts.view) : startView(si, opts.fromEnd, spec);
    if (panelMode && mode !== 'vertical') view = entryView(si, pStartAt);
    el.style.visibility = '';
    const animate = opts.anim && old && old !== el && Math.abs(si - oldSi) === 1 && on('animate', true);
    place(el, view, animate ? visualDir(si - oldSi) * (VW() + GAP) + (opts.from || 0) : 0);
    Array.from(el.children).forEach(pg => { if (pg._img && !(pg._img.complete && pg._img.naturalWidth)) showSmall(pg); });
    if (animate) {
      const vd = visualDir(si - oldSi), D = VW() + GAP, from = opts.from || 0;
      const dist = Math.abs(-vd * D - from) / D;
      hlHold = panelMode;
      run(Math.max(110, 260 * dist), e => {
        const o = from + (-vd * D - from) * e;
        place(old, oldView, o);
        place(el, view, o + vd * D);
      }, () => { hideSheet(old); place(el, view, 0); hlHold = false; updateHl(); prepareNeighbors(); });
    } else {
      if (old && old !== el) hideSheet(old);
      place(el, view, 0);
      prepareNeighbors();
    }
    afterView();
    pageChanged();
  }
  function goPage(n) {
    n = clamp(n, 0, N - 1);
    if (mode === 'vertical') return vToPage(n, true);
    const si = spreadOf[n];
    if (si === cur && !panelMode) return;
    pStartAt = 'first';
    pWish = 0;
    show(si, {anim: Math.abs(si - cur) === 1});
  }
  function next(o) {
    hideEnd();
    if (mode === 'vertical') return vStepPage(1);
    if (panelMode) return panelNext();
    if (cur < spreads.length - 1) show(cur + 1, {anim: true});
    else endReached();
  }
  function prev(o) {
    hideEnd();
    if (mode === 'vertical') return vStepPage(-1);
    if (panelMode) return panelPrev();
    if (cur > 0) show(cur - 1, {anim: true, fromEnd: !!(o && o.fromEnd)});
    else toast(t('Ez az első oldal'), 1200);
  }
  function turnVisual(d) {
    return (mode === 'rtl' ? d < 0 : d > 0) ? next() : prev();
  }
  function pageChanged() {
    const ps = mode === 'vertical' ? [vPage] : (spreads[cur] || []);
    ps.forEach(p => { if (!seen.has(p)) { seen.add(p); pagesRead++; } });
    if (panelMode && mode !== 'vertical') {
      const at = pStartAt;
      pStartAt = 'first';
      loadPanels(at);
    } else {
      updateHl();
    }
    updateLabels();
    if (reachedEnd()) markFinished();
    saveProgress(false);
  }
  function reachedEnd() {
    if (mode === 'vertical') return vs.scrollHeight > 0 && vs.scrollTop + vs.clientHeight >= vs.scrollHeight - 4;
    const s = spreads[cur];
    return !!s && s.includes(N - 1);
  }
  function markFinished() {
    if (!C || C.finished) return;
    C.finished = true;
    A.updateComic(C.id, {finished: true});
    saveProgress(true);
  }

  // ------------------------------------------------------------------ zoom
  function tip(text) {
    ztip.textContent = text;
    ztip.classList.add('on');
    clearTimeout(tip.t);
    tip.t = setTimeout(() => ztip.classList.remove('on'), 750);
  }
  const pctText = () => Math.round(zoomRel() * 100) + '%';
  function zoomTo(s, px, py, animated) {
    if (mode === 'vertical') return vZoomTo(s, px, py);
    const g = curG();
    s = clamp(s, minS(g), maxS(g));
    const cx = (px - view.tx) / view.s, cy = (py - view.ty) / view.s;
    const v = clampV(g, {s, tx: px - cx * s, ty: py - cy * s});
    const z = s / fitS(g, 'screen');
    spec = Math.abs(z - 1) < 0.01 ? {mode: 'screen', z: 1} : {mode: 'custom', z};
    pFree = 1;
    if (animated) animateView(v, 170); else setView(v);
    tip(Math.round(z * 100) + '%');
  }
  function zoomStep(d, px, py) {
    if (mode === 'vertical') return vZoomStep(d);
    const g = curG(), z = (anim && anim.target ? anim.target.s : view.s) / fitS(g, 'screen');
    const nz = d > 0 ? (LADDER.find(x => x > z * 1.02) || LADDER[LADDER.length - 1])
      : (LADDER.slice().reverse().find(x => x < z / 1.02) || LADDER[0]);
    zoomTo(nz * fitS(g, 'screen'), px === undefined ? VW() / 2 : px, py === undefined ? VH() / 2 : py, true);
  }
  const FIT_NAMES = {screen: N_('Egész oldal'), width: N_('Szélességhez'), height: N_('Magassághoz'), original: N_('Eredeti méret (1:1)')};
  function setFit(m) {
    if (mode === 'vertical') { vZoom = m === 'original' ? vOriginalZoom() : 1; vSetWidth(); tip(FIT_NAMES[m] || ''); return; }
    const g = curG(), b0 = bounds(g, view.s);
    const wasFullW = b0.x[0] === b0.x[1], wasFullH = b0.y[0] === b0.y[1];
    spec = {mode: m, z: 1};
    const s = specS(g, spec), W = VW(), H = VH();
    const cx = (W / 2 - view.tx) / view.s, cy = (H / 2 - view.ty) / view.s;
    let v = {s, tx: W / 2 - cx * s, ty: H / 2 - cy * s};
    const b = bounds(g, s);
    if (wasFullH) v.ty = b.y[1];
    if (wasFullW) v.tx = mode === 'rtl' ? b.x[0] : b.x[1];
    pFree = m === 'screen' ? 2 : 1;
    animateView(clampV(g, v), 220);
    updateLabels();
    tip(FIT_NAMES[m] + ' · ' + Math.round(s / fitS(g, 'screen') * 100) + '%');
  }
  function updateZoomLabel() {
    if (zp) syncZoomPanel(false);
    const z = mode === 'vertical' ? vZoom : zoomRel();
    $('#r-zoom .v').textContent = Math.round(z * 100) + '%';
    $('#r-zoom').title = tf('Nagyítás: %s – kattints a lehetőségekért', mode === 'vertical' ? t('oszlopszélesség') : (FIT_NAMES[spec.mode] ? t(FIT_NAMES[spec.mode]) : t('egyéni')));
  }
  function settle() {
    const g = curG();
    let s = view.s;
    if (s < fitS(g, 'screen') * 0.98 && !panelMode) { setFit('screen'); return; }
    s = clamp(s, minS(g), maxS(g));
    const v = clampV(g, {s, tx: VW() / 2 - (VW() / 2 - view.tx) / view.s * s, ty: VH() / 2 - (VH() / 2 - view.ty) / view.s * s});
    if (Math.abs(v.s - view.s) > 1e-6 || Math.abs(v.tx - view.tx) > 0.5 || Math.abs(v.ty - view.ty) > 0.5) animateView(v, 200);
    const z = v.s / fitS(g, 'screen');
    spec = Math.abs(z - 1) < 0.01 ? {mode: 'screen', z: 1} : {mode: 'custom', z};
  }
  function toggleZoomLock() {
    const v = !on('zoom_lock', false);
    A.putSetting('zoom_lock', v);
    toast(v ? t('A nagyítás lapozáskor megmarad') : t('Lapozáskor az alapértelmezett igazítás'), 1600);
  }

  // ------------------------------------------------------------------ panels
  // The back end gives the panels of a page only when they are certain; any other page is shown whole.
  function panelsFor(n) {
    const k = n + '_' + (rot[n] || 0) + '_' + mode;
    let p = panelCache.get(k);
    if (!p) {
      const rtl = mode === 'rtl' ? 1 : 0, id = C.id;
      p = (C.pdfjs && window.PDFB
        ? window.PDFB.panelPicture(id, n, rot[n] || 0).then(data => api('panels', {id, n, rtl, data}))
        : api('panels?id=' + id + '&n=' + n + '&rtl=' + rtl)).then(r => r.panels || []).catch(() => []);
      p.then(list => { p.list = list; });
      panelCache.set(k, p);
    }
    return p;
  }
  /** Places them on the page: [left, top, right, bottom] with q = x, y of the four corners (those of the box unless it is slanted). */
  function panelsOn(g, list) {
    const it = g.items[0], c = it.c;
    const X = v => it.x + clamp((v - c[0]) / (c[2] - c[0]), 0, 1) * it.w, Y = v => clamp((v - c[1]) / (c[3] - c[1]), 0, 1) * it.h;
    const out = list.map(r => {
      const p = [X(r[0]), Y(r[1]), X(r[2]), Y(r[3])];
      p.q = r.length < 12 ? [p[0], p[1], p[2], p[1], p[2], p[3], p[0], p[3]] : r.slice(4, 12).map((v, i) => i % 2 ? Y(v) : X(v));
      return p;
    }).filter(p => p[2] - p[0] > 2 && p[3] - p[1] > 2);
    return out.length === 1 && (out[0][2] - out[0][0]) * (out[0][3] - out[0][1]) > g.W * g.H * 0.8 ? [] : out;
  }
  function panelView(g, rc) {
    const W = VW(), H = VH(), m = 0.035, rw = rc[2] - rc[0], rh = rc[3] - rc[1];
    let s = Math.min(W * (1 - 2 * m) / rw, H * (1 - 2 * m) / rh);
    s = clamp(s, fitS(g, 'screen'), maxS(g));
    return {s, tx: W / 2 - (rc[0] + rw / 2) * s, ty: H / 2 - (rc[1] + rh / 2) * s};
  }
  /** Where a page begins: at its first (last) panel when these are known already, else the whole page. */
  function entryView(si, at) {
    if (panelMode) {
      const p = panelCache.get(spreads[si][0] + '_' + (rot[spreads[si][0]] || 0) + '_' + mode), g = geom(si), v = p && p.list ? panelsOn(g, p.list) : [];
      if (v.length) return panelView(g, v[(at || (si < cur ? 'last' : 'first')) === 'last' ? v.length - 1 : 0]);
    }
    return startView(si, false, nextSpec());
  }
  const guided = () => panelMode && mode !== 'vertical' && !!pList && pIdx >= 0 && pIdx < pList.length && !pFree;

  function loadPanels(at) {
    const n = spreads[cur][0], p = panelsFor(n);
    pPage = n;
    pList = null;
    pIdx = -1;
    pFree = pWish = 0;
    if (p.list) { havePanels(p.list, at, true); return; }
    updateHl();
    updateLabels();
    p.then(list => { if (panelMode && C && mode !== 'vertical' && spreads[cur] && spreads[cur][0] === n && pPage === n && pList === null) havePanels(list, at, false); });
  }
  /** known: they were there before the page, which begins at the panel then; else it glides there from the whole page. */
  function havePanels(list, at, known) {
    const wish = pWish;
    pWish = 0;
    pList = panelsOn(curG(), list);
    preparePanels();
    if (!pList.length) {
      updateHl();
      updateLabels();
      if (wish > 0) panelNext(); else if (wish < 0) panelPrev();
      return;
    }
    if (wish < 0) { panelPrev(); return; }
    const i = at === 'last' ? pList.length - 1 : 0;
    if (known) { pIdx = i; hlQ = pList[i].q; updateHl(); updateLabels(); return; }
    updateLabels();
    const glide = () => {
      if (!panelMode || !C || pPage !== spreads[cur][0] || !pList || pIdx >= 0 || G) return;
      if (anim) setTimeout(glide, 20); else goPanel(i);           // when the page has stopped
    };
    glide();
  }
  /** The panels of the next page are looked for in advance. */
  let aheadTimer = 0;
  function preparePanels() {
    clearTimeout(aheadTimer);
    if (!panelMode || mode === 'vertical' || !pList) return;
    aheadTimer = setTimeout(() => {
      const si = cur + 1;
      if (!C || !panelMode || mode === 'vertical' || si >= spreads.length) return;
      panelsFor(spreads[si][0]).then(() => {
        const el = sheets.get(si);
        if (C && panelMode && si === cur + 1 && el && el.style.visibility === 'hidden') { el._nv = entryView(si); place(el, el._nv, 0); hideSheet(el); }
      });
    }, 120);
  }
  /** The page was laid out again (other sizes). */
  function reloadPanels() {
    const n = spreads[cur][0];
    panelsFor(n).then(list => {
      if (!panelMode || !C || mode === 'vertical' || spreads[cur][0] !== n || !pList) return;
      pList = panelsOn(curG(), list);
      if (guided()) goPanel(pIdx, true);
      else updateHl();
    });
  }
  function goPanel(i, instant) {
    const g = curG(), to = panelView(g, pList[i]), q = pList[i].q;
    const l = -view.tx / view.s, t = -view.ty / view.s, r = l + VW() / view.s, b = t + VH() / view.s;
    const from = guided() && hlQ ? hlQ : [l, t, r, t, r, b, l, b];     // from the whole page: the frame begins at the edges of the screen
    pIdx = i;
    pFree = 0;
    updateLabels();
    if (instant) { hlQ = q; setView(to); return; }
    hlQ = from;
    animateView(to, 330, e => { hlQ = q.map((v, k) => from[k] + (v - from[k]) * e); });
  }
  function panelNext() {
    if (pList === null && !pWish) { pWish = 1; return; }          // (the second step does not wait for them)
    if (pList && pIdx < pList.length - 1) return goPanel(pIdx + 1);
    if (cur < spreads.length - 1) { pStartAt = 'first'; show(cur + 1, {anim: true}); } else endReached();
  }
  function panelPrev() {
    if (pList === null && !pWish) { pWish = -1; return; }
    if (pList && pIdx > 0) return goPanel(pIdx - 1);
    if (cur > 0) { pStartAt = 'last'; show(cur - 1, {anim: true}); } else toast(t('Ez az első oldal'), 1200);
  }
  function wholePage() {
    pFree = 2;
    animateView(startView(cur, false, WHOLE()), 330);
    updateLabels();
  }
  function updateHl() {
    const showIt = guided() && !!hlQ && !hlHold && on('panel_dim', true);
    hl.classList.toggle('on', showIt);
    if (!showIt) return;
    const p = [0, 2, 4, 6, 0].map(i => (view.tx + hlQ[i] * view.s).toFixed(1) + 'px ' + (view.ty + hlQ[i + 1] * view.s).toFixed(1) + 'px');
    hl.style.webkitClipPath = hl.style.clipPath = 'polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ' + p.join(', ') + ')';
  }
  function togglePanels(v) {
    if (mode === 'vertical') { toast(t('Függőleges (webtoon) módban nincs panelenkénti olvasás')); return; }
    panelMode = v === undefined ? !panelMode : v;
    A.putSetting('panels', panelMode);
    const first = curPage();
    pList = null; pIdx = -1; pFree = pWish = 0; pStartAt = 'first';
    buildSpreads();
    cur = spreadOf[first];
    show(cur, {anim: false});
    toast(panelMode ? t('Panelenkénti olvasás – lapozz tovább a következő panelre') : t('Panelenkénti olvasás kikapcsolva'), 1800);
  }

  // ------------------------------------------------------------------ labels, bars, buttons
  function updateLabels() {
    if (!C) return;
    let a, b;
    if (mode === 'vertical') { a = b = vPage; } else {
      const ps = spreads[cur] || [0];
      a = Math.min.apply(null, ps); b = Math.max.apply(null, ps);
    }
    $('#r-pl').textContent = (a === b ? (a + 1) : (a + 1) + '–' + (b + 1)) + ' / ' + N;
    $('#r-title').textContent = C.title;
    let sub = tf('%1$d. oldal / %2$d', a + 1, N) + ' · ' + t(C.type || '') + ' · ' + ({ltr: t('balról jobbra'), rtl: t('jobbról balra'), vertical: t('függőleges')})[mode];
    if (panelMode && mode !== 'vertical') sub += ' · ' + (pList === null ? t('panelek keresése…') : !pList.length || pIdx < 0 || pFree === 2 ? t('egész oldal') : tf('%1$d/%2$d. panel', pIdx + 1, pList.length));
    $('#r-sub').textContent = sub;
    slider.max = Math.max(1, N - 1);
    slider.value = a;
    slider.style.setProperty('--p', (N > 1 ? a / (N - 1) * 100 : 100) + '%');
    slider.classList.toggle('rtl', mode === 'rtl');
    const bm = (C.bookmarks || []).includes(a);
    const bb = $('#r-bookmark');
    bb.innerHTML = icon(bm ? 'bookmark' : 'bookmark_border');
    bb.classList.toggle('on', bm);
    $('#r-panels').classList.toggle('on', panelMode);
    $('#r-panels').disabled = mode === 'vertical';
    $('#r-double').classList.toggle('on', useDouble());
    $('#r-double').disabled = mode === 'vertical' || panelMode;
    const i = ctxIndex();
    $('#r-prevc').disabled = i <= 0;
    $('#r-nextc').disabled = i < 0 || i >= ctx.length - 1;
    const l = $('#arrow-l'), r = $('#arrow-r');
    if (mode === 'vertical') { l.title = t('Előző oldal') + ' (←)'; r.title = t('Következő oldal') + ' (→)'; } else {
      l.title = (mode === 'rtl' ? t('Következő oldal') : t('Előző oldal')) + ' (←)';
      r.title = (mode === 'rtl' ? t('Előző oldal') : t('Következő oldal')) + ' (→)';
    }
    updateZoomLabel();
  }
  function toggleBars(v) {
    barsShown = v === undefined ? !barsShown : v;
    R.classList.toggle('hidebars', !barsShown);
    R.classList.remove('peek');
  }
  function applyLook() {
    const bg = A.setting('bg', 'theme');
    R.style.setProperty('--page-bg', bg === 'black' ? '#000' : bg === 'gray' ? '#3b3b40' : bg === 'white' ? '#f3f3f3' : 'var(--bg)');
    R.style.setProperty('--page-ink', bg === 'white' || (bg === 'theme' && A.setting('theme', 'dark') === 'light') ? '#1f1d24' : '#fff');
    const ar = A.setting('arrows', 'auto');
    R.classList.toggle('arrows-always', ar === 'always');
    R.classList.toggle('arrows-never', ar === 'never');
  }
  function touchMode(t) {
    if (R.classList.contains('touch') !== t) R.classList.toggle('touch', t);
  }

  // ------------------------------------------------------------------ pointer gestures (mouse, touch, pen)
  const P = new Map();
  let G = null, lastTap = null, tapTimer = null;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const mid = (a, b) => ({x: (a.x + b.x) / 2, y: (a.y + b.y) / 2});
  const rub = d => { const k = VW() * 0.3; return k * (1 - Math.exp(-d / k)); };
  function velocity(samples) {
    if (samples.length < 2) return {x: 0, y: 0};
    const last = samples[samples.length - 1];
    let first = samples[0];
    for (const s of samples) if (last[0] - s[0] <= 90) { first = s; break; }
    const dt = Math.max(1, last[0] - first[0]);
    if (performance.now() - last[0] > 90) return {x: 0, y: 0};
    return {x: (last[1] - first[1]) / dt, y: (last[2] - first[2]) / dt};
  }

  stage.addEventListener('pointerdown', e => {
    if (!C || mode === 'vertical') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    touchMode(e.pointerType !== 'mouse');
    try { stage.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
    P.set(e.pointerId, {x: e.clientX, y: e.clientY});
    activity();
    hideEnd();
    if (P.size === 1) {
      stopAnim();
      G = {type: 'pending', id: e.pointerId, sx: e.clientX, sy: e.clientY, kind: e.pointerType, v0: Object.assign({}, view), samples: [[performance.now(), e.clientX, e.clientY]]};
      if (loupeOn && e.pointerType !== 'mouse') { G.type = 'loupe'; showLoupe(e.clientX, e.clientY, e.pointerType); return; }
      if (e.pointerType !== 'mouse') {
        G.lp = setTimeout(() => { if (G && G.type === 'pending') { G.type = 'done'; readerMenu(G.sx, G.sy); } }, 550);
      }
      if (pannable()) stage.classList.add('grabbing');
    } else if (P.size === 2) {
      if (G) clearTimeout(G.lp);
      if (G && G.type === 'slide') snapSlide(true);
      const pts = Array.from(P.values());
      G = {type: 'pinch', d0: Math.max(10, dist(pts[0], pts[1])), m0: mid(pts[0], pts[1]), v0: Object.assign({}, view)};
      pFree = pFree || 1;
    }
  });
  stage.addEventListener('pointermove', e => {
    const p = P.get(e.pointerId);
    if (!p || !G) return;
    p.x = e.clientX; p.y = e.clientY;
    if (G.type === 'loupe') { showLoupe(e.clientX, e.clientY, e.pointerType); return; }
    if (G.type === 'pinch') {
      if (P.size < 2) return;
      const pts = Array.from(P.values()), g = curG();
      let s = G.v0.s * dist(pts[0], pts[1]) / G.d0;
      const lo = minS(g), hi = maxS(g);
      if (s < lo) s = lo - (lo - s) * 0.3; else if (s > hi) s = hi + (s - hi) * 0.3;
      const m = mid(pts[0], pts[1]);
      const cx = (G.m0.x - G.v0.tx) / G.v0.s, cy = (G.m0.y - G.v0.ty) / G.v0.s;
      setView({s, tx: m.x - cx * s, ty: m.y - cy * s});
      tip(pctText());
      return;
    }
    if (e.pointerId !== G.id) return;
    const dx = e.clientX - G.sx, dy = e.clientY - G.sy;
    G.samples.push([performance.now(), e.clientX, e.clientY]);
    if (G.samples.length > 10) G.samples.shift();
    if (G.type === 'pending') {
      if (Math.hypot(dx, dy) < (G.kind === 'mouse' ? 5 : 10)) return;
      clearTimeout(G.lp);
      const b = bounds(curG(), view.s);
      const panX = b.x[0] < b.x[1] - 1, panY = b.y[0] < b.y[1] - 1;
      if (guided() && G.kind !== 'mouse') G.type = 'guide';
      else if (panX || (panY && Math.abs(dy) > Math.abs(dx))) G.type = 'pan';
      else if (Math.abs(dx) >= Math.abs(dy) * 0.8) G.type = 'slide';
      else G.type = 'pan';
      G.v0 = Object.assign({}, view);
      if (G.type === 'pan') pFree = pFree || 1;
      stage.classList.add('grabbing');
    }
    if (G.type === 'guide') setView({s: view.s, tx: G.v0.tx + dx, ty: G.v0.ty + dy});     // follows the finger; then the next panel, or back
    if (G.type === 'pan') {
      const b = bounds(curG(), view.s);
      let tx = G.v0.tx + dx, ty = G.v0.ty + dy;
      G.over = 0;
      if (tx > b.x[1]) { G.over = tx - b.x[1]; tx = b.x[1] + rub(tx - b.x[1]); } else if (tx < b.x[0]) { G.over = tx - b.x[0]; tx = b.x[0] - rub(b.x[0] - tx); }
      if (ty > b.y[1]) ty = b.y[1] + rub(ty - b.y[1]); else if (ty < b.y[0]) ty = b.y[0] - rub(b.y[0] - ty);
      setView({s: view.s, tx, ty});
    } else if (G.type === 'slide') {
      slideTo(dx);
    }
    if (loupeOn && e.pointerType === 'mouse') showLoupe(e.clientX, e.clientY, 'mouse');
  });
  function pointerEnd(e, cancelled) {
    if (!P.has(e.pointerId)) return;
    P.delete(e.pointerId);
    if (!G) return;
    clearTimeout(G.lp);
    if (G.type === 'pinch') {
      if (P.size === 1) {
        const ent = Array.from(P.entries())[0];
        G = {type: 'pan', id: ent[0], sx: ent[1].x, sy: ent[1].y, kind: 'touch', v0: Object.assign({}, view), samples: [[performance.now(), ent[1].x, ent[1].y]], fromPinch: true};
      } else if (P.size === 0) { G = null; stage.classList.remove('grabbing'); settle(); }
      return;
    }
    if (P.size > 0) return;
    const g0 = G;
    G = null;
    stage.classList.remove('grabbing');
    if (g0.type === 'loupe') { loupe.classList.remove('on'); return; }
    if (g0.type === 'done') return;
    if (cancelled) { if (g0.type === 'slide') snapSlide(); else if (g0.type === 'pan') settle(); else if (g0.type === 'guide') goPanel(pIdx); return; }
    if (g0.type === 'pending') { tap(e.clientX, e.clientY, e.pointerType); return; }
    const vel = velocity(g0.samples);
    if (g0.type === 'guide') {
      const dx = e.clientX - g0.sx, dy = e.clientY - g0.sy, at = cur, i = pIdx;
      if (Math.abs(dx) > Math.abs(dy) && (Math.abs(dx) > VW() * 0.18 || (Math.abs(vel.x) > 0.35 && Math.sign(vel.x) === Math.sign(dx)))) turnVisual(dx < 0 ? 1 : -1);
      if (cur === at && pIdx === i) goPanel(i);
      return;
    }
    if (g0.type === 'pan') {
      if (!g0.fromPinch && Math.abs(g0.over || 0) > VW() * 0.16) { turnVisual(g0.over > 0 ? -1 : 1); return; }
      const b = bounds(curG(), view.s);
      if (view.tx < b.x[0] - 0.5 || view.tx > b.x[1] + 0.5 || view.ty < b.y[0] - 0.5 || view.ty > b.y[1] + 0.5) settle();
      else if (Math.hypot(vel.x, vel.y) > 0.08) fling(vel.x, vel.y);
    } else if (g0.type === 'slide') {
      endSlide(g0, e.clientX - g0.sx, vel.x);
    }
  }
  stage.addEventListener('pointerup', e => pointerEnd(e, false));
  stage.addEventListener('pointercancel', e => pointerEnd(e, true));
  stage.addEventListener('lostpointercapture', e => { if (P.has(e.pointerId)) pointerEnd(e, true); });

  let slideState = null;
  // "back to the library" sign shown in the gap when the first page is pulled aside
  const exitHint = document.createElement('div');
  exitHint.id = 'exit-hint';
  R.appendChild(exitHint);
  function showExitHint(off) {
    if (!off) { exitHint.classList.remove('on', 'ready'); return; }
    if (!exitHint.firstChild) exitHint.innerHTML = '<div class="c">' + A.icon('back') + '</div><span></span>';
    exitHint.lastChild.textContent = t('Vissza a könyvtárba');
    const W = VW(), strip = Math.abs(off);
    exitHint.style.left = (off > 0 ? strip / 2 : W - strip / 2) + 'px';
    exitHint.style.opacity = String(Math.min(1, strip / (W * 0.2)));
    exitHint.querySelector('.c').style.transform = off > 0 ? '' : 'scaleX(-1)';
    exitHint.classList.add('on');
    exitHint.classList.toggle('ready', strip >= W * 0.2);
  }
  function exitAllowed(vd) {
    return (mode === 'rtl' ? -vd : vd) < 0 && on('swipe_exit', true);
  }
  function slideTo(dx) {
    const vd = dx < 0 ? 1 : -1;
    const nsi = cur + (mode === 'rtl' ? -vd : vd);
    const has = nsi >= 0 && nsi < spreads.length, D = VW() + GAP;
    const exit = !has && exitAllowed(vd);
    const off = has ? dx : exit ? dx * 0.9 : Math.sign(dx) * rub(Math.abs(dx)) * 0.6;
    showExitHint(exit ? off : 0);
    place(curEl(), view, off);
    [cur - 1, cur + 1].forEach(si => { if (si !== nsi) hideSheet(sheets.get(si)); });
    if (has) {
      const el = sheetFor(nsi);
      if (!el._nv) el._nv = entryView(nsi);
      el.style.visibility = '';
      place(el, el._nv, off + vd * D);
    }
    slideState = {off, nsi: has ? nsi : null, vd};
  }
  function snapSlide(instant) {
    const st = slideState;
    slideState = null;
    showExitHint(0);
    if (!st) return;
    const el = st.nsi === null ? null : sheets.get(st.nsi), D = VW() + GAP;
    const fin = () => { place(curEl(), view, 0); if (el) hideSheet(el); };
    if (instant) { fin(); return; }
    run(170, e => {
      const o = st.off * (1 - e);
      place(curEl(), view, o);
      if (el) place(el, el._nv, o + st.vd * D);
    }, fin);
  }
  function endSlide(g0, dx, vx) {
    const st = slideState;
    if (!st) return;
    const W = VW();
    const toward = Math.abs(dx) > W * 0.18 || (Math.abs(vx) > 0.35 && Math.sign(vx) === Math.sign(dx));
    if (st.nsi !== null && toward) {
      slideState = null;
      const el = sheets.get(st.nsi);
      pStartAt = st.nsi < cur ? 'last' : 'first';
      show(st.nsi, {anim: true, from: st.off, view: el && el._nv});
      return;
    }
    const towardNext = (mode === 'rtl' ? -st.vd : st.vd) > 0;
    if (st.nsi === null && !towardNext && exitAllowed(st.vd) && (Math.abs(dx) > W * 0.22 || (Math.abs(vx) > 0.45 && Math.sign(vx) === Math.sign(dx)))) {
      // swiped back on the first page: the page slides away and the reader closes
      slideState = null;
      const from = st.off, to = Math.sign(from || dx) * W;
      run(160, e => { place(curEl(), view, from + (to - from) * e); showExitHint(from + (to - from) * e); }, () => { showExitHint(0); close(); });
      return;
    }
    snapSlide();
    if (st.nsi === null && toward) { if (towardNext) endReached(); else toast(t('Ez az első oldal'), 1200); }
  }

  function tap(x, y, kind) {
    const now = performance.now(), W = VW();
    let zone = x < W * 0.28 ? -1 : x > W * 0.72 ? 1 : 0;
    if (!on('click_turn', true)) zone = 0;
    const dbl = lastTap && now - lastTap.t < 320 && Math.hypot(x - lastTap.x, y - lastTap.y) < 40 && lastTap.zone === 0 && zone === 0;
    if (dbl) { clearTimeout(tapTimer); lastTap = null; doubleTap(x, y); return; }
    lastTap = {t: now, x, y, zone};
    if (zone !== 0) { turnVisual(zone); return; }
    clearTimeout(tapTimer);
    tapTimer = setTimeout(() => toggleBars(), 260);
  }
  function doubleTap(x, y) {
    if (panelMode && pList && pList.length) {
      if (guided()) { wholePage(); return; }
      const cx = (x - view.tx) / view.s, cy = (y - view.ty) / view.s;
      const i = pList.findIndex(r => cx >= r[0] && cx <= r[2] && cy >= r[1] && cy <= r[3]);
      goPanel(i >= 0 ? i : Math.max(0, pIdx));
      return;
    }
    const g = curG();
    if (zoomRel() > 1.05 || spec.mode !== 'screen') setFit('screen');
    else zoomTo(fitS(g, 'screen') * 2.5, x, y, true);
  }

  // mouse wheel: scroll, turn pages at the edges, Ctrl + wheel (and touchpad pinch) zooms
  let wheelAcc = 0, wheelLock = 0, wheelMoved = 0, wheelLast = 0;
  stage.addEventListener('wheel', e => {
    if (!C || mode === 'vertical') return;
    e.preventDefault();
    activity();
    hideEnd();
    const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? VH() : 1;
    let dx = e.deltaX * unit, dy = e.deltaY * unit;
    if (e.ctrlKey || e.metaKey) {
      stopAnim();
      zoomTo(view.s * Math.exp(-clamp(dy, -300, 300) * 0.0022), e.clientX, e.clientY, false);
      return;
    }
    if (e.shiftKey && !dx) { dx = dy; dy = 0; }
    const now = performance.now();
    if (now - wheelLast > 400) wheelAcc = 0;
    wheelLast = now;
    if (anim && !anim.step) stopAnim();
    const b = guided() ? {x: [view.tx, view.tx], y: [view.ty, view.ty]} : bounds(curG(), view.s);      // panel by panel: no scrolling, the next panel
    const tx = clamp(view.tx - dx, b.x[0], b.x[1]), ty = clamp(view.ty - dy, b.y[0], b.y[1]);
    if (Math.abs(tx - view.tx) > 0.1 || Math.abs(ty - view.ty) > 0.1) {
      stopAnim();
      setView({s: view.s, tx, ty});
      wheelMoved = now;
      wheelAcc = 0;
      return;
    }
    if (now - wheelMoved < 350) return;
    if (now < wheelLock) { wheelLock = now + 220; return; }
    const vertical = Math.abs(dy) >= Math.abs(dx);
    wheelAcc += vertical ? dy : dx;
    if (Math.abs(wheelAcc) >= 45) {
      const fwd = wheelAcc > 0;
      wheelAcc = 0;
      wheelLock = now + 260;
      if (vertical) { if (fwd) next(); else prev({fromEnd: true}); } else turnVisual(fwd ? 1 : -1);
    }
  }, {passive: false});

  stage.addEventListener('contextmenu', e => { e.preventDefault(); if (C) readerMenu(e.clientX, e.clientY); });
  R.addEventListener('mouseup', e => {
    if (!C || (e.button !== 3 && e.button !== 4)) return;
    e.preventDefault();
    if (e.button === 4) next(); else prev();
  });

  // hover: cursor, on-screen arrows near the edges, peeking bars, loupe
  let cursorTimer = null, peekOver = false;
  R.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !C) return;
    if (!e.movementX && !e.movementY && e.buttons === 0 && !peekOver) return;
    touchMode(false);
    activity();
    stage.classList.remove('nocursor');
    clearTimeout(cursorTimer);
    cursorTimer = setTimeout(() => { if (!barsShown && !G && !loupeOn) stage.classList.add('nocursor'); }, 2500);
    const W = VW(), H = VH(), x = e.clientX, y = e.clientY;
    $('#arrow-l').classList.toggle('show', x < 150 && y > 70 && y < H - 80);
    $('#arrow-r').classList.toggle('show', x > W - 150 && y > 70 && y < H - 80);
    if (!barsShown && e.buttons === 0) {
      const overBar = !!e.target.closest('.bar');
      if (y < 56 || y > H - 64 || overBar) R.classList.add('peek');
      else if (y > 130 && y < H - 140 && !document.querySelector('.menu')) R.classList.remove('peek');
    }
    if (loupeOn && !G && e.target.closest('#stage, #vscroll')) showLoupe(x, y, 'mouse');
  });
  R.addEventListener('pointerleave', () => { $('#arrow-l').classList.remove('show'); $('#arrow-r').classList.remove('show'); if (loupeOn) loupe.classList.remove('on'); });

  // ------------------------------------------------------------------ loupe and minimap
  function showLoupe(x, y, kind) {
    let target = null;
    const cands = mode === 'vertical' ? $$('.vt', vcol) : (curEl() ? Array.from(curEl().children) : []);
    for (const pg of cands) {
      const r = pg.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) { target = pg.querySelector('img'); break; }
    }
    if (!target || !target.complete || !target.naturalWidth) { loupe.classList.remove('on'); return; }
    const r = target.getBoundingClientRect();
    const f = parseFloat(A.setting('loupe_zoom', '2.5')) || 2.5, size = 230;
    loupe.style.backgroundImage = 'url("' + ((!window.CRP_IOS && target.currentSrc) || target.src) + '")';
    loupe.style.backgroundSize = r.width * f + 'px ' + r.height * f + 'px';
    loupe.style.backgroundPosition = (size / 2 - (x - r.left) * f) + 'px ' + (size / 2 - (y - r.top) * f) + 'px';
    const oy = kind === 'mouse' ? 0 : -150;
    loupe.style.left = (x - size / 2) + 'px';
    loupe.style.top = Math.max(-size / 2, y - size / 2 + oy) + 'px';
    loupe.classList.add('on');
  }
  function toggleLoupe(v) {
    loupeOn = v === undefined ? !loupeOn : v;
    if (loupeOn && curEl()) Array.from(curEl().children).forEach(pg => { if (pg._img && pg._img._fit) sharpen(pg); });
    if (!loupeOn) loupe.classList.remove('on');
    toast(loupeOn ? t('Nagyító bekapcsolva – vidd az egeret (vagy húzd az ujjad) a kép fölé. Kikapcsolás: M') : t('Nagyító kikapcsolva'), 1800);
  }
  function updateMinimap() {
    const el = curEl();
    const g = el && el._g;
    const show = !!g && mode !== 'vertical' && on('minimap', true) && (g.W * view.s > VW() * 1.03 || g.H * view.s > VH() * 1.03);
    mm.classList.toggle('on', show);
    if (!show) return;
    const k = Math.min(150 / g.W, 190 / g.H), w = Math.round(g.W * k), h = Math.round(g.H * k);
    const sig = el._sig + '|' + w + 'x' + h + '|' + g.items.map(i => i.c.join(',')).join(';');
    if (mmBox._sig !== sig) {
      mmBox._sig = sig;
      Array.from(mmBox.children).forEach(c => { if (c !== mmVp) c.remove(); });
      mmBox.style.width = w + 'px';
      mmBox.style.height = h + 'px';
      g.items.forEach(it => {
        const d = document.createElement('div');
        d.style.cssText = 'position:absolute;overflow:hidden;left:' + Math.round(it.x * k) + 'px;top:0;width:' + Math.round(it.w * k) + 'px;height:' + h + 'px';
        const im = document.createElement('img');
        const iw = it.w * k / (it.c[2] - it.c[0]), ih = h / (it.c[3] - it.c[1]);
        im.style.cssText = 'width:' + iw + 'px;height:' + ih + 'px;left:' + (-it.c[0] * iw) + 'px;top:' + (-it.c[1] * ih) + 'px';
        im.alt = '';
        setSrc(im, it.n, 360);
        d.appendChild(im);
        mmBox.insertBefore(d, mmVp);
      });
    }
    const x0 = clamp(-view.tx / view.s * k, 0, w), y0 = clamp(-view.ty / view.s * k, 0, h);
    const x1 = clamp((VW() - view.tx) / view.s * k, 0, w), y1 = clamp((VH() - view.ty) / view.s * k, 0, h);
    mmVp.style.cssText = 'left:' + x0 + 'px;top:' + y0 + 'px;width:' + Math.max(4, x1 - x0) + 'px;height:' + Math.max(4, y1 - y0) + 'px';
    mm._k = k;
  }
  (function minimapDrag() {
    let dragging = false;
    const moveTo = e => {
      const r = mmBox.getBoundingClientRect(), k = mm._k || 1;
      const cx = (e.clientX - r.left) / k, cy = (e.clientY - r.top) / k;
      stopAnim();
      setView(clampV(curG(), {s: view.s, tx: VW() / 2 - cx * view.s, ty: VH() / 2 - cy * view.s}));
    };
    mm.addEventListener('pointerdown', e => { e.stopPropagation(); dragging = true; try { mm.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } moveTo(e); });
    mm.addEventListener('pointermove', e => { if (dragging) moveTo(e); });
    mm.addEventListener('pointerup', () => { dragging = false; });
    mm.addEventListener('pointercancel', () => { dragging = false; });
    mm.addEventListener('wheel', e => { e.preventDefault(); }, {passive: false});
  })();

  // ------------------------------------------------------------------ keyboard
  let keyPan = null, lastKeyTurn = 0, lastKeyKind = '';
  function panBy(dx, dy, dur) {
    const g = curG();
    stopAnim();
    animateView(clampV(g, {s: view.s, tx: view.tx + dx, ty: view.ty + dy}), dur || 170);
  }
  function startKeyPan(code, hx, vy) {
    if (keyPan && keyPan.code === code) return;
    stopKeyPan();
    stopAnim();
    const speed = Math.max(VW(), VH()) * 1.15 / 1000;
    let last = performance.now();
    const kp = {code, raf: 0};
    keyPan = kp;
    const f = now => {
      if (keyPan !== kp) return;
      const dt = Math.min(40, now - last);
      last = now;
      const b = bounds(curG(), view.s);
      const tx = clamp(view.tx - hx * speed * dt, b.x[0], b.x[1]), ty = clamp(view.ty - vy * speed * dt, b.y[0], b.y[1]);
      setView({s: view.s, tx, ty});
      kp.raf = requestAnimationFrame(f);
    };
    kp.raf = requestAnimationFrame(f);
  }
  function stopKeyPan() { if (keyPan) { cancelAnimationFrame(keyPan.raf); keyPan = null; } }
  document.addEventListener('keyup', e => { if (keyPan && keyPan.code === e.code) stopKeyPan(); });
  window.addEventListener('blur', stopKeyPan);

  function arrowKey(hx, vy, e) {
    if (mode === 'vertical') {
      if (vy) { vs.scrollBy({top: vy * VH() * 0.15, behavior: e.repeat ? 'auto' : 'smooth'}); return; }
      if (e.repeat && performance.now() - lastKeyTurn < 350) return;
      lastKeyTurn = performance.now();
      vStepPage(hx);
      return;
    }
    if (panelMode && pList && pList.length) {
      if (e.repeat && performance.now() - lastKeyTurn < 300) return;
      lastKeyTurn = performance.now();
      const fwd = vy ? vy > 0 : (mode === 'rtl' ? hx < 0 : hx > 0);
      if (fwd) panelNext(); else panelPrev();
      return;
    }
    const b = bounds(curG(), view.s);
    const can = hx ? (hx > 0 ? view.tx > b.x[0] + 0.5 : view.tx < b.x[1] - 0.5) : (vy > 0 ? view.ty > b.y[0] + 0.5 : view.ty < b.y[1] - 0.5);
    if (can) {
      lastKeyKind = 'pan';
      if (e.repeat) startKeyPan(e.code, hx, vy);
      else panBy(-hx * VW() * 0.22, -vy * VH() * 0.22);
      return;
    }
    if (e.repeat && (lastKeyKind === 'pan' || performance.now() - lastKeyTurn < 350)) return;
    lastKeyKind = 'turn';
    lastKeyTurn = performance.now();
    if (hx) turnVisual(hx); else if (vy > 0) next(); else prev({fromEnd: true});
  }
  function smartStep(d) {
    hideEnd();
    if (mode === 'vertical') { if (d > 0 && reachedEnd()) { endReached(); return; } vs.scrollBy({top: d * VH() * 0.88, behavior: 'smooth'}); return; }
    if (panelMode && pList && pList.length) { if (d > 0) panelNext(); else panelPrev(); return; }
    const g = curG(), b = bounds(g, view.s), W = VW(), H = VH(), rtl = mode === 'rtl', s = view.s;
    if (d > 0) {
      if (view.ty > b.y[0] + 0.5) return animateView({s, tx: view.tx, ty: Math.max(b.y[0], view.ty - H * 0.85)}, 230);
      const canX = rtl ? view.tx < b.x[1] - 0.5 : view.tx > b.x[0] + 0.5;
      if (canX) return animateView({s, tx: rtl ? Math.min(b.x[1], view.tx + W * 0.85) : Math.max(b.x[0], view.tx - W * 0.85), ty: b.y[1]}, 280);
      return next();
    }
    if (view.ty < b.y[1] - 0.5) return animateView({s, tx: view.tx, ty: Math.min(b.y[1], view.ty + H * 0.85)}, 230);
    const canX = rtl ? view.tx > b.x[0] + 0.5 : view.tx < b.x[1] - 0.5;
    if (canX) return animateView({s, tx: rtl ? Math.max(b.x[0], view.tx - W * 0.85) : Math.min(b.x[1], view.tx + W * 0.85), ty: b.y[0]}, 280);
    return prev({fromEnd: true});
  }
  document.addEventListener('keydown', e => {
    if (!C || !R.classList.contains('on')) return;
    if (document.querySelector('.backdrop') || $('#lock').classList.contains('on')) return;
    if (document.querySelector('.menu')) { if (e.key === 'Escape') { A.closeMenu(); e.preventDefault(); } return; }
    const k = e.key;
    activity();
    if ($('#thumbs').classList.contains('on')) {
      if (k === 'Escape' || Keys.match('reader', e) === 'r.thumbs') { closeThumbs(); e.preventDefault(); }
      return;
    }
    if ($('#endcard').classList.contains('on')) {
      if (k === 'Escape') { hideEnd(); e.preventDefault(); return; }
      if (k === 'Enter') { $('#end-open').style.display !== 'none' ? $('#end-open').click() : hideEnd(); e.preventDefault(); return; }
      hideEnd();
    }
    // the commands and their keys: keys.js (changeable under Settings → Keyboard shortcuts)
    const cmd = Keys.match('reader', e);
    const ok = !!cmd && runCommand(cmd, e);
    if (ok) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  function runCommand(cmd, e) {
    switch (cmd) {
      case 'r.left': arrowKey(-1, 0, e); break;
      case 'r.right': arrowKey(1, 0, e); break;
      case 'r.up': arrowKey(0, -1, e); break;
      case 'r.down': arrowKey(0, 1, e); break;
      case 'r.turnLeft': turnVisual(-1); break;
      case 'r.turnRight': turnVisual(1); break;
      case 'r.prev': prev(); break;
      case 'r.next': next(); break;
      case 'r.stepFwd': smartStep(1); break;
      case 'r.stepBack': smartStep(-1); break;
      case 'r.first': goPage(0); break;
      case 'r.last': goPage(N - 1); break;
      case 'r.zoomIn': zoomStep(1); break;
      case 'r.zoomOut': zoomStep(-1); break;
      case 'r.fitScreen': setFit('screen'); break;
      case 'r.fitOriginal': setFit('original'); break;
      case 'r.fitWidth': setFit('width'); break;
      case 'r.fitHeight': setFit('height'); break;
      case 'r.loupe': toggleLoupe(); break;
      case 'r.zoomLock': toggleZoomLock(); break;
      case 'r.panels': togglePanels(); break;
      case 'r.double': cycleDouble(); break;
      case 'r.rotateRight': rotate(1, false); break;
      case 'r.rotateLeft': rotate(3, false); break;
      case 'r.bookmark': toggleBookmark(); break;
      case 'r.goto': gotoDialog(); break;
      case 'r.thumbs': openThumbs(); break;
      case 'r.fullscreen': toggleFullscreen(); break;
      case 'r.save': savePage(); break;
      case 'r.prevComic': openNeighbor(-1); break;
      case 'r.nextComic': openNeighbor(1); break;
      case 'r.bars': toggleBars(); break;
      case 'r.close': escape(); break;
      default: return false;
    }
    return true;
  }
  function escape() {
    if (loupeOn) { toggleLoupe(false); return; }
    if (performance.now() - fsChanged < 450) return;
    if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
    close();
  }

  // ------------------------------------------------------------------ vertical (webtoon) mode
  let vObs = null, vPage = 0, vZoom = 1, vScrollRaf = 0;
  const vBase = () => Math.min(VW(), Math.max(720, Math.min(1000, VW() * 0.62)));
  function vOriginalZoom() {
    const m = meta(vPage);
    return clamp(m[0] / dpr() / vBase(), 0.3, 4);
  }
  function vOpen(start, frac) {
    stage.style.display = 'none';
    vs.classList.add('on');
    vcol.innerHTML = '';
    const gap = on('webtoon_gap', false);
    const frag = document.createDocumentFragment();
    for (let n = 0; n < N; n++) {
      const d = document.createElement('div');
      d.className = 'vt' + (gap && n ? ' gap' : '');
      const m = meta(n);
      d.style.aspectRatio = m[0] + ' / ' + m[1];
      d.innerHTML = '<div class="spin"></div>';
      d._n = n;
      frag.appendChild(d);
    }
    vcol.appendChild(frag);
    if (vObs) vObs.disconnect();
    vObs = new IntersectionObserver(ents => ents.forEach(en => { if (en.isIntersecting) vLoad(en.target); }), {root: vs, rootMargin: '150% 0px'});
    Array.from(vcol.children).forEach(d => vObs.observe(d));
    vSetWidth(true);
    vPage = clamp(start, 0, N - 1);
    requestAnimationFrame(() => { vToPage(vPage, false, frac || 0); pageChanged(); });
  }
  function vLoad(d) {
    if (d._img) return;
    const img = document.createElement('img');
    img.alt = '';
    img.decoding = 'async';
    img.draggable = false;
    d._img = img;
    d._rot = rot[d._n] || 0;
    img.addEventListener('load', () => {
      const sp = d.querySelector('.spin');
      if (sp) sp.remove();
      if (!sizes && img.naturalWidth) vSetAspect(d, img.naturalWidth, img.naturalHeight);
    });
    img.addEventListener('error', () => {
      if (!img._retry) { img._retry = 1; setSrc(img, d._n, 20000); return; }
      const sp = d.querySelector('.spin');
      if (sp) sp.remove();
    });
    setSrc(img, d._n, C.pdf ? pdfMax(vcol.clientWidth * dpr() * 1.4) : 0);
    d.appendChild(img);
  }
  function vSetAspect(d, w, h) {
    const before = d.offsetHeight, top = d.offsetTop;
    d.style.aspectRatio = w + ' / ' + h;
    const delta = d.offsetHeight - before;
    if (delta && top < vs.scrollTop) vs.scrollTop += delta;
  }
  function vApplySizes() {
    if (mode !== 'vertical' || !vcol.children.length) return;
    const anchor = vcol.children[vPage], rel = anchor ? (vs.scrollTop - anchor.offsetTop) / Math.max(1, anchor.offsetHeight) : 0;
    Array.from(vcol.children).forEach(d => { const m = meta(d._n); d.style.aspectRatio = m[0] + ' / ' + m[1]; });
    if (anchor) vs.scrollTop = anchor.offsetTop + rel * anchor.offsetHeight;
  }
  function vSetWidth(noAnchor, ax, ay) {
    const W = Math.round(vBase() * vZoom);
    const x = ax === undefined ? vs.clientWidth / 2 : ax, y = ay === undefined ? vs.clientHeight / 2 : ay;
    const fy = (vs.scrollTop + y) / Math.max(1, vs.scrollHeight), fx = (vs.scrollLeft + x) / Math.max(1, vs.scrollWidth);
    vcol.style.width = W + 'px';
    if (!noAnchor) {
      vs.scrollTop = fy * vs.scrollHeight - y;
      vs.scrollLeft = fx * vs.scrollWidth - x;
    }
    updateZoomLabel();
  }
  function vZoomTo(z, x, y) {
    vZoom = clamp(z, 0.3, 4);
    vSetWidth(false, x, y);
    tip(Math.round(vZoom * 100) + '%');
  }
  function vZoomStep(d) {
    const nz = d > 0 ? (LADDER.find(x => x > vZoom * 1.02) || 4) : (LADDER.slice().reverse().find(x => x < vZoom / 1.02) || 0.3);
    vZoomTo(nz);
  }
  function vToPage(n, smooth, frac) {
    const d = vcol.children[clamp(n, 0, N - 1)];
    if (!d) return;
    vs.scrollTo({top: d.offsetTop + (frac || 0) * d.offsetHeight, behavior: smooth && on('animate', true) ? 'smooth' : 'auto'});
  }
  function vStepPage(d) {
    hideEnd();
    const n = vPage + d;
    if (n >= N) { endReached(); return; }
    if (n < 0) { toast(t('Ez az első oldal'), 1200); return; }
    vToPage(n, true);
  }
  function vPageAt(y) {
    const kids = vcol.children;
    let lo = 0, hi = kids.length - 1;
    while (lo < hi) {
      const m = (lo + hi + 1) >> 1;
      if (kids[m].offsetTop <= y) lo = m; else hi = m - 1;
    }
    return lo;
  }
  vs.addEventListener('scroll', () => {
    if (vScrollRaf || mode !== 'vertical') return;
    vScrollRaf = requestAnimationFrame(() => {
      vScrollRaf = 0;
      if (!C) return;
      activity();
      const p = vPageAt(vs.scrollTop + vs.clientHeight * 0.3);
      if (p !== vPage) { vPage = p; pageChanged(); } else if (reachedEnd()) markFinished();
      saveProgress(false);
    });
  });
  function vFrac() {
    const p = vPageAt(vs.scrollTop + 1), d = vcol.children[p];
    return {page: p, frac: d ? clamp((vs.scrollTop - d.offsetTop) / Math.max(1, d.offsetHeight), 0, 1) : 0};
  }
  // mouse drag scrolling with inertia, pinch zoom, taps (touch scrolls natively)
  (function vGestures() {
    const pts = new Map();
    let g = null, inertia = 0;
    vs.addEventListener('pointerdown', e => {
      if (mode !== 'vertical') return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      touchMode(e.pointerType !== 'mouse');
      cancelAnimationFrame(inertia);
      pts.set(e.pointerId, {x: e.clientX, y: e.clientY});
      activity();
      hideEnd();
      if (pts.size === 1) {
        g = {type: 'pending', sx: e.clientX, sy: e.clientY, st: vs.scrollTop, sl: vs.scrollLeft, kind: e.pointerType, samples: [[performance.now(), e.clientX, e.clientY]]};
        if (e.pointerType === 'mouse') try { vs.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
      } else if (pts.size === 2) {
        const a = Array.from(pts.values());
        g = {type: 'pinch', d0: Math.max(10, dist(a[0], a[1])), z0: vZoom};
      }
    });
    vs.addEventListener('pointermove', e => {
      const p = pts.get(e.pointerId);
      if (!p || !g) return;
      p.x = e.clientX; p.y = e.clientY;
      if (g.type === 'pinch' && pts.size === 2) {
        const a = Array.from(pts.values()), m = mid(a[0], a[1]);
        vZoomTo(g.z0 * dist(a[0], a[1]) / g.d0, m.x, m.y);
        return;
      }
      const dx = e.clientX - g.sx, dy = e.clientY - g.sy;
      g.samples.push([performance.now(), e.clientX, e.clientY]);
      if (g.samples.length > 10) g.samples.shift();
      if (g.type === 'pending' && Math.hypot(dx, dy) > (g.kind === 'mouse' ? 5 : 10)) g.type = g.kind === 'mouse' ? 'drag' : 'native';
      if (g.type === 'drag') { vs.scrollTop = g.st - dy; vs.scrollLeft = g.sl - dx; vs.style.cursor = 'grabbing'; }
    });
    const end = (e, cancelled) => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (!g || pts.size) { if (g && g.type === 'pinch' && pts.size === 1) g = {type: 'native'}; return; }
      const g0 = g;
      g = null;
      vs.style.cursor = '';
      if (cancelled) return;
      if (g0.type === 'pending') {
        const now = performance.now();
        if (lastTap && now - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 40) {
          clearTimeout(tapTimer);
          lastTap = null;
          vZoomTo(vZoom > 1.05 ? 1 : 2, e.clientX, e.clientY);
          return;
        }
        lastTap = {t: now, x: e.clientX, y: e.clientY, zone: 0};
        clearTimeout(tapTimer);
        tapTimer = setTimeout(() => toggleBars(), 260);
      } else if (g0.type === 'drag') {
        let v = velocity(g0.samples), last = performance.now();
        let vy = v.y, vx = v.x;
        const f = now => {
          const dt = Math.min(40, now - last);
          last = now;
          const k = Math.pow(0.9962, dt);
          vy *= k; vx *= k;
          vs.scrollTop -= vy * dt;
          vs.scrollLeft -= vx * dt;
          if (Math.abs(vy) + Math.abs(vx) > 0.02) inertia = requestAnimationFrame(f);
        };
        if (Math.abs(vy) + Math.abs(vx) > 0.1) inertia = requestAnimationFrame(f);
      }
    };
    vs.addEventListener('pointerup', e => end(e, false));
    vs.addEventListener('pointercancel', e => end(e, true));
    vs.addEventListener('wheel', e => {
      if (mode !== 'vertical') return;
      cancelAnimationFrame(inertia);
      activity();
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const dy = e.deltaY * (e.deltaMode === 1 ? 40 : 1);
        vZoomTo(vZoom * Math.exp(-clamp(dy, -300, 300) * 0.0022), e.clientX, e.clientY);
      }
    }, {passive: false});
    vs.addEventListener('contextmenu', e => { e.preventDefault(); if (C) readerMenu(e.clientX, e.clientY); });
  })();

  // ------------------------------------------------------------------ progress and statistics
  let progTimer = null;
  function saveProgress(now) {
    clearTimeout(progTimer);
    const c = C;
    if (!c) return;
    const f = () => {
      if (!c) return;
      const pf = mode === 'vertical' && C === c ? vFrac() : {page: curPage(), frac: 0};
      const fin = !!c.finished;
      api('progress', {id: c.id, page: pf.page, frac: pf.frac, finished: fin}).catch(() => {});
      const ch = {page: pf.page, frac: pf.frac, lastRead: Date.now()};
      if (fin) ch.finished = true;
      A.updateComic(c.id, ch);
    };
    if (now) f(); else progTimer = setTimeout(f, 700);
  }
  setInterval(() => {
    if (C && R.classList.contains('on') && document.visibilityState === 'visible' && Date.now() - lastAct < 120000) secs++;
  }, 1000);
  function flushLog() {
    if (!C || (!secs && !pagesRead)) return;
    api('log', {id: C.id, seconds: secs, pages: pagesRead}).catch(() => {});
    secs = 0;
    pagesRead = 0;
  }
  setInterval(flushLog, 30000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && C) { saveProgress(true); flushLog(); } });
  window.addEventListener('pagehide', () => {
    if (!C) return;
    const pf = mode === 'vertical' ? vFrac() : {page: curPage(), frac: 0};
    const h = {'X-CRP-Token': '', 'Content-Type': 'application/json'};
    try {
      const t = new URL(url('ping'), location.href).searchParams.get('t');
      h['X-CRP-Token'] = t;
      fetch('api/progress', {method: 'POST', keepalive: true, headers: h, body: JSON.stringify({id: C.id, page: pf.page, frac: pf.frac, finished: !!C.finished})});
      if (secs || pagesRead) fetch('api/log', {method: 'POST', keepalive: true, headers: h, body: JSON.stringify({id: C.id, seconds: secs, pages: pagesRead})});
    } catch (e) { /* ignore */ }
  });

  // ------------------------------------------------------------------ end card, neighbours
  function ctxIndex() { return C ? ctx.findIndex(x => x.id === C.id) : -1; }
  function neighbor(d) {
    const i = ctxIndex();
    if (i < 0) return null;
    const c = ctx[i + d];
    return c ? (A.state.byId.get(c.id) || c) : null;
  }
  function endReached() {
    markFinished();
    const nx = neighbor(1);
    if (!on('next_prompt', true) && nx) { toast(t('Ez az utolsó oldal – a következő képregény: ]'), 1800); return; }
    const box = $('#end-next');
    if (nx) {
      box.innerHTML = '<div style="display:flex;gap:14px;align-items:center;margin-top:6px"><img alt="" style="width:62px;height:93px;object-fit:cover;border-radius:8px;background:#333" src="'
        + url('cover', {id: nx.id, k: nx.cover}) + '"><div style="min-width:0"><div style="color:rgba(255,255,255,.65);font-size:12.5px">' + esc(t('Következik')) + '</div><b style="font-size:16px">'
        + esc(nx.title) + '</b></div></div>';
      $('#end-open').style.display = '';
    } else {
      box.innerHTML = '<div style="color:rgba(255,255,255,.72)">' + esc(t('Ez volt az utolsó képregény ebben a sorozatban vagy mappában.')) + '</div>';
      $('#end-open').style.display = 'none';
    }
    $('#endcard').classList.add('on');
  }
  function hideEnd() { $('#endcard').classList.remove('on'); }
  function openNeighbor(d) {
    const c = neighbor(d);
    if (!c) { toast(d > 0 ? t('Nincs következő képregény') : t('Nincs előző képregény'), 1400); return; }
    open(c, ctx, false);
  }
  $('#end-stay').onclick = hideEnd;
  $('#end-lib').onclick = () => close();
  $('#end-open').onclick = () => openNeighbor(1);

  // ------------------------------------------------------------------ actions
  async function rotate(q, all) {
    if (!C) return;
    try {
      let r = null;
      const pages = all ? [-1] : mode === 'vertical' ? [vPage] : spreads[cur].slice();
      for (const p of pages) r = await api('rotate', {id: C.id, page: p, quarters: q});
      applyRot(r.pages);
      toast(q < 0 ? t('Forgatás visszaállítva') : all ? t('Minden oldal elforgatva') : t('Oldal elforgatva'), 1200);
    } catch (e) { fail(e); }
  }
  function applyRot(list) {
    const first = curPage();
    for (let n = 0; n < N; n++) {
      const o = rot[n] || 0, w = list[n] || 0;
      if (o === w) continue;
      rot[n] = w;
      if (sizes && ((o ^ w) & 1)) { const t = sizes.w[n]; sizes.w[n] = sizes.h[n]; sizes.h[n] = t; }
    }
    if (mode === 'vertical') {
      Array.from(vcol.children).forEach(d => {
        const m = meta(d._n);
        d.style.aspectRatio = m[0] + ' / ' + m[1];
        if (d._img && d._rot !== (rot[d._n] || 0)) { d._img.remove(); d._img = null; d.insertAdjacentHTML('afterbegin', '<div class="spin"></div>'); vLoad(d); }
      });
      vToPage(first, false);
      return;
    }
    buildSpreads();
    cur = spreadOf[first];
    show(cur, {anim: false, keepSpec: true});
  }
  function cycleDouble() {
    if (mode === 'vertical' || panelMode) { toast(t('Két oldal csak normál lapozós módban')); return; }
    const order = ['auto', 'always', 'off'], names = {auto: N_('Két oldal: automatikus (fekvő ablaknál)'), always: N_('Mindig két oldal'), off: N_('Egy oldal')};
    const v = order[(order.indexOf(A.setting('double', 'auto')) + 1) % 3];
    setDouble(v);
    toast(t(names[v]), 1500);
  }
  function setDouble(v) {
    A.putSetting('double', v);
    relayoutNow();
  }
  function relayoutNow() {
    if (!C || mode === 'vertical') return;
    const first = curPage();
    buildSpreads();
    cur = spreadOf[first];
    show(cur, {anim: false, keepSpec: true});
  }
  function toggleBookmark() {
    if (!C) return;
    const p = curPage(), set = new Set(C.bookmarks || []), had = set.has(p);
    if (had) set.delete(p); else set.add(p);
    C.bookmarks = Array.from(set).sort((a, b) => a - b);
    api('comic', {id: C.id, bookmarks: C.bookmarks}).catch(fail);
    A.updateComic(C.id, {bookmarks: C.bookmarks});
    toast(had ? t('Könyvjelző törölve') : tf('Könyvjelző: %d. oldal', p + 1), 1300);
    updateLabels();
  }
  function bookmarkMenu(x, y, anchor) {
    const bm = (C.bookmarks || []);
    A.menu([
      {label: bm.includes(curPage()) ? t('Könyvjelző törlése erről az oldalról') : t('Könyvjelző erre az oldalra'), icon: 'bookmark', key: 'B', action: toggleBookmark},
      bm.length ? 'sep' : null,
      bm.length ? {header: t('Könyvjelzők')} : null,
      ...bm.map(p => ({label: (p + 1) + '. oldal', icon: 'bookmark', action: () => goPage(p)})),
    ], x, y, anchor);
  }
  async function gotoDialog() {
    const v = await A.ask(t('Ugrás oldalra'), tf('Oldalszám (1–%d):', N), String(curPage() + 1));
    if (v === null) return;
    const n = parseInt(v, 10);
    if (isNaN(n)) { toast(t('Adj meg egy számot')); return; }
    goPage(clamp(n, 1, N) - 1);
  }
  async function savePage() {
    try {
      const n = curPage();
      const r = C.pdfjs && window.PDFB
        ? await api('savepage', {id: C.id, n, data: await window.PDFB.pngBase64(C.id, n, 3000, rot[n] || 0)})
        : await api('savepage', {id: C.id, n});
      toast(tf('Elmentve: %s', r.path), 3500);
    } catch (e) { fail(e); }
  }
  async function setCover() {
    try {
      await api('comic', {id: C.id, coverPage: curPage()});
      toast(t('Ez az oldal lett a borító'), 1500);
    } catch (e) { fail(e); }
  }
  function toggleFullscreen() {
    const el = document.documentElement;
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } else {
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      try {
        const p = req && req.call(el);
        if (p && p.catch) p.catch(() => toast(t('A teljes képernyő itt nem érhető el')));
      } catch (e) { toast(t('A teljes képernyő itt nem érhető el')); }
    }
  }
  document.addEventListener('fullscreenchange', () => {
    fsChanged = performance.now();
    $('#r-full').innerHTML = icon(document.fullscreenElement ? 'fullscreen_exit' : 'fullscreen');
  });
  async function setDirection(d) {
    const idx = {ltr: 0, rtl: 1, vertical: 2}[d];
    try { await api('comic', {id: C.id, direction: idx}); } catch (e) { fail(e); return; }
    C.direction = idx;
    const first = curPage();
    const frac = mode === 'vertical' ? vFrac().frac : 0;
    switchMode(d, first, frac);
  }
  function switchMode(d, first, frac) {
    const wasVertical = mode === 'vertical';
    mode = d;
    panelCache.clear();
    if (mode === 'vertical') {
      sheets.forEach(el => el.remove());
      sheets.clear();
      hl.classList.remove('on');
      mm.classList.remove('on');
      vOpen(first, frac);
    } else {
      if (wasVertical) {
        vs.classList.remove('on');
        vcol.innerHTML = '';
        if (vObs) vObs.disconnect();
        stage.style.display = '';
      }
      sheets.forEach(el => el.remove());
      sheets.clear();
      buildSpreads();
      cur = spreadOf[first] || 0;
      show(cur, {anim: false});
    }
    updateLabels();
  }

  // ------------------------------------------------------------------ thumbnails overlay
  function openThumbs() {
    const grid = $('#th-grid');
    grid.innerHTML = '';
    grid.style.direction = mode === 'rtl' ? 'rtl' : '';
    const curPs = mode === 'vertical' ? [vPage] : (spreads[cur] || []);
    const bms = new Set(C.bookmarks || []);
    const frag = document.createDocumentFragment();
    for (let n = 0; n < N; n++) {
      const d = document.createElement('div');
      d.className = 'th' + (curPs.includes(n) ? ' cur' : '');
      d.innerHTML = '<div class="im"><img loading="lazy" alt="" ' + (C.pdfjs ? '' : 'src="' + pageUrl(n, 360) + '"') + '></div>' + (n + 1) + (bms.has(n) ? ' ★' : '');
      if (C.pdfjs && window.PDFB) window.PDFB.lazy(d.querySelector('img'), C.id, n, 360, rot[n] || 0, null);
      d.onclick = () => { closeThumbs(); goPage(n); };
      frag.appendChild(d);
    }
    grid.appendChild(frag);
    $('#thumbs').classList.add('on');
    const c = grid.querySelector('.th.cur');
    if (c) c.scrollIntoView({block: 'center'});
  }
  function closeThumbs() { $('#thumbs').classList.remove('on'); }
  $('#th-close').onclick = closeThumbs;

  // ------------------------------------------------------------------ menus
  // zoom popover: fit buttons, a slider, presets and switches
  let zp = null;
  const ZMIN = 0.5, ZMAX = 8, VZMIN = 0.3, VZMAX = 4;
  function zoomPopover(btn) {
    const el = A.menu([{custom: buildZoomPanel}], 0, 0, btn);
    el.classList.add('zoompop');
    const r = btn.getBoundingClientRect();
    el.style.left = Math.max(8, Math.min(r.left + r.width / 2 - el.offsetWidth / 2, innerWidth - el.offsetWidth - 8)) + 'px';
    syncZoomPanel();
  }
  function buildZoomPanel() {
    const d = document.createElement('div');
    d.className = 'zp';
    const vert = mode === 'vertical';
    const fit = (k, ic, label, key, rotIcon) => '<button data-fit="' + k + '" title="' + esc(t(FIT_NAMES[k])) + ' (' + key + ')">'
      + (rotIcon ? icon(ic).replace('<svg', '<svg style="transform:rotate(90deg)"') : icon(ic)) + '<span>' + label + '</span><kbd>' + key + '</kbd></button>';
    d.innerHTML = (vert ? '<div class="zp-hint" style="margin:0 0 4px">' + esc(t('Függőleges módban a nagyítás az oszlop szélességét állítja.')) + '</div>'
      : '<div class="zp-fits">' + fit('screen', 'fit_page', t('Egész oldal'), '0') + fit('width', 'fit_width', t('Szélesség'), 'W')
        + fit('height', 'fit_width', t('Magasság'), 'H', true) + fit('original', 'one_page', t('Eredeti'), '1') + '</div>')
      + '<div class="zp-row"><button class="icon-btn" data-step="-1" title="' + esc(t('Kicsinyítés (−)')) + '">' + icon('zoom_out') + '</button>'
      + '<input class="zp-range" type="range" min="0" max="1000" step="1" title="' + esc(t('Húzd a nagyításhoz')) + '"><button class="icon-btn" data-step="1" title="' + esc(t('Nagyítás (+)')) + '">' + icon('zoom_in') + '</button>'
      + '<b class="zp-pct">100%</b></div>'
      + '<div class="chips zp-presets">' + [50, 75, 100, 150, 200, 300, 400].map(p => '<button class="chip" data-p="' + p + '">' + p + '%</button>').join('') + '</div>'
      + '<div class="zp-sep"></div>'
      + (vert ? '' : '<label class="zp-tog"><span>' + esc(t('Nagyítás megtartása lapozáskor')) + '</span><kbd>L</kbd><span class="switch" style="flex:none"><input type="checkbox" data-tg="zoom_lock"><span></span></span></label>')
      + '<label class="zp-tog"><span>' + esc(t('Nagyító (lupe) az egér / ujj alatt')) + '</span><kbd>M</kbd><span class="switch" style="flex:none"><input type="checkbox" data-tg="loupe"><span></span></span></label>'
      + (vert ? '' : '<label class="zp-tog"><span>' + esc(t('Áttekintő térkép nagyításkor')) + '</span><span class="switch" style="flex:none"><input type="checkbox" data-tg="minimap"><span></span></span></label>')
      + '<div class="zp-hint">' + esc(vert ? t('Ctrl + görgő vagy két ujj: nagyítás.') : t('100% = az egész oldal látszik. Ctrl + görgő vagy két ujj: nagyítás oda, ahol az egér / ujjaid vannak. Nagyított képen a nyilakkal, húzással vagy görgővel mozoghatsz.')) + '</div>';
    d.querySelectorAll('[data-fit]').forEach(b => b.onclick = () => { setFit(b.dataset.fit); setTimeout(syncZoomPanel, 240); });
    d.querySelectorAll('[data-step]').forEach(b => b.onclick = () => { zoomStep(Number(b.dataset.step)); setTimeout(syncZoomPanel, 200); });
    d.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
      const p = Number(b.dataset.p) / 100;
      if (mode === 'vertical') vZoomTo(p); else zoomTo(fitS(curG(), 'screen') * p, VW() / 2, VH() / 2, true);
      setTimeout(syncZoomPanel, 200);
    });
    const range = d.querySelector('.zp-range');
    range.addEventListener('pointerdown', () => { d._drag = true; });
    range.addEventListener('change', () => { d._drag = false; });
    range.addEventListener('input', () => {
      const t = Number(range.value) / 1000;
      if (mode === 'vertical') { vZoomTo(VZMIN * Math.pow(VZMAX / VZMIN, t)); }
      else { stopAnim(); zoomTo(fitS(curG(), 'screen') * ZMIN * Math.pow(ZMAX / ZMIN, t), VW() / 2, VH() / 2, false); }
      syncZoomPanel(true);
    });
    d.querySelectorAll('[data-tg]').forEach(i => i.onchange = () => {
      const k = i.dataset.tg;
      if (k === 'loupe') toggleLoupe(i.checked);
      else if (k === 'zoom_lock') { if (i.checked !== on('zoom_lock', false)) toggleZoomLock(); }
      else A.putSetting('minimap', i.checked).then(updateMinimap);
    });
    zp = d;
    return d;
  }
  function syncZoomPanel(fromRange) {
    if (!zp || !zp.isConnected) { zp = null; return; }
    const vert = mode === 'vertical', z = vert ? vZoom : zoomRel();
    zp.querySelector('.zp-pct').textContent = Math.round(z * 100) + '%';
    if (!fromRange && !zp._drag) {
      const t = vert ? Math.log(z / VZMIN) / Math.log(VZMAX / VZMIN) : Math.log(z / ZMIN) / Math.log(ZMAX / ZMIN);
      zp.querySelector('.zp-range').value = String(Math.round(clamp(t, 0, 1) * 1000));
    }
    zp.querySelectorAll('[data-fit]').forEach(b => b.classList.toggle('on', spec.mode === b.dataset.fit));
    zp.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on', Math.abs(z * 100 - Number(b.dataset.p)) < 1.5));
    const set = (k, v) => { const i = zp.querySelector('[data-tg="' + k + '"]'); if (i) i.checked = v; };
    set('zoom_lock', on('zoom_lock', false));
    set('loupe', loupeOn);
    set('minimap', on('minimap', true));
  }

  function readerMenu(x, y) {
    const bm = (C.bookmarks || []).includes(curPage());
    A.menu([
      {label: t('Nagyítás'), icon: 'zoom_in', key: '+', action: () => zoomStep(1, x, y)},
      {label: t('Kicsinyítés'), icon: 'zoom_out', key: '−', action: () => zoomStep(-1, x, y)},
      mode !== 'vertical' ? {label: t('Egész oldal'), icon: 'fit_page', key: '0', action: () => setFit('screen')} : null,
      mode !== 'vertical' ? {label: t('Szélességhez'), icon: 'fit_width', key: 'W', action: () => setFit('width')} : null,
      {label: t('Nagyító (lupe)'), checked: loupeOn, key: 'M', action: () => toggleLoupe()},
      'sep',
      mode !== 'vertical' ? {label: t('Panelenkénti olvasás'), checked: panelMode, key: 'P', action: () => togglePanels()} : null,
      mode !== 'vertical' && !panelMode ? {label: t('Két oldal egyszerre'), checked: useDouble(), key: 'D', action: cycleDouble} : null,
      {label: t('Oldal forgatása jobbra'), icon: 'rotate', key: 'R', action: () => rotate(1, false)},
      {label: t('Könyvjelző'), checked: bm, key: 'B', action: toggleBookmark},
      {label: t('Ugrás oldalra…'), icon: 'more', key: 'G', action: gotoDialog},
      {label: t('Oldaláttekintő'), icon: 'grid', key: 'T', action: openThumbs},
      'sep',
      {label: t('Oldal mentése képként'), icon: 'download', key: Keys.labels('r.save'), action: savePage},
      {label: t('Teljes képernyő'), icon: 'fullscreen', key: Keys.labels('r.fullscreen'), action: toggleFullscreen},
      {label: t('Vissza a könyvtárba'), icon: 'back', key: 'Esc', action: () => close()},
    ], x, y);
  }
  function anchorMenu(btn, items) { A.menu(items, 0, 0, btn); }

  $('#r-back').onclick = () => close();
  $('#r-zout').onclick = () => zoomStep(-1);
  $('#r-zin').onclick = () => zoomStep(1);
  $('#r-zoom').innerHTML = '<span class="v">100%</span>' + icon('expand', 16);
  $('#r-zoom').onclick = e => zoomPopover(e.currentTarget);
  $$('#reader .bar button, #reader .navarrow, #reader .zoompad button, #endcard button').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
  $('#zp-in').onclick = () => zoomStep(1);
  $('#zp-out').onclick = () => zoomStep(-1);
  $('#zp-fit').onclick = () => setFit(mode === 'vertical' ? 'screen' : (spec.mode === 'screen' ? 'width' : 'screen'));
  $('#r-panels').onclick = () => togglePanels();
  $('#r-double').onclick = e => {
    const d = A.setting('double', 'auto');
    anchorMenu(e.currentTarget, [
      {header: t('Oldalak egyszerre')},
      {label: t('Automatikusan (fekvő ablaknál kettő)'), checked: d === 'auto', action: () => setDouble('auto')},
      {label: t('Mindig két oldal'), checked: d === 'always', action: () => setDouble('always')},
      {label: t('Egy oldal'), checked: d === 'off', action: () => setDouble('off')},
      'sep',
      {label: t('Borító külön oldalon'), checked: on('cover_alone', true), action: () => { A.putSetting('cover_alone', !on('cover_alone', true)).then(relayoutNow); }},
    ]);
  };
  $('#r-rotate').onclick = e => anchorMenu(e.currentTarget, [
    {header: mode !== 'vertical' && spreads[cur] && spreads[cur].length > 1 ? t('A látható két oldal') : t('Ez az oldal')},
    {label: t('Forgatás jobbra'), icon: 'rotate', key: 'R', action: () => rotate(1, false)},
    {label: t('Forgatás balra'), key: 'Shift+R', action: () => rotate(3, false)},
    {label: t('Fejre állítás (180°)'), action: () => rotate(2, false)},
    'sep', {header: t('Az egész képregény')},
    {label: t('Minden oldal jobbra'), action: () => rotate(1, true)},
    {label: t('Minden oldal balra'), action: () => rotate(3, true)},
    {label: t('Forgatás visszaállítása'), icon: 'refresh', action: () => rotate(-1, true)},
  ]);
  $('#r-tune').onclick = e => {
    const bg = A.setting('bg', 'theme'), ar = A.setting('arrows', 'auto');
    const tog = (key, def, label, after) => ({label, checked: on(key, def), action: () => { A.putSetting(key, !on(key, def)).then(() => { if (after) after(); }); }});
    anchorMenu(e.currentTarget, [
      {header: t('Olvasási irány – ennél a képregénynél')},
      {label: t('Balról jobbra'), checked: mode === 'ltr', action: () => setDirection('ltr')},
      {label: t('Jobbról balra (manga)'), checked: mode === 'rtl', action: () => setDirection('rtl')},
      {label: t('Függőleges görgetés (webtoon)'), checked: mode === 'vertical', action: () => setDirection('vertical')},
      'sep', {header: t('Megjelenítés')},
      tog('crop', false, t('Margók levágása'), () => { crops.clear(); if (mode !== 'vertical') { sheets.forEach(el => el.remove()); sheets.clear(); relayoutNow(); } }),
      tog('panel_dim', true, t('Panelen kívüli rész elsötétítése'), updateHl),
      tog('animate', true, t('Lapozási animáció')),
      tog('click_turn', true, t('Lapozás kattintással az oldal szélén')),
      'sep', {header: t('Háttér')},
      {label: t('A téma színe'), checked: bg === 'theme', action: () => A.putSetting('bg', 'theme').then(applyLook)},
      {label: t('Fekete'), checked: bg === 'black', action: () => A.putSetting('bg', 'black').then(applyLook)},
      {label: t('Szürke'), checked: bg === 'gray', action: () => A.putSetting('bg', 'gray').then(applyLook)},
      {label: t('Fehér'), checked: bg === 'white', action: () => A.putSetting('bg', 'white').then(applyLook)},
      'sep', {header: t('Lapozó nyilak a képernyőn')},
      {label: t('A menüvel együtt (és ha az egér a szélen van)'), checked: ar === 'auto', action: () => A.putSetting('arrows', 'auto').then(applyLook)},
      {label: t('Mindig látszanak'), checked: ar === 'always', action: () => A.putSetting('arrows', 'always').then(applyLook)},
      {label: t('Soha'), checked: ar === 'never', action: () => A.putSetting('arrows', 'never').then(applyLook)},
    ]);
  };
  $('#r-bookmark').onclick = e => { if (e.currentTarget.dataset.longpress) { delete e.currentTarget.dataset.longpress; return; } toggleBookmark(); };
  A.onContext($('#r-bookmark'), (x, y) => bookmarkMenu(x, y));
  $('#r-thumbs').onclick = openThumbs;
  $('#r-full').onclick = toggleFullscreen;
  $('#r-more').onclick = e => {
    const bm = C.bookmarks || [];
    anchorMenu(e.currentTarget, [
      {label: t('Ugrás oldalra…'), icon: 'more', key: 'G', action: gotoDialog},
      {label: t('Oldaláttekintő'), icon: 'grid', key: 'T', action: openThumbs},
      {label: t('Könyvjelzők') + (bm.length ? ' (' + bm.length + ')' : ''), icon: 'bookmark', action: () => { const r = $('#r-more').getBoundingClientRect(); bookmarkMenu(r.left, r.bottom + 6); }},
      'sep',
      {label: t('Oldal mentése képként'), icon: 'download', key: Keys.labels('r.save'), action: savePage},
      {label: t('Ez az oldal legyen a borító'), icon: 'book', action: setCover},
      window.CRP_IOS ? null : {label: t('Megnyitás a fájlkezelőben'), icon: 'folder_open', action: () => api('reveal', {id: C.id}).catch(fail)},
      'sep',
      {label: t('Előző képregény'), icon: 'skip_prev', key: '[', disabled: !neighbor(-1), action: () => openNeighbor(-1)},
      {label: t('Következő képregény'), icon: 'skip_next', key: ']', disabled: !neighbor(1), action: () => openNeighbor(1)},
      {label: t('Olvasás elölről'), icon: 'refresh', action: () => goPage(0)},
      'sep',
      {label: t('Billentyűk és kezelés'), icon: 'keyboard', action: keysHelp},
    ]);
  };
  $('#r-prevc').onclick = () => openNeighbor(-1);
  $('#r-nextc').onclick = () => openNeighbor(1);
  $('#arrow-l').onclick = () => { activity(); turnVisual(-1); };
  $('#arrow-r').onclick = () => { activity(); turnVisual(1); };
  slider.addEventListener('input', () => {
    const v = Number(slider.value);
    $('#r-pl').textContent = (v + 1) + ' / ' + N;
    slider.style.setProperty('--p', (N > 1 ? v / (N - 1) * 100 : 100) + '%');
  });
  slider.addEventListener('change', () => { goPage(Number(slider.value)); slider.blur(); });
  // bars stay visible while the pointer is on them
  $$('#reader .bar').forEach(b => b.addEventListener('pointerdown', e => e.stopPropagation()));

  function keysHelp() {
    const rows = Keys.defs.filter(d => d[1] === 'reader').map(d => [Keys.labels(d[0]) || '—', Keys.title(d)]).concat([
      [t('Ctrl + görgő'), t('Nagyítás az egér alatt')], [t('Görgő'), t('Görgetés; a lap szélén lapoz')], [t('Dupla kattintás'), t('Nagyítás oda / vissza egész oldalra')],
      [t('Húzás'), t('Nagyított kép mozgatása; egyébként lapozás')], [t('Jobb kattintás'), t('Gyorsmenü')],
      [t('Érintés'), t('Húzás és pöccintés lapoz, két ujj nagyít, dupla koppintás nagyít, hosszú érintés: menü')]]);
    A.dialog(t('Billentyűk és kezelés'), '<div class="keys">' + rows.map(r => '<b>' + esc(r[0]) + '</b><span class="dim">' + esc(r[1]) + '</span>').join('') + '</div>',
      [{label: t('Billentyűparancsok') + '…', action: () => { Keys.editor(); }}, {label: t('Bezárás'), primary: true}], {wide: false});
  }

  // ------------------------------------------------------------------ window size
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    if (!C) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (mode === 'vertical') { vSetWidth(); return; }
      stopAnim();
      const first = curPage(), dbl = useDouble();
      const g = curG();
      const wasDouble = (spreads[cur] || []).length > 1;
      if (dbl !== wasDouble || (dbl && !wasDouble)) { buildSpreads(); cur = spreadOf[first]; }
      const el = sheetFor(cur);
      el.style.visibility = '';
      if (guided()) { place(el, view, 0); goPanel(pIdx, true); }
      else {
        const s = specS(el._g, spec);
        const fx = (VW() / 2 - view.tx) / (g.W * view.s), fy = (VH() / 2 - view.ty) / (g.H * view.s);
        setView(clampV(el._g, {s, tx: VW() / 2 - fx * el._g.W * s, ty: VH() / 2 - fy * el._g.H * s}));
      }
      prepareNeighbors();
      updateLabels();
    }, 60);
  });

  // ------------------------------------------------------------------ open / close
  let opening = 0;

  // The library behind the reader is not drawn at all: with a screen full of covers under it every single picture on the screen costs
  // the browser two to three times as much, and the first page appears later.
  let hadFocus = null;
  function behind(hidden) {
    if (hidden === document.body.classList.contains('reading')) return;
    if (hidden) hadFocus = document.activeElement;
    document.body.classList.toggle('reading', hidden);
    if (!hidden && hadFocus && hadFocus.isConnected && hadFocus !== document.body && !document.activeElement.closest('.dialog, .menu')) hadFocus.focus({preventScroll: true});
    if (!hidden) hadFocus = null;
  }
  const leaveReader = () => { R.classList.remove('on'); behind(false); };

  // ---- made ready before the click
  // The pointer rests on a cover, or a finger has just come down on it: the comic is opened in the back end and its page loaded and
  // unpacked here, so that the click only has to show it. (An answer that is not needed costs nothing: the comic stays in the memory for a
  // while, and then it is given up.)
  const ready = new Map();          // id -> what is ready of this comic
  let prepared = null;              // that of the open comic
  function pagesAtStart(n, count) {
    const d = A.setting('double', 'auto');
    if (count < 2 || on('panels', false) || !(d === 'always' || (d === 'auto' && innerWidth > innerHeight * 1.1))) return [n];
    const alone = on('cover_alone', true) ? 1 : 0, first = n < alone ? 0 : n - ((n - alone) % 2);
    return n < alone ? [0] : [first, first + 1].filter(x => x < count).sort((a, b) => (a === n ? -1 : b === n ? 1 : a - b));
  }
  /** How big the pages will be shown (a usual page is 1.53 times as high as it is wide), see `fitFor`. */
  function fitAtStart(n, count) {
    const f = A.setting('fit', 'screen'), W = innerWidth / pagesAtStart(n, count).length, H = innerHeight;
    if (f === 'original' || on('panels', false)) return 0;
    const need = Math.ceil((f === 'width' ? W * 1.55 : f === 'height' ? H : Math.min(H, W * 1.55)) * dpr());
    return need > 200 && need <= 2000 ? need : 0;
  }
  function prepare(c) {
    if (C || opening && R.classList.contains('on') || !c || document.hidden) return;
    const had = ready.get(c.id);
    if (had && Date.now() - had.at < 120000) return;
    const p = {id: c.id, at: Date.now(), w: null, pages: new Map(), small: new Map()};
    ready.delete(c.id);
    ready.set(c.id, p);
    while (ready.size > (A.memLimit() ? 1 : 3)) ready.delete(ready.keys().next().value);
    api('warm', {id: c.id}).then(w => {
      p.w = w;
      if (ready.get(c.id) !== p && prepared !== p || w.pdf || !w.pages || dirOf(c) === 'vertical') return;
      const fit = w.fits ? fitAtStart(w.page, w.pages) : 0;
      if (w.page > 0 && !fit) {
        const k = w.page + '_' + (w.rot[w.page] || 0), i = new Image();
        i.src = url('preview', {id: c.id, n: w.page, r: w.rot[w.page] || 0, v: w.v});
        p.small.set(k, i);
      }
      pagesAtStart(w.page, w.pages).forEach(n => {
        const i = new Image();
        i.decoding = 'async';
        i._fit = fit;
        i.src = pageAddr(c.id, n, w.rot[n], w.v, 0, fit);
        p.pages.set(n + '_' + (w.rot[n] || 0), i);
        unpack(i);
      });
    }).catch(() => { if (ready.get(c.id) === p) ready.delete(c.id); });
  }
  // Which comic it will be: a finger or a button that comes down, or the mouse resting for a moment.
  (function foresee() {
    const comicAt = e => { const el = e.target && e.target.closest ? e.target.closest('[data-comic]') : null; return el ? A.state.byId.get(Number(el.dataset.comic)) : null; };
    let timer = 0, over = null;
    document.addEventListener('pointerdown', e => {
      if (e.button > 0 || A.state.selecting) return;
      clearTimeout(timer);
      const c = comicAt(e);
      if (!c) return;
      if (e.pointerType !== 'touch') prepare(c); else timer = setTimeout(() => prepare(c), 45);        // (a finger may only want to scroll: it shows in a moment)
    }, {capture: true, passive: true});
    document.addEventListener('pointercancel', () => clearTimeout(timer), {capture: true, passive: true});
    document.addEventListener('pointerover', e => {
      if (e.pointerType !== 'mouse' || C || A.state.selecting) return;
      const c = comicAt(e);
      if (c === over) return;
      over = c;
      clearTimeout(timer);
      if (c) timer = setTimeout(() => prepare(c), 90);
    }, {passive: true});
    // the keyboard: the card that has the focus
    document.addEventListener('focusin', e => { const c = comicAt(e); clearTimeout(timer); if (c && !C && !A.state.selecting) timer = setTimeout(() => prepare(c), 200); });
  })();

  async function open(c, context, fromStart) {
    const token = ++opening;
    if (C) await closeQuiet();
    ctx = (context && context.length ? context : [c]).slice();
    if (!ctx.some(x => x.id === c.id)) ctx.unshift(c);
    R.classList.add('on');
    behind(true);
    R.classList.remove('hidebars', 'peek');
    barsShown = true;
    $('#loading').classList.add('on');
    hideEnd();
    closeThumbs();
    $('#r-title').textContent = c.title;
    $('#r-sub').textContent = t('Megnyitás…');
    applyLook();
    prepared = ready.get(c.id) || null;
    ready.clear();
    let o;
    try {
      o = await api('open', {id: c.id});
      if (fromStart && (o.page > 0 || o.finished)) Object.assign(o, await api('comic', {id: c.id, restart: true}));
    } catch (e) {
      $('#loading').classList.remove('on');
      if (token === opening) { prepared = null; leaveReader(); fail(e); }
      return;
    }
    if (prepared && prepared.w && prepared.w.v !== o.v) prepared = null;        // the file was replaced meanwhile
    if (o.cover === undefined && c.cover) o.cover = c.cover;
    if (token !== opening) return;
    if (o.pdfjs) {
      try {
        if (!window.PDFB) throw new Error(t('Hibás vagy nem támogatott PDF fájl'));
        const info = await window.PDFB.open(o, {url, api}, o.finished && !fromStart ? 0 : o.page || 0, all => {
          if (C !== o) return;
          sizes = all;
          if (mode === 'vertical') vApplySizes(); else relayout();
        });
        o.pages = info.pages;
        o.rot = info.rot;
        o.sizes = info.sizes;
        if (o.page >= info.pages) o.page = 0;
      } catch (e) {
        $('#loading').classList.remove('on');
        if (token === opening) { leaveReader(); api('close', {id: c.id}).catch(() => {}); fail(new Error(t(e.message))); }
        return;
      }
      if (token !== opening) { window.PDFB.close(c.id); return; }
      if (!o.pages) { $('#loading').classList.remove('on'); leaveReader(); fail(new Error(t('A fájlban nem található megjeleníthető kép.'))); return; }
    }
    C = o;
    N = o.pages;
    rot = o.rot && o.rot.length === N ? o.rot.slice() : new Array(N).fill(0);
    sizes = o.pdfjs ? o.sizes : null;
    typical = [1000, 1500];
    natural.clear(); guess.clear(); crops.clear(); panelCache.clear(); pool.clear();
    seen = new Set(); secs = 0; pagesRead = 0;
    mode = dirOf(o);
    panelMode = on('panels', false) && mode !== 'vertical';
    pList = null; pIdx = -1; pFree = pWish = 0; pStartAt = 'first'; hlHold = false;
    spec = defaultSpec();
    vZoom = 1;
    loupeOn = false;
    stage.innerHTML = '';
    sheets = new Map();
    view = {s: 1, tx: 0, ty: 0};
    const start = o.finished && !fromStart ? 0 : clamp(o.page || 0, 0, N - 1);
    if (o.finished && !fromStart) { C.finished = false; }
    if (mode === 'vertical') {
      vOpen(start, o.finished ? 0 : o.frac);
    } else {
      stage.style.display = '';
      vs.classList.remove('on');
      vcol.innerHTML = '';
      buildSpreads();
      cur = spreadOf[start] || 0;
      show(cur, {anim: false});
    }
    $('#loading').classList.remove('on');
    activity();
    updateLabels();
    setTimeout(() => { if (C === o && barsShown && !document.querySelector('#reader .bar:hover') && !document.querySelector('.menu')) toggleBars(false); }, 2600);
    // the sizes of all pages: when the first page is on the screen (vertical reading needs them for its layout at once)
    const askSizes = () => api('sizes?id=' + o.id).then(r => {
      if (C !== o) return;
      sizes = r;
      if (mode === 'vertical') vApplySizes();
      else relayout();
    }).catch(() => {});
    if (!o.pdfjs) {
      const t0 = performance.now();
      const later = () => {
        if (C !== o) return;
        if (mode === 'vertical' || sheetReady(curEl()) || performance.now() - t0 > 1500) askSizes();
        else setTimeout(later, 15);
      };
      later();
    }
    A.updateComic(o.id, {lastRead: Date.now()});
  }
  async function closeQuiet() {
    const c = C;
    if (!c) return;
    saveProgress(true);
    flushLog();
    C = null;
    prepared = null;
    clearTimeout(aheadPages);
    pool.clear();
    stopAnim();
    stopKeyPan();
    G = null;
    P.clear();
    stage.innerHTML = '';
    sheets = new Map();
    vcol.innerHTML = '';
    if (vObs) vObs.disconnect();
    hl.classList.remove('on');
    mm.classList.remove('on');
    mmBox._sig = '';
    loupe.classList.remove('on');
    hideEnd();
    closeThumbs();
    if (c.pdfjs && window.PDFB) window.PDFB.close(c.id);
    await api('close', {id: c.id}).catch(() => {});
  }
  async function close() {
    if (!C) { leaveReader(); return; }
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    const p = closeQuiet();
    R.classList.remove('on', 'peek');
    behind(false);
    vs.classList.remove('on');
    stage.style.display = '';
    await p;
    A.load().catch(fail);
  }

  window.Reader = {open, close, prepare, isOpen: () => !!C};
})();
