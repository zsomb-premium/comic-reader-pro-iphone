/* Comic Reader Pro – translations. The Hungarian text is the key: t('Mégse') → 'Cancel'. */
'use strict';
(function () {
  const LANGS = [['hu', 'Magyar'], ['en', 'English']];
  const I = window.I18N = {lang: 'hu', locale: 'hu-HU', dict: {}, LANGS};

  function plural(lang, n) {
    return lang === 'en' ? (Math.abs(n) === 1 ? 0 : 1) : 0;
  }
  function fill(s, args) {
    let i = 0;
    return s.replace(/%(?:(\d+)\$)?([sd%])/g, (m, pos, ty) => ty === '%' ? '%' : String(args[pos ? Number(pos) - 1 : i++]));
  }
  /** Marks a text for translation where it is defined; t() translates it where it is shown. */
  window.N_ = s => s;
  /** The text in the chosen language. */
  window.t = s => { const v = I.dict[s]; return v === undefined || v === '' ? s : v; };
  /** A translated text with %s / %d / %1$s filled in. */
  window.tf = (s, ...a) => fill(window.t(s), a);
  /** A text with a number in it, in the right plural form ("%d comic|%d comics"). */
  window.tn = (s, n, ...a) => {
    let x = window.t(s);
    if (x.indexOf('|') >= 0) { const f = x.split('|'); x = f[Math.min(f.length - 1, plural(I.lang, n))]; }
    return fill(x, [n, ...a]);
  };
  /** Picks the language ("system" = the language of the computer) and loads its table. */
  I.load = async function (want) {
    let code = want && want !== 'system' && LANGS.some(l => l[0] === want) ? want : null;
    if (!code) {
      for (const l of (navigator.languages || [navigator.language || 'en'])) {
        const c = String(l).toLowerCase().split('-')[0];
        if (LANGS.some(x => x[0] === c)) { code = c; break; }
      }
      code = code || 'en';
    }
    const dict = {};
    if (code !== 'hu') {
      // keys.json: the Hungarian texts; <code>.json: their translations in the same order ('' = not translated)
      try {
        const get = async f => { const r = await fetch('i18n/' + f + '.json', {cache: 'no-cache'}); return r.ok ? r.json() : []; };
        const [keys, vals] = await Promise.all([get('keys'), get(code)]);
        keys.forEach((k, i) => { if (vals[i]) dict[k] = vals[i]; });
      } catch (e) { /* stays Hungarian */ }
    }
    I.dict = dict;
    I.lang = code;
    I.locale = code === 'hu' ? 'hu-HU' : 'en';
    document.documentElement.lang = code;
    return code;
  };
  /** Translates the static parts of the page: data-t (text), data-t-title, data-t-ph (placeholder). */
  I.apply = function (root) {
    (root || document).querySelectorAll('[data-t]').forEach(el => { el.textContent = window.t(el.dataset.t); });
    (root || document).querySelectorAll('[data-t-title]').forEach(el => { el.title = window.t(el.dataset.tTitle); });
    (root || document).querySelectorAll('[data-t-ph]').forEach(el => { el.placeholder = window.t(el.dataset.tPh); });
  };
  I.num = n => Number(n).toLocaleString(I.locale);
})();
