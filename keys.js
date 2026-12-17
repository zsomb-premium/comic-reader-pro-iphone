/* Comic Reader Pro – desktop: keyboard shortcuts the user can change (Settings → Keyboard shortcuts).
   Each command has default keys; the changed ones are kept in the "keymap" setting as {command: [keys]}. */
(function () {
  'use strict';
  // [command, group, label (translated text), extra mark after the label, default keys]
  const DEFS = [
    ['r.left', 'reader', N_('Lapozás (nagyításnál előbb a képen mozog)'), '←', ['ArrowLeft']],
    ['r.right', 'reader', N_('Lapozás (nagyításnál előbb a képen mozog)'), '→', ['ArrowRight']],
    ['r.up', 'reader', N_('Fel/le a nagyított képen, különben lapozás'), '↑', ['ArrowUp']],
    ['r.down', 'reader', N_('Fel/le a nagyított képen, különben lapozás'), '↓', ['ArrowDown']],
    ['r.turnLeft', 'reader', N_('Lapozás nagyításnál is'), '←', ['Ctrl+ArrowLeft']],
    ['r.turnRight', 'reader', N_('Lapozás nagyításnál is'), '→', ['Ctrl+ArrowRight']],
    ['r.prev', 'reader', N_('Előző oldal'), '', ['Ctrl+ArrowUp']],
    ['r.next', 'reader', N_('Következő oldal'), '', ['Ctrl+ArrowDown']],
    ['r.stepFwd', 'reader', N_('Következő (előbb végiggörget a nagyított oldalon)'), '', ['Space', 'PageDown']],
    ['r.stepBack', 'reader', N_('Előző'), '', ['Shift+Space', 'PageUp', 'Backspace']],
    ['r.first', 'reader', N_('Első oldal'), '', ['Home']],
    ['r.last', 'reader', N_('Utolsó oldal'), '', ['End']],
    ['r.zoomIn', 'reader', N_('Nagyítás'), '', ['+', '=', 'NumpadAdd']],
    ['r.zoomOut', 'reader', N_('Kicsinyítés'), '', ['-', '_', 'NumpadSubtract']],
    ['r.fitScreen', 'reader', N_('Egész oldal'), '', ['0']],
    ['r.fitOriginal', 'reader', N_('Eredeti méret (100%)'), '', ['1']],
    ['r.fitWidth', 'reader', N_('Szélességhez'), '', ['W']],
    ['r.fitHeight', 'reader', N_('Magassághoz'), '', ['H']],
    ['r.loupe', 'reader', N_('Nagyító (lupe)'), '', ['M']],
    ['r.zoomLock', 'reader', N_('Nagyítás megtartása lapozáskor'), '', ['L']],
    ['r.panels', 'reader', N_('Panelenkénti olvasás'), '', ['P']],
    ['r.double', 'reader', N_('Két oldal egyszerre'), '', ['D']],
    ['r.rotateRight', 'reader', N_('Forgatás jobbra'), '', ['R']],
    ['r.rotateLeft', 'reader', N_('Forgatás balra'), '', ['Shift+R']],
    ['r.bookmark', 'reader', N_('Könyvjelző'), '', ['B']],
    ['r.goto', 'reader', N_('Ugrás oldalra'), '', ['G']],
    ['r.thumbs', 'reader', N_('Oldaláttekintő'), '', ['T']],
    ['r.fullscreen', 'reader', N_('Teljes képernyő'), '', ['F', 'F11']],
    ['r.save', 'reader', N_('Oldal mentése képként'), '', ['Ctrl+S']],
    ['r.prevComic', 'reader', N_('Előző képregény'), '', ['[']],
    ['r.nextComic', 'reader', N_('Következő képregény'), '', [']']],
    ['r.bars', 'reader', N_('Menüsávok'), '', ['Tab']],
    ['r.close', 'reader', N_('Vissza / kilépés a teljes képernyőből'), '', ['Escape']],
    ['a.library', 'app', N_('Könyvtár'), '', ['Ctrl+1']],
    ['a.collections', 'app', N_('Gyűjtemények'), '', ['Ctrl+2']],
    ['a.quiz', 'app', N_('Kvíz'), '', ['Ctrl+3']],
    ['a.stats', 'app', N_('Statisztika'), '', ['Ctrl+4']],
    ['a.settings', 'app', N_('Beállítások'), '', ['Ctrl+5']],
    ['a.search', 'app', N_('Keresés a könyvtárban'), '', ['Ctrl+F']],
    ['a.open', 'app', N_('Fájlok megnyitása'), '', ['Ctrl+O']],
    ['a.rescan', 'app', N_('Újraolvasás most'), '', ['F5']],
    ['a.help', 'app', N_('Használati útmutató'), '', ['F1']],
  ];
  const GROUPS = [['reader', N_('Olvasó')], ['app', N_('Könyvtár')]];
  const DEF = new Map(DEFS.map(d => [d[0], d]));
  let custom = {}, index = {};

  const keysOf = id => custom[id] || DEF.get(id)[4];
  function rebuild() {
    index = {};
    DEFS.forEach(d => {
      const m = index[d[1]] || (index[d[1]] = new Map());
      keysOf(d[0]).forEach(k => { if (!m.has(k)) m.set(k, d[0]); });
    });
  }
  function load(json) {
    try { custom = typeof json === 'string' ? JSON.parse(json || '{}') || {} : json || {}; } catch (e) { custom = {}; }
    Object.keys(custom).forEach(id => { if (!DEF.has(id) || !Array.isArray(custom[id])) delete custom[id]; });
    rebuild();
  }

  // the key of an event as text: modifiers + key, e.g. "Ctrl+Shift+R", "Space", "+", "NumpadAdd"
  function combo(e) {
    let k = e.key;
    if (!k || ['Control', 'Shift', 'Alt', 'Meta', 'AltGraph', 'Dead', 'Unidentified', 'Process', 'CapsLock'].includes(k)) return null;
    if (['NumpadAdd', 'NumpadSubtract', 'NumpadMultiply', 'NumpadDivide'].includes(e.code)) k = e.code;
    if (k === ' ') k = 'Space';
    const one = k.length === 1, letter = one && k.toLowerCase() !== k.toUpperCase();
    if (one) k = k.toUpperCase();
    // AltGr (Ctrl+Alt on Windows) types symbols such as [ ] on many keyboards: it is not a shortcut modifier then
    const altGr = e.getModifierState && e.getModifierState('AltGraph');
    const mods = [];
    if ((e.ctrlKey || e.metaKey) && !(altGr && one && !letter)) mods.push('Ctrl');
    if (e.altKey && !(altGr && one && !letter)) mods.push('Alt');
    if (e.shiftKey && (letter || !one)) mods.push('Shift'); // a symbol already shows the Shift (e.g. "+")
    return mods.concat([k]).join('+');
  }
  /** The command of a key event in a group ('reader' or 'app'), or null. */
  function match(group, e) {
    const c = combo(e), m = index[group];
    return c && m ? m.get(c) || null : null;
  }
  const NAMES = {ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Escape: 'Esc', PageDown: 'Page Down', PageUp: 'Page Up',
    NumpadAdd: 'Num +', NumpadSubtract: 'Num −', NumpadMultiply: 'Num ×', NumpadDivide: 'Num ÷', Delete: 'Del', Insert: 'Ins'};
  /** A key for people: "Ctrl+←", "Szóköz", "Num +". */
  function label(k) {
    const plus = k === '+' || k.endsWith('++'); // the "+" key itself
    const parts = plus ? (k === '+' ? [] : k.slice(0, -2).split('+')) : k.split('+');
    const key = plus ? '+' : parts.pop();
    const de = window.I18N && I18N.lang === 'de'; // German keyboards say "Strg"
    return parts.map(m => m === 'Ctrl' && de ? 'Strg' : m).concat([key === 'Space' ? t('Szóköz') : NAMES[key] || key]).join('+');
  }
  const labels = id => keysOf(id).map(label).join(', ');
  const title = d => t(d[2]) + (d[3] ? ' ' + d[3] : '');

  // ------------------------------------------------------------------ the editor
  async function save() {
    rebuild();
    await App.putSetting('keymap', JSON.stringify(custom));
  }
  function set(id, keys) {
    const def = DEF.get(id)[4];
    if (keys.length === def.length && keys.every((k, i) => k === def[i])) delete custom[id]; else custom[id] = keys;
  }
  function editor(onDone) {
    const {esc, dialog, toast} = App;
    let recording = null; // the command that waits for a key
    const body = '<div class="dim kb-hint">' + esc(t('Új billentyűhöz kattints a + gombra, majd nyomd le a billentyűt (akár Ctrl-lal, Shifttel vagy Alttal). A × törli, a ↺ visszaállítja az alapértelmezést.')) + '</div>'
      + '<div class="kb-list"></div>';
    const d = dialog(t('Billentyűparancsok'), body, [
      {label: t('Az összes alapértelmezett'), action: () => { custom = {}; save(); draw(); return false; }},
      {label: t('Bezárás'), primary: true}], {wide: true, onClose: () => { window.removeEventListener('keydown', onKey, true); if (onDone) onDone(); }});
    const list = d.el.querySelector('.kb-list');
    function draw() {
      list.innerHTML = GROUPS.map(g => '<h3>' + esc(t(g[1])) + '</h3>' + DEFS.filter(x => x[1] === g[0]).map(x => {
        const ks = keysOf(x[0]), changed = !!custom[x[0]];
        return '<div class="kb-row' + (changed ? ' changed' : '') + '" data-id="' + x[0] + '"><span class="kb-name">' + esc(title(x)) + '</span><span class="kb-keys">'
          + (ks.length ? ks.map((k, i) => '<span class="kb-key">' + esc(label(k)) + '<button class="kb-x" data-i="' + i + '" title="' + esc(t('Eltávolítás')) + '">×</button></span>').join('')
            : '<span class="dim">' + esc(t('Nincs billentyű')) + '</span>')
          + (recording === x[0] ? '<span class="kb-key rec">' + esc(t('Nyomd le a billentyűt…')) + '</span>' : '')
          + '</span><button class="icon-btn kb-add" title="' + esc(t('Billentyű hozzáadása')) + '">+</button>'
          + '<button class="icon-btn kb-reset" title="' + esc(t('Alapértelmezés')) + '"' + (changed ? '' : ' disabled') + '>↺</button></div>';
      }).join('')).join('');
      list.querySelectorAll('.kb-row').forEach(r => {
        const id = r.dataset.id;
        r.querySelector('.kb-add').onclick = () => { recording = recording === id ? null : id; draw(); };
        r.querySelector('.kb-reset').onclick = () => { delete custom[id]; recording = null; save(); draw(); };
        r.querySelectorAll('.kb-x').forEach(b => b.onclick = () => {
          const ks = keysOf(id).slice();
          ks.splice(Number(b.dataset.i), 1);
          set(id, ks);
          save();
          draw();
        });
      });
    }
    function onKey(e) {
      if (!recording) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape' && !e.ctrlKey && !e.shiftKey && !e.altKey) { recording = null; draw(); return; }
      const c = combo(e);
      if (!c) return;
      const id = recording, group = DEF.get(id)[1];
      recording = null;
      // the key leaves the command of the same group that had it
      DEFS.forEach(x => {
        if (x[0] === id || x[1] !== group) return;
        const ks = keysOf(x[0]);
        if (ks.includes(c)) {
          set(x[0], ks.filter(k => k !== c));
          toast(tf('Áthelyezve innen: %s', title(x)), 2500);
        }
      });
      const ks = keysOf(id);
      if (!ks.includes(c)) set(id, ks.concat([c]));
      save();
      draw();
    }
    window.addEventListener('keydown', onKey, true);
    draw();
  }

  window.Keys = {load, match, combo, label, labels, editor, defs: DEFS, title};
})();
