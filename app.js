/* Comic Reader Pro – desktop UI: library, collections, statistics, settings. */
'use strict';
// Colour emoji: where the system cannot draw them (Windows 7; Linux without an emoji font) the small built-in
// pictures of emoji.js are used instead of empty boxes. (window.CRP_EMOJI = 'img' forces them, for tests.)
(function () {
  function colourEmoji() {
    try {
      const c = document.createElement('canvas');
      c.width = c.height = 40;
      const x = c.getContext('2d', {willReadFrequently: true});
      if (!x) return true;
      x.textBaseline = 'top';
      x.font = '32px sans-serif';
      x.fillText('\u{1F9D0}', 2, 2);     // monocle face (Unicode 10): a late emoji that old systems lack
      const d = x.getImageData(0, 0, 40, 40).data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] > 40 && (Math.abs(d[i] - d[i + 1]) > 24 || Math.abs(d[i + 1] - d[i + 2]) > 24)) return true;
      }
      return false;
    } catch (e) { return true; }
  }
  if (window.CRP_EMOJI === 'img' || !colourEmoji()) {
    const s = document.createElement('script');
    s.src = 'emoji.js';
    document.head.appendChild(s);
  }
})();
(function () {
  // ------------------------------------------------------------------ token and API
  let token = '';
  const m = /[#&]t=([0-9a-f]+)/.exec(location.hash);
  if (m) {
    token = m[1];
    try { sessionStorage.setItem('crp-t', token); } catch (e) { /* private mode */ }
    history.replaceState(null, '', location.pathname);
  } else {
    try { token = sessionStorage.getItem('crp-t') || ''; } catch (e) { /* ignore */ }
  }

  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const te = s => esc(t(s));

  async function api(path, body) {
    const opt = {headers: {'X-CRP-Token': token}, cache: 'no-store'};
    if (body !== undefined) {
      opt.method = 'POST';
      opt.headers['Content-Type'] = 'application/json';
      opt.body = JSON.stringify(body);
    }
    let r;
    try {
      r = await fetch('api/' + path, opt);
    } catch (e) {
      throw new Error(t('A program háttérrésze nem érhető el. Indítsd újra a Comic Reader Pro-t.'));
    }
    let data = {};
    try { data = await r.json(); } catch (e) { /* empty */ }
    if (r.status === 423) { showLock(); throw new Error('locked'); }
    if (!r.ok) throw new Error(data.error ? errorText(data.error) : tf('Hiba (%d)', r.status));
    return data;
  }
  function url(path, params) {
    const q = new URLSearchParams(params || {});
    q.set('t', token);
    return 'api/' + path + '?' + q.toString();
  }

  // ------------------------------------------------------------------ icons
  // a friendly tip box: light-bulb badge, optional bold title (the part before a colon), text
  function tipCard(html, title) {
    return '<div class="tip"><span class="tip-ic">' + icon('tip') + '</span><div class="tip-tx">' + (title ? '<b>' + esc(title) + '</b>' : '') + '<div>' + html + '</div></div></div>';
  }
  function icon(name, size) {
    const d = (window.ICONS || {})[name] || '';
    const cls = size ? 'i s' + size : 'i';
    return '<svg class="' + cls + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  }
  function fillIcons(root) {
    $$('[data-icon]', root).forEach(el => {
      if (el.firstElementChild && el.firstElementChild.tagName === 'svg') return;
      el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon, el.dataset.size));
    });
  }

  // ------------------------------------------------------------------ small UI pieces
  function toast(text, ms) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = text;
    $('#toasts').appendChild(el);
    setTimeout(() => el.remove(), ms || 2600);
  }
  /** A message of the back end in the language of the window: all of it, or its beginning when a file name follows. */
  function errorText(m) {
    const i = t(m) === m ? m.search(/:\s/) : -1;
    return i > 0 ? t(m.slice(0, i)) + m.slice(i) : t(m);
  }
  function fail(e) {
    if (e && e.message !== 'locked') toast(e.message || String(e), 4000);
  }

  let openMenuEl = null;
  function closeMenu() {
    if (openMenuEl) { openMenuEl.remove(); openMenuEl = null; }
  }
  /** items: {label, icon, action, checked, disabled, key, danger, primary, tint} | 'sep' | {header} | {head, sub, cover} | {custom: () => Element} */
  function menu(items, x, y, anchor) {
    closeMenu();
    const el = document.createElement('div');
    el.className = 'menu';
    items.forEach(it => {
      if (!it) return;
      if (it === 'sep') { el.insertAdjacentHTML('beforeend', '<div class="sep"></div>'); return; }
      if (it.header) { el.insertAdjacentHTML('beforeend', '<div class="hdr">' + esc(it.header) + '</div>'); return; }
      if (it.head) {
        el.insertAdjacentHTML('beforeend', '<div class="mh">' + (it.cover ? '<img alt="" src="' + url('cover', {id: it.cover.id, k: it.cover.cover}) + '">'
          : it.headIcon ? '<span class="hi">' + icon(it.headIcon, 22) + '</span>' : '')
          + '<div class="mt"><b>' + esc(it.head) + '</b>' + (it.sub ? '<span>' + esc(it.sub) + '</span>' : '') + '</div></div>');
        const img = el.lastElementChild.querySelector('img');
        if (img) img.addEventListener('error', () => img.remove());
        return;
      }
      if (it.custom) { el.appendChild(it.custom()); return; }
      const mi = document.createElement('div');
      let chk = '';
      if (it.checked !== undefined) chk = '<span class="chk">' + (it.checked ? icon('check', 18) : '') + '</span>';
      else if (it.icon) chk = '<span class="ico"' + (it.tint ? ' style="--tint:' + it.tint + '"' : '') + '>' + icon(it.icon, 18) + '</span>';
      mi.className = 'mi' + (it.disabled ? ' disabled' : '') + (it.danger ? ' danger' : '') + (it.primary ? ' primary' : '') + (chk ? '' : ' plain');
      mi.tabIndex = -1;
      mi.innerHTML = chk + '<span>' + esc(it.label) + '</span>' + (it.key ? '<kbd>' + esc(it.key) + '</kbd>' : '');
      mi.addEventListener('click', ev => { ev.stopPropagation(); closeMenu(); if (it.action) it.action(); });
      el.appendChild(mi);
    });
    document.body.appendChild(el);
    if (anchor) {
      const r = anchor.getBoundingClientRect();
      x = r.left;
      y = r.bottom + 6;
      if (x + el.offsetWidth > innerWidth - 8) x = r.right - el.offsetWidth;
    }
    x = Math.max(8, Math.min(x, innerWidth - el.offsetWidth - 8));
    if (y + el.offsetHeight > innerHeight - 8) y = Math.max(8, (anchor ? anchor.getBoundingClientRect().top - 6 : y) - el.offsetHeight);
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    openMenuEl = el;
    return el;
  }
  document.addEventListener('pointerdown', e => { if (openMenuEl && !openMenuEl.contains(e.target)) closeMenu(); }, true);
  window.addEventListener('blur', closeMenu);

  /** A modal dialog; returns {el, close}. */
  function dialog(title, bodyHtml, buttons, opts) {
    closeMenu();
    const bd = document.createElement('div');
    bd.className = 'backdrop';
    bd.innerHTML = '<div class="dialog' + (opts && opts.wide ? ' wide' : '') + '" role="dialog" aria-modal="true">'
      + (title ? '<h2>' + esc(title) + '</h2>' : '') + '<div class="body">' + bodyHtml + '</div><div class="actions"></div></div>';
    const acts = $('.actions', bd);
    let done = false;
    const close = (v) => {
      if (done) return;
      done = true;
      bd.remove();
      document.removeEventListener('keydown', onKey, true);
      if (opts && opts.onClose) opts.onClose(v);
    };
    (buttons || []).forEach(b => {
      const btn = document.createElement('button');
      btn.className = 'btn' + (b.primary ? ' primary' : '') + (b.danger ? ' danger' : '');
      btn.textContent = b.label;
      btn.addEventListener('click', () => { const r = b.action ? b.action() : undefined; if (r !== false) close(b.value); });
      acts.appendChild(btn);
    });
    if (!buttons || !buttons.length) acts.remove();
    bd.addEventListener('pointerdown', e => { if (e.target === bd) close(null); });
    const onKey = e => {
      if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(null); }
      if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'BUTTON') {
        const p = buttons && buttons.find(b => b.primary);
        if (p) { e.preventDefault(); const r = p.action ? p.action() : undefined; if (r !== false) close(p.value); }
      }
    };
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(bd);
    fillIcons(bd);
    const f = $('input[type=text], input[type=password]', bd);
    if (f) setTimeout(() => { f.focus(); f.select && f.select(); }, 30);
    return {el: bd, close};
  }
  function ask(title, label, value) {
    return new Promise(res => {
      const d = dialog(title, '<label class="dim">' + esc(label) + '</label><div style="height:8px"></div><input type="text" id="ask-v" value="' + esc(value || '') + '">',
        [{label: t('Mégse'), value: null}, {label: 'OK', primary: true, action: () => { res($('#ask-v', d.el).value); }}],
        {onClose: () => res(null)});
    });
  }
  function confirmBox(title, text, okLabel, danger) {
    return new Promise(res => {
      dialog(title, '<div style="white-space:pre-line">' + esc(text) + '</div>',
        [{label: t('Mégse'), value: false}, {label: okLabel || 'OK', primary: !danger, danger: !!danger, value: true}],
        {onClose: v => res(!!v)});
    });
  }

  /** Long press (touch) opens the context menu like a right click. */
  function onContext(el, fn) {
    el.addEventListener('contextmenu', e => { e.preventDefault(); fn(e.clientX, e.clientY); });
    let timer = null, sx = 0, sy = 0;
    el.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch') return;
      sx = e.clientX; sy = e.clientY;
      clearTimeout(timer);
      timer = setTimeout(() => { timer = null; el.dataset.longpress = '1'; fn(sx, sy); }, 550);
    });
    const cancel = e => { if (timer && (!e || Math.hypot(e.clientX - sx, e.clientY - sy) > 10)) { clearTimeout(timer); timer = null; } };
    el.addEventListener('pointermove', cancel);
    el.addEventListener('pointerup', () => { clearTimeout(timer); timer = null; });
    el.addEventListener('pointercancel', () => { clearTimeout(timer); timer = null; });
  }

  // ------------------------------------------------------------------ state
  const S = {state: null, comics: [], byId: new Map(), libVersion: 0, page: 'library', filter: 'all', openColl: null, collQ: '', inCollQ: '', inCollFor: null, statsDays: 7, statsMinutes: false,
    selecting: false, selected: new Set()};
  const setting = (k, def) => {
    const v = S.state && S.state.settings[k];
    return v === undefined || v === null ? def : v;
  };
  const settingBool = (k, def) => { const v = setting(k, null); return v === null ? def : v === 'true' || v === true; };
  // memory limit (Settings): 0 = automatic, else 500 / 1024 / 2048 MB; memSide = the longest side (px) a page may have in the window
  const memLimit = () => { const v = Number(setting('memory_limit', 0)); return v > 0 ? v : 0; };
  const memSide = () => { const l = memLimit(); return l ? Math.round(Math.sqrt(l * 18000)) : 0; };
  async function putSetting(k, v) {
    S.state.settings[k] = String(v);
    try { await api('settings', {[k]: v}); } catch (e) { fail(e); }
  }

  // tooltips that show the (changeable) shortcut, e.g. "Library (Ctrl+1)"
  function keyTitles() {
    $$('[data-cmd]').forEach(el => {
      const d = Keys.defs.find(x => x[0] === el.dataset.cmd), k = Keys.labels(el.dataset.cmd);
      el.title = t(el.dataset.cmdT || d[2]) + (k ? ' (' + k + ')' : '');
    });
  }
  // /api/state leaves out the values that are still at their default (much smaller with thousands of comics)
  const COMIC_DEFAULTS = {folder: '', lastRead: 0, page: 0, frac: 0, pages: 0, finished: false, finishedAt: 0, favorite: false,
    dir: false, type: '', direction: -1, rotation: '', coverPage: 0, rating: 0, note: ''};
  function fillComics(st) {
    const names = new Map(st.folders.map(f => [f.path, f.name]));
    for (const c of st.comics) {
      for (const k in COMIC_DEFAULTS) if (c[k] === undefined) c[k] = COMIC_DEFAULTS[k];
      if (!c.bookmarks) c.bookmarks = [];
      if (c.rootName === undefined) c.rootName = c.root === '' ? '' : names.get(c.root) || c.root.split(/[\\/]/).filter(Boolean).pop() || c.root;
    }
  }
  async function load() {
    const st = await api('state');
    fillComics(st);
    S.state = st;
    Keys.load(st.settings.keymap);
    keyTitles();
    S.comics = st.comics;
    S.byId = new Map(st.comics.map(c => [c.id, c]));
    S.libVersion = st.libraryVersion;
    applyTheme();
    renderAll();
    pumpCovers();
    checkLevel();
    checkBadges();
  }

  // ------------------------------------------------------------------ level (statistics) and the small level-up badge
  async function checkLevel() {
    let L;
    try { L = await api('level'); } catch (e) { return; }
    S.level = L;
    const seen = Number(setting('level_seen', 0)) || 0;
    if (seen && L.level > seen) levelBadge(L.level);
    if (L.level !== seen) putSetting('level_seen', L.level).catch(() => {});
  }
  // top right, small, gone after a few seconds; clicks go through it
  function levelBadge(n) {
    $$('.level-up').forEach(x => x.remove());
    const el = document.createElement('div');
    el.className = 'level-up';
    el.setAttribute('role', 'status');
    el.innerHTML = '<b>⬆</b>' + esc(tf('%d. szint', n));
    document.body.appendChild(el);
    setTimeout(() => el.classList.add('out'), 3200);
    setTimeout(() => el.remove(), 3700);
  }
  // ------------------------------------------------------------------ badges (statistics) and the "new badge" note
  let badgeQueue = Promise.resolve();
  async function checkBadges() {
    let r;
    try { r = await api('badges'); } catch (e) { return; }
    S.badges = r.badges;
    S.badgeGroups = r.groups || [];
    for (const id of r.fresh || []) {
      const b = r.badges.find(x => x.id === id);
      if (b) badgeQueue = badgeQueue.then(() => badgeNote(b));
    }
    if (r.fresh && r.fresh.length && S.page === 'stats') renderStats();
  }
  // like the level note: top right, small, a few seconds; clicks go through it
  function badgeNote(b) {
    return new Promise(done => {
      $$('.badge-up').forEach(x => x.remove());
      const el = document.createElement('div');
      el.className = 'level-up badge-up';
      el.setAttribute('role', 'status');
      el.innerHTML = '<b>' + esc(b.emoji) + '</b><span><small>' + te('Új kitűző!') + '</small>' + esc(badgeName(b)) + '</span>';
      document.body.appendChild(el);
      setTimeout(() => el.classList.add('out'), 4000);
      setTimeout(() => { el.remove(); done(); }, 4500);
    });
  }
  function fmtDay(ms) {
    return ms ? new Date(ms).toLocaleDateString(I18N.locale, {year: 'numeric', month: '2-digit', day: '2-digit'}) : '';
  }
  // badges carry their Hungarian and English names, so they need no translation entries
  const badgeName = b => I18N.lang === 'hu' ? b.hu : b.en;
  const badgeDesc = b => I18N.lang === 'hu' ? b.descHu : b.descEn;
  S.badgeOpen = S.badgeOpen || {};
  function badgesPanel(list, groups) {
    if (!list) return '';
    const got = list.filter(b => b.earned).length;
    const one = b => '<div class="bd' + (b.earned ? ' on' : '') + '" title="' + esc(badgeDesc(b)) + '"><span class="em">' + b.emoji + '</span><b>' + esc(badgeName(b)) + '</b>'
      + '<span class="dd">' + esc(badgeDesc(b)) + '</span>'
      + (b.earned ? '<span class="when">✓ ' + esc(fmtDay(b.earned)) + '</span>'
        : b.target > 1 ? '<span class="bdbar"><i style="width:' + Math.round(100 * b.value / b.target) + '%"></i></span><span class="when">' + I18N.num(b.value) + ' / ' + I18N.num(b.target) + '</span>' : '')
      + '</div>';
    // grouped under headings that open and close; a group that is complete starts closed
    const secs = (groups && groups.length ? groups : [{id: '', hu: '', en: ''}]).map(g => {
      const mine = g.id ? list.filter(b => b.group === g.id) : list;
      if (!mine.length) return '';
      const e = mine.filter(b => b.earned).length;
      const open = S.badgeOpen[g.id] !== undefined ? S.badgeOpen[g.id] : e < mine.length;
      return '<details class="bd-group" data-g="' + g.id + '"' + (open ? ' open' : '') + '><summary><span class="gn">' + esc(I18N.lang === 'hu' ? g.hu : g.en) + '</span>'
        + '<span class="dim">' + e + ' / ' + mine.length + (e === mine.length ? ' ✓' : '') + '</span></summary><div class="bd-grid">' + mine.map(one).join('') + '</div></details>';
    }).join('');
    return '<div class="panel badges"><div class="head-row" style="margin-bottom:8px"><h3 style="margin:0">' + te('Kitűzők') + '</h3><span class="dim">' + got + ' / ' + list.length + '</span></div>' + secs + '</div>';
  }
  function levelPanel(L) {
    if (!L) return '';
    const row = (ic, label, count, per, plus) => '<div class="lv-row">' + icon(ic) + '<span class="lv-name">' + esc(label) + '</span>'
      + (per ? '<span class="lv-count">' + I18N.num(count) + '</span><span class="lv-bar" title="' + (count % per) + ' / ' + per + '"><i style="width:' + Math.round(100 * (count % per) / per) + '%"></i></span>'
        + '<span class="dim lv-of">' + (count % per) + '/' + per + '</span>' : '<span class="spacer"></span>')
      + '<span class="lv-plus">+' + plus + '</span></div>';
    // the number gets smaller with more digits (level 100, 1000, 10000…), so it always fits inside the star
    const lv = String(L.level);
    return '<div class="panel level"><div class="lv-badge">' + burst('var(--sun)', 'lv', lv, '--n:' + Math.max(2, lv.length)) + '</div><div class="lv-body">'
      + '<div class="lv-title">' + esc(tf('%d. szint', L.level)) + '</div>'
      + row('check', t('Elolvasott képregények'), L.read, L.perRead, Math.floor(L.read / L.perRead))
      + row('library_add', t('Hozzáadott képregények'), L.added, L.perAdded, Math.floor(L.added / L.perAdded))
      + (window.CRP_LIGHT ? '' : row('quiz', t('Kvízbónusz'), 0, 0, L.quiz))
      + '<div class="dim lv-rules">' + (window.CRP_LIGHT ? te('Minden 5 különböző elolvasott és minden 5 hozzáadott képregény +1 szint.') : te('Minden 5 különböző elolvasott és minden 5 hozzáadott képregény +1 szint. Kvíz: 10 pont fölött +1, 15 fölött +2, 20 fölött +3, 25 fölött +4 szint.')) + '</div>'
      + '</div></div>';
  }

  function applyTheme() {
    applyCoverSize();
    const th = setting('theme', 'dark');
    document.documentElement.dataset.theme = th;
    const kind = setting('pattern', 'dots');
    const sizes = {dots: [96, 96], popart: [160, 160], masks: [176, 176]};
    if (kind === 'none' || !sizes[kind]) {
      document.body.style.setProperty('--pattern', 'none');
    } else {
      const s = Math.max(1, Math.min(3, Math.round(devicePixelRatio || 1)));
      document.body.style.setProperty('--pattern', 'url("' + url('pattern', {k: kind, theme: th, s: s}) + '")');
      document.body.style.setProperty('--pattern-size', sizes[kind][0] + 'px ' + sizes[kind][1] + 'px');
    }
  }

  // ------------------------------------------------------------------ navigation
  const PAGES = window.CRP_LIGHT ? ['library', 'collections', 'stats', 'settings'] : ['library', 'collections', 'quiz', 'stats', 'settings'];
  function showPage(p, dir) {
    if (!PAGES.includes(p)) p = 'library';
    if (p !== 'library' && S.selecting) endSelect();
    S.page = p;
    $$('.page').forEach(el => el.classList.remove('on', 'slide-in-left', 'slide-in-right'));
    const el = $('#page-' + p);
    el.classList.add('on');
    if (dir) el.classList.add(dir < 0 ? 'slide-in-left' : 'slide-in-right');
    $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.page === p));
    renderVisible();
    if (S.state && setting('last_page', '') !== p) putSetting('last_page', p);
  }
  $$('#nav button').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.page === S.page && S.page === 'collections' && S.openColl) { S.openColl = null; renderCollections(true); }
    showPage(b.dataset.page);
  }));

  // swipe sideways (touch) between the main pages, like on the phone
  (function swipePages() {
    const main = $('#main');
    let sx = 0, sy = 0, st = 0, active = false, decided = false, horizontal = false, id = null;
    main.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch' || id !== null) return;
      if (S.page === 'collections' && S.openColl && settingBool('swipe_back', true)) return; // that swipe closes the collection
      id = e.pointerId; sx = e.clientX; sy = e.clientY; st = performance.now(); active = true; decided = false; horizontal = false;
    });
    main.addEventListener('pointermove', e => {
      if (!active || e.pointerId !== id) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!decided && Math.hypot(dx, dy) > 12) { decided = true; horizontal = Math.abs(dx) > Math.abs(dy) * 1.6; }
      if (decided && horizontal) {
        const pg = $('#page-' + S.page);
        pg.style.transform = 'translateX(' + dx * 0.35 + 'px)';
        pg.style.opacity = String(1 - Math.min(0.4, Math.abs(dx) / 900));
      }
    });
    const reset = () => { const pg = $('#page-' + S.page); pg.style.transform = ''; pg.style.opacity = ''; };
    const end = e => {
      if (!active || e.pointerId !== id) return;
      active = false; id = null;
      reset();
      if (!decided || !horizontal) return;
      const dx = e.clientX - sx, v = Math.abs(dx) / Math.max(1, performance.now() - st);
      if (Math.abs(dx) < main.clientWidth * 0.22 && v < 0.6) return;
      const i = PAGES.indexOf(S.page) + (dx < 0 ? 1 : -1);
      if (i >= 0 && i < PAGES.length) showPage(PAGES[i], dx < 0 ? 1 : -1);
    };
    main.addEventListener('pointerup', end);
    main.addEventListener('pointercancel', e => { if (e.pointerId === id) { active = false; id = null; reset(); } });
  })();

  // ------------------------------------------------------------------ comics helpers
  const collator = () => new Intl.Collator(I18N.locale, {numeric: true, sensitivity: 'base'});
  let natural = collator();
  const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function isStarted(c) { return !c.finished && (c.page > 0 || c.lastRead > 0); }
  function progress(c) { return c.finished ? 1 : c.pages <= 1 ? 0 : Math.min(1, (c.page + 1) / c.pages); }
  function typeName(c) { return t(c.type || ''); }
  function folderLabel(c) { return c.root === '' ? t('Külön megnyitott fájlok') : c.rootName + (c.folder ? ' / ' + c.folder : ''); }
  function status(c) {
    if (c.finished) return t('Befejezve');
    if (isStarted(c) && c.pages > 0) return tf('%1$d / %2$d oldal', c.page + 1, c.pages);
    if (isStarted(c)) return tf('%d. oldal', c.page + 1);
    return c.pages > 0 ? tn('%d oldal', c.pages) + ' · ' + typeName(c) : (c.type ? t('Új') + ' · ' + typeName(c) : t('Új'));
  }
  function coverHtml(c) {
    let h = '<div class="cover"><div class="ph">' + icon('book') + '<span>' + esc(typeName(c)) + '</span></div>'
      + coverTag(c);
    if (isStarted(c)) h += '<div class="bar"><i style="width:' + Math.max(3, Math.round(progress(c) * 100)) + '%"></i></div>';
    if (c.finished) h += '<span class="badge done">' + icon('check') + '</span>';
    if (c.favorite) h += '<span class="badge fav">' + icon('favorite') + '</span>';
    return h + '<span class="selmark">' + icon('check', 18) + '</span></div>';
  }
  function hookCover(root) {
    $$('.cover img', root).forEach(img => {
      if (img.dataset.hooked) return;
      img.dataset.hooked = '1';
      const ok = () => { img.classList.add('ok'); const ph = img.previousElementSibling; if (ph) ph.style.display = 'none'; };
      if (img.complete && img.naturalWidth) ok();
      img.addEventListener('load', ok);
      img.addEventListener('error', () => { const ph = img.previousElementSibling; if (ph && !(img.dataset.pdf && window.PDFB)) ph.lastChild.textContent = t('Nem olvasható'); });
    });
  }
  // ------------------------------------------------------------------ covers and long lists on weak computers
  // The back end makes the missing covers by itself, on every core of the processor; the ones that come on the screen are
  // reported to it (covers/want) and are made first. The pictures are asked for when they come near the visible part of a list,
  // at most four at once, so that opening a comic or a button never waits behind a long queue. When the screen is complete the
  // rest of the list follows quietly: scrolling then finds them ready. While the reader is open no new cover is started.
  // A cover shown once comes from the browser's memory the next time, straight away.
  const COVER_MAX = 4;
  const coverDone = new Set(), coverQ = [], coverObs = new WeakMap(); // one observer per scrolling list (dialogs come and go)
  let coverBusy = 0, coverRest = [], wanted = [], wantTimer = 0;
  // c.nc: 1 = the cover is not made yet, 2 = the back end cannot make it (a PDF that is more than pictures: drawn here)
  function coverTag(c, attrs) {
    const u = url('cover', {id: c.id, k: c.cover}), at = window.CRP_IOS && window.CRP_IOS.known(u);     // (iPhone: the cover itself is at hand)
    return '<img alt="" decoding="async"' + (c.type === 'PDF' ? ' data-pdf="' + c.id + '" data-page="' + (c.coverPage || 0) + '"' : '') + (c.nc ? ' data-nc="' + c.nc + '" data-cid="' + c.id + '"' : '')
      + (attrs || '') + (at || coverDone.has(u) ? ' src="' : ' data-src="') + esc(at || u) + '">';
  }
  function wantCover(img) {
    if (img.dataset.nc !== '1' || window.CRP_IOS) return;
    wanted.push(+img.dataset.cid);
    if (!wantTimer) wantTimer = setTimeout(() => { wantTimer = 0; api('covers/want', {ids: wanted.splice(0)}).catch(() => {}); }, 0);
  }
  /** A PDF cover the back end cannot make: drawn here with pdf.js, handed over, then loaded like any other. */
  function drawCover(img) {
    if (img._pdfTried || !window.PDFB) return false;
    img._pdfTried = 1;
    window.PDFB.cover({id: +img.dataset.pdf, page: +(img.dataset.page || 0), still: () => img.isConnected}, {url, api})
      .then(done => { if (done === false) img._pdfTried = 0; else { img.src = img.dataset.src + '&p=1'; coverDone.add(img.dataset.src); } }, () => {});
    return true;
  }
  function watchCovers(imgs, root) {
    imgs = Array.from(imgs).filter(img => img.dataset.src && !img.getAttribute('src') && !img._w);
    if (!imgs.length) return;
    if (!('IntersectionObserver' in window)) { imgs.forEach(img => { img._w = 1; img._q = 1; coverQ.push(img); }); pumpCovers(); return; }
    let io = coverObs.get(root);
    if (!io) {
      io = new IntersectionObserver(entries => {
        for (const e of entries) {
          const img = e.target;
          if (e.isIntersecting) { if (img._q !== 1 && img._q !== 2) { img._q = 1; coverQ.push(img); wantCover(img); } }
          else if (img._q === 1) img._q = 0; // scrolled away before its turn: skipped
        }
        pumpCovers();
      }, {root: root === document ? null : root, rootMargin: '500px 0px'});
      coverObs.set(root, io);
    }
    imgs.forEach(img => { img._w = 1; img._io = io; io.observe(img); });
    if (!memLimit()) coverRest = coverRest.filter(img => img.isConnected && !img._q).concat(imgs);
  }
  function pumpCovers() {
    if ($('#reader').classList.contains('on')) return; // the pages of the open comic come first
    for (;;) {
      let img;
      if (coverQ.length) {
        if (coverBusy >= COVER_MAX) break;
        img = coverQ.shift();
        if (img._q !== 1 || !img.isConnected) { if (img._q === 1) img._q = 0; continue; }
      } else {  // the screen is complete: the rest of the list, two at a time (PDFs are only drawn when they are needed)
        if (coverBusy >= 2 || !coverRest.length) break;
        img = coverRest.shift();
        if (img._q || !img.isConnected || img.getAttribute('src') || img.dataset.nc === '2') continue;
      }
      img._q = 2;
      if (img._io) img._io.unobserve(img);
      coverBusy++;
      let over = false, timer = 0;
      const fin = ok => {
        if (over) return;
        over = true; coverBusy--;
        clearTimeout(timer);
        if (ok) coverDone.add(img.dataset.src);
        pumpCovers();
      };
      img.addEventListener('load', () => fin(true), {once: true});
      img.addEventListener('error', () => { fin(false); if (img.dataset.pdf) drawCover(img); }, {once: true});
      if (img.dataset.nc === '2' && img.dataset.pdf && drawCover(img)) { fin(false); continue; } // (has a queue of its own)
      timer = setTimeout(() => fin(false), 45000); // a very slow cover must not hold its place for ever
      img.src = img.dataset.src;
    }
  }

  // Long lists are built in slices while they scroll (not thousands of cards at once), so big libraries open
  // quickly and a change redraws only about what is on the screen. sections: [{title, items, cls}]
  const SLICE = 120;
  function sliced(box, sections, make, keep) {
    let si = 0, ii = 0, grid = null, made = 0;
    const tail = document.createElement('div');
    box.appendChild(tail);
    function more(n) {
      while (n > 0 && si < sections.length) {
        const sec = sections[si];
        if (!grid) {
          if (sec.title) box.insertBefore(Object.assign(document.createElement('div'), {className: 'section-title', textContent: sec.title}), tail);
          grid = document.createElement('div');
          grid.className = sec.cls || 'grid';
          box.insertBefore(grid, tail);
        }
        const frag = document.createDocumentFragment();
        const end = Math.min(sec.items.length, ii + n);
        n -= end - ii;
        made += end - ii;
        for (; ii < end; ii++) frag.appendChild(make(sec.items[ii], sec));
        hookCover(frag);
        const imgs = frag.querySelectorAll('img[data-src]');
        grid.appendChild(frag);
        watchCovers(imgs, box);
        if (ii >= sec.items.length) { si++; ii = 0; grid = null; }
      }
      if (si >= sections.length) { tail.remove(); box._more = null; }
    }
    box._more = () => { more(SLICE); requestAnimationFrame(() => nearEnd(box)); };
    box._made = () => made;
    more(Math.max(SLICE, keep || 0));
    requestAnimationFrame(() => nearEnd(box));
  }
  function nearEnd(box) {
    if (box._more && box.clientHeight && box.scrollTop + box.clientHeight > box.scrollHeight - Math.max(1500, box.clientHeight * 2)) box._more();
  }
  function listScroller(box) {
    let raf = 0;
    box.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; nearEnd(box); }); }, {passive: true});
  }
  function resetList(box) {
    const keep = box._made ? box._made() : 0;
    box._more = null; box._made = null;
    box.innerHTML = '';
    return keep;
  }

  function comicCard(c, context, extraMenu) {
    const el = document.createElement('div');
    el.className = 'card-item' + (S.selected.has(c.id) ? ' sel' : '');
    el.dataset.id = el.dataset.comic = c.id;
    el.title = c.title + '\n' + (c.folder || c.root ? folderLabel(c) : c.path);
    el.innerHTML = coverHtml(c) + '<div class="t">' + esc(c.title) + '</div><div class="s">' + (c.rating ? '<span class="stars">' + '★'.repeat(c.rating) + '</span>' : '')
      + esc(status(c)) + '</div>';
    el.addEventListener('click', () => {
      if (el.dataset.longpress) { delete el.dataset.longpress; return; }
      if (S.selecting) { toggleSel(c.id, el); return; }
      openComic(c, context());
    });
    onContext(el, (x, y) => { if (!S.selecting) comicMenu(c, x, y, context(), extraMenu); else toggleSel(c.id, el); });
    return el;
  }

  function folderContext(c) {
    return S.comics.filter(x => x.root === c.root && x.folder === c.folder)
      .sort((a, b) => natural.compare(a.title, b.title));
  }

  function comicMenu(c, x, y, context, extra) {
    const queued = S.state.queue.includes(c.id);
    menu([
      {head: c.title, sub: status(c) + (c.root !== undefined ? ' · ' + folderLabel(c) : ''), cover: c},
      {label: isStarted(c) ? t('Folytatás') : t('Olvasás'), icon: 'play', primary: true, action: () => openComic(c, context)},
      (isStarted(c) || c.finished) ? {label: t('Olvasás elölről'), icon: 'refresh', action: () => openComic(c, context, true)} : null,
      'sep',
      {label: t('Gyűjtemények…'), icon: 'library_add', action: () => chooseCollections(c)},
      {label: t('Értékelés és jegyzet…'), icon: 'star', tint: '#f5b82e', action: () => rateComic(c)},
      ...(extra || []),
      {label: queued ? t('Eltávolítás az olvasási listáról') : t('Hozzáadás az olvasási listához'), icon: queued ? 'playlist_remove' : 'playlist_add', action: () => update(c, {queued: !queued})},
      {label: c.favorite ? t('Eltávolítás a kedvencek közül') : t('Hozzáadás a kedvencekhez'), icon: c.favorite ? 'star_border' : 'star', tint: c.favorite ? null : '#f5b82e', action: () => update(c, {favorite: !c.favorite})},
      {label: c.finished ? t('Megjelölés olvasatlanként') : t('Megjelölés olvasottként'), icon: c.finished ? 'circle_outline' : 'check_circle', tint: c.finished ? null : '#5bc489', action: () => update(c, {finished: !c.finished})},
      'sep',
      window.CRP_IOS ? null : {label: t('Megnyitás a fájlkezelőben'), icon: 'folder_open', action: () => api('reveal', {id: c.id}).catch(fail)},
      {label: t('Részletek'), icon: 'info', action: () => details(c)},
      {label: t('Több kijelölése…'), icon: 'check', action: () => startSelect(c.id)},
      'sep',
      {label: t('Eltávolítás a könyvtárból…'), icon: 'delete_outline', danger: true, action: () => removeComics([c])},
    ], x, y);
  }
  async function update(c, change) {
    try {
      const n = await api('comic', Object.assign({id: c.id}, change));
      Object.assign(c, n);
      if ('queued' in change) {
        S.state.queue = S.state.queue.filter(i => i !== c.id);
        if (change.queued) S.state.queue.push(c.id);
      }
      renderAll();
    } catch (e) { fail(e); }
  }
  /** 1–5 stars (clicking the same star again clears it) and a few lines of own notes. */
  function rateComic(c) {
    let stars = c.rating || 0;
    const d = dialog(t('Értékelés és jegyzet'), '<div class="dim" style="margin:-6px 0 12px">' + esc(c.title) + '</div>'
      + '<div class="rate" id="rate">' + [1, 2, 3, 4, 5].map(i => '<button data-n="' + i + '" title="' + esc(tn('%d csillag', i)) + '">★</button>').join('') + '</div>'
      + '<textarea id="rate-note" rows="5" maxlength="2000" placeholder="' + te('Jegyzet (csak neked látszik)') + '">' + esc(c.note || '') + '</textarea>',
      [{label: t('Mégse')}, {label: t('Mentés'), primary: true, action: () => {
        update(c, {rating: stars, note: $('#rate-note', d.el).value});
        if (stars) checkBadges();
      }}]);
    const paint = () => $$('#rate button', d.el).forEach(b => b.classList.toggle('on', Number(b.dataset.n) <= stars));
    $$('#rate button', d.el).forEach(b => b.onclick = () => { const n = Number(b.dataset.n); stars = stars === n ? 0 : n; paint(); });
    paint();
    setTimeout(() => $('#rate-note', d.el).focus(), 50);
  }
  async function details(c) {
    try {
      const d = await api('details?id=' + c.id);
      const rows = [[t('Cím'), d.title], [t('Hely'), d.path], [t('Formátum'), typeName(d)], [t('Méret'), d.size ? (d.size / 1048576).toFixed(1) + ' MB' : ''],
        [t('Oldalak'), d.pages || ''], [t('Állapot'), status(d)], [t('Hozzáadva'), fmtDate(d.added)], [t('Utoljára olvasva'), fmtDate(d.lastRead)],
        [t('Gyűjtemények'), (d.collections || []).join(', ')], [t('Könyvjelzők'), (d.bookmarks || []).length || ''],
        [t('Értékelés'), d.rating ? '★'.repeat(d.rating) + '☆'.repeat(5 - d.rating) : ''], [t('Jegyzet'), d.note || '']];
      dialog(t('Részletek'), '<div class="keys">' + rows.filter(r => r[1] !== '' && r[1] !== undefined).map(r =>
        '<b>' + esc(r[0]) + '</b><span style="word-break:' + (r[0] === t('Jegyzet') ? 'break-word;white-space:pre-wrap' : 'break-all') + ';user-select:text">' + esc(r[1]) + '</span>').join('') + '</div>',
        [{label: t('Bezárás'), primary: true}]);
    } catch (e) { fail(e); }
  }
  function fmtDate(ms) {
    if (!ms) return '';
    return new Date(ms).toLocaleString(I18N.locale, {year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'});
  }
  async function chooseCollections(c) {
    const colls = S.state.collections;
    const html = '<div class="check-list">' + (colls.length ? colls.map(k =>
      '<label><input type="checkbox" data-id="' + k.id + '"' + (k.items.includes(c.id) ? ' checked' : '') + '>' + esc(k.name)
      + (k.auto ? ' <span class="dim">(' + te('automatikus') + ')</span>' : '') + '</label>').join('') : '<div class="dim">' + te('Még nincs gyűjteményed.') + '</div>')
      + '</div><div style="height:10px"></div><input type="text" id="cc-new" placeholder="' + te('Új gyűjtemény neve (nem kötelező)') + '">';
    const d = dialog(t('Gyűjtemények') + ' – ' + c.title, html, [{label: t('Mégse')}, {label: t('Mentés'), primary: true, action: async () => {
      try {
        for (const box of $$('input[type=checkbox]', d.el)) {
          const k = colls.find(x => x.id === Number(box.dataset.id));
          const was = k.items.includes(c.id);
          if (was !== box.checked) await api('collections/set', {id: k.id, comic: c.id, in: box.checked});
        }
        const n = $('#cc-new', d.el).value.trim();
        if (n) await api('collections/create', {name: n, comic: c.id});
        await load();
      } catch (e) { fail(e); }
    }}]);
  }

  // ------------------------------------------------------------------ removing comics (the counterpart of adding)
  async function removeComics(list) {
    if (!list.length) return;
    const fromFolder = list.some(c => c.root !== '');
    const text = (list.length === 1 ? tf('Eltávolítod a(z) „%s” képregényt a könyvtárból?', list[0].title)
      : tn('Eltávolítasz %d képregényt a könyvtárból?', list.length))
      + '\n\n' + t('A fájlok nem törlődnek, a helyükön maradnak; az olvasási előzményeik és könyvjelzőik viszont igen.')
      + (fromFolder ? '\n\n' + t('A mappa újraolvasásakor sem kerülnek vissza. Visszahozni a Beállítások → Könyvtár → „Eltávolított képregények” résznél lehet.') : '');
    if (!await confirmBox(t('Eltávolítás a könyvtárból'), text, t('Eltávolítás'), true)) return;
    try {
      const r = await api('comic/remove', {ids: list.map(c => c.id)});
      toast(tn('%d képregény eltávolítva a könyvtárból', r.removed));
      endSelect();
      await load();
    } catch (e) { fail(e); }
  }
  function startSelect(firstId) {
    showPage('library');
    S.selecting = true;
    S.selected = new Set(firstId ? [firstId] : []);
    $('#page-library').classList.add('selecting');
    updateSelBar();
    renderLibrary();
  }
  function endSelect() {
    if (!S.selecting) return;
    S.selecting = false;
    S.selected.clear();
    $('#page-library').classList.remove('selecting');
    renderLibrary();
  }
  function toggleSel(id, el) {
    if (S.selected.has(id)) S.selected.delete(id); else S.selected.add(id);
    $$('.card-item[data-id="' + id + '"]').forEach(x => x.classList.toggle('sel', S.selected.has(id)));
    updateSelBar();
  }
  function updateSelBar() {
    $('#sel-count').textContent = tn('%d kijelölve', S.selected.size);
    $('#sel-remove').disabled = !S.selected.size;
  }
  $('#sel-cancel').onclick = endSelect;
  $('#sel-all').onclick = () => {
    const ids = (S.libList || []).map(c => c.id);
    const all = ids.every(id => S.selected.has(id));
    ids.forEach(id => { if (all) S.selected.delete(id); else S.selected.add(id); });
    $$('#lib-scroll .card-item').forEach(el => el.classList.toggle('sel', S.selected.has(Number(el.dataset.id))));
    updateSelBar();
  };
  $('#sel-remove').onclick = () => removeComics(Array.from(S.selected).map(id => S.byId.get(id)).filter(Boolean));
  /** Comics that are in the library more than once: each copy can be shown in its folder or put in the trash. */
  async function duplicatesDialog() {
    const d = dialog(t('Ismétlődő képregények'), '<div id="dup-body" class="dim" style="padding:12px 0">' + te('Keresés…') + '</div>', [{label: t('Bezárás'), primary: true}], {wide: true});
    let r;
    try { r = await api('duplicates'); } catch (e) { fail(e); d.close(); return; }
    const body = $('#dup-body', d.el);
    body.classList.remove('dim');
    if (!r.groups.length) { body.innerHTML = '<div class="dim">' + te('Nincs ismétlődő képregény a könyvtárban.') + '</div>'; return; }
    const mb = x => (x / 1048576).toFixed(1) + ' MB';
    body.innerHTML = '<div class="dim" style="margin-bottom:10px">' + esc(tn('%d képregény több példányban', r.groups.length) + ' · ' + tf('%s szabadítható fel', mb(r.waste))) + '</div>'
      + '<div class="dup-list">' + r.groups.map(g => '<div class="dup"><b>' + esc(g[0].title) + '</b> <span class="dim">' + esc(mb(g[0].size) + ' · ' + tn('%d példány', g.length)) + '</span>'
        + g.map(c => '<div class="dup-row" data-id="' + c.id + '"><span class="p">' + esc(c.path) + (c.finished || c.lastRead ? ' <span class="tag">' + (c.finished ? te('Befejezve') : te('Elkezdve')) + '</span>' : '') + '</span>'
          + '<button class="icon-btn" data-a="reveal" title="' + te('Megnyitás a fájlkezelőben') + '">' + icon('folder_open', 18) + '</button>'
          + '<button class="icon-btn" data-a="trash" title="' + (window.CRP_IOS ? te('Eltávolítás') : te('Áthelyezés a Lomtárba')) + '">' + icon('delete', 18) + '</button></div>').join('') + '</div>').join('') + '</div>';
    $$('.dup-row', body).forEach(row => {
      const id = Number(row.dataset.id);
      row.querySelector('[data-a=reveal]').onclick = () => api('reveal', {id}).catch(fail);
      row.querySelector('[data-a=trash]').onclick = async () => {
        if (row.parentElement.querySelectorAll('.dup-row:not(.gone)').length < 2) { toast(window.CRP_IOS ? t('Az utolsó példány a könyvtárban marad.') : t('Az utolsó példányt nem teszem a Lomtárba.')); return; }
        const path = row.querySelector('.p').firstChild.textContent;
        if (window.CRP_IOS) {
          const c = S.byId.get(id);
          if (c) { await removeComics([c]); if (!S.byId.has(id)) { row.classList.add('gone'); row.querySelectorAll('button').forEach(b => b.disabled = true); } }
          return;
        }
        if (!await confirmBox(t('Áthelyezés a Lomtárba'), tf('A „%s” fájl a Lomtárba kerül, és kikerül a könyvtárból. Onnan még visszaállíthatod.', path), t('Lomtárba'), true)) return;
        try { await api('trash', {id}); row.classList.add('gone'); row.querySelectorAll('button').forEach(b => b.disabled = true); toast(t('A Lomtárba került')); load(); }
        catch (e) { fail(e); }
      };
    });
  }
  async function restoreDialog() {
    let r;
    try { r = await api('removed'); } catch (e) { fail(e); return; }
    if (!r.items.length) { toast(t('Nincs eltávolított képregény')); return; }
    const d = dialog(t('Eltávolított képregények'), '<div class="dim" style="margin-bottom:8px">' + te('A kijelöltek a következő beolvasáskor visszakerülnek a könyvtárba.') + '</div>'
      + '<div class="check-list">' + r.items.map((it, i) => '<label title="' + esc(it.path) + '"><input type="checkbox" data-i="' + i + '">' + esc(it.title)
        + (it.exists ? '' : ' <span class="dim">(' + te('a fájl már nincs meg') + ')</span>') + '</label>').join('') + '</div>',
      [{label: t('Mégse')}, {label: t('Visszaállítás'), primary: true, action: () => {
        const paths = $$('input[type=checkbox]', d.el).filter(b => b.checked).map(b => r.items[Number(b.dataset.i)].path);
        if (!paths.length) return true;
        api('removed/restore', {paths}).then(() => { toast(tn('%d képregény visszakerül a könyvtárba', paths.length)); load(); }).catch(fail);
        return true;
      }}]);
  }

  // ------------------------------------------------------------------ library page
  const FILTERS = [['all', N_('Összes')], ['reading', N_('Folyamatban')], ['favorites', N_('Kedvencek')], ['unread', N_('Olvasatlan')], ['finished', N_('Befejezett')], ['queue', N_('Olvasási lista')]];
  function setupLibrary() {
    const fb = $('#lib-filters');
    fb.innerHTML = '';
    FILTERS.forEach(([k, n]) => {
      const b = document.createElement('button');
      b.className = 'chip' + (k === S.filter ? ' on' : '');
      b.textContent = t(n);
      b.addEventListener('click', () => {
        S.filter = k;
        putSetting('filter', k);
        $$('.chip', fb).forEach(x => x.classList.toggle('on', x === b));
        renderLibrary(true);
      });
      fb.appendChild(b);
    });
  }
  let searchTimer = null;
  $('#lib-search').addEventListener('input', () => {
    $('#lib-search-box').classList.toggle('filled', !!$('#lib-search').value);
    clearTimeout(searchTimer); searchTimer = setTimeout(() => renderLibrary(true), 150);
  });
  $('#lib-search-clear').addEventListener('click', e => { e.preventDefault(); $('#lib-search').value = ''; $('#lib-search-box').classList.remove('filled'); renderLibrary(true); });
  $('#lib-sort').addEventListener('change', () => { putSetting('sort', $('#lib-sort').value); renderLibrary(true); });
  $('#lib-folder').addEventListener('change', () => renderLibrary(true));
  listScroller($('#lib-scroll'));
  listScroller($('#coll-scroll'));
  window.addEventListener('resize', () => { nearEnd($('#lib-scroll')); nearEnd($('#coll-scroll')); });
  $('#lib-rescan').addEventListener('click', rescan);
  $('#lib-pick').addEventListener('click', () => suggest());

  /** Offers the first part of a random collection that has nothing read in it yet. */
  function suggest(skip) {
    const fresh = S.state.collections.map(k => ({k, ms: members(k)}))
      .filter(x => x.ms.length && x.ms.every(c => !c.finished && !isStarted(c)));
    const pool = fresh.length > 1 && skip ? fresh.filter(x => x.k.id !== skip) : fresh;
    if (!pool.length) { toast(t('Nincs olyan gyűjtemény, amelyből még semmit sem olvastál.'), 3500); return; }
    const {k, ms} = pool[Math.floor(Math.random() * pool.length)];
    const c = ms[0];
    const d = dialog(t('Mit olvassak?'), '<div class="suggest"><div class="sg-cover">' + coverTag(c) + '</div><div><b class="st">' + esc(c.title) + '</b>'
      + '<div class="dim">' + esc(tf('A(z) „%s” gyűjtemény első része', k.name)) + '</div><div class="dim">' + esc(tn('%d képregény', ms.length)) + '</div></div></div>',
      [{label: t('Mégse')}, {label: t('Másikat'), action: () => { setTimeout(() => suggest(k.id), 0); }},
        {label: t('Olvasás'), primary: true, action: () => openComic(c, ms)}]);
    const img = $('.suggest img', d.el);
    if (img && img.dataset.src) img.src = img.dataset.src;
  }
  $('#lib-add').addEventListener('click', e => menu([
    window.CRP_IOS ? null : {label: t('Mappa hozzáadása a könyvtárhoz…'), icon: 'folder', action: addFolder},
    {label: t('Fájlok megnyitása…'), icon: 'book', key: Keys.labels('a.open'), action: openFiles},
    'sep',
    {label: t('Képregények eltávolítása…'), icon: 'delete', action: () => startSelect()},
    S.state && S.state.removedCount ? {label: tf('Eltávolított képregények (%d)…', S.state.removedCount), icon: 'refresh', action: restoreDialog} : null,
  ], 0, 0, e.currentTarget));
  async function rescan() {
    try { await api('rescan', {}); $('#lib-scan').textContent = t('Beolvasás…'); pingSoon(100); } catch (e) { fail(e); }
  }
  function scanText(code) {
    if (!code) return '';
    if (code === 'scan') return t('Beolvasás…');
    if (code.startsWith('scan:')) return tf('Beolvasás: %s', code.slice(5));
    if (code.startsWith('added:')) return tn('%d új képregény', Number(code.slice(6)));
    if (code.startsWith('copy:')) return tn('Másolás az eszközre: még %d – addig ne zárd be az alkalmazást', Number(code.slice(5)));      // (iPhone / iPad)
    if (code === 'error') return t('Hiba a beolvasáskor');
    return code;
  }

  function sorter(key) {
    const byTitle = (a, b) => natural.compare(a.title, b.title) || a.path.localeCompare(b.path);
    switch (key) {
      case 'recent': return (a, b) => (b.lastRead - a.lastRead) || byTitle(a, b);
      case 'added': return (a, b) => (b.added - a.added) || byTitle(a, b);
      case 'progress': return (a, b) => ((b.finished ? 2 : progress(b)) - (a.finished ? 2 : progress(a))) || byTitle(a, b);
      case 'size': return (a, b) => (b.size - a.size) || byTitle(a, b);
      case 'rating': return (a, b) => ((b.rating || 0) - (a.rating || 0)) || byTitle(a, b);
      case 'folder': return (a, b) => a.root.localeCompare(b.root) || natural.compare(a.folder, b.folder) || byTitle(a, b);
      default: return byTitle;
    }
  }

  function renderLibrary(fresh) {
    const all = S.comics;
    $('#lib-count').textContent = all.length ? tn('%d képregény', all.length) : '';
    $('#lib-sort').value = setting('sort', 'title');
    const fsel = $('#lib-folder'), prev = fsel.value;
    const roots = S.state.folders.map(f => [f.path, f.name]);
    if (all.some(c => c.root === '')) roots.push(['', t('Külön megnyitott fájlok')]);
    fsel.innerHTML = '<option value="*">' + te('Minden mappa') + '</option>' + roots.map(r => '<option value="' + esc(r[0]) + '">' + esc(r[1]) + '</option>').join('');
    fsel.value = roots.some(r => r[0] === prev) ? prev : '*';
    fsel.style.display = roots.length > 1 ? '' : 'none';
    const root = fsel.value;
    const q = fold($('#lib-search').value.trim());
    let list;
    if (S.filter === 'queue') {
      list = S.state.queue.map(id => S.byId.get(id)).filter(Boolean);
    } else {
      list = all.filter(c => {
        switch (S.filter) {
          case 'reading': return isStarted(c);
          case 'unread': return !isStarted(c) && !c.finished;
          case 'finished': return c.finished;
          case 'favorites': return c.favorite;
          default: return true;
        }
      });
    }
    if (root !== '*') list = list.filter(c => c.root === root);
    if (q) list = list.filter(c => fold(c.title).includes(q) || fold(c.folder).includes(q) || fold(c.rootName).includes(q));
    const sk = setting('sort', 'title');
    if (S.filter !== 'queue') list.sort(sorter(sk));
    const box = $('#lib-scroll');
    const keep = fresh === true ? 0 : box.scrollTop, keepCount = resetList(box);
    S.libList = list;
    if (!list.length) {
      box.innerHTML = '<div class="empty" style="height:100%"><div class="box">' + icon('library')
        + (all.length ? '<h2>' + te('Nincs találat') + '</h2><div class="dim">' + (S.filter === 'queue'
          ? '</div>' + tipCard(te('Az olvasási lista üres. Jobb kattintás (vagy hosszú érintés) egy képregényen: „Hozzáadás az olvasási listához”.')) + '<div>'
            + (q ? '' : '<button class="btn primary" id="queue-add-empty">' + icon('library_add', 18) + te('Képregények hozzáadása') + '</button>')
          : te('Próbálj más keresést vagy szűrőt.')) + '</div>'
          : '<h2>' + te('Még üres a könyvtárad') + '</h2><div class="dim">' + te('Adj hozzá egy mappát, ahol a képregényeid vannak.') + '<br>'
            + te('CBZ, CBR, CB7, CBT, PDF, EPUB, MOBI és képmappák.') + '</div>'
            + '<button class="btn primary" id="empty-add">' + icon('folder', 18) + te('Mappa hozzáadása') + '</button>')
        + '</div></div>';
      const b = $('#empty-add', box);
      if (b) b.addEventListener('click', addFolder);
      const qa = $('#queue-add-empty', box);
      if (qa) qa.addEventListener('click', addToQueue);
      return;
    }
    const sections = [];
    if (S.filter === 'all' && !q && root === '*' && !S.selecting) {
      const reading = all.filter(isStarted).sort((a, b) => b.lastRead - a.lastRead).slice(0, 6);
      if (reading.length && reading.length < all.length) sections.push({title: t('Folytatás'), items: reading});
    }
    if (sk === 'folder' && S.filter !== 'queue') {
      const groups = new Map();
      list.forEach(c => {
        const name = folderLabel(c);
        if (!groups.has(name)) groups.set(name, []);
        groups.get(name).push(c);
      });
      groups.forEach((v, k) => sections.push({title: k, items: v}));
    } else {
      sections.push({title: sections.length ? t('Minden képregény') : null, items: list});
    }
    const queue = S.filter === 'queue';
    if (queue) {
      // the reading list: read it from the top, or add more comics without leaving it
      const bar = document.createElement('div');
      bar.className = 'queue-bar';
      bar.innerHTML = '<button class="btn primary">' + icon('play', 18) + te('Olvasás') + '</button>'
        + '<button class="btn">' + icon('library_add', 18) + te('Képregények hozzáadása') + '</button>'
        + '<span class="dim">' + esc(tn('%d képregény', list.length)) + '</span>';
      const [read, add] = bar.querySelectorAll('button');
      read.onclick = () => openComic(list.find(c => !c.finished) || list[0], list);
      add.onclick = addToQueue;
      box.appendChild(bar);
    }
    sliced(box, sections, c => comicCard(c, queue ? () => list : () => folderContext(c), queue ? [
      {label: t('Feljebb a listán'), icon: 'up', action: () => moveQueue(c, -1)},
      {label: t('Lejjebb a listán'), icon: 'down', action: () => moveQueue(c, 1)}] : null), fresh === true ? 0 : keepCount);
    box.scrollTop = keep;
    if (S.selecting) updateSelBar();
  }
  async function moveQueue(c, d) {
    try { await api('queue/move', {id: c.id, delta: d}); await load(); } catch (e) { fail(e); }
  }

  // ------------------------------------------------------------------ folder / file picker
  function placeName(n) {
    const map = {home: N_('Saját mappa'), documents: N_('Dokumentumok'), downloads: N_('Letöltések'), pictures: N_('Képek'), desktop: N_('Asztal'), root: N_('Gyökérmappa (/)')};
    if (map[n.kind]) return t(map[n.kind]);
    if (n.kind === 'drive') return tf('%s meghajtó', n.name);
    return n.name;
  }
  function picker(mode, opts) {
    opts = opts || {};
    const json = mode === 'json';
    return new Promise(res => {
      let cur = null, selected = new Set();
      const d = dialog(opts.title || (mode === 'folder' ? t('Mappa hozzáadása a könyvtárhoz') : t('Képregények megnyitása')),
        '<div class="fs-path"><button class="icon-btn" id="fs-up" title="' + te('Egy szinttel feljebb') + '">' + icon('up') + '</button><div class="crumb" id="fs-crumb"></div></div>'
        + '<div class="fs-cols"><div class="fs-places" id="fs-places"></div><div class="fs-list" id="fs-list"></div></div>',
        [{label: t('Mégse'), value: null},
          {label: opts.ok || (mode === 'folder' ? t('Ez a mappa') : t('Megnyitás')), primary: true, action: () => {
            if (mode === 'folder') res(cur);
            else if (json) { if (!selected.size) return false; res(Array.from(selected)[0]); }
            else res(selected.size ? Array.from(selected) : null);
          }}],
        {wide: true, onClose: v => { if (v === null) res(null); }});
      $('.dialog .body', d.el).style.display = 'flex';
      $('.dialog .body', d.el).style.flexDirection = 'column';
      async function go(path) {
        let r;
        try { r = await api('fs?path=' + encodeURIComponent(path || (mode === 'folder' || json ? '' : setting('last_dir', ''))) + (json ? '&ext=json' : '')); } catch (e) { fail(e); return; }
        cur = r.path;
        $('#fs-crumb', d.el).textContent = '‎' + r.path;
        $('#fs-up', d.el).disabled = !r.parent;
        $('#fs-up', d.el).onclick = () => r.parent && go(r.parent);
        $('#fs-places', d.el).innerHTML = r.places.map(p => '<div class="fs-item" data-p="' + esc(p.path) + '">' + icon('folder', 18) + '<span class="nm">' + esc(placeName(p)) + '</span></div>').join('');
        $$('#fs-places .fs-item', d.el).forEach(el => el.addEventListener('click', () => go(el.dataset.p)));
        const list = $('#fs-list', d.el);
        let html = r.dirs.map(x => '<div class="fs-item dir" data-p="' + esc(x.path) + '">' + icon('folder') + '<span class="nm">' + esc(x.name) + '</span></div>').join('');
        if (mode !== 'folder') {
          html += r.files.map(x => '<div class="fs-item file' + (selected.has(x.path) ? ' sel' : '') + '" data-p="' + esc(x.path) + '">' + icon(json ? 'download' : 'book') + '<span class="nm">' + esc(x.name)
            + '</span><span class="dim">' + (json ? Math.max(1, Math.round(x.size / 1024)) + ' KB' : (x.size / 1048576).toFixed(1) + ' MB') + '</span></div>').join('');
          if (!json && r.images >= 3) html = '<div class="fs-item imgdir" data-p="' + esc(r.path) + '">' + icon('collections') + '<span class="nm">' + esc(tn('Ez a mappa képregényként (%d kép)', r.images)) + '</span></div>' + html;
        } else if (r.files.length) {
          html = '<div class="dim" style="padding:8px 10px">' + esc(tn('%d képregény ebben a mappában', r.files.length)) + '</div>' + html;
        }
        if (!html) html = '<div class="dim" style="padding:12px">' + te('Üres mappa') + '</div>';
        list.innerHTML = html;
        list.scrollTop = 0;
        $$('.fs-item.dir', list).forEach(el => el.addEventListener('click', () => go(el.dataset.p)));
        $$('.fs-item.file, .fs-item.imgdir', list).forEach(el => el.addEventListener('click', () => {
          const p = el.dataset.p;
          if (json) { selected = new Set([p]); $$('.fs-item.file', list).forEach(x => x.classList.toggle('sel', x === el)); return; }
          if (selected.has(p)) selected.delete(p); else selected.add(p);
          el.classList.toggle('sel', selected.has(p));
        }));
        $$('.fs-item.file', list).forEach(el => el.addEventListener('dblclick', () => { selected = new Set([el.dataset.p]); d.close(); res(json ? el.dataset.p : [el.dataset.p]); }));
      }
      go('');
    });
  }
  async function addFolder() {
    if (window.CRP_IOS) return openFiles();
    const p = await picker('folder');
    if (!p) return;
    try { await api('folders/add', {path: p}); toast(t('Mappa hozzáadva – beolvasás…')); showPage('library'); await load(); pingSoon(50); } catch (e) { fail(e); }
  }
  async function openFiles() {
    if (window.CRP_IOS) {
      const picked = await window.CRP_IOS.pickFiles();
      if (!picked.length) return;
      toast(t('Beolvasás…'), 1500);
      pingSoon(200);
      try {
        const r = await window.CRP_IOS.add(picked);
        await load();
        r.failed.forEach(f => toast(errorText(f.error), 4500));
        r.copied.then(l => { l.forEach(f => toast(errorText(f.error), 4500)); if (l.length) load().catch(fail); });
        const first = S.byId.get(r.ids[0]);
        if (first && r.ids.length === 1) openComic(first, [first]);
      } catch (e) { fail(e); }
      return;
    }
    const files = await picker('files');
    if (!files || !files.length) return;
    try {
      const r = await api('addfiles', {paths: files});
      const parent = files[0].replace(/[\\/][^\\/]*$/, '');
      putSetting('last_dir', parent);
      await load();
      const first = S.byId.get(r.ids[0]);
      if (first) openComic(first, r.ids.map(i => S.byId.get(i)).filter(Boolean));
    } catch (e) { fail(e); }
  }

  // ------------------------------------------------------------------ collections page
  function members(k) {
    return k.items.map(id => S.byId.get(id)).filter(Boolean).sort((a, b) => natural.compare(a.title, b.title));
  }
  // The search box of the page: one element that moves into the head every time the head is built, so a search keeps
  // its text (and the cursor) while the page is redrawn. In the list it searches the collections, in a collection its comics.
  let collSearchBox = null, collTimer = 0;
  function collSearchEl() {
    if (collSearchBox) return collSearchBox;
    const box = collSearchBox = document.createElement('label');
    box.className = 'search';
    box.id = 'coll-search-box';
    box.innerHTML = icon('search', 18) + '<input id="coll-search" type="text" autocomplete="off" spellcheck="false">'
      + '<button class="icon-btn clear" id="coll-search-clear" type="button" style="width:26px;height:26px">' + icon('close', 16) + '</button>';
    const inp = $('input', box);
    const set = v => {
      if (S.openColl) S.inCollQ = v; else S.collQ = v;
      box.classList.toggle('filled', !!v);
      clearTimeout(collTimer);
      collTimer = setTimeout(() => renderCollections('search'), 120);
    };
    inp.addEventListener('input', () => set(inp.value));
    $('button', box).addEventListener('click', e => { e.preventDefault(); inp.value = ''; set(''); inp.focus(); });
    inp.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      e.stopPropagation(); // the first Esc only clears / leaves the search, it does not close the collection
      if (inp.value) { e.preventDefault(); inp.value = ''; set(''); } else inp.blur();
    });
    return box;
  }
  function placeCollSearch(head, placeholder, value, any) {
    const box = collSearchEl(), inp = $('input', box), had = document.activeElement === inp;
    const sp = $('.spacer', head);
    if (sp) sp.after(box); else head.appendChild(box);
    inp.placeholder = placeholder;
    inp.title = placeholder;
    $('button', box).title = t('Törlés');
    if (inp.value !== value) inp.value = value;
    box.classList.toggle('filled', !!value);
    box.style.display = any ? '' : 'none';
    if (had) { inp.focus({preventScroll: true}); const n = inp.value.length; try { inp.setSelectionRange(n, n); } catch (e) { /* not a text field in this browser */ } }
  }
  const noMatch = () => '<div class="empty" style="height:100%"><div class="box">' + icon('search', 48) + '<h2>' + te('Nincs találat') + '</h2><div class="dim">' + te('Próbálj más keresést.') + '</div></div></div>';
  function renderCollections(fresh) {
    let searching = fresh === 'search';
    if (searching && !$(S.openColl ? '#coll-sub' : '#coll-count')) searching = false; // the head of the other level is still there: build it
    const head = $('#coll-head'), box = $('#coll-scroll');
    const still = fresh === true || searching;
    const keep = still ? 0 : box.scrollTop, keepCount = still ? 0 : (box._made ? box._made() : 0);
    const colls = S.state.collections.slice().sort((a, b) => natural.compare(a.name, b.name));
    if (S.openColl !== S.inCollFor) { S.inCollFor = S.openColl; S.inCollQ = ''; } // a search inside one collection ends with it
    if (S.openColl) {
      const k = colls.find(x => x.id === S.openColl);
      if (!k) { S.openColl = null; return renderCollections(true); }
      const all = members(k), done = all.filter(c => c.finished).length;
      const q = fold(S.inCollQ.trim());
      const ms = q ? all.filter(c => fold(c.title).includes(q) || fold(c.folder).includes(q)) : all;
      const sub = (q ? ms.length + ' / ' : '') + tn('%d képregény', all.length) + ' · ' + tn('%d befejezve', done) + (k.auto ? ' · ' + t('automatikus') : '');
      if (searching) $('#coll-sub').textContent = sub;
      else {
        head.innerHTML = '<button class="icon-btn" id="coll-back" title="' + te('Vissza (Esc)') + '">' + icon('back') + '</button>'
          + '<div><h1>' + esc(k.name) + '</h1><div class="dim" id="coll-sub">' + esc(sub) + '</div>'
          + (k.missing ? '<div class="missing">⚠ ' + esc(tf('Hiányzó részek: %s', k.missing)) + '</div>' : '') + '</div>'
          + '<div class="spacer"></div><button class="btn" id="coll-add">' + icon('library_add', 18) + te('Képregények hozzáadása') + '</button>'
          + '<button class="icon-btn" id="coll-rename" title="' + te('Átnevezés') + '">' + icon('edit') + '</button>'
          + '<button class="icon-btn" id="coll-delete" title="' + te('Gyűjtemény törlése') + '">' + icon('delete') + '</button>'
          + '<button class="btn primary" id="coll-read">' + icon('play', 18) + te('Olvasás') + '</button>';
        placeCollSearch(head, t('Keresés cím vagy mappa szerint'), S.inCollQ, all.length > 0);
        $('#coll-back').onclick = () => { S.openColl = null; renderCollections(true); };
        $('#coll-add').onclick = () => addToCollection(k);
        $('#coll-rename').onclick = async () => {
          const n = await ask(t('Átnevezés'), t('Új név:'), k.name);
          if (n && n.trim()) { await api('collections/rename', {id: k.id, name: n.trim()}).catch(fail); await load(); }
        };
        $('#coll-delete').onclick = async () => {
          if (await confirmBox(t('Gyűjtemény törlése'), tf('Törlöd a(z) „%s” gyűjteményt? A képregények a könyvtárban maradnak.', k.name) + (k.auto ? '\n' + t('Ez az automatikus gyűjtemény nem jön létre újra.') : ''), t('Törlés'), true)) {
            await api('collections/delete', {id: k.id}).catch(fail); S.openColl = null; await load();
          }
        };
        $('#coll-read').onclick = () => {
          const next = all.filter(isStarted).sort((a, b) => b.lastRead - a.lastRead)[0] || all.find(c => !c.finished) || all[0];
          if (next) openComic(next, all);
        };
      }
      resetList(box);
      if (!all.length) {
        box.innerHTML = '<div class="empty"><div class="box">' + icon('collections', 48) + '<div class="dim" style="white-space:pre-line">'
          + te('Ez a gyűjtemény üres.\n\nA + gombbal a könyvtárból adhatsz hozzá képregényeket.') + '</div>'
          + '<button class="btn primary" id="coll-add2">' + icon('library_add', 18) + te('Képregények hozzáadása') + '</button></div></div>';
        $('#coll-add2').onclick = () => addToCollection(k);
        $('#coll-read').style.display = 'none';
        return;
      }
      if (!ms.length) { box.innerHTML = noMatch(); return; }
      sliced(box, [{items: ms}], c => comicCard(c, () => ms, [{label: t('Kivétel ebből a gyűjteményből'), icon: 'remove_circle', action: async () => {
        await api('collections/set', {id: k.id, comic: c.id, in: false}).catch(fail); await load();
      }}]), keepCount);
      box.scrollTop = keep;
      return;
    }
    // a collection is found by its name or by the title of a comic in it
    const q = fold(S.collQ.trim());
    const shown = q ? colls.filter(k => fold(k.name).includes(q) || k.items.some(id => { const c = S.byId.get(id); return c && fold(c.title).includes(q); })) : colls;
    const count = colls.length ? (q ? shown.length + ' / ' : '') + tn('%d gyűjtemény', colls.length) : '';
    if (searching) $('#coll-count').textContent = count;
    else {
      head.innerHTML = '<h1>' + te('Gyűjtemények') + '</h1><span class="count" id="coll-count">' + esc(count) + '</span><div class="spacer"></div>'
        + '<button class="btn primary" id="coll-new">' + icon('add', 18) + te('Új gyűjtemény') + '</button>';
      placeCollSearch(head, t('Keresés a gyűjtemények között…'), S.collQ, colls.length > 0);
      $('#coll-new').onclick = async () => {
        const n = await ask(t('Új gyűjtemény'), t('Az új gyűjtemény neve:'), '');
        if (n && n.trim()) { await api('collections/create', {name: n.trim()}).catch(fail); await load(); }
      };
    }
    resetList(box);
    if (colls.length && !shown.length) { box.innerHTML = noMatch(); return; }
    if (!colls.length) {
      box.innerHTML = tipCard(te('Itt jelennek meg a gyűjteményeid. Ha több hasonló nevű képregényed van (pl. „Batman Court of Owls 1” és „2”), automatikusan gyűjtemény készül belőlük.')
        + '<br>' + te('Saját gyűjteményhez: jobb kattintás (vagy hosszú érintés) egy képregényen → Gyűjtemények…'));
      fillIcons(box);
      return;
    }
    sliced(box, [{items: shown, cls: 'coll-grid'}], k => {
      const ms = members(k), done = ms.filter(c => c.finished).length;
      const el = document.createElement('div');
      el.className = 'coll';
      const n = Math.min(3, ms.length);
      let covers = '';
      for (let i = n - 1; i >= 0; i--) {
        const ang = n === 1 ? 0 : (i - (n - 1) / 2) * 9, dx = (i - (n - 1) / 2) * 28;
        covers += coverTag(ms[i], ' style="transform:translateX(' + dx + '%) rotate(' + ang + 'deg)"');
      }
      el.innerHTML = '<div class="stack">' + covers + (done ? '<div class="prog"><i style="width:' + Math.round(done * 100 / ms.length) + '%"></i></div>' : '') + '</div>'
        + (k.missingCount ? '<span class="miss" title="' + esc(tf('Hiányzó részek: %s', k.missing)) + '">⚠ ' + esc(tn('%d hiányzik', k.missingCount)) + '</span>' : '')
        + '<div class="t">' + esc(k.name) + '</div><div class="s">' + esc(tn('%d képregény', ms.length) + (done ? ' · ' + tn('%d kész', done) : '') + (k.auto ? ' · ' + t('automatikus') : '')) + '</div>';
      el.addEventListener('click', () => { if (el.dataset.longpress) { delete el.dataset.longpress; return; } S.openColl = k.id; renderCollections(true); });
      onContext(el, (x, y) => menu([
        {head: k.name, sub: tn('%d képregény', ms.length) + (k.auto ? ' · ' + t('automatikus') : ''), headIcon: 'collections'},
        {label: t('Megnyitás'), icon: 'open', primary: true, action: () => { S.openColl = k.id; renderCollections(true); }},
        'sep',
        {label: t('Képregények hozzáadása…'), icon: 'library_add', action: () => addToCollection(k)},
        {label: t('Átnevezés'), icon: 'edit', action: async () => { const nn = await ask(t('Átnevezés'), t('Új név:'), k.name); if (nn && nn.trim()) { await api('collections/rename', {id: k.id, name: nn.trim()}).catch(fail); await load(); } }},
        'sep',
        {label: t('Gyűjtemény törlése'), icon: 'delete_outline', danger: true, action: async () => { if (await confirmBox(t('Gyűjtemény törlése'), tf('Törlöd a(z) „%s” gyűjteményt? A képregények a könyvtárban maradnak.', k.name), t('Törlés'), true)) { await api('collections/delete', {id: k.id}).catch(fail); await load(); } }},
      ], x, y));
      return el;
    }, keepCount);
    box.scrollTop = keep;
  }

  /** Adds comics of the library to a collection: picked with search, covers and tick boxes. */
  function addToCollection(k) {
    pickComics({sub: k.name, exclude: new Set(k.items), allIn: t('A könyvtár összes képregénye már ebben a gyűjteményben van'),
      add: ids => api('collections/set', {id: k.id, comics: ids, in: true})});
  }
  /** Adds comics to the end of the reading list (from the reading list itself). */
  function addToQueue() {
    pickComics({sub: t('Olvasási lista'), exclude: new Set(S.state.queue), allIn: t('A könyvtár összes képregénye már az olvasási listán van'),
      add: ids => api('queue/add', {ids})});
  }
  /** The picker behind both: comics of the library that are not in opt.exclude; opt.add(ids) saves the choice. */
  function pickComics(opt) {
    const rest = S.comics.filter(c => !opt.exclude.has(c.id)).sort((a, b) => natural.compare(a.title, b.title));
    if (!rest.length) { toast(S.comics.length ? opt.allIn : t('A könyvtár üres')); return; }
    const chosen = new Set();
    let shown = rest;
    const d = dialog(t('Képregények hozzáadása'), '<div class="dim" style="margin:-6px 0 10px">' + esc(opt.sub) + '</div>'
      + '<label class="search" style="max-width:none;margin-bottom:10px">' + icon('search', 18) + '<input type="text" id="pick-q" placeholder="' + te('Keresés cím vagy mappa szerint') + '" autocomplete="off" spellcheck="false"></label>'
      + '<div class="pick-list" id="pick-list"></div>',
      [{label: t('Mind kijelölése'), value: null, action: () => {
        const all = shown.length && shown.every(c => chosen.has(c.id));
        shown.forEach(c => { if (all) chosen.delete(c.id); else chosen.add(c.id); });
        draw(true);
        return false;
      }}, {label: t('Mégse')}, {label: t('Hozzáadás'), primary: true, action: () => {
        if (!chosen.size) { toast(t('Jelölj ki legalább egy képregényt')); return false; }
        const ids = Array.from(chosen);
        opt.add(ids).then(() => { toast(tn('%d képregény hozzáadva', ids.length)); return load(); }).catch(fail);
        return true;
      }}], {wide: true});
    $('.body', d.el).classList.add('col');
    const list = $('#pick-list', d.el), q = $('#pick-q', d.el);
    const btns = $$('.actions .btn', d.el);
    btns[0].classList.add('left');
    function row(c) {
      const el = document.createElement('div');
      el.className = 'pick' + (chosen.has(c.id) ? ' on' : '');
      el.dataset.id = c.id;
      el.innerHTML = coverTag(c) + '<div class="pt"><b>' + esc(c.title) + '</b><span class="dim">'
        + esc(folderLabel(c) + ' · ' + status(c)) + '</span></div><span class="ck">' + icon('check', 16) + '</span>';
      const img = el.firstChild;
      img.addEventListener('error', () => { img.style.visibility = 'hidden'; });
      return el;
    }
    // keepPlace: after "select all" the list stays where it was; a new search starts at the top
    function draw(keepPlace) {
      const top = list.scrollTop, count = resetList(list);
      if (!shown.length) list.innerHTML = '<div class="dim" style="padding:30px;text-align:center">' + te('Nincs találat') + '</div>';
      else sliced(list, [{items: shown, cls: 'pick-rows'}], row, keepPlace ? count : 0);
      if (keepPlace) list.scrollTop = top;
      labels();
    }
    function labels() {
      const all = shown.length && shown.every(c => chosen.has(c.id));
      btns[0].textContent = all ? t('Kijelölés megszüntetése') : t('Mind kijelölése');
      btns[2].textContent = chosen.size ? t('Hozzáadás') + ' (' + chosen.size + ')' : t('Hozzáadás');
    }
    list.addEventListener('click', e => {
      const row = e.target.closest('.pick');
      if (!row) return;
      const id = Number(row.dataset.id);
      if (chosen.has(id)) chosen.delete(id); else chosen.add(id);
      row.classList.toggle('on', chosen.has(id));
      labels();
    });
    q.addEventListener('input', () => {
      const n = q.value.trim().toLocaleLowerCase();
      shown = !n ? rest : rest.filter(c => c.title.toLocaleLowerCase().includes(n) || folderLabel(c).toLocaleLowerCase().includes(n));
      draw();
    });
    listScroller(list);
    draw();
  }

  /** Sideways swipe (touch or pen) closes the open collection; the page follows the finger. */
  (function swipeBack() {
    const page = $('#page-collections');
    let s = null;
    const reset = (anim) => {
      page.style.transition = anim ? 'transform .18s ease-out, opacity .18s ease-out' : '';
      page.style.transform = '';
      page.style.opacity = '';
      if (anim) setTimeout(() => { page.style.transition = ''; }, 200);
    };
    page.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' || !S.openColl || !settingBool('swipe_back', true) || $('.backdrop') || openMenuEl) { s = null; return; }
      s = {id: e.pointerId, x: e.clientX, y: e.clientY, drag: false, samples: [[performance.now(), e.clientX]]};
    });
    page.addEventListener('pointermove', e => {
      if (!s || e.pointerId !== s.id) return;
      const dx = e.clientX - s.x, dy = e.clientY - s.y;
      if (!s.drag) {
        if (Math.abs(dy) > 12 && Math.abs(dy) >= Math.abs(dx)) { s = null; return; }
        if (Math.abs(dx) < 26 || Math.abs(dx) < Math.abs(dy) * 2) return;
        s.drag = true;
        s.x += Math.sign(dx) * 26;
        try { page.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
      }
      const off = e.clientX - s.x;
      s.samples.push([performance.now(), e.clientX]);
      if (s.samples.length > 8) s.samples.shift();
      page.style.transform = 'translateX(' + off + 'px)';
      page.style.opacity = String(1 - Math.min(0.45, Math.abs(off) / innerWidth * 0.7));
    });
    const end = (e, cancel) => {
      if (!s || e.pointerId !== s.id) return;
      const st = s;
      s = null;
      if (!st.drag) return;
      const off = e.clientX - st.x, a = st.samples[0], b = st.samples[st.samples.length - 1];
      const v = (b[1] - a[1]) / Math.max(1, b[0] - a[0]);
      if (!cancel && (Math.abs(off) > innerWidth * 0.3 || (Math.abs(v) > 0.5 && Math.sign(v) === Math.sign(off)))) {
        page.style.transition = 'transform .16s ease-in, opacity .16s ease-in';
        page.style.transform = 'translateX(' + (off > 0 ? innerWidth : -innerWidth) + 'px)';
        page.style.opacity = '0.2';
        setTimeout(() => { S.openColl = null; renderCollections(true); reset(false); page.style.transition = ''; }, 170);
      } else reset(true);
      // a swipe must not also open the comic under the finger
      const stop = ev => { ev.stopPropagation(); ev.preventDefault(); };
      page.addEventListener('click', stop, {capture: true, once: true});
      setTimeout(() => page.removeEventListener('click', stop, {capture: true}), 350);
    };
    page.addEventListener('pointerup', e => end(e, false));
    page.addEventListener('pointercancel', e => end(e, true));
  })();

  // ------------------------------------------------------------------ user guide
  const TOUR = [
    ['sparkle', N_('Üdv a Comic Reader Pro-ban!'), N_('Pár lépésben megmutatjuk a legfontosabbakat. Bármikor kihagyhatod, és később a Beállítások → Használati útmutató alatt újra megnézheted.')],
    ['folder_add', N_('Képregények hozzáadása'), N_('Kattints a Hozzáadás gombra, és válaszd ki a mappát, ahol a képregényeid vannak. Az alkalmazás csak olvassa a fájlokat, sosem módosítja vagy törli őket.')],
    ['read', N_('Olvasás'), N_('Lapozz a nyilakkal, a ← → billentyűkkel, kattintással vagy húzással. Ctrl + görgővel vagy két ujjal nagyíthatsz; a billentyűk teljes listája a Beállításokban van.')],
    ['touch', N_('Jobb kattintás'), N_('Kattints jobb gombbal (vagy érints hosszan) egy képregényre: gyűjteménybe teheted, kedvencnek jelölheted vagy eltávolíthatod a könyvtárból.')],
    ['collections', N_('Gyűjtemények'), N_('Rendezd sorozatokba a képregényeidet. A hasonló nevű részekből magától is lesz gyűjtemény, a gyűjteményben pedig a + gombbal adhatsz hozzá továbbiakat.')],
    ['swipe', N_('Visszalépés húzással'), N_('Gyűjteményből és a képregény első oldaláról oldalra húzva visszaléphetsz. Ha zavar, a Beállításokban kikapcsolhatod.')],
    ['lock', N_('Biztonságban'), N_('Az alkalmazás nem csatlakozik az internethez, minden nálad marad. A Beállításokban PIN-kóddal le is zárhatod.')],
  ];
  function showTour() {
    if ($('.backdrop.tour-bd')) return;
    let i = 0;
    const d = dialog(null, '<div class="tour"><button class="link skip" id="tour-skip">' + te('Kihagyás') + '</button><div class="tcard" id="tour-card"></div>'
      + '<div class="tbar"><button class="link" id="tour-back">' + te('Vissza') + '</button><div class="tdots" id="tour-dots">' + TOUR.map(() => '<i></i>').join('')
      + '</div><button class="btn primary" id="tour-next"></button></div></div>', [], {onClose: () => { putSetting('help_seen', true).catch(() => {}); document.removeEventListener('keydown', key, true); }});
    d.el.classList.add('tour-bd');
    const card = $('#tour-card', d.el), next = $('#tour-next', d.el), back = $('#tour-back', d.el);
    function draw(dir) {
      const p = TOUR[i];
      card.innerHTML = '<div class="ti">' + icon(p[0], 44) + '</div><h2>' + te(p[1]) + '</h2><p>' + te(p[2]) + '</p>';
      if (dir) { card.classList.remove('in-l', 'in-r'); void card.offsetWidth; card.classList.add(dir > 0 ? 'in-r' : 'in-l'); }
      next.textContent = i === TOUR.length - 1 ? t('Kezdjük!') : t('Tovább');
      back.style.visibility = i === 0 ? 'hidden' : '';
      $$('#tour-dots i', d.el).forEach((dot, k) => dot.classList.toggle('on', k === i));
    }
    const go = n => { if (n < 0 || n >= TOUR.length || n === i) return; const dir = n > i ? 1 : -1; i = n; draw(dir); };
    next.onclick = () => { if (i === TOUR.length - 1) d.close(); else go(i + 1); };
    back.onclick = () => go(i - 1);
    $('#tour-skip', d.el).onclick = () => d.close();
    const key = e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); go(i + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); go(i - 1); }
      else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); next.click(); }
    };
    document.addEventListener('keydown', key, true);
    let sx = null;
    card.addEventListener('pointerdown', e => { sx = e.clientX; });
    card.addEventListener('pointerup', e => {
      if (sx === null) return;
      const dx = e.clientX - sx;
      sx = null;
      if (Math.abs(dx) > 50) go(dx < 0 ? i + 1 : i - 1);
    });
    draw(0);
    next.focus();
  }

  // ------------------------------------------------------------------ first start: language
  function chooseLanguageFirst() {
    let pick = 'en';
    const d = dialog('Language · Nyelv', '<div class="lang-list">' + I18N.LANGS.map(l => '<button class="chip' + (l[0] === pick ? ' on' : '') + '" data-l="' + l[0] + '">'
      + esc(l[1]) + '</button>').join('') + '</div>', [{label: 'OK', primary: true, action: () => {
        putSetting('language', pick).then(() => changeLanguage(pick)).then(() => setTimeout(showTour, 250)).catch(fail);
      }}], {onClose: v => { if (v === null) putSetting('language', 'en').then(() => changeLanguage('en')).then(() => setTimeout(showTour, 250)).catch(fail); }});
    $$('.lang-list .chip', d.el).forEach(b => b.onclick = () => {
      pick = b.dataset.l;
      $$('.lang-list .chip', d.el).forEach(x => x.classList.toggle('on', x === b));
    });
  }

  // a comic starburst: 14 spikes, slightly uneven like a hand-drawn one
  const BURST = (() => {
    const p = [];
    for (let i = 0; i < 28; i++) {
      const a = Math.PI * i / 14 - Math.PI / 2, r = i % 2 ? 30 + (i * 7 % 5) : 49 - (i * 5 % 4);
      p.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (50 + r * Math.sin(a)).toFixed(1));
    }
    return p.join(' ');
  })();
  function burst(fill, cls, inner, style) {
    return '<span class="qz-burst ' + (cls || '') + '"' + (style ? ' style="' + style + '"' : '') + '><svg viewBox="0 0 100 100" aria-hidden="true"><polygon class="sh" points="' + BURST
      + '" transform="translate(5 5)"/><polygon points="' + BURST + '" style="fill:' + fill + '"/></svg><b>' + inner + '</b></span>';
  }
  // ------------------------------------------------------------------ comic quiz
  const Q = {run: null, total: 0, swaps: 0, swapAt: 0, streak: 0, bestBefore: 0, cur: null, picked: new Set(), answered: false, inRun: false, timer: null};
  const quizFast = () => settingBool('quiz_fast', true);
  const Levels = {quizBonus: n => n > 25 ? 4 : n > 20 ? 3 : n > 15 ? 2 : n > 10 ? 1 : 0}; // as util/Levels.java
  const quizAnim = () => !quizFast();
  const quizBest = () => Number(setting('quiz_best', 0)) || 0;
  // question topics (Settings): null = all
  const QUIZ_TOPICS = [['marvel', 'Marvel'], ['dc', 'DC'], ['manga', N_('Manga')], ['europe', N_('Európai képregények')], ['other', N_('Egyéb (Disney, újságcsíkok, általános)')]];
  const quizTopics = () => {
    const v = String(setting('quiz_topics', '') || '').split(',').filter(x => QUIZ_TOPICS.some(y => y[0] === x));
    return v.length ? v : QUIZ_TOPICS.map(x => x[0]);
  };
  function quizHead() {
    $('#quiz-count').textContent = tf('Rekord: %d', quizBest()) + (Q.total ? '  ·  ' + tn('%d kérdés', Q.total) : '');
  }
  function quizSwap(html) {
    const box = $('#quiz-scroll');
    box.innerHTML = '<div class="quiz' + (quizAnim() ? ' anim' : '') + '">' + html + '</div>';
    fillIcons(box);
    box.scrollTop = 0;
    return box.firstElementChild;
  }
  function renderQuiz() {
    quizHead();
    if (Q.inRun || D.on || (W.on && !W.done)) return;            // the game goes on where it was left
    quizStart();
  }
  // the three games of the quiz tab
  const D = {on: false, qs: [], i: 0, score: 0, day: '', wrong: [], answered: false};
  const W = {on: false, d: null, g: [], solved: new Set(), done: false, won: false, bestBefore: 0, sent: false};
  const quizLang = () => I18N.lang === 'hu' ? 'hu' : 'en';
  // "‹ Kvízmenü": back to the quiz menu from every game (also the M and Esc keys); a game with progress asks first
  const quizMenuBtn = () => '<button class="qz-menu" id="qz-menu" title="' + te('Vissza a kvízmenübe') + ' (M, Esc)">‹ ' + te('Kvízmenü') + '</button>';
  async function quizLeave() {
    clearTimeout(Q.timer);
    let msg = null;
    if (Q.inRun && Q.streak > 0) msg = tf('A játék itt véget ér. Pontszámod: %d.', Q.streak);
    else if (D.on && D.i > 0) msg = t('A napi kihívás eredménye csak a végén számít be. Ha most kilépsz, később újrakezdheted.');
    else if (W.on && !W.done && W.g.length > 0) msg = t('A játék itt véget ér, a szereplőt nem találtad ki.');
    if (msg && !await confirmBox(t('Kilépsz a kvízmenübe?'), msg, t('Kilépés'), false)) {
      // stay: a pending move to the next question must still happen
      if (D.on && D.answered) Q.timer = setTimeout(() => { if (++D.i < D.qs.length) dailyAsk(); else dailyDone(); }, 600);
      else if (Q.inRun && Q.answered) Q.timer = setTimeout(() => { if (Q.lastOk) quizAsk(); else quizOver(); }, 600);
      return;
    }
    // what was played still counts: the level bonus and the games played, the characters found
    if (Q.inRun && Q.streak > 0) {
      Q.inRun = false;
      if (Levels.quizBonus(Q.streak)) api('level/quiz', {score: Q.streak}).then(checkLevel).catch(() => {});
      api('quiz/game/done', {}).then(checkBadges).catch(() => {});
    } else if (W.on && !W.done && W.g.length > 0) {
      W.on = false;
      api('quiz/who/done', {level: 1, score: 0, found: 0, first: 0, characters: 1}).then(checkBadges).catch(() => {});
    }
    quizStart();
  }
  const bindQuizMenu = el => { const b = $('#qz-menu', el); if (b) b.onclick = quizLeave; };
  async function quizStart() {
    clearTimeout(Q.timer);
    Q.inRun = false; D.on = false; W.on = false;
    const fast = quizFast();
    const card = (id, emoji, title, desc, tag) => '<button class="qz-mode' + (emoji ? '' : ' plain') + '" data-mode="' + id + '">' + (emoji ? '<span class="em">' + emoji + '</span>' : '') + '<span class="mb"><span class="mt">' + esc(title)
      + '</span><span class="md">' + esc(desc) + '</span><span class="qz-tag">' + esc(tag) + '</span></span></button>';
    const el = quizSwap('<div class="qz-start"><div class="qz-hero">' + burst('var(--accent)', 'big', icon('quiz')) + '</div>'
      + '<h2 class="qz-logo">' + te('Képregény-kvíz') + '</h2>'
      + '<div class="qz-modes">'
      + card('classic', '🏆', t('Klasszikus'), t('Hány képregényes kérdésre tudsz egymás után jól válaszolni? Minden kérdéshez 4 válasz tartozik, ebből 1 a jó. Egy rossz válasz, és kezdheted elölről!'), '🏆 ' + tf('Rekord: %d', quizBest()))
      + card('daily', '📅', t('Napi kihívás'), t('Minden nap 10 új kérdés, mindenkinek ugyanaz. Naponta egyszer játszható.'), '…')
      + card('who', '', t('Ki vagyok én?'), t('Találd ki a titkos szereplőt a 100 közül: minden tippnél látod, miben egyezik a keresettel.'), '…')
      + '</div><div class="qz-row"><button class="qz-toggle' + (fast ? ' on' : '') + '" id="qz-fast" role="switch" aria-checked="' + fast + '"><i></i>⚡ ' + te('Gyors mód (animációk nélkül)') + '</button></div>'
      + '<div class="dim qz-keys">' + te('Billentyűk: 1 – klasszikus, 2 – napi kihívás, 3 – Ki vagyok én?') + '</div></div>');
    $$('.qz-mode', el).forEach(b => b.onclick = () => quizMode(b.dataset.mode));
    $('#qz-fast', el).onclick = async () => { await putSetting('quiz_fast', !quizFast()); quizStart(); };
    try {
      const st = await api('quiz/stats');
      const dt = $('.qz-mode[data-mode=daily] .qz-tag', el), wt = $('.qz-mode[data-mode=who] .qz-tag', el);
      if (dt) dt.textContent = st.daily.today != null ? '✅ ' + tf('Ma: %1$d / %2$d', st.daily.today, st.count)
        : st.daily.streak ? '🔥 ' + tn('%d napos sorozat', st.daily.streak) : '🆕 ' + t('Ma még nem játszottál');
      if (wt) wt.textContent = '🏆 ' + tf('Rekord: %d', st.who[0]);
    } catch (e) { /* the tags just stay empty */ }
  }
  function quizMode(m) {
    if (m === 'classic') quizNew();
    else if (m === 'daily') dailyStart();
    else whoSetup();
  }
  function quizOptions(q, letters) {
    return q.options.map((o, i) => '<button class="qz-opt" data-i="' + i + '"><span class="k">' + letters[i] + '</span><span class="tx">' + esc(o) + '</span></button>').join('');
  }
  // the chosen answer: right ones green, a wrong choice red, the rest dimmed
  function quizMark(right, picked) {
    $$('#quiz-scroll .qz-opt').forEach(b => {
      const i = Number(b.dataset.i);
      b.classList.remove('picked');
      b.classList.add(right.has(i) ? 'right' : picked.has(i) ? 'wrong' : 'off');
      const k = b.querySelector('.k');
      if (k) k.textContent = right.has(i) ? '✓' : picked.has(i) ? '✕' : k.textContent;
      if (right.has(i)) b.hidden = false; // the right name shows even if the filter had hidden it
    });
  }

  // ------------------------------------------------------------------ the daily challenge
  async function dailyStart() {
    let r;
    try { r = await api('quiz/daily', {lang: quizLang()}); } catch (e) { fail(e); return; }
    if (r.today != null) { dailyResult(r, false); return; }
    Object.assign(D, {on: true, qs: r.questions, i: 0, score: 0, day: r.day, wrong: [], answered: false});
    dailyAsk();
  }
  function dailyAsk() {
    const q = D.qs[D.i];
    D.answered = false;
    const lv = Math.max(1, Math.min(4, q.level)) - 1;
    const levels = [N_('Könnyű'), N_('Közepes'), N_('Nehéz'), N_('Nagyon nehéz')];
    const el = quizSwap(quizMenuBtn() + '<div class="qz-top">' + burst('var(--sun)', 'streak small-t', (D.i + 1) + '/' + D.qs.length)
      + '<span class="spacer"></span><span class="qz-tag">📅 ' + te('Napi kihívás') + '</span><span class="qz-tag">✅ ' + D.score + '</span><span class="qz-level l' + lv + '">' + te(levels[lv]) + '</span></div>'
      + '<div class="qz-q"><i class="ht"></i><span>' + esc(q.text) + '</span></div>'
      + '<div class="qz-opts">' + quizOptions(q, 'ABCD') + '</div>');
    bindQuizMenu(el);
    $$('.qz-opt', el).forEach(b => b.onclick = () => dailyPick(Number(b.dataset.i)));
  }
  function dailyPick(i) {
    if (D.answered || !D.on) return;
    D.answered = true;
    const q = D.qs[D.i], ok = q.right.includes(i);
    quizMark(new Set(q.right), new Set([i]));
    if (ok) D.score++; else D.wrong.push(q);
    const anim = quizAnim();
    if (anim) quizPowAt(ok, $$('#quiz-scroll .qz-opt').find(b => Number(b.dataset.i) === i));
    Q.timer = setTimeout(() => { if (++D.i < D.qs.length) dailyAsk(); else dailyDone(); }, ok ? (anim ? 650 : 300) : (anim ? 1400 : 1100));
  }
  async function dailyDone() {
    D.on = false;
    let st = null;
    try { st = await api('quiz/daily/done', {day: D.day, score: D.score}); } catch (e) { /* shown without the totals */ }
    dailyResult(Object.assign({today: D.score, count: D.qs.length}, st || {}), true);
    checkBadges();
  }
  function dailyResult(st, now) {
    const n = st.count || 10, score = st.today;
    const tags = (st.streak ? '<span class="qz-tag">🔥 ' + esc(tn('%d napos sorozat', st.streak)) + '</span>' : '')
      + '<span class="qz-tag">🏆 ' + esc(tf('Legjobb: %1$d / %2$d', st.best || score, n)) + '</span>'
      + (st.perfect ? '<span class="qz-tag">🎯 ' + esc(tn('%d hibátlan nap', st.perfect)) + '</span>' : '');
    const missed = now && D.wrong.length ? '<div class="qz-cap ans"><p><b>' + te('Ezeket érdemes megjegyezni:') + '</b></p>' + D.wrong.map(q =>
      '<p>' + esc(q.text) + ' <b>→ ' + esc(q.right.map(i => q.options[i]).join(', ')) + '</b></p>').join('') + '</div>' : '';
    const el = quizSwap('<div class="qz-start"><div class="qz-hero">' + burst(score >= n ? 'var(--ok)' : 'var(--sun)', 'big', '📅') + '</div>'
      + '<h2 class="qz-logo">' + te('Napi kihívás') + '</h2>'
      + '<div class="qz-score">' + burst('var(--sun)', 'score small-t', score + '/' + n) + '<div class="lbl">'
      + (now ? te('jó válasz a mai kihívásban') : te('Ma már játszottál. Holnap új kérdések jönnek!')) + '</div></div>'
      + (now && score >= n ? '<div class="qz-ribbon">' + te('Hibátlan! 🎉') + '</div>' : '')
      + '<div class="qz-row">' + tags + '</div>' + missed
      + '<button class="qz-go back" id="qz-back"><span class="pl">' + icon('back') + '</span><span class="tx">' + te('Vissza') + '</span></button></div>');
    $('#qz-back', el).onclick = quizStart;
  }

  // ------------------------------------------------------------------ "Who am I?"
  // guess the hidden character out of 100: every guess shows which of its traits match (green), match partly (yellow) or not (red)
  function whoSetup() {
    const el = quizSwap('<div class="qz-start"><div class="qz-hero">' + burst('var(--accent)', 'big', '🕵️') + '</div>'
      + '<h2 class="qz-logo">' + te('Ki vagyok én?') + '</h2>'
      + '<div class="qz-cap"><p>' + te('Egy titkos szereplőt kell kitalálnod a 100 közül. Tippelj egy szereplőre: megmutatom, miben egyezik a keresettel (zöld), miben nem (piros).') + '</p>'
      + '<p class="sub">' + te('Ami már kiderült, az felül is látszik. Minél kevesebb tipp kell, annál több a pont.') + '</p></div>'
      + '<button class="qz-go" id="who-go"><span class="tx">' + te('Kezdés') + '</span></button>'
      + '<button class="qz-go back" id="who-back"><span class="tx">' + te('Vissza') + '</span></button></div>');
    $('#who-go', el).onclick = whoNew;
    $('#who-back', el).onclick = quizStart;
  }
  async function whoNew() {
    let r;
    try { r = await api('quiz/who2', {lang: quizLang()}); } catch (e) { fail(e); return; }
    Object.assign(W, {on: true, d: r, g: [], solved: new Set(), excl: r.attrs.map(() => new Set()), lo: -1, hi: 9999, done: false, won: false, bestBefore: r.best || 0, sent: false});
    whoAsk();
  }
  // what a guess tells about the hidden character: a match fixes the trait; a miss excludes that value (and with only one value left, or
  // for a yes/no trait, the trait is known too); for the decade a miss also narrows the range
  function whoLearn(c, tgt) {
    const d = W.d;
    d.attrs.forEach((a, k) => {
      const [cls] = whoCompare(c.a[k], tgt.a[k], a.type);
      if (cls === 'ok') { W.solved.add(k); return; }
      if (a.type === 't') { if (cls === 'bad') c.a[k].k.forEach(x => W.excl[k].add(x)); return; }
      if (a.type === 'd') {
        W.excl[k].add(c.a[k].k);
        if (tgt.a[k].k > c.a[k].k) W.lo = Math.max(W.lo, c.a[k].k); else W.hi = Math.min(W.hi, c.a[k].k);
      } else W.excl[k].add(c.a[k].k);
      const left = new Set(d.chars.map(x => x.a[k].k).filter(v => !W.excl[k].has(v) && (a.type !== 'd' || (v > W.lo && v < W.hi))));
      if (left.size === 1) W.solved.add(k);
    });
  }
  function whoNote(k) {
    const a = W.d.attrs[k];
    if (a.type === 'd') return W.lo > -1 || W.hi < 9999 ? (W.lo > -1 ? W.lo : '…') + ' < ? < ' + (W.hi < 9999 ? W.hi : '…') : '?';
    const ex = [...W.excl[k]];
    if (!ex.length) return '?';
    const name = v => { const o = W.d.chars.find(x => a.type === 't' ? x.a[k].k.includes(v) : x.a[k].k === v); return o ? (a.type === 't' ? teamName(o, k, v) : o.a[k].t) : v; };
    return ex.map(v => '✗ ' + name(v)).join(' · ');
  }
  const teamName = (o, k, v) => o.a[k].t.split(', ')[o.a[k].k.indexOf(v)] || v;
  const foldName = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const whoScore = n => Math.max(10, 100 - 8 * (n - 1));
  // the traits of the guess compared with the target: [class, arrow]
  function whoCompare(guess, target, type) {
    if (type === 'd') return guess.k === target.k ? ['ok', ''] : ['bad', target.k > guess.k ? '▲' : '▼'];
    if (type === 't') {
      const a = guess.k, b = target.k;
      if (a.length === b.length && a.every(x => b.includes(x))) return ['ok', ''];
      return a.some(x => b.includes(x)) ? ['part', ''] : ['bad', ''];
    }
    return guess.k === target.k ? ['ok', ''] : ['bad', ''];
  }
  function whoAsk() {
    const d = W.d;
    const left = d.chars.map((c, i) => [c, i]).filter(([c, i]) => !W.g.includes(i));
    const tgt = d.chars[d.target];
    const found = '<div class="who-found">' + d.attrs.map((a, k) => W.solved.has(k)
      ? '<div class="wf ok"><span>' + esc(a.label) + '</span><b>' + esc(tgt.a[k].t) + '</b></div>'
      : '<div class="wf"><span>' + esc(a.label) + '</span><b>' + esc(whoNote(k)) + '</b></div>').join('') + '</div>';
    const rows = W.g.slice().reverse().map(gi => {
      const c = d.chars[gi];
      return '<tr><th scope="row">' + esc(c.name) + '</th>' + d.attrs.map((a, k) => {
        const [cls, arrow] = whoCompare(c.a[k], tgt.a[k], a.type);
        return '<td class="' + cls + '"><small>' + esc(a.label) + '</small><i>' + (cls === 'ok' ? '✓' : cls === 'part' ? '≈' : '✗') + '</i> ' + esc(c.a[k].t) + (arrow ? ' <i>' + arrow + '</i>' : '') + '</td>';
      }).join('') + '</tr>';
    }).join('');
    const table = W.g.length
      ? '<div class="who-scroll"><table class="who-table"><thead><tr><th></th>' + d.attrs.map(a => '<th>' + esc(a.label) + '</th>').join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>'
        + '<div class="dim who-legend">' + te('Zöld: egyezik · sárga: részben egyezik · piros: nem egyezik · ▲▼: a keresett szereplő később / korábban jelent meg') + '</div>'
      : '<div class="dim who-empty">' + te('Még nincs tipped. Válassz egy szereplőt!') + '</div>';
    const pick = W.done ? '' : '<div class="who-pick"><input class="who-filter" type="search" autocomplete="off" spellcheck="false" placeholder="🔍 ' + te('Keresés a nevek között…') + '" aria-label="' + te('Keresés a nevek között…') + '">'
      + '<div class="who-chips">' + left.map(([c, i]) => '<button class="qz-opt who-chip" data-i="' + i + '" data-f="' + esc(foldName(c.name)) + '"><span class="tx">' + esc(c.name) + '</span></button>').join('')
      + '</div><div class="dim who-none" hidden>' + te('Nincs találat') + '</div></div>';
    const end = !W.done ? '<div class="who-bar"><button class="qz-swap" id="who-give">🏳️ ' + te('Feladom') + '</button></div>'
      : '<div class="who-end ' + (W.won ? 'won' : 'lost') + '"><b>' + (W.won ? '🎉 ' + esc(tf('Eltaláltad! Tippek: %d', W.g.length)) + ' · ' + esc(tn('%d pont', whoScore(W.g.length)))
        : '🏳️ ' + esc(tf('A keresett szereplő: %s', tgt.name))) + '</b>'
        + '<button class="qz-go" id="who-again"><span class="tx">' + te('Újra') + '</span></button>'
        + '<button class="qz-go back" id="who-back"><span class="tx">' + te('Vissza') + '</span></button></div>';
    const el = quizSwap(quizMenuBtn() + '<div class="qz-top"><span class="qz-tag">🕵️ ' + esc(tf('Tippek: %d', W.g.length)) + '</span><span class="spacer"></span>'
      + '<span class="qz-tag">🏆 ' + esc(tf('Rekord: %d', W.bestBefore)) + '</span></div>'
      + '<div class="qz-label">' + te('Kitalált tulajdonságok') + '</div>' + found + end + pick + table + (W.g.length > 0 ? pick : ''));
    bindQuizMenu(el);
    $$('.who-pick', el).forEach((box, n) => {
      $$('.who-chip', box).forEach(b => b.onclick = () => whoPick(Number(b.dataset.i)));
      const flt = $('.who-filter', box);
      flt.oninput = () => {
        const q = foldName(flt.value.trim());
        let shown = 0;
        $$('.who-chip', box).forEach(b => { const on = !q || b.dataset.f.includes(q); b.hidden = !on; if (on) shown++; });
        $('.who-none', box).hidden = shown > 0;
      };
      flt.onkeydown = e => {
        if (e.key === 'Enter') {
          const vis = $$('.who-chip', box).filter(b => !b.hidden);
          if (vis.length >= 1 && flt.value.trim()) { e.preventDefault(); whoPick(Number(vis[0].dataset.i)); }
        } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (flt.value) { flt.value = ''; flt.oninput(); } else flt.blur(); }
      };
      if (n === 0) flt.focus({preventScroll: true});
    });
    const g = $('#who-give', el); if (g) g.onclick = whoGiveUp;
    const a = $('#who-again', el); if (a) a.onclick = whoNew;
    const b = $('#who-back', el); if (b) b.onclick = quizStart;
  }
  function whoPick(i) {
    if (!W.on || W.done || W.g.includes(i)) return;
    W.g.push(i);
    const d = W.d, tgt = d.chars[d.target], c = d.chars[i];
    whoLearn(c, tgt);
    if (i === d.target) { W.done = true; W.won = true; whoFinish(); }
    whoAsk();
  }
  function whoGiveUp() {
    if (!W.on || W.done) return;
    W.done = true; W.won = false;
    whoFinish();
    whoAsk();
  }
  async function whoFinish() {
    if (W.sent) return;
    W.sent = true;
    const n = W.g.length;
    try {
      const r = await api('quiz/who/done', {level: 1, score: W.won ? whoScore(n) : 0, found: W.won ? 1 : 0, first: W.won && n <= 3 ? 1 : 0, characters: 1});
      W.bestBefore = r.best;
    } catch (e) { /* not saved */ }
    checkBadges();
  }

  async function quizNew() {
    try {
      if (!Q.run) {
        const r = await api('quiz/new', {lang: I18N.lang === 'hu' ? 'hu' : 'en', topics: quizTopics()});
        Q.run = r.run;
        Q.total = r.total;
      }
      Q.streak = 0;
      Q.swaps = 1; // one at the start, one more every 6 questions – at most one at a time
      Q.swapAt = 0;
      Q.bestBefore = quizBest();
      Q.inRun = true;
      quizHead();
      await quizAsk();
    } catch (e) { fail(e); }
  }
  async function quizAsk() {
    if (Q.streak > 0 && Q.streak % 6 === 0 && Q.swapAt !== Q.streak) { Q.swapAt = Q.streak; if (!Q.swaps) Q.swaps = 1; }
    let q;
    try { q = await api('quiz/next', {run: Q.run, streak: Q.streak}); } catch (e) {
      Q.run = null; // the backend was restarted: a new game
      try { const r = await api('quiz/new', {lang: I18N.lang === 'hu' ? 'hu' : 'en', topics: quizTopics()}); Q.run = r.run; Q.total = r.total; q = await api('quiz/next', {run: Q.run, streak: Q.streak}); }
      catch (e2) { fail(e2); return; }
    }
    Q.cur = q;
    Q.picked = new Set();
    Q.answered = false;
    const lv = Math.max(1, Math.min(4, q.level)) - 1;
    const levels = [N_('Könnyű'), N_('Közepes'), N_('Nehéz'), N_('Nagyon nehéz')];
    const el = quizSwap(quizMenuBtn() + '<div class="qz-top">' + burst('var(--sun)', 'streak' + (Q.streak ? ' pop' : ''), String(Q.streak))
      + '<span class="spacer"></span><span class="qz-tag">🏆 ' + quizBest() + '</span><span class="qz-level l' + lv + '">' + te(levels[lv]) + '</span></div>'
      + '<div class="qz-q"><i class="ht"></i><span>' + esc(q.text) + '</span></div>'
      + (q.multi ? '<div class="qz-hint">☑ ' + te('Jelöld be az összes jó választ! Lehet, hogy csak egy jó.') + '</div>' : '')
      + '<div class="qz-opts' + (q.multi ? ' multi' : '') + '">' + q.options.map((o, i) => '<button class="qz-opt" data-i="' + i + '"><span class="k">' + 'ABCDEF'[i] + '</span><span class="tx">'
        + esc(o) + '</span></button>').join('') + '</div>'
      + (q.multi ? '<button class="qz-btn" id="qz-done" disabled>' + te('Kész') + '</button>' : '')
      + '<button class="qz-swap' + (Q.swaps ? '' : ' off') + '" id="qz-swap" title="' + te('6 kérdésenként kapsz egy cserét (egyszerre legfeljebb egyet)') + ' (S)">🔄 '
      + te('Csere') + ' (' + Q.swaps + ')</button>');
    bindQuizMenu(el);
    $$('.qz-opt', el).forEach(b => b.onclick = () => quizPick(Number(b.dataset.i)));
    $('#qz-swap', el).onclick = quizSwapQuestion;
    if (q.multi) $('#qz-done', el).onclick = () => quizCheck();
  }
  // another question of the same difficulty instead of this one (the streak stays)
  function quizSwapQuestion() {
    if (Q.answered || !Q.cur || !Q.inRun) return;
    if (!Q.swaps) { toast(t('6 kérdésenként kapsz egy cserét (egyszerre legfeljebb egyet)')); return; }
    Q.swaps--;
    quizAsk();
  }
  function quizPick(i) {
    if (Q.answered || !Q.cur) return;
    if (!Q.cur.multi) { Q.picked = new Set([i]); quizCheck(); return; }
    if (Q.picked.has(i)) Q.picked.delete(i); else Q.picked.add(i);
    $$('#quiz-scroll .qz-opt').forEach(b => {
      const on = Q.picked.has(Number(b.dataset.i));
      b.classList.toggle('picked', on);
      b.querySelector('.k').textContent = on ? '✓' : 'ABCDEF'[Number(b.dataset.i)];
    });
    $('#qz-done').disabled = !Q.picked.size;
  }
  // a comic sound word next to the chosen answer (only with animations)
  function quizPow(ok) {
    const opts = $$('#quiz-scroll .qz-opt');
    quizPowAt(ok, Q.cur.multi ? $('#qz-done') : opts.find(b => Q.picked.has(Number(b.dataset.i))));
  }
  function quizPowAt(ok, at, word) {
    const quiz = $('#quiz-scroll .quiz');
    if (!quiz || !at) return;
    const words = ['POW!', 'BAM!', 'WHAM!', 'ZAP!', 'BOOM!', 'KAPOW!', 'WOW!'];
    const el = document.createElement('div');
    el.className = 'qz-pow' + (ok ? '' : ' ko');
    const w = word || (ok ? words[Math.floor(Math.random() * words.length)] : 'K.O.!');
    el.innerHTML = burst(ok ? 'var(--sun)' : 'var(--bad)', '', w);
    if (w.length > 5) el.querySelector('b').classList.add('long');
    el.style.top = Math.max(0, at.offsetTop + at.offsetHeight / 2 - 66) + 'px';
    quiz.appendChild(el);
  }
  function quizCheck() {
    if (Q.answered || !Q.picked.size) return;
    Q.answered = true;
    const right = new Set(Q.cur.right);
    const ok = right.size === Q.picked.size && Q.cur.right.every(i => Q.picked.has(i));
    $$('#quiz-scroll .qz-opt').forEach(b => {
      const i = Number(b.dataset.i);
      b.classList.remove('picked');
      b.classList.add(right.has(i) ? 'right' : Q.picked.has(i) ? 'wrong' : 'off');
      b.querySelector('.k').textContent = right.has(i) ? '✓' : Q.picked.has(i) ? '✕' : 'ABCDEF'[i];
    });
    const done = $('#qz-done');
    if (done) done.disabled = true;
    Q.lastOk = ok;
    if (ok) {
      Q.streak++;
      if (Q.streak > quizBest()) putSetting('quiz_best', Q.streak).then(quizHead).catch(() => {});
    }
    const anim = quizAnim();
    if (anim) quizPow(ok);
    Q.timer = setTimeout(() => { if (ok) quizAsk(); else quizOver(); }, ok ? (anim ? 650 : 130) : (anim ? 1250 : 450));
  }
  function quizOver() {
    Q.inRun = false;
    if (Levels.quizBonus(Q.streak)) api('level/quiz', {score: Q.streak}).then(checkLevel).catch(() => {});
    api('quiz/game/done', {}).catch(() => {});
    const q = Q.cur, record = Q.streak > Q.bestBefore;
    const right = q.right.map(i => q.options[i]).join(', ');
    const el = quizSwap('<div class="qz-start"><div class="qz-hero ko">' + burst('var(--bad)', 'big ko', 'K.O.!') + '</div>'
      + '<h2 class="qz-logo bad">' + te('Vége a játéknak!') + '</h2>'
      + '<div class="qz-score">' + burst('var(--sun)', 'score', String(Q.streak)) + '<div class="lbl">' + te('jó válasz egymás után') + '</div></div>'
      + (record ? '<div class="qz-ribbon">' + te('Új rekord! 🎉') + '</div>' : '<span class="qz-tag">🏆 ' + esc(tf('Rekord: %d', quizBest())) + '</span>')
      + '<div class="qz-cap ans"><p>' + esc(q.text) + '</p><p><b>' + esc(tf('A helyes válasz: %s', right)) + '</b></p></div>'
      + '<button class="qz-go" id="qz-again"><span class="pl">' + icon('refresh') + '</span><span class="tx">' + te('Újra') + '</span></button>'
      + '<button class="qz-go back" id="qz-back"><span class="pl">' + icon('back') + '</span><span class="tx">' + te('Vissza') + '</span></button></div>');
    $('#qz-again', el).onclick = quizNew;
    $('#qz-back', el).onclick = quizStart;
    quizHead();
    checkBadges();
  }
  // keys: A–F or 1–6 pick, Enter confirms, S swaps the question, Esc leaves the game
  document.addEventListener('keydown', e => {
    if (S.page !== 'quiz' || $('#reader').classList.contains('on') || $('.backdrop') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && e.target.tagName === 'INPUT') return; // typing in the name filter
    const k0 = e.key.toLowerCase();
    if ((D.on || W.on || Q.inRun) && (k0 === 'm' || e.key === 'Escape')) { e.preventDefault(); e.stopPropagation(); quizLeave(); return; }
    if (D.on) {
      const i = 'abcd'.indexOf(k0) >= 0 && k0.length === 1 ? 'abcd'.indexOf(k0) : /^[1-4]$/.test(k0) ? Number(k0) - 1 : -1;
      if (i >= 0) { e.preventDefault(); dailyPick(i); }
      return;
    }
    if (W.on) return;
    if (!Q.inRun) {
      if ($('.qz-modes') && /^[123]$/.test(k0)) { e.preventDefault(); quizMode(['classic', 'daily', 'who'][Number(k0) - 1]); }
      else if (e.key === 'Enter' && $('.qz-modes')) { e.preventDefault(); quizNew(); }
      return;
    }
    const k = e.key.toLowerCase(), idx = 'abcdef'.indexOf(k) >= 0 && k.length === 1 ? 'abcdef'.indexOf(k) : /^[1-6]$/.test(k) ? Number(k) - 1 : -1;
    if (idx >= 0 && Q.cur && idx < Q.cur.options.length) { e.preventDefault(); quizPick(idx); }
    else if (e.key === 'Enter' && Q.cur && Q.cur.multi) { e.preventDefault(); quizCheck(); }
    else if (k === 's') { e.preventDefault(); quizSwapQuestion(); }
  }, true);


  // ------------------------------------------------------------------ statistics page
  function duration(sec) {
    const m = Math.floor(sec / 60);
    if (m < 1) return sec > 0 ? t('< 1 perc') : tn('%d perc', 0);
    if (m < 60) return tn('%d perc', m);
    const h = Math.floor(m / 60), r = m % 60;
    return r === 0 ? tn('%d óra', h) : tf('%1$d ó %2$d p', h, r);
  }
  function dayLabel(iso) {
    const d = new Date(iso + 'T12:00:00');
    if (I18N.lang === 'hu') return ['V', 'H', 'K', 'Sze', 'Cs', 'P', 'Szo'][d.getDay()];
    return d.toLocaleDateString(I18N.locale, {weekday: 'short'}).replace(/\.$/, '');
  }
  let statsTurn = 0;
  /** Waits until the page that slides in has arrived. */
  async function slideDone() {
    const el = $('.page.on'), l = el && el.getAnimations ? el.getAnimations() : [];
    await Promise.race([Promise.all(l.map(x => x.finished.catch(() => {}))), new Promise(r => setTimeout(r, 400))]);
  }
  async function renderStats() {
    const box = $('#stats-scroll'), turn = ++statsTurn;
    let s;
    try { const r = await Promise.all([api('stats?days=' + S.statsDays), api('level')]); s = r[0]; S.level = r[1]; } catch (e) { fail(e); return; }
    if (!S.badges) await checkBadges();
    const name = setting('profile_name', '');
    const v = S.statsMinutes ? s.chartSeconds.map(x => Math.round(x / 60)) : s.chartPages;
    const max = Math.max(1, ...v), n = v.length;
    const labels = s.chartDays.map((iso, i) => n <= 10 ? dayLabel(iso) : new Date(iso + 'T12:00:00').getDate() + '.');
    let chart = '<div class="bars' + (n > 10 ? ' many' : '') + '">';
    v.forEach((x, i) => {
      const today = i === n - 1, h = x ? Math.max(4, Math.round(160 * x / max)) : 3;
      chart += '<div class="bcol' + (today ? ' today' : '') + '" title="' + esc(labels[i] + ': ' + (S.statsMinutes ? tn('%d perc', x) : tn('%d oldal', x))) + '">'
        + '<span class="bv">' + (x && (n <= 10 || x === max) ? x : '') + '</span>'
        + '<div class="b' + (x ? '' : ' zero') + '" style="height:' + h + 'px"></div>'
        + '<span class="bl">' + (n <= 10 || i % 5 === 4 || today ? esc(labels[i]) : '') + '</span></div>';
    });
    chart += '</div>';
    const tile = (ic, val, label) => '<div class="tile">' + icon(ic) + '<div class="v">' + esc(val) + '</div><div class="l">' + esc(label) + '</div></div>';
    let html = '<div class="panel profile"><div class="avatar">' + esc(name ? name[0].toUpperCase() : '?') + '</div>'
      + '<div style="flex:1"><div class="name">' + esc(name ? tf('Szia, %s!', name) : t('Olvasó')) + '</div><div class="dim">' + esc(name ? tn('Napi sorozat: %d nap', s.streak) : t('Adj meg egy nevet a profilodhoz')) + '</div></div>'
      + '<button class="btn" id="st-name">' + icon('edit', 18) + te('Név módosítása') + '</button></div>'
      + levelPanel(S.level)
      + '<div class="chips" id="st-days"><button class="chip" data-d="7">' + te('Utolsó 7 nap') + '</button><button class="chip" data-d="30">' + te('Utolsó 30 nap') + '</button><button class="chip" data-d="0">' + te('Mindig') + '</button></div>'
      + '<div class="tiles">' + tile('book', I18N.num(s.pages), t('elolvasott oldal')) + tile('timer', duration(s.seconds), t('olvasási idő')) + tile('check', s.finished, t('befejezett képregény'))
      + tile('library', s.comics, t('olvasott képregény')) + tile('fire', tn('%d nap', s.streak), t('jelenlegi sorozat')) + tile('star', tn('%d nap', s.bestStreak), t('leghosszabb sorozat')) + '</div>'
      + '<div class="panel"><div class="head-row" style="margin-bottom:6px"><h3 style="margin:0">' + (S.statsDays === 7 ? te('Az elmúlt 7 nap') : te('Az elmúlt 30 nap')) + '</h3><div class="spacer"></div>'
      + '<div class="chips"><button class="chip' + (S.statsMinutes ? '' : ' on') + '" id="st-pg">' + te('Oldalak') + '</button><button class="chip' + (S.statsMinutes ? ' on' : '') + '" id="st-min">' + te('Percek') + '</button></div></div>' + chart + '</div>'
      + '<div class="panel"><h3>' + te('Legtöbbet olvasott') + '</h3><div id="st-top">' + (s.top.length ? s.top.map((x, i) =>
        '<div class="top-row" data-id="' + x.id + '" data-comic="' + x.id + '"><span class="n">' + (i + 1) + '.</span><span class="tt">' + esc(x.title) + '</span><span class="dim">' + esc(duration(x.seconds) + ' · ' + tn('%d oldal', x.pages)) + '</span></div>').join('')
        : '<div class="dim">' + te('Még nincs olvasási adat ebben az időszakban.') + '</div>') + '</div></div>';
    html += badgesPanel(S.badges, S.badgeGroups);  // the last thing: nobody has to scroll past them
    if (box._html === html) return;                 // nothing is new: nothing to do for the browser while the page slides in
    if (box._html) await slideDone();
    if (turn !== statsTurn) return;
    box._html = html;
    box.innerHTML = html;
    $$('.bd-group', box).forEach(d => d.addEventListener('toggle', () => { S.badgeOpen[d.dataset.g] = d.open; }));
    $$('#st-days .chip', box).forEach(b => {
      b.classList.toggle('on', Number(b.dataset.d) === S.statsDays);
      b.onclick = () => { S.statsDays = Number(b.dataset.d); renderStats(); };
    });
    $('#st-pg').onclick = () => { S.statsMinutes = false; renderStats(); };
    $('#st-min').onclick = () => { S.statsMinutes = true; renderStats(); };
    $('#st-name').onclick = async () => {
      const nn = await ask(t('Profil'), t('A neved (csak ezen a gépen látszik):'), name);
      if (nn !== null) { await putSetting('profile_name', nn.replace(/[\u0000-\u001f]/g, '').trim().slice(0, 40)); renderStats(); }
    };
    $$('.top-row', box).forEach(r => r.onclick = () => { const c = S.byId.get(Number(r.dataset.id)); if (c) openComic(c, folderContext(c)); });
  }

  // ------------------------------------------------------------------ settings page
  function renderSettings() {
    const box = $('#settings-scroll');
    const sw = (key, def) => '<label class="switch"><input type="checkbox" data-key="' + key + '"' + (settingBool(key, def) ? ' checked' : '') + '><span></span></label>';
    const sel = (key, def, opts) => '<select data-key="' + key + '">' + opts.map(o => '<option value="' + o[0] + '"' + (setting(key, def) === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>';
    const row = (title, desc, ctl) => '<div class="row"><div class="txt">' + esc(title) + (desc ? '<small>' + esc(desc) + '</small>' : '') + '</div>' + ctl + '</div>';
    if (S.state.cacheSize !== undefined) S.cacheSize = S.state.cacheSize;
    const cacheMb = () => S.cacheSize === undefined ? '…' : (S.cacheSize / 1048576).toFixed(1);
    const MEM_NAMES = {'500': '500 MB', '1024': '1 GB', '2048': '2 GB'};
    // Memory limit: a row of buttons, "Ki" (off) first, and a line that says plainly whether the limit is on
    const memRow = () => {
      const cur = String(memLimit()), on = cur !== '0';
      const names = Object.assign({'0': t('Ki')}, MEM_NAMES);
      const desc = window.CRP_IOS
        ? t('Ennyi memóriát használhat az oldal a képekre és a tárakra; a hatalmas oldalakat kisebb felbontásban jeleníti meg. Nem kemény korlát: a Safari alapmemóriája nem számít bele.')
        : t('Ennyi memóriát használhat a program a képekre, borítókra és tárakra; a hatalmas oldalakat kisebb felbontásban jeleníti meg. Nem kemény korlát: a böngészőablak alapmemóriája nem számít bele, és az ablakra a program újraindítása után vonatkozik.');
      const state = on
        ? tf('Be van kapcsolva: %s. A program kevesebb memóriát használ, de lassabban tölti be a borítókat és a képregényeket.', names[cur] || cur)
        : t('Ki van kapcsolva: nincs korlát, a program a leggyorsabb módon dolgozik.');
      return '<div class="row mem"><div class="txt">' + te('Memóriakorlát') + '<small>' + esc(desc) + '</small>'
        + '<small class="memstate ' + (on ? 'on' : 'off') + '" id="set-memstate">' + (on ? '⚠ ' : '✔ ') + esc(state) + '</small></div>'
        + '<div class="mem-ctl"><div class="chips" id="set-mem">'
        + ['0', '500', '1024', '2048'].map(v => '<button class="chip' + (v === cur ? ' on' : '') + (v === '0' ? ' memoff' : '') + '" data-mem="' + v + '">' + esc(names[v]) + '</button>').join('')
        + '</div>' + (on ? '<button class="btn" id="set-memoff">' + icon('close', 18) + te('Korlát kikapcsolása') + '</button>' : '') + '</div></div>';
    };
    const th = setting('theme', 'dark'), pat = setting('pattern', 'dots');
    const sizes = {dots: [96, 96], popart: [160, 160], masks: [176, 176]};
    const pats = [['none', t('Nincs')], ['dots', t('Rácspontok')], ['popart', t('Pop-art pöttyök')], ['masks', t('Álarcok')]];
    const dpr = Math.max(1, Math.min(3, Math.round(devicePixelRatio || 1)));
    const swatches = '<div class="swatches">' + pats.map(p => '<div class="swatch' + (p[0] === pat ? ' on' : '') + '" data-p="' + p[0] + '"><div class="p" style="'
      + (p[0] === 'none' ? '' : 'background-image:url(&quot;' + url('pattern', {k: p[0], theme: th, s: dpr}) + '&quot;);background-size:' + sizes[p[0]][0] + 'px ' + sizes[p[0]][1] + 'px')
      + '"></div>' + esc(p[1]) + '</div>').join('') + '</div>';
    const folders = S.state.folders.length ? S.state.folders.map(f => '<div class="folder-row">' + icon('folder', 18) + '<span class="p" title="' + esc(f.path) + '">' + esc(f.path)
      + (f.ok ? '' : ' <span class="dim">(' + te('nem elérhető') + ')</span>') + '</span><button class="icon-btn" data-rm="' + esc(f.path) + '" title="' + te('Eltávolítás a könyvtárból (a fájlok megmaradnak)') + '">' + icon('close') + '</button></div>').join('')
      : '<div class="dim">' + te('Még nincs mappa a könyvtárban.') + '</div>';
    // the keys come from the (changeable) key map; mouse and touch are fixed
    const keyRows = Keys.defs.map(d => [Keys.labels(d[0]) || '—', Keys.title(d)]);
    const fixedRows = [[t('Ctrl + görgő, csippentés'), t('Nagyítás az egér/ujjak alatt')], [t('Dupla kattintás / koppintás'), t('Nagyítás oda; panelnézetben egész oldal ↔ panel')],
      [t('Húzás, pöccintés'), t('Lapozás; nagyításnál a kép mozgatása')], [t('Ctrl + görgő (könyvtár)'), t('Borítóméret')]];
    const ios = !!window.CRP_IOS;                                // (iPhone, iPad: no folders and no recycle bin there)
    const langOpts = [['system', ios ? t('A készülék nyelve') : t('A számítógép nyelve')]].concat(I18N.LANGS.map(l => [l[0], l[1]]));
    box.innerHTML = ''
      + '<div class="panel"><h3>' + te('Megjelenés') + '</h3>'
      + row(t('Nyelv · Language'), null, sel('language', 'system', langOpts))
      + row(t('Téma'), null, '<div class="chips" id="set-theme"><button class="chip" data-th="dark">' + te('Sötét') + '</button><button class="chip" data-th="dim">' + te('Köztes') + '</button><button class="chip" data-th="light">' + te('Világos') + '</button></div>')
      + row(t('Háttérminta'), t('Halvány képregényes minta a könyvtár mögött'), swatches)
      + row(t('Oldal háttérszíne'), t('Az olvasóban, az oldalak körül'), sel('bg', 'theme', [['theme', t('A téma színe')], ['black', t('Fekete')], ['gray', t('Szürke')], ['white', t('Fehér')]]))
      + '</div>'
      + '<div class="panel"><h3>' + te('Olvasás') + '</h3>'
      + row(t('Olvasási irány'), t('Alapértelmezés; képregényenként is állítható'), sel('direction', 'ltr', [['ltr', t('Balról jobbra')], ['rtl', t('Jobbról balra (manga)')], ['vertical', t('Függőleges görgetés (webtoon)')]]))
      + row(t('Oldal igazítása'), null, sel('fit', 'screen', [['screen', t('Az ablakhoz (egész oldal)')], ['width', t('Szélességhez')], ['height', t('Magassághoz')], ['original', t('Eredeti méret')]]))
      + row(t('Két oldal egymás mellett'), t('Automatikusan: ha az ablak szélesebb, mint amilyen magas'), sel('double', 'auto', [['auto', t('Automatikusan')], ['always', t('Mindig')], ['off', t('Soha')]]))
      + row(t('Borító külön oldalon'), t('Két oldalas nézetben a borító egyedül áll'), sw('cover_alone', true))
      + row(t('Panelenkénti olvasás'), t('Panelről panelre lapoz, ráközelítve. Ahol nem ismeri fel a paneleket, a teljes oldalt mutatja.'), sw('panels', false))
      + row(t('Panelen kívüli rész elsötétítése'), null, sw('panel_dim', true))
      + row(t('Margók levágása'), t('Az üres fehér/fekete szélek eltüntetése'), sw('crop', false))
      + row(t('Lapozó nyilak a képernyőn'), t('Nagy nyilak az oldal két szélén'), sel('arrows', 'auto', [['auto', t('A menüvel együtt')], ['always', t('Mindig látszanak')], ['never', t('Soha')]]))
      + row(t('Lapozás kattintással / koppintással'), t('Az oldal bal/jobb szélén lapoz, középen a menüt mutatja'), sw('click_turn', true))
      + row(t('Gyors mód (animációk nélkül)'), t('Szinte azonnal jön a következő kérdés (kikapcsolva: animációkkal)'), sw('quiz_fast', true))
      + row(t('Kérdések témái'), t('Kapcsold ki, amiből nem kérsz kérdést'), '<div class="chips" id="set-topics">'
        + QUIZ_TOPICS.map(x => '<button class="chip' + (quizTopics().includes(x[0]) ? ' on' : '') + '" data-t="' + x[0] + '">' + te(x[1]) + '</button>').join('') + '</div>')
      + row(t('Kilépés húzással az első oldalon'), t('A képregény első oldalán visszafelé húzva visszajutsz a könyvtárba'), sw('swipe_exit', true))
      + row(t('Gyűjtemény bezárása húzással'), t('Érintőképernyőn a gyűjteményben oldalra húzva visszalépsz'), sw('swipe_back', true))
      + row(t('Nagyítás megtartása lapozáskor'), t('Lapozás után is ugyanakkora nagyítás marad (L)'), sw('zoom_lock', false))
      + row(t('Nagyító (lupe) erőssége'), null, sel('loupe_zoom', '2.5', [['2', '2×'], ['2.5', '2,5×'], ['3', '3×'], ['4', '4×']]))
      + row(t('Lapozási animáció'), null, sw('animate', true))
      + row(t('Hézag az oldalak között'), t('Függőleges (webtoon) módban'), sw('webtoon_gap', false))
      + row(t('A végén a következő képregény felajánlása'), null, sw('next_prompt', true))
      + '</div>'
      + '<div class="panel"><h3>' + te('Könyvtár') + '</h3>' + (ios ? '' : folders)
      + '<div style="display:flex;gap:8px;margin:10px 0 4px;flex-wrap:wrap"><button class="btn" id="set-addf">' + icon('folder', 18) + te(window.CRP_IOS ? 'Fájlok megnyitása…' : 'Mappa hozzáadása…') + '</button>'
      + '<button class="btn" id="set-rescan">' + icon('refresh', 18) + te('Újraolvasás most') + '</button>'
      + '<button class="btn" id="set-remove">' + icon('delete', 18) + te('Képregények eltávolítása…') + '</button></div>'
      + (ios ? '' : row(t('Eltávolított képregények'), S.state.removedCount ? tn('%d képregény – a mappák újraolvasásakor sem kerülnek vissza', S.state.removedCount) : t('Nincs eltávolított képregény'),
        '<button class="btn" id="set-restore"' + (S.state.removedCount ? '' : ' disabled') + '>' + icon('refresh', 18) + te('Visszaállítás…') + '</button>'))
      + row(t('Ismétlődő képregények'), ios ? t('Ugyanaz a képregény többször is megvan: megkeresi, és a fölösleges példányokat eltávolíthatod.')
        : t('Ugyanaz a képregény több mappában is megvan: megkeresi, és a fölösleges példányokat a Lomtárba teheted.'),
        '<button class="btn" id="set-dups">' + icon('copy', 18) + te('Keresés…') + '</button>')
      + row(t('Automatikus gyűjtemények'), t('Hasonló nevű képregényekből (pl. „Saga 1”, „Saga 2”)'), sw('auto_collections', true))
      + row(t('Gyűjtemény egyetlen képregényből is'), t('Akkor is, ha egy sorozatból csak egy képregényed van'), sw('auto_collections_single', true))
      + (ios ? '' : row(t('Mappák újraolvasása induláskor'), null, sw('scan_on_start', true)))
      + row(t('Borítók újragenerálása'), null, '<button class="btn" id="set-covers">' + icon('refresh', 18) + te('Újragenerálás') + '</button>')
      + row(t('Gyorsítótár'), tf('%s MB (borítók, kicsomagolt archívumok)', cacheMb()), '<button class="btn" id="set-cache">' + icon('delete', 18) + te('Törlés') + '</button>')
      + '</div>'
      + '<div class="panel"><h3>' + te('Teljesítmény') + '</h3>'
      + memRow()
      + '</div>'
      + '<div class="panel"><h3>' + te('Adatok és biztonság') + '</h3>'
      + row(t('Előzmények átvitele'), t('Telefon és gép között: hol tartasz, befejezett és kedvenc képregények, könyvjelzők, értékelések, szint és kitűzők. Mentsd fájlba, vidd át (pendrive, kábel), és töltsd be a másikon.'),
        '<div class="btns"><button class="btn" id="set-hexp">' + icon('upload', 18) + te('Mentés fájlba…') + '</button><button class="btn" id="set-himp">' + icon('download', 18) + te('Betöltés fájlból…') + '</button></div>')
      + row(t('Statisztika nullázása'), t('Az összes olvasási idő és oldalszám törlése'), '<button class="btn danger" id="set-reset">' + icon('delete', 18) + te('Nullázás') + '</button>')
      + row(t('PIN-kód indításkor'), t('Az alkalmazás csak a PIN megadása után nyílik meg'), '<button class="btn" id="set-pin">' + icon('lock', 18) + (S.state.pin ? te('Kikapcsolás / módosítás') : te('Bekapcsolás')) + '</button>')
      + row(t('Adatvédelem'), t('Nem csatlakozik az internethez; a képregényeidet csak olvassa, sosem módosítja.') + (ios ? '' : ' ' + t('Fájlt csak akkor tesz a Lomtárba, ha az ismétlődő képregényeknél kéred.')), '')
      + row(S.state.portable ? t('Hordozható mód') : t('Adatok helye'), (S.state.portable ? t('A könyvtár, a beállítások és a gyorsítótár a program mappájában vannak:') + ' ' : '') + S.state.dataDir, '')
      + '</div>'
      + '<div class="panel"><h3>' + te('Billentyűparancsok') + '</h3>'
      + row(t('Billentyűparancsok'), t('Saját billentyűket rendelhetsz a parancsokhoz'), '<button class="btn" id="set-keys">' + icon('keyboard', 18) + te('Testreszabás…') + '</button>')
      + '<div class="keys">' + keyRows.concat(fixedRows).map(k => '<b>' + esc(k[0]) + '</b><span class="dim">' + esc(k[1]) + '</span>').join('') + '</div></div>'
      + '<div class="panel"><h3>' + te('Névjegy') + '</h3>'
      + row(t('Használati útmutató'), t('Rövid bemutató a funkciókról') + (Keys.labels('a.help') ? ' (' + Keys.labels('a.help') + ')' : ''), '<button class="btn" id="set-help">' + icon('help', 18) + te('Megnyitás') + '</button>')
      + row('Comic Reader Pro ' + S.state.version, tf('Formátumok: %s', t(S.state.formats)), '<button class="btn" id="set-lic">' + icon('info', 18) + te('Licencek') + '</button>') + '</div>';
    $$('#set-theme .chip', box).forEach(b => {
      b.classList.toggle('on', b.dataset.th === th);
      b.onclick = async () => { await putSetting('theme', b.dataset.th); applyTheme(); renderSettings(); };
    });
    $$('.swatch', box).forEach(s => s.onclick = async () => { await putSetting('pattern', s.dataset.p); applyTheme(); renderSettings(); });
    $$('input[data-key]', box).forEach(i => i.onchange = () => {
      putSetting(i.dataset.key, i.checked);
      if (i.dataset.key === 'auto_collections') single.disabled = !i.checked;
    });
    const single = $('input[data-key=auto_collections_single]', box);
    single.disabled = !settingBool('auto_collections', true);
    $$('select[data-key]', box).forEach(s => s.onchange = async () => {
      await putSetting(s.dataset.key, s.value);
      if (s.dataset.key === 'language') await changeLanguage(s.value);
    });
    const setMem = async v => {
      await putSetting('memory_limit', v);
      toast(v === '0' ? t('Memóriakorlát: ki') : tf('Memóriakorlát: %s', MEM_NAMES[v] || v));
      renderSettings();
    };
    $$('#set-mem .chip', box).forEach(b => b.onclick = () => { if (!b.classList.contains('on')) setMem(b.dataset.mem); });
    const memOff = $('#set-memoff', box);
    if (memOff) memOff.onclick = () => setMem('0');
    $$('[data-rm]', box).forEach(b => b.onclick = async () => {
      if (await confirmBox(t('Mappa eltávolítása'), t('Eltávolítod ezt a mappát a könyvtárból?') + '\n' + b.dataset.rm + '\n' + t('A fájlok a helyükön maradnak.'), t('Eltávolítás'), true)) {
        await api('folders/remove', {path: b.dataset.rm}).catch(fail); await load(); renderSettings();
      }
    });
    $('#set-addf').onclick = window.CRP_IOS ? openFiles : addFolder;
    $$('#set-topics .chip').forEach(b => b.onclick = async () => {
      const on = new Set(quizTopics());
      if (on.has(b.dataset.t)) on.delete(b.dataset.t); else on.add(b.dataset.t);
      if (!on.size) { toast(t('Legalább egy téma maradjon bekapcsolva')); return; }
      await putSetting('quiz_topics', QUIZ_TOPICS.map(x => x[0]).filter(x => on.has(x)).join(','));
      Q.run = null; // the next game uses the new topics
      b.classList.toggle('on', on.has(b.dataset.t));
    });
    $('#set-keys').onclick = () => Keys.editor(() => { keyTitles(); renderSettings(); });
    $('#set-rescan').onclick = rescan;
    $('#set-remove').onclick = () => startSelect();
    if (!ios) $('#set-restore').onclick = restoreDialog;
    $('#set-covers').onclick = async () => { await api('covers/regen', {}).catch(fail); toast(t('A borítók újragenerálódnak')); await load(); };
    // the size of the cache is counted only here (many small files), after the page is shown
    if (S.state.cacheSize === undefined) api('cachesize').then(r => {
      S.cacheSize = r.size;
      const small = $('#set-cache') && $('#set-cache').closest('.row').querySelector('small');
      if (small) small.textContent = tf('%s MB (borítók, kicsomagolt archívumok)', cacheMb());
    }).catch(() => {});
    $('#set-cache').onclick = async () => { await api('cache/clear', {}).catch(fail); toast(t('Gyorsítótár törölve')); await load(); renderSettings(); };
    $('#set-reset').onclick = async () => {
      if (await confirmBox(t('Statisztika nullázása'), t('Biztosan törlöd az összes olvasási statisztikát? Ez nem vonható vissza.'), t('Nullázás'), true)) {
        await api('stats/reset', {}).catch(fail); toast(t('Statisztika törölve'));
      }
    };
    $('#set-pin').onclick = pinDialog;
    $('#set-dups').onclick = duplicatesDialog;
    $('#set-hexp').onclick = async () => {
      if (window.CRP_IOS) {
        try { const r = await api('history/export', {}); window.CRP_IOS.download(r.path, r.data); toast(tf('Elmentve: %s', r.path), 4000); } catch (e) { fail(e); }
        return;
      }
      const dir = await picker('folder', {title: t('Hová mentsem az előzményeket?'), ok: t('Mentés ide')});
      if (!dir) return;
      try {
        const r = await api('history/export', {dir});
        dialog(t('Előzmények átvitele'), '<p>' + te('Elmentve ide:') + '</p><p style="word-break:break-all;user-select:text"><b>' + esc(r.path) + '</b></p>'
          + '<p class="dim">' + te('Vidd át ezt a fájlt a másik eszközre, és ott válaszd a „Betöltés fájlból…” gombot (Beállítások → Adatok és biztonság).') + '</p>',
          [{label: t('Rendben'), primary: true}]);
      } catch (e) { fail(e); }
    };
    $('#set-himp').onclick = async () => {
      let f, text;
      if (window.CRP_IOS) { const l = await window.CRP_IOS.pickFiles('.json,application/json', false); if (!l.length) return; f = l[0]; text = await window.CRP_IOS.readText(f); }
      else f = await picker('json', {title: t('Előzményfájl betöltése'), ok: t('Betöltés')});
      if (!f) return;
      try {
        const r = await api('history/import', window.CRP_IOS ? {text} : {path: f});
        toast(tf('Előzmények betöltve: %1$d képregény (%2$d nincs meg ebben a könyvtárban)', r.found, r.unknown), 5000);
        await load();
      } catch (e) { fail(e); }
    };
    $('#set-help').onclick = showTour;
    $('#set-lic').onclick = () => {
      // the components that really are inside this version (the full licence texts are in README.txt)
      const parts = window.CRP_IOS
        ? ['JSZip (ZIP, EPUB) – MIT', 'UnRAR (RAR) – UnRAR licence', 'libarchive.js and libarchive (7z, TAR) – MIT, BSD 2-Clause', 'pdf.js (PDF) – Apache License 2.0']
        : ['UnRAR (RAR) – UnRAR licence', 'libarchive (7z, TAR) – BSD 2-Clause', 'libdeflate (ZIP, PNG) – MIT', 'libwebp (WebP) – BSD 3-Clause', 'libjpeg-turbo (JPEG) – BSD 3-Clause, IJG, zlib', 'xz / liblzma – public domain',
          'bzip2 – bzip2 licence', 'zlib – zlib licence', 'pdf.js (PDF) – Apache License 2.0', 'nlohmann/json – MIT', 'stb_image – public domain / MIT'];
      parts.push('Material Icons – Apache License 2.0', 'Inter – SIL Open Font License 1.1');
      dialog(t('Licencek'), '<div style="white-space:pre-line;line-height:1.55">'
        + esc(t('Comic Reader Pro – saját fejlesztés; az ikon és a háttérminták saját rajzok.') + '\n\n' + t('Felhasznált nyílt forrású összetevők:') + '\n'
          + parts.map(x => '• ' + x).join('\n') + '\n\n'
          + t('A teljes licencszövegek a programmal kapott README.txt fájl végén találhatók.')) + '</div>', [{label: t('Bezárás'), primary: true}]);
    };
  }

  async function changeLanguage(v) {
    await I18N.load(v);
    Q.run = null; // the questions come in the new language from the next game
    Q.inRun = D.on = W.on = false;
    $('#quiz-scroll').textContent = '';
    natural = collator();
    I18N.apply(document);
    keyTitles();
    setupLibrary();
    renderAll();
    renderSettings();
    if (window.Reader && window.Reader.relabel) window.Reader.relabel();
  }

  function pinDialog() {
    const on = S.state.pin;
    const html = (on ? '<label class="dim">' + te('Jelenlegi PIN') + '</label><input type="password" inputmode="numeric" id="pin-old" maxlength="12"><div style="height:12px"></div>' : '')
      + '<label class="dim">' + (on ? te('Új PIN (üresen hagyva: a PIN kikapcsolása)') : te('Új PIN (4–12 számjegy)')) + '</label><input type="password" inputmode="numeric" id="pin-new" maxlength="12">'
      + '<div style="height:12px"></div><label class="dim">' + te('Még egyszer') + '</label><input type="password" inputmode="numeric" id="pin-new2" maxlength="12">';
    const d = dialog(t('PIN-kód'), html, [{label: t('Mégse')}, {label: t('Mentés'), primary: true, action: () => {
      const old = on ? $('#pin-old', d.el).value : '', a = $('#pin-new', d.el).value, b = $('#pin-new2', d.el).value;
      if (on && !a) {
        api('pin', {action: 'off', old}).then(() => { S.state.pin = false; toast(t('A PIN kikapcsolva')); renderSettings(); }).catch(fail);
        return true;
      }
      if (!/^\d{4,12}$/.test(a)) { toast(t('A PIN 4–12 számjegyből álljon.')); return false; }
      if (a !== b) { toast(t('A két PIN nem egyezik.')); return false; }
      api('pin', {action: 'set', pin: a, old}).then(() => { S.state.pin = true; toast(t('A PIN beállítva')); renderSettings(); }).catch(fail);
      return true;
    }}]);
  }

  // ------------------------------------------------------------------ lock screen
  let pinEntry = '';
  function showLock() {
    const lock = $('#lock');
    if (lock.classList.contains('on')) return;
    lock.classList.add('on');
    pinEntry = '';
    const pad = $('#lock-pad');
    pad.innerHTML = '';
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].forEach(k => {
      const b = document.createElement('button');
      b.innerHTML = k === 'del' ? icon('backspace') : k === 'ok' ? icon('check') : k;
      b.onclick = () => lockKey(k);
      pad.appendChild(b);
    });
    drawDots();
  }
  function drawDots() {
    $('#lock-dots').innerHTML = Array.from({length: Math.max(4, pinEntry.length)}, (_, i) => '<i class="' + (i < pinEntry.length ? 'f' : '') + '"></i>').join('');
  }
  async function lockKey(k) {
    if (k === 'del') pinEntry = pinEntry.slice(0, -1);
    else if (k === 'ok') return tryUnlock();
    else if (pinEntry.length < 12) pinEntry += k;
    drawDots();
  }
  async function tryUnlock() {
    try {
      await api('unlock', {pin: pinEntry});
      $('#lock').classList.remove('on');
      $('#lock-msg').textContent = '';
      pinEntry = '';
      await startApp();
    } catch (e) {
      pinEntry = '';
      drawDots();
      $('#lock-msg').textContent = e.message;
      const box = $('#lock .box');
      box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
    }
  }
  document.addEventListener('keydown', e => {
    if (!$('#lock').classList.contains('on')) return;
    if (/^\d$/.test(e.key)) lockKey(e.key);
    else if (e.key === 'Backspace') lockKey('del');
    else if (e.key === 'Enter') lockKey('ok');
    e.preventDefault();
  }, true);

  // ------------------------------------------------------------------ open / render
  function openComic(c, context, fromStart) {
    if (window.Reader) window.Reader.open(c, context && context.length ? context : folderContext(c), !!fromStart);
  }
  // pages are rebuilt only when visible; hidden ones are marked and rebuilt when shown
  const stale = {library: false, collections: false};
  function renderAll() {
    if (!S.state) return;
    stale.library = stale.collections = true;
    if (started) renderVisible(true);
  }
  /** again: the page is on the screen already, only the library has changed. */
  function renderVisible(again) {
    if (!S.state) return;
    const p = S.page;
    if (p === 'library' && stale.library) { stale.library = false; renderLibrary(); }
    else if (p === 'collections' && stale.collections) { stale.collections = false; renderCollections(); }
    else if (p === 'quiz') { if (!again || !$('#quiz-scroll').firstElementChild) renderQuiz(); }        // (nothing of it depends on the library; a result would be gone)
    else if (p === 'stats') renderStats();
    else if (p === 'settings') renderSettings();
  }

  // global keys (library side)
  document.addEventListener('keydown', e => {
    if ($('#reader').classList.contains('on') || $('.backdrop') || $('#lock').classList.contains('on')) return;
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'checkbox';
    const cmd = Keys.match('app', e);
    // the changeable commands (Settings → Keyboard shortcuts); single keys are left to text fields
    if (cmd && !(typing && !e.ctrlKey && !e.metaKey && !e.altKey && !/^F\d+$/.test(e.key))) {
      e.preventDefault();
      const pg = {'a.library': 'library', 'a.collections': 'collections', 'a.quiz': 'quiz', 'a.stats': 'stats', 'a.settings': 'settings'}[cmd];
      if (pg) { if (PAGES.includes(pg)) showPage(pg); }
      else if (cmd === 'a.search') {
        const cs = S.page === 'collections' && $('#coll-search');
        if (cs && cs.offsetParent) { cs.focus(); cs.select(); } else { showPage('library'); $('#lib-search').focus(); }
      }
      else if (cmd === 'a.open') openFiles();
      else if (cmd === 'a.rescan') rescan();
      else if (cmd === 'a.help') showTour();
    }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a' && S.selecting) { e.preventDefault(); $('#sel-all').click(); }
    else if (e.key === 'Delete' && S.selecting && S.selected.size) { e.preventDefault(); $('#sel-remove').click(); }
    else if (e.key === 'Escape') {
      if (openMenuEl) closeMenu();
      else if (S.selecting) endSelect();
      else if (S.page === 'collections' && S.openColl) { S.openColl = null; renderCollections(true); }
    }
  });
  document.addEventListener('contextmenu', e => { if (!e.target.closest('input, textarea')) e.preventDefault(); });
  // files dropped on the window must not replace the app (the browser would open them)
  ['dragover', 'drop'].forEach(type => document.addEventListener(type, e => {
    e.preventDefault();
    if (type === 'drop') toast(t('Képregényt a „Hozzáadás” gombbal nyithatsz meg (Ctrl+O).'), 3000);
  }));

  // Ctrl + wheel / Ctrl + plus/minus in the library: cover size (instead of zooming the whole window)
  let coverAcc = 0;
  function applyCoverSize() {
    const v = Math.max(100, Math.min(280, Number(setting('cover_size', 150)) || 150));
    document.documentElement.style.setProperty('--cover-min', v + 'px');
    return v;
  }
  function coverZoom(d) {
    const v = d === 0 ? 150 : Math.max(100, Math.min(280, applyCoverSize() + d * 18));
    putSetting('cover_size', v);
    applyCoverSize();
    toast(tf('Borítóméret: %d%%', Math.round(v / 150 * 100)), 900);
  }
  document.addEventListener('wheel', e => {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    if ($('#reader').classList.contains('on') || $('.backdrop') || !S.state) return;
    coverAcc += e.deltaY * (e.deltaMode === 1 ? 40 : 1);
    if (Math.abs(coverAcc) >= 40) { coverZoom(coverAcc < 0 ? 1 : -1); coverAcc = 0; }
  }, {passive: false});
  document.addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || $('#reader').classList.contains('on') || $('.backdrop') || !S.state) return;
    if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') { e.preventDefault(); coverZoom(1); }
    else if (e.key === '-' || e.code === 'NumpadSubtract') { e.preventDefault(); coverZoom(-1); }
    else if (e.key === '0' || e.code === 'Numpad0') { e.preventDefault(); coverZoom(0); }
  });

  // ------------------------------------------------------------------ heartbeat: library changes, files opened from outside
  // Every two seconds; while comics are being found or covers are being made much more often, so new comics show up at once.
  let reloadTimer = null, quickPing = null, updateTold = false;
  function pingSoon(ms) { clearTimeout(quickPing); quickPing = setTimeout(ping, ms); }
  async function ping() {
    try {
      const p = await api('ping');
      if (p.locked) showLock();
      $('#lib-scan').textContent = scanText(p.scanMessage) || (p.covers > 3 ? tn('Borítók készítése: még %d', p.covers) : '');
      if (p.library !== S.libVersion && !($('#reader').classList.contains('on'))) {
        clearTimeout(reloadTimer);
        reloadTimer = setTimeout(() => load().catch(fail), 20);
        S.libVersion = p.library;
      }
      if (p.scanning) pingSoon(150);
      else if (p.covers > 0) pingSoon(500);
      if (p.lost) toast(tn('%d képregény kikerült a könyvtárból, mert az alkalmazást a másolása közben zárták be. Add hozzá újra!', p.lost), 7000);
      if (p.updated && !updateTold && !p.scanning && !$('#reader').classList.contains('on') && !$('.backdrop')) {      // (iPhone / iPad)
        updateTold = true;
        confirmBox(t('Új változat'), t('Megérkezett az alkalmazás új változata. Újraindítsam most? (Ha nem, a következő indításkor vált át rá.)'), t('Újraindítás')).then(ok => { if (ok) location.reload(); });
      }
      if (p.open && p.open.length) {
        await load();
        const c = S.byId.get(p.open[p.open.length - 1]);
        if (c) openComic(c, folderContext(c));
      }
    } catch (e) { /* the back end restarts or the PC sleeps */ }
  }
  setInterval(ping, 2000);
  window.addEventListener('pagehide', () => {
    try { fetch('api/bye', {method: 'POST', keepalive: true, headers: {'X-CRP-Token': token, 'Content-Type': 'application/json'}, body: '{}'}); } catch (e) { /* ignore */ }
  });

  // helpers for the reader
  window.App = {api, url, icon, fillIcons, toast, fail, menu, closeMenu, dialog, ask, confirmBox, onContext, esc, $, $$,
    setting, settingBool, putSetting, load, folderContext, state: S, duration, memLimit, memSide,
    showLibrary: () => { renderAll(); }, updateComic: (id, ch) => { const c = S.byId.get(id); if (c) Object.assign(c, ch); }};

  // ------------------------------------------------------------------ start
  let started = false;
  async function startApp() {
    await load();
    if (started) return;
    started = true;
    S.filter = FILTERS.some(f => f[0] === setting('filter', 'all')) ? setting('filter', 'all') : 'all';
    setupLibrary();
    showPage(setting('last_page', 'library'));
    ping();
    // the statistics are made in a quiet moment: when their page slides in, it is ready
    setTimeout(() => { if (S.page !== 'stats' && !document.body.classList.contains('reading')) renderStats(); }, 3500);
    if (setting('language', null) === null) setTimeout(chooseLanguageFirst, 300);
    else if (!settingBool('help_seen', false)) setTimeout(showTour, 350);
  }
  fillIcons(document);
  (async () => {
    try {
      const l = await api('lock');
      document.documentElement.dataset.theme = l.theme || 'dark';
      await I18N.load(l.language || 'system');
      natural = collator();
      I18N.apply(document);
      if (l.locked) { showLock(); return; }
      await startApp();
    } catch (e) {
      document.body.innerHTML = '<div class="empty" style="height:100%"><div class="box"><h2>' + te('A Comic Reader Pro nem érhető el') + '</h2><div class="dim">'
        + esc(e.message) + '</div></div></div>';
    }
  })();
})();
