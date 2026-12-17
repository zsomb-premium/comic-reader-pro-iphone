(function () {
/* Comic Reader Pro – iPhone/iPad back end (runs inside the page; replaces the native C++ core).
   Part 1: helpers, storage, library model (port of winapp/src/store.cpp, core.cpp, features.cpp). */
'use strict';
const VERSION = "3.13";
const BADGE_GROUPS = [{"id": "read", "hu": "Olvasás", "en": "Reading"}, {"id": "streak", "hu": "Sorozatok és napszak", "en": "Streaks and time of day"}, {"id": "volume", "hu": "Oldalak és idő", "en": "Pages and time"}, {"id": "library", "hu": "Könyvtár", "en": "Library"}, {"id": "more", "hu": "Értékelés és más", "en": "Ratings and more"}, {"id": "quiz", "hu": "Kvíz", "en": "Quiz"}, {"id": "who", "hu": "Ki vagyok én?", "en": "Who am I?"}, {"id": "level", "hu": "Szint", "en": "Level"}];
const BADGE_DEFS = [{"group": "read", "id": "read1", "emoji": "📖", "metric": "read", "target": 1, "hu": "Első képregény", "en": "First comic", "descHu": "Olvass végig egy képregényt", "descEn": "Read a comic to the end"}, {"group": "read", "id": "read10", "emoji": "📚", "metric": "read", "target": 10, "hu": "Könyvmoly", "en": "Bookworm", "descHu": "Olvass végig 10 képregényt", "descEn": "Read 10 comics to the end"}, {"group": "read", "id": "read25", "emoji": "🔖", "metric": "read", "target": 25, "hu": "Negyedszáz", "en": "Twenty-five", "descHu": "Olvass végig 25 képregényt", "descEn": "Read 25 comics to the end"}, {"group": "read", "id": "read50", "emoji": "🎖️", "metric": "read", "target": 50, "hu": "Félszáz", "en": "Fifty", "descHu": "Olvass végig 50 képregényt", "descEn": "Read 50 comics to the end"}, {"group": "read", "id": "read100", "emoji": "🏆", "metric": "read", "target": 100, "hu": "Százas klub", "en": "The 100 Club", "descHu": "Olvass végig 100 képregényt", "descEn": "Read 100 comics to the end"}, {"group": "read", "id": "read250", "emoji": "💎", "metric": "read", "target": 250, "hu": "Szakértő olvasó", "en": "Expert reader", "descHu": "Olvass végig 250 képregényt", "descEn": "Read 250 comics to the end"}, {"group": "read", "id": "read500", "emoji": "👑", "metric": "read", "target": 500, "hu": "Képregény-legenda", "en": "Comic legend", "descHu": "Olvass végig 500 képregényt", "descEn": "Read 500 comics to the end"}, {"group": "read", "id": "read1000", "emoji": "🌟", "metric": "read", "target": 1000, "hu": "Ezres klub", "en": "The 1000 Club", "descHu": "Olvass végig 1000 képregényt", "descEn": "Read 1,000 comics to the end"}, {"group": "streak", "id": "streak3", "emoji": "✨", "metric": "streak", "target": 3, "hu": "Hármas sorozat", "en": "Three in a row", "descHu": "Olvass 3 egymást követő napon", "descEn": "Read on 3 days in a row"}, {"group": "streak", "id": "streak7", "emoji": "🔥", "metric": "streak", "target": 7, "hu": "Egyhetes lendület", "en": "One-week streak", "descHu": "Olvass 7 egymást követő napon", "descEn": "Read on 7 days in a row"}, {"group": "streak", "id": "streak30", "emoji": "☄️", "metric": "streak", "target": 30, "hu": "Kitartó olvasó", "en": "Steadfast reader", "descHu": "Olvass 30 egymást követő napon", "descEn": "Read on 30 days in a row"}, {"group": "streak", "id": "streak100", "emoji": "🌋", "metric": "streak", "target": 100, "hu": "Megszállott", "en": "Devoted", "descHu": "Olvass 100 egymást követő napon", "descEn": "Read on 100 days in a row"}, {"group": "streak", "id": "night", "emoji": "🦉", "metric": "night", "target": 1, "hu": "Éjjeli bagoly", "en": "Night owl", "descHu": "Olvass éjfél után", "descEn": "Read after midnight"}, {"group": "streak", "id": "early", "emoji": "🐦", "metric": "early", "target": 1, "hu": "Korán kelő", "en": "Early bird", "descHu": "Olvass hajnali 5 és 7 óra között", "descEn": "Read between 5 and 7 in the morning"}, {"group": "volume", "id": "pages1k", "emoji": "📄", "metric": "pages", "target": 1000, "hu": "Ezer oldal", "en": "A thousand pages", "descHu": "Olvass el összesen 1000 oldalt", "descEn": "Read 1,000 pages in total"}, {"group": "volume", "id": "pages10k", "emoji": "📃", "metric": "pages", "target": 10000, "hu": "Tízezer oldal", "en": "Ten thousand pages", "descHu": "Olvass el összesen 10 000 oldalt", "descEn": "Read 10,000 pages in total"}, {"group": "volume", "id": "pages50k", "emoji": "📜", "metric": "pages", "target": 50000, "hu": "Ötvenezer oldal", "en": "Fifty thousand pages", "descHu": "Olvass el összesen 50 000 oldalt", "descEn": "Read 50,000 pages in total"}, {"group": "volume", "id": "hours10", "emoji": "⏰", "metric": "hours", "target": 10, "hu": "Tíz óra", "en": "Ten hours", "descHu": "Olvass összesen 10 órát", "descEn": "Read for 10 hours in total"}, {"group": "volume", "id": "hours24", "emoji": "⏱️", "metric": "hours", "target": 24, "hu": "Egy teljes nap", "en": "A whole day", "descHu": "Olvass összesen 24 órát", "descEn": "Read for 24 hours in total"}, {"group": "volume", "id": "hours100", "emoji": "⌛", "metric": "hours", "target": 100, "hu": "Százórás", "en": "A hundred hours", "descHu": "Olvass összesen 100 órát", "descEn": "Read for 100 hours in total"}, {"group": "library", "id": "added10", "emoji": "🗂️", "metric": "added", "target": 10, "hu": "Gyűjtögető", "en": "Getting started", "descHu": "Adj hozzá 10 képregényt a könyvtáradhoz", "descEn": "Add 10 comics to your library"}, {"group": "library", "id": "added100", "emoji": "🗃️", "metric": "added", "target": 100, "hu": "Gyűjtő", "en": "Collector", "descHu": "Adj hozzá 100 képregényt a könyvtáradhoz", "descEn": "Add 100 comics to your library"}, {"group": "library", "id": "added1000", "emoji": "🏛️", "metric": "added", "target": 1000, "hu": "Nagy gyűjtő", "en": "Big collector", "descHu": "Adj hozzá 1000 képregényt a könyvtáradhoz", "descEn": "Add 1,000 comics to your library"}, {"group": "library", "id": "added10000", "emoji": "🏰", "metric": "added", "target": 10000, "hu": "Archívum", "en": "The archive", "descHu": "Adj hozzá 10 000 képregényt a könyvtáradhoz", "descEn": "Add 10,000 comics to your library"}, {"group": "library", "id": "series", "emoji": "🧩", "metric": "series", "target": 1, "hu": "Sorozatfaló", "en": "Series binger", "descHu": "Olvass végig egy legalább 5 részes gyűjteményt", "descEn": "Finish a collection of at least 5 parts"}, {"group": "library", "id": "series5", "emoji": "🧱", "metric": "series", "target": 5, "hu": "Sorozatbajnok", "en": "Series champion", "descHu": "Olvass végig 5 legalább 5 részes gyűjteményt", "descEn": "Finish 5 collections of at least 5 parts"}, {"group": "library", "id": "fav1", "emoji": "❤️", "metric": "favs", "target": 1, "hu": "Első kedvenc", "en": "First favourite", "descHu": "Jelölj meg egy képregényt kedvencnek", "descEn": "Mark a comic as a favourite"}, {"group": "library", "id": "fav25", "emoji": "💖", "metric": "favs", "target": 25, "hu": "Rajongó", "en": "Fan", "descHu": "Jelölj meg 25 képregényt kedvencnek", "descEn": "Mark 25 comics as favourites"}, {"group": "library", "id": "bm1", "emoji": "📑", "metric": "bookmarks", "target": 1, "hu": "Első könyvjelző", "en": "First bookmark", "descHu": "Tegyél könyvjelzőt egy oldalra", "descEn": "Bookmark a page"}, {"group": "library", "id": "bm25", "emoji": "📌", "metric": "bookmarks", "target": 25, "hu": "Jelölgető", "en": "Bookmarker", "descHu": "Tegyél 25 könyvjelzőt", "descEn": "Add 25 bookmarks"}, {"group": "library", "id": "coll1", "emoji": "📁", "metric": "collections", "target": 1, "hu": "Rendszerező", "en": "Organizer", "descHu": "Készíts egy saját gyűjteményt", "descEn": "Make a collection of your own"}, {"group": "library", "id": "coll10", "emoji": "🗄️", "metric": "collections", "target": 10, "hu": "Polcrendező", "en": "Shelf keeper", "descHu": "Készíts 10 saját gyűjteményt", "descEn": "Make 10 collections of your own"}, {"group": "more", "id": "rated1", "emoji": "⭐", "metric": "rated", "target": 1, "hu": "Első értékelés", "en": "First rating", "descHu": "Értékelj egy képregényt", "descEn": "Rate a comic"}, {"group": "more", "id": "rated10", "emoji": "🎭", "metric": "rated", "target": 10, "hu": "Kritikus", "en": "Critic", "descHu": "Értékelj 10 képregényt", "descEn": "Rate 10 comics"}, {"group": "more", "id": "rated50", "emoji": "🧐", "metric": "rated", "target": 50, "hu": "Főkritikus", "en": "Chief critic", "descHu": "Értékelj 50 képregényt", "descEn": "Rate 50 comics"}, {"group": "more", "id": "notes5", "emoji": "📝", "metric": "notes", "target": 5, "hu": "Jegyzetelő", "en": "Note-taker", "descHu": "Írj jegyzetet 5 képregényhez", "descEn": "Write notes on 5 comics"}, {"group": "more", "id": "transfer", "emoji": "🧳", "metric": "transfer", "target": 1, "hu": "Költözés", "en": "Moving day", "descHu": "Mentsd el vagy töltsd be az előzményeidet", "descEn": "Save or load your history file"}, {"group": "quiz", "id": "quiz11", "emoji": "🎓", "metric": "quiz", "target": 11, "hu": "Kvízújonc", "en": "Quiz rookie", "descHu": "Érj el 10-nél több pontot a klasszikus kvízben", "descEn": "Score more than 10 points in the classic quiz"}, {"group": "quiz", "id": "quiz25", "emoji": "🧠", "metric": "quiz", "target": 26, "hu": "Kvízmester", "en": "Quiz master", "descHu": "Érj el 25-nél több pontot a klasszikus kvízben", "descEn": "Score more than 25 points in the classic quiz"}, {"group": "quiz", "id": "quiz40", "emoji": "🏅", "metric": "quiz", "target": 41, "hu": "Kvízlegenda", "en": "Quiz legend", "descHu": "Érj el 40-nél több pontot a klasszikus kvízben", "descEn": "Score more than 40 points in the classic quiz"}, {"group": "quiz", "id": "games10", "emoji": "🎮", "metric": "quizGames", "target": 10, "hu": "Játékos", "en": "Player", "descHu": "Játssz le 10 klasszikus kvízjátékot", "descEn": "Play 10 classic quiz games"}, {"group": "quiz", "id": "games50", "emoji": "🕹️", "metric": "quizGames", "target": 50, "hu": "Kvízfüggő", "en": "Quiz addict", "descHu": "Játssz le 50 klasszikus kvízjátékot", "descEn": "Play 50 classic quiz games"}, {"group": "quiz", "id": "daily1", "emoji": "📅", "metric": "daily", "target": 1, "hu": "Napi kihívó", "en": "Daily challenger", "descHu": "Teljesíts egy napi kvízkihívást", "descEn": "Complete a daily quiz challenge"}, {"group": "quiz", "id": "daily7", "emoji": "🗓️", "metric": "daily", "target": 7, "hu": "Heti játékos", "en": "Weekly player", "descHu": "Teljesíts 7 napi kvízkihívást", "descEn": "Complete 7 daily quiz challenges"}, {"group": "quiz", "id": "daily30", "emoji": "🏵️", "metric": "daily", "target": 30, "hu": "Havi bajnok", "en": "Monthly champion", "descHu": "Teljesíts 30 napi kvízkihívást", "descEn": "Complete 30 daily quiz challenges"}, {"group": "quiz", "id": "dailyPerfect", "emoji": "🎯", "metric": "dailyPerfect", "target": 1, "hu": "Hibátlan nap", "en": "Perfect day", "descHu": "Válaszolj jól a napi kihívás mind a 10 kérdésére", "descEn": "Answer all 10 questions of the daily challenge correctly"}, {"group": "quiz", "id": "dailyPerfect5", "emoji": "🥇", "metric": "dailyPerfect", "target": 5, "hu": "Ötszörös hibátlan", "en": "Five perfect days", "descHu": "Légy hibátlan a napi kihívásban 5 különböző napon", "descEn": "Be perfect in the daily challenge on 5 different days"}, {"group": "quiz", "id": "dailyStreak7", "emoji": "⚡", "metric": "dailyStreak", "target": 7, "hu": "Napi sorozat", "en": "Daily streak", "descHu": "Teljesítsd a napi kihívást 7 egymást követő napon", "descEn": "Complete the daily challenge on 7 days in a row"}, {"group": "who", "id": "who10", "emoji": "🕵️", "metric": "who", "target": 10, "hu": "Detektív", "en": "Detective", "descHu": "Találj ki 10 szereplőt a „Ki vagyok én?” játékban", "descEn": "Guess 10 characters in the “Who am I?” game"}, {"group": "who", "id": "who50", "emoji": "🔎", "metric": "who", "target": 50, "hu": "Nyomozó", "en": "Investigator", "descHu": "Találj ki 50 szereplőt a „Ki vagyok én?” játékban", "descEn": "Guess 50 characters in the “Who am I?” game"}, {"group": "who", "id": "who200", "emoji": "🛡️", "metric": "who", "target": 200, "hu": "Főfelügyelő", "en": "Chief inspector", "descHu": "Találj ki 200 szereplőt a „Ki vagyok én?” játékban", "descEn": "Guess 200 characters in the “Who am I?” game"}, {"group": "who", "id": "whoFirst", "emoji": "💡", "metric": "whoFirst", "target": 1, "hu": "Első ránézésre", "en": "At first glance", "descHu": "Találj ki egy szereplőt az első segítségből", "descEn": "Guess a character from the first hint"}, {"group": "who", "id": "whoFirst10", "emoji": "👁️", "metric": "whoFirst", "target": 10, "hu": "Sasszem", "en": "Eagle eye", "descHu": "Találj ki 10 szereplőt az első segítségből", "descEn": "Guess 10 characters from the first hint"}, {"group": "who", "id": "whoPerfect", "emoji": "🎩", "metric": "whoPerfect", "target": 1, "hu": "Tökéletes nyomozás", "en": "Perfect case", "descHu": "Találd ki mind a 10 szereplőt egy játékban", "descEn": "Guess all 10 characters in one game"}, {"group": "level", "id": "level5", "emoji": "🌱", "metric": "level", "target": 5, "hu": "Ötödik szint", "en": "Level five", "descHu": "Érd el az 5. szintet", "descEn": "Reach level 5"}, {"group": "level", "id": "level10", "emoji": "🚀", "metric": "level", "target": 10, "hu": "Tízes szint", "en": "Level ten", "descHu": "Érd el a 10. szintet", "descEn": "Reach level 10"}, {"group": "level", "id": "level25", "emoji": "🛸", "metric": "level", "target": 25, "hu": "Huszonötös szint", "en": "Level 25", "descHu": "Érd el a 25. szintet", "descEn": "Reach level 25"}, {"group": "level", "id": "level50", "emoji": "🌌", "metric": "level", "target": 50, "hu": "Ötvenes szint", "en": "Level 50", "descHu": "Érd el az 50. szintet", "descEn": "Reach level 50"}];
const IMG_RE = /\.(jpe?g|png|webp|gif|avif|bmp)$/i;
const MIME = {jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', bmp: 'image/bmp'};

class HttpError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const fail = (c, m) => { throw new HttpError(c, m); };
const now = () => Date.now();
const natCmp = (a, b) => a.localeCompare(b, undefined, {numeric: true, sensitivity: 'base'});
const fold = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/ß/g, 'ss').replace(/ø/g, 'o').replace(/đ/g, 'd').replace(/ł/g, 'l').replace(/æ/g, 'ae').replace(/œ/g, 'oe');
const extOf = n => { const m = /\.([^./\\]+)$/.exec(n); return m ? m[1].toLowerCase() : ''; };
const strip = n => n.replace(/\.[^./\\]+$/, '');
const jstring = v => (typeof v === 'string' ? v : v === null || v === undefined ? 'null' : typeof v === 'boolean' ? (v ? 'true' : 'false') : String(v));
const num = (v, d) => { const x = Number(v); return Number.isFinite(x) ? Math.trunc(x) : d; };

// ---------------------------------------------------------------- IndexedDB
const dbp = new Promise((ok, no) => {
  const r = indexedDB.open('crp-ios', 1);
  r.onupgradeneeded = () => { const d = r.result; ['kv', 'files', 'covers'].forEach(s => d.createObjectStore(s)); };
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
function idb(store, mode, fn) {
  return dbp.then(db => new Promise((ok, no) => {
    const t = db.transaction(store, mode);
    const rq = fn(t.objectStore(store));
    t.oncomplete = () => ok(rq && rq.result);
    t.onerror = t.onabort = () => no(t.error || new Error('db'));
  }));
}
const kvGet = k => idb('kv', 'readonly', s => s.get(k));
const kvPut = (k, v) => idb('kv', 'readwrite', s => s.put(v, k));
const fileGet = id => idb('files', 'readonly', s => s.get(id));
const filePut = (id, b) => idb('files', 'readwrite', s => s.put(b, id));
const fileDel = id => idb('files', 'readwrite', s => s.delete(id));
const coverGet = k => idb('covers', 'readonly', s => s.get(k));
const coverPut = (k, b) => idb('covers', 'readwrite', s => s.put(b, k));
const coverClear = () => idb('covers', 'readwrite', s => s.clear());
const coverKeys = () => idb('covers', 'readonly', s => s.getAllKeys());

// ---------------------------------------------------------------- state
let S = null, version = 1, saveTimer = 0, unlocked = true, failedUntil = 0, failures = 0;
let scanning = false, scanMessage = '';
function fresh() {
  return {next: 1, comics: {}, colls: [], ignored: [], queue: [], log: {}, lvAdded: [], lvRead: [], lvQuiz: 0, badges: {}, flags: [], settings: {}};
}
function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 700); }
function saveNow() { clearTimeout(saveTimer); saveTimer = 0; return S ? kvPut('state', S).catch(() => {}) : Promise.resolve(); }
function changed() { saveSoon(); version++; }
addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });

const setting = (k, d) => (S.settings[k] === undefined ? d : S.settings[k]);
const settingBool = (k, d) => { const v = S.settings[k]; return v === undefined ? d : v === 'true' || v === '1'; };
const settingInt = (k, d) => { const v = parseInt(S.settings[k], 10); return Number.isFinite(v) ? v : d; };

const comics = () => Object.values(S.comics).sort((a, b) => a.id - b.id);
const byId = id => S.comics[id] || null;
function findComic(id) {
  const n = Number(id);
  if (id === '' || id === undefined || !Number.isInteger(n)) fail(400, 'Hibás azonosító');
  const c = byId(n);
  if (!c) fail(404, 'A képregény nincs a könyvtárban');
  return c;
}
const histKey = c => levelKey(c.path, c.size);
function levelKey(name, size) { return String(name).trim().replace(/^.*[\\/]/, '').toLowerCase() + '|' + size; }
function titleFromName(name) {
  let t = strip(name).replace(/_/g, ' ').trim();
  const l = t.toLowerCase();
  for (const e of ['.cbz', '.cbr', '.cbt', '.cb7', '.tar', '.zip', '.rar', '.7z']) if (l.endsWith(e)) { t = t.slice(0, t.length - e.length); break; }
  return t || name;
}
const typeLabel = c => c.type || extOf(c.path).toUpperCase();
function coverKey(c) {
  let h = 0; const r = c.rotation || '';
  for (let i = 0; i < r.length; i++) h = (Math.imul(h, 31) + r.charCodeAt(i)) | 0;
  return c.id + '_' + (c.coverPage || 0) + '_' + (c.cv || 0) + '_' + (Math.abs(h) % 997);
}
function comicList(c) {
  const m = {id: c.id, title: c.title, path: c.path, root: '', size: c.size, added: c.added};
  if (c.folder) m.folder = c.folder;
  if (c.lastRead > 0) m.lastRead = c.lastRead;
  if (c.page > 0) m.page = c.page;
  if (c.scrollFrac) m.frac = c.scrollFrac;
  if (c.pages > 0) m.pages = c.pages;
  if (c.finished) { m.finished = true; m.finishedAt = c.finishedAt; }
  if (c.favorite) m.favorite = true;
  const t = typeLabel(c); if (t) m.type = t;
  if (c.direction >= 0) m.direction = c.direction;
  if (c.rotation) m.rotation = c.rotation;
  if (c.coverPage > 0) m.coverPage = c.coverPage;
  if (c.bookmarks && c.bookmarks.length) m.bookmarks = c.bookmarks;
  if (c.rating > 0) m.rating = c.rating;
  if (c.note) m.note = c.note;
  m.cover = coverKey(c);
  return m;
}
function comicFull(c) {
  return {id: c.id, title: c.title, path: c.path, root: '', rootName: '', folder: c.folder || '', size: c.size, added: c.added, lastRead: c.lastRead || 0,
    page: c.page || 0, frac: c.scrollFrac || 0, pages: c.pages || 0, finished: !!c.finished, finishedAt: c.finishedAt || 0, favorite: !!c.favorite, dir: false,
    type: typeLabel(c), direction: c.direction === undefined ? -1 : c.direction, rotation: c.rotation || '', coverPage: c.coverPage || 0,
    bookmarks: c.bookmarks || [], rating: c.rating || 0, note: c.note || '', cover: coverKey(c)};
}

// ---------------------------------------------------------------- series key (port of core.cpp serieskey)
const SK = (() => {
  const isSep = c => '_.,:;#+~-–—/\\!?\'"&'.includes(c);
  const tokens = s => {
    let t = '';
    for (let i = 0; i < s.length;) {
      const c = s[i], close = c === '(' ? ')' : c === '[' ? ']' : c === '{' ? '}' : '';
      if (close) { const e = s.indexOf(close, i + 1); if (e >= 0) { t += ' '; i = e + 1; continue; } }
      t += isSep(c) ? ' ' : c; i++;
    }
    return t.split(/[ \t\n\v\f\r]+/).filter(Boolean);
  };
  const numTok = t => /^(?:v|vol|no|nr|n|t|ch|c|ep|e|p)?[0-9]+(?:[a-z])?$/.test(t);
  const FILLER = new Set(['vol', 'volume', 'issue', 'no', 'nr', 'number', 'num', 'part', 'pt', 'chapter', 'ch', 'book', 'tome', 'tpb', 'episode', 'ep', 'resz', 'kotet', 'fejezet', 'szam', 'evfolyam', 'of', 'the', 'a', 'az']);
  const JUNK = new Set(['digital', 'scan', 'scans', 'c2c', 'hd', 'hq', 'webrip', 'web', 'dcp', 'empire', 'zone', 'fixed', 'hun', 'eng', 'magyar', 'english']);
  const numberIndex = f => {
    for (let i = f.length - 1; i >= 1; i--) {
      const t = f[i];
      if (JUNK.has(t)) continue;
      if (numTok(t)) return (i >= 2 && f[i - 1] === 'of' && numTok(f[i - 2])) ? i - 2 : i;
    }
    return -1;
  };
  const join = (f, end) => f.slice(0, end).join(' ');
  const of = title => {
    const f = tokens(fold(title)), idx = numberIndex(f);
    if (idx <= 0) return '';
    let end = idx;
    while (end > 0 && FILLER.has(f[end - 1])) end--;
    if (end <= 0) return '';
    const key = join(f, end);
    return key.replace(/ /g, '').length >= 3 ? key : '';
  };
  const ofOrTitle = title => {
    const k = of(title);
    if (k) return k;
    return tokens(fold(title)).filter(t => !JUNK.has(t)).join(' ');
  };
  const issue = title => {
    const f = tokens(fold(title)), idx = numberIndex(f);
    if (idx <= 0) return -1;
    const tok = f[idx];
    let from = 0;
    while (from < tok.length && tok[from] >= 'a' && tok[from] <= 'z') from++;
    const len = tok.length - from;
    if (len < 1 || len > 6) return -1;
    const digits = tok.slice(from);
    if (!/^[0-9]+$/.test(digits)) return -1;
    const n = parseInt(digits, 10);
    if (len === 4 && n >= 1900 && n <= 2100) return -1;
    return n;
  };
  const missing = titles => {
    const have = new Set();
    titles.forEach(t => { const n = issue(t); if (n >= 0) have.add(n); });
    const out = [];
    if (have.size < 2) return out;
    let total = 0, prev = null;
    for (const n of Array.from(have).sort((a, b) => a - b)) {
      if (prev !== null && n - prev > 1) { out.push([prev + 1, n - 1]); total += n - prev - 1; }
      prev = n;
    }
    return total > 200 ? [] : out;
  };
  const rangesText = r => {
    let sb = '';
    for (const x of r) {
      if (sb) sb += ', ';
      sb += x[0];
      if (x[1] > x[0]) { sb += x[1] === x[0] + 1 ? ', ' : '–'; sb += x[1]; }
    }
    return sb;
  };
  const rangesCount = r => r.reduce((n, x) => n + x[1] - x[0] + 1, 0);
  const SMALL = new Set(['of', 'the', 'and', 'in', 'on', 'a', 'an', 'az', 'es', 'és', 'de', 'la', 'le', 'der', 'die']);
  const capitalize = s => {
    let sb = '';
    for (const w of s.split(' ')) {
      if (!w) continue;
      const first = !sb;
      if (!first) sb += ' ';
      sb += (!first && SMALL.has(w)) ? w : w[0].toUpperCase() + w.slice(1);
    }
    return sb;
  };
  const displayName = title => {
    const orig = tokens(title), f = tokens(fold(title));
    if (orig.length !== f.length) return capitalize(of(title));
    const idx = numberIndex(f);
    if (idx <= 0) return title;
    let end = idx;
    while (end > 0 && FILLER.has(f[end - 1])) end--;
    let s = join(orig, end).trim();
    if (s === s.toLowerCase()) s = capitalize(s);
    return s || title;
  };
  return {of, ofOrTitle, issue, missing, rangesText, rangesCount, displayName};
})();

// ---------------------------------------------------------------- collections, queue
const coll = id => S.colls.find(k => k.id === id) || null;
const members = k => k.items.filter(e => !e[1]).map(e => e[0]);
function createColl(name, auto, key) {
  const k = {id: S.next++, name, auto: !!auto, key: key || '', created: now(), items: []};
  S.colls.push(k);
  return k;
}
function setInColl(kid, cid, inn) {
  const k = coll(kid); if (!k) return;
  const i = k.items.findIndex(e => e[0] === cid);
  if (inn) { if (i >= 0) k.items[i][1] = false; else k.items.push([cid, false]); }
  else if (k.auto) { if (i >= 0) k.items[i][1] = true; else k.items.push([cid, true]); }
  else if (i >= 0) k.items.splice(i, 1);
}
function deleteColl(id) {
  const i = S.colls.findIndex(k => k.id === id);
  if (i < 0) return;
  if (S.colls[i].auto && S.colls[i].key && !S.ignored.includes(S.colls[i].key)) S.ignored.push(S.colls[i].key);
  S.colls.splice(i, 1);
}
const collectionsOf = cid => S.colls.filter(k => k.items.some(e => e[0] === cid && !e[1]));
function setQueued(id, on) { S.queue = S.queue.filter(x => x !== id); if (on) S.queue.push(id); }
function removeComic(id) {
  delete S.comics[id];
  S.queue = S.queue.filter(x => x !== id);
  S.colls.forEach(k => { k.items = k.items.filter(e => e[0] !== id); });
  S.colls = S.colls.filter(k => !(k.auto && members(k).length < 2));
}
const singleColls = () => settingBool('auto_collections_single', true);
function autoCollections() {
  if (!settingBool('auto_collections', true)) return 0;
  const single = singleColls();
  const groups = new Map();
  for (const c of comics()) {
    const key = single ? SK.ofOrTitle(c.title) : SK.of(c.title);
    if (!key) continue;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(c);
  }
  const byKey = new Map(S.colls.filter(k => k.key).map(k => [k.key, k]));
  let created = 0;
  for (const [key, ms] of groups) {
    if (ms.length < (single ? 1 : 2) || S.ignored.includes(key)) continue;
    let k = byKey.get(key);
    if (!k) {
      ms.sort((a, b) => natCmp(fold(a.title), fold(b.title)));
      k = createColl(SK.displayName(ms[0].title), true, key);
      created++;
    }
    for (const c of ms) if (!k.items.some(e => e[0] === c.id)) k.items.push([c.id, false]);
  }
  return created;
}

// ---------------------------------------------------------------- statistics, level, badges
const pad2 = n => String(n).padStart(2, '0');
const dayKey = ms => { const d = new Date(ms); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
const dayAgo = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return dayKey(d.getTime()); };
const nextDay = k => { const [y, m, d] = k.split('-').map(Number); return dayKey(new Date(y, m - 1, d + 1, 12).getTime()); };
const startOfDayAgo = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d.getTime(); };
function durationText(s) {
  if (s < 60) return s + ' mp';
  const m = Math.floor(s / 60);
  return m < 60 ? m + ' p' : Math.floor(m / 60) + ' ó ' + (m % 60) + ' p';
}
function logReading(id, seconds, pages) {
  if (seconds <= 0 && pages <= 0) return;
  if (seconds > 0) {
    const h = new Date().getHours();
    if (h < 5) addFlag('night'); else if (h < 7) addFlag('early');
  }
  const day = (S.log[dayKey(now())] = S.log[dayKey(now())] || {});
  const v = (day[id] = day[id] || [0, 0]);
  v[0] += Math.max(0, seconds); v[1] += Math.max(0, pages);
}
function addFlag(f) { if (!S.flags.includes(f)) S.flags.push(f); }
function statsCompute(days) {
  const s = {days, pages: 0, seconds: 0, finished: 0, comics: 0, streak: 0, bestStreak: 0, activeDays: 0, chartPages: [], chartSeconds: [], chartLabels: [], chartDays: [], top: []};
  const from = days > 0 ? dayAgo(days - 1) : '';
  const perComic = new Map(), perDay = {}, active = [], read = new Set();
  for (const day of Object.keys(S.log).sort()) {
    let sec = 0, pg = 0;
    const inRange = !from || day >= from;
    for (const [cid, v] of Object.entries(S.log[day])) {
      sec += v[0]; pg += v[1];
      if (inRange) {
        const p = perComic.get(cid) || [0, 0]; p[0] += v[0]; p[1] += v[1]; perComic.set(cid, p);
        read.add(cid);
      }
    }
    perDay[day] = [sec, pg];
    if (pg > 0 || sec >= 60) active.push(day);
    if (inRange) { s.seconds += sec; s.pages += pg; }
  }
  s.comics = read.size;
  const chartDays = days === 7 ? 7 : 30;
  const LETTERS = ['V', 'H', 'K', 'Sze', 'Cs', 'P', 'Szo'];
  for (let i = 0; i < chartDays; i++) {
    const k = dayAgo(chartDays - 1 - i), e = perDay[k];
    s.chartDays.push(k); s.chartPages.push(e ? e[1] : 0); s.chartSeconds.push(e ? e[0] : 0);
    const [y, m, d] = k.split('-').map(Number);
    s.chartLabels.push(chartDays === 7 ? LETTERS[new Date(y, m - 1, d).getDay()] : String(d));
  }
  const set = new Set(active);
  for (const d of active) if (!from || d >= from) s.activeDays++;
  const off = set.has(dayAgo(0)) ? 0 : 1;
  let streak = 0;
  while (set.has(dayAgo(off + streak))) streak++;
  s.streak = streak;
  let best = 0, run = 0, prev = '';
  for (const d of active) { run = prev ? (nextDay(prev) === d ? run + 1 : 1) : 1; best = Math.max(best, run); prev = d; }
  s.bestStreak = Math.max(best, streak);
  const since = days > 0 ? startOfDayAgo(days - 1) : 0;
  for (const c of comics()) if (c.finished && c.finishedAt >= since) s.finished++;
  const tops = Array.from(perComic.entries()).sort((a, b) => b[1][0] - a[1][0]);
  for (const [cid, v] of tops) {
    const c = byId(Number(cid)); if (!c) continue;
    s.top.push({id: c.id, title: c.title, duration: durationText(v[0]), seconds: v[0], pages: v[1]});
    if (s.top.length >= 5) break;
  }
  return s;
}
function levelCounts() {
  const readIds = new Set();
  for (const day of Object.values(S.log)) for (const [cid, v] of Object.entries(day)) if (v[0] > 0 || v[1] > 0) readIds.add(Number(cid));
  const added = new Set(S.lvAdded), read = new Set(S.lvRead);
  let ch = false;
  for (const c of comics()) {
    const k = levelKey(c.path, c.size);
    if (!added.has(k)) { added.add(k); ch = true; }
    if (c.finished && readIds.has(c.id) && !read.has(k)) { read.add(k); ch = true; }
  }
  if (ch) { S.lvAdded = Array.from(added); S.lvRead = Array.from(read); saveSoon(); }
  return [read.size, added.size, S.lvQuiz];
}
const levelOf = (r, a, b) => 1 + Math.floor(r / 5) + Math.floor(a / 5) + Math.max(0, b);
function levelJson() {
  const c = levelCounts();
  return {level: levelOf(c[0], c[1], c[2]), read: c[0], added: c[1], quiz: c[2], perRead: 5, perAdded: 5};
}
function badgeMetrics() {
  const m = {}, lv = levelCounts();
  m.read = lv[0]; m.added = lv[1]; m.level = levelOf(lv[0], lv[1], lv[2]);
  const st = statsCompute(0);
  m.streak = st.bestStreak; m.pages = st.pages; m.hours = Math.floor(st.seconds / 3600);
  m.night = S.flags.includes('night') ? 1 : 0; m.early = S.flags.includes('early') ? 1 : 0; m.transfer = S.flags.includes('transfer') ? 1 : 0;
  let favs = 0, bm = 0, rated = 0, notes = 0;
  for (const c of comics()) { if (c.favorite) favs++; bm += (c.bookmarks || []).length; if (c.rating > 0) rated++; if (c.note) notes++; }
  m.favs = favs; m.bookmarks = bm; m.rated = rated; m.notes = notes;
  let own = 0, series = 0;
  for (const k of S.colls) {
    if (!k.auto) own++;
    const ids = members(k);
    if (ids.length < 5) continue;
    if (ids.every(id => { const c = byId(id); return c && c.finished; })) series++;
  }
  m.collections = own; m.series = series;
  return m;
}
const HIDDEN_BADGE_GROUPS = new Set(['quiz', 'who']);
function badgesState() {
  const metrics = badgeMetrics();
  const defs = BADGE_DEFS.filter(d => !HIDDEN_BADGE_GROUPS.has(d.group));
  const value = d => Math.max(0, Math.min(d.target, metrics[d.metric] || 0));
  const fresh = [];
  for (const d of defs) if (value(d) >= d.target && !S.badges[d.id]) { S.badges[d.id] = now(); fresh.push(d.id); }
  if (fresh.length) saveSoon();
  return {
    badges: defs.map(d => ({id: d.id, group: d.group, emoji: d.emoji, hu: d.hu, en: d.en, descHu: d.descHu, descEn: d.descEn, value: value(d), target: d.target, earned: S.badges[d.id] || 0})),
    groups: BADGE_GROUPS.filter(g => !HIDDEN_BADGE_GROUPS.has(g.id)), fresh
  };
}

// ---------------------------------------------------------------- rotations
const rotParse = (spec, pages) => {
  const q = new Uint8Array(Math.max(0, pages));
  if (!spec) return q;
  try {
    const parts = spec.split(';');
    const base = ((parseInt(parts[0], 10) % 4) + 4) % 4;
    q.fill(base);
    if (parts[1]) for (const e of parts[1].split(',')) {
      const c = e.indexOf(':');
      if (c <= 0) continue;
      const p = parseInt(e.slice(0, c), 10);
      if (p >= 0 && p < q.length) q[p] = ((parseInt(e.slice(c + 1), 10) % 4) + 4) % 4;
    }
  } catch (e) { q.fill(0); }
  return q;
};
const rotFormat = q => {
  const n = [0, 0, 0, 0];
  q.forEach(b => n[b & 3]++);
  let base = 0;
  for (let i = 1; i < 4; i++) if (n[i] > n[base]) base = i;
  if (n[base] === q.length && base === 0) return '';
  let sb = String(base), sep = ';';
  for (let i = 0; i < q.length; i++) if (q[i] !== base) { sb += sep + i + ':' + q[i]; sep = ','; }
  return sb;
};
const rotated = (l, t, r, b, q, w, h) => {
  switch (q & 3) {
    case 1: return [h - b, l, h - t, r];
    case 2: return [w - r, h - b, w - l, h - t];
    case 3: return [t, w - r, b, w - l];
    default: return [l, t, r, b];
  }
};

/* Part 2: opening comic files (ZIP, RAR, 7z, TAR through WebAssembly libarchive, PDF), page pictures, crop and panel
   finders (ports of doc.cpp, image.cpp find_crop, panels.cpp), covers. */

// ---------------------------------------------------------------- file kinds
async function sniffKind(blob, name) {
  const b = new Uint8Array(await blob.slice(0, 512).arrayBuffer());
  const at = (i, s) => s.split('').every((c, k) => b[i + k] === c.charCodeAt(0));
  if (at(0, '%PDF')) return 'pdf';
  if (b[0] === 0x50 && b[1] === 0x4B) return extOf(name) === 'epub' ? 'epub' : 'zip';
  if (at(0, 'Rar!') || (b[0] === 0x37 && b[1] === 0x7A) || at(257, 'ustar') || (b[0] === 0x1F && b[1] === 0x8B) || (b[0] === 0xFD && at(1, '7zXZ')) || at(0, 'BZh')) return 'ar';
  const e = extOf(name);
  if (e === 'pdf') return 'pdf';
  if (e === 'epub') return 'epub';
  if (['cbz', 'zip'].includes(e)) return 'zip';
  if (['cbr', 'rar', 'cb7', '7z', 'cbt', 'tar'].includes(e)) return 'ar';
  return '';
}
const FORMAT_NAMES = {cbz: 'CBZ', zip: 'ZIP', cbr: 'CBR', rar: 'RAR', cb7: 'CB7', '7z': '7Z', cbt: 'CBT', tar: 'TAR', pdf: 'PDF', epub: 'EPUB'};
const formatName = c => FORMAT_NAMES[extOf(c.path)] || (c.kind || '').toUpperCase();
const imgMime = n => MIME[extOf(n)] || 'image/jpeg';
const pageNames = names => names.filter(n => {
  const base = n.split('/').pop();
  return IMG_RE.test(n) && base[0] !== '.' && !n.includes('__MACOSX');
}).sort(natCmp);

let LA = null;
function archiveLib() {
  if (!LA) {
    LA = import('./libarchive.js').then(m => { m.Archive.init({workerUrl: 'worker-bundle.js'}); return m.Archive; });
    LA.catch(() => { LA = null; });
  }
  return LA;
}

// ---------------------------------------------------------------- documents (the 2 most recently used stay open)
const docs = []; // {id, doc}
class Doc {
  constructor(c, kind) { this.id = c.id; this.kind = kind; this.names = []; this.rot = new Uint8Array(0); this.raw = []; this.cache = new Map(); this.info = ''; }
  count() { return this.kind === 'pdf' ? 0 : this.names.length; }
  async pageBlob(n) {
    if (n < 0 || n >= this.names.length) fail(404, 'Nincs ilyen oldal');
    const hit = this.cache.get(n);
    if (hit) { this.cache.delete(n); this.cache.set(n, hit); return hit; }
    let b;
    const name = this.names[n];
    try {
      if (this.zip) b = await this.zip.file(name).async('blob');
      else b = await this.entries[name].extract();
    } catch (e) { fail(500, 'A kép nem olvasható: ' + name); }
    b = new Blob([b], {type: imgMime(name)});
    this.cache.set(n, b);
    let total = 0;
    this.cache.forEach(x => { total += x.size; });
    for (const k of this.cache.keys()) { if (total <= 40e6 || this.cache.size <= 3) break; total -= this.cache.get(k).size; this.cache.delete(k); }
    return b;
  }
  async rawSize(n) {
    if (this.raw[n]) return this.raw[n];
    const b = await this.pageBlob(n);
    let s = imageSize(new Uint8Array(await b.slice(0, 300000).arrayBuffer()));
    if (!s) { const bm = await createImageBitmap(b).catch(() => fail(500, 'Nem támogatott vagy sérült képformátum: ' + this.names[n])); s = [bm.width, bm.height]; bm.close && bm.close(); }
    this.raw[n] = s;
    return s;
  }
  async size(n) { const s = await this.rawSize(n); return (this.rot[n] & 1) ? [s[1], s[0]] : s; }
  close() { this.cache.clear(); if (this.archive) { const a = this.archive; this.archive = null; this.entries = null; a.close().catch(() => {}); } }
}

async function openDoc(id, temp) {
  const i = docs.findIndex(e => e.id === id);
  if (i >= 0) { const e = docs.splice(i, 1)[0]; docs.unshift(e); return e.doc; }
  const d = await buildDoc(id);
  if (temp) return d;
  docs.unshift({id, doc: d});
  while (docs.length > 2) docs.pop().doc.close();
  return d;
}
async function buildDoc(id) {
  const c = byId(id) || fail(404, 'A képregény nincs a könyvtárban');
  const blob = await fileGet(id);
  if (!blob) fail(410, 'A fájl nem található:\n' + c.path);
  const d = new Doc(c, c.kind);
  if (c.kind === 'pdf') {
    d.rot = rotParse(c.rotation, c.pages || 0);
  } else if (c.kind === 'zip' || c.kind === 'epub') {
    const z = await JSZip.loadAsync(blob).catch(() => fail(422, 'A fájl nem nyitható meg (sérült archívum).'));
    d.zip = z;
    d.names = pageNames(Object.keys(z.files).filter(n => !z.files[n].dir));
    const ci = Object.keys(z.files).find(n => /(^|\/)comicinfo\.xml$/i.test(n));
    if (ci) d.info = await z.file(ci).async('string').catch(() => '');
  } else {
    const A = await archiveLib();
    let a;
    try { a = await A.open(blob); } catch (e) { fail(422, 'A fájl nem nyitható meg (sérült vagy nem támogatott archívum).'); }
    let enc = null;
    try { enc = await a.hasEncryptedData(); } catch (e) { /* unknown */ }
    if (enc) fail(422, 'Jelszóval védett archívum (nem támogatott).');
    const arr = await a.getFilesArray();
    d.entries = {};
    arr.forEach(e => { const p = (e.path || '') + e.file.name; d.entries[p] = e.file; });
    d.names = pageNames(Object.keys(d.entries));
    const ci = Object.keys(d.entries).find(n => /(^|\/)comicinfo\.xml$/i.test(n));
    if (ci) d.info = await d.entries[ci].extract().then(f => f.text()).catch(() => '');
    d.archive = a;
  }
  if (c.kind !== 'pdf') d.rot = rotParse(c.rotation, d.names.length);
  return d;
}
const releaseTemp = d => { if (!docs.some(e => e.doc === d)) d.close(); };
function closeDoc(id) {
  const i = docs.findIndex(e => e.id === id);
  if (i >= 0) docs.splice(i, 1)[0].doc.close();
}

// ---------------------------------------------------------------- image helpers
function imageSize(u) {
  const n = u.length;
  if (n > 4 && u[0] === 0xFF && u[1] === 0xD8) {
    let i = 2;
    while (i < n - 9) {
      if (u[i] !== 0xFF) { i++; continue; }
      const m = u[i + 1];
      if (m === 0xFF) { i++; continue; }
      if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return [(u[i + 7] << 8) | u[i + 8], (u[i + 5] << 8) | u[i + 6]];
      if (m === 0xD8 || m === 0x01 || (m >= 0xD0 && m <= 0xD7)) { i += 2; continue; }
      i += 2 + ((u[i + 2] << 8) | u[i + 3]);
    }
    return null;
  }
  const dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
  if (n > 24 && u[0] === 0x89 && u[1] === 0x50 && u[2] === 0x4E) return [dv.getUint32(16), dv.getUint32(20)];
  if (n > 10 && u[0] === 0x47 && u[1] === 0x49 && u[2] === 0x46) return [dv.getUint16(6, true), dv.getUint16(8, true)];
  if (n > 26 && u[0] === 0x42 && u[1] === 0x4D) return [dv.getInt32(18, true), Math.abs(dv.getInt32(22, true))];
  if (n > 30 && u[0] === 0x52 && u[1] === 0x49 && u[8] === 0x57 && u[9] === 0x45) {
    const t = String.fromCharCode(u[12], u[13], u[14], u[15]);
    if (t === 'VP8 ') return [dv.getUint16(26, true) & 0x3FFF, dv.getUint16(28, true) & 0x3FFF];
    if (t === 'VP8L') { const b = dv.getUint32(21, true); return [(b & 0x3FFF) + 1, ((b >> 14) & 0x3FFF) + 1]; }
    if (t === 'VP8X') return [1 + (u[24] | (u[25] << 8) | (u[26] << 16)), 1 + (u[27] | (u[28] << 8) | (u[29] << 16))];
  }
  return null;
}
const MAX_PIXELS = 12e6;
/** The page as a canvas: rotated by the comic's own quarters, longest side about `max` (0 = original size). */
async function pageCanvas(doc, n, max, longestCap) {
  const blob = await doc.pageBlob(n);
  const bm = await createImageBitmap(blob).catch(() => fail(500, 'Nem támogatott vagy sérült képformátum: ' + doc.names[n]));
  const q = doc.rot[n] & 3, w0 = bm.width, h0 = bm.height;
  let k = max > 0 ? Math.min(1, max / Math.max(w0, h0)) : 1;
  if (longestCap) k = Math.min(k, longestCap / Math.max(w0, h0));
  k = Math.min(k, Math.sqrt(MAX_PIXELS / (w0 * h0)), 1);
  const w = Math.max(1, Math.round(w0 * k)), h = Math.max(1, Math.round(h0 * k));
  const c = document.createElement('canvas');
  c.width = (q & 1) ? h : w; c.height = (q & 1) ? w : h;
  const x = c.getContext('2d', {alpha: false, willReadFrequently: false});
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  x.translate(c.width / 2, c.height / 2); x.rotate(q * Math.PI / 2); x.drawImage(bm, -w / 2, -h / 2, w, h);
  bm.close && bm.close();
  return c;
}
const toBlob = (c, type, q) => new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('kép'))), type, q));
const freeCanvas = c => { c.width = 1; c.height = 1; };

const pageCache = new Map(); // key -> Blob (rendered pictures)
function cachePut(k, b) {
  pageCache.set(k, b);
  let total = 0;
  pageCache.forEach(x => { total += x.size; });
  for (const key of pageCache.keys()) { if (total <= 60e6 || pageCache.size <= 4) break; total -= pageCache.get(key).size; pageCache.delete(key); }
}
async function pageResponseBlob(id, n, max) {
  const doc = await openDoc(id);
  if (doc.kind === 'pdf') fail(400, 'A PDF oldalait az ablak rajzolja');
  if (n < 0 || n >= doc.names.length) fail(404, 'Nincs ilyen oldal');
  const rot = doc.rot[n] & 3, key = id + '/' + n + '/' + rot + '/' + max;
  const hit = pageCache.get(key);
  if (hit) return hit;
  if (rot === 0 && max === 0) return doc.pageBlob(n);
  const c = await pageCanvas(doc, n, max, 0);
  const b = await toBlob(c, 'image/jpeg', 0.9);
  freeCanvas(c);
  cachePut(key, b);
  return b;
}

// ---------------------------------------------------------------- crop finder (image.cpp find_crop)
function findCrop(img) {
  const TOL = 42, BLANK = 0.985, w = img.width, h = img.height, d = img.data;
  const out = [0, 0, w, h];
  if (w < 16 || h < 16) return out;
  const at = (x, y) => (y * w + x) * 4;
  const diff = (i, bg) => Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]);
  const c = [at(0, 0), at(w - 1, 0), at(0, h - 1), at(w - 1, h - 1)].map(i => [d[i], d[i + 1], d[i + 2]]);
  let bg = null;
  for (let i = 0; i < 4 && !bg; i++) {
    let agree = 0;
    for (let j = 0; j < 4; j++) if (Math.abs(c[i][0] - c[j][0]) + Math.abs(c[i][1] - c[j][1]) + Math.abs(c[i][2] - c[j][2]) <= TOL) agree++;
    if (agree >= 3) bg = c[i];
  }
  if (!bg) return out;
  const rowBlank = (y, x0, x1) => { let bad = 0; const allowed = Math.floor((x1 - x0) * (1 - BLANK)); for (let x = x0; x < x1; x++) if (diff(at(x, y), bg) > TOL && ++bad > allowed) return false; return true; };
  const colBlank = (x, y0, y1) => { let bad = 0; const allowed = Math.floor((y1 - y0) * (1 - BLANK)); for (let y = y0; y < y1; y++) if (diff(at(x, y), bg) > TOL && ++bad > allowed) return false; return true; };
  let top = 0, bottom = h - 1, left = 0, right = w - 1;
  while (top < bottom && rowBlank(top, 0, w)) top++;
  while (bottom > top && rowBlank(bottom, 0, w)) bottom--;
  while (left < right && colBlank(left, top, bottom + 1)) left++;
  while (right > left && colBlank(right, top, bottom + 1)) right--;
  const mx = Math.max(1, Math.floor(w / 100)), my = Math.max(1, Math.floor(h / 100));
  const r = [Math.max(0, left - mx), Math.max(0, top - my), Math.min(w, right + 1 + mx), Math.min(h, bottom + 1 + my)];
  const rw = r[2] - r[0], rh = r[3] - r[1];
  if (rw < w * 0.3 || rh < h * 0.3) return out;
  if (rw > w * 0.985 && rh > h * 0.985) return out;
  return r;
}
async function pageCrop(doc, n) {
  const raw = await doc.rawSize(n);
  if (!doc.crops) doc.crops = [];
  let c = doc.crops[n];
  if (!c) {
    const bm = await createImageBitmap(await doc.pageBlob(n));
    const s = Math.min(1, 360 / Math.max(raw[0], raw[1]));
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(raw[0] * s)); cv.height = Math.max(1, Math.round(raw[1] * s));
    const x = cv.getContext('2d', {willReadFrequently: true});
    x.drawImage(bm, 0, 0, cv.width, cv.height);
    bm.close && bm.close();
    const r = findCrop(x.getImageData(0, 0, cv.width, cv.height));
    const fx = raw[0] / cv.width, fy = raw[1] / cv.height;
    c = [Math.floor(r[0] * fx), Math.floor(r[1] * fy), Math.min(raw[0], Math.ceil(r[2] * fx)), Math.min(raw[1], Math.ceil(r[3] * fy))];
    doc.crops[n] = c;
    freeCanvas(cv);
  }
  return rotated(c[0], c[1], c[2], c[3], doc.rot[n] & 3, raw[0], raw[1]);
}

// ---------------------------------------------------------------- panel finder (panels.cpp)
const detectPanels = (() => {
  const jround = x => Math.floor(x + 0.5);
  const area = b => (b[2] - b[0]) * (b[3] - b[1]);
  const width = b => b[2] - b[0], height = b => b[3] - b[1];
  const inter = (a, b, grow) => {
    const l = Math.max(a[0] - grow, b[0]), t = Math.max(a[1] - grow, b[1]), r = Math.min(a[2] + grow, b[2]), bt = Math.min(a[3] + grow, b[3]);
    return r > l && bt > t ? (r - l) * (bt - t) : 0;
  };
  function background(px, w, h) {
    const ring = Math.max(2, jround(Math.min(w, h) * 0.015));
    const hist = new Int32Array(4096), sr = new Float64Array(4096), sg = new Float64Array(4096), sb = new Float64Array(4096);
    let total = 0;
    for (let y = 0; y < h; y++) {
      const rowEdge = y < ring || y >= h - ring;
      for (let x = 0; x < w; x++) {
        if (!rowEdge && x === ring) { x = w - ring - 1; continue; }
        const c = px[y * w + x], r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
        const k = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
        hist[k]++; sr[k] += r; sg[k] += g; sb[k] += b; total++;
      }
    }
    let best = -1, bestCount = 0;
    for (let k = 0; k < 4096; k++) {
      if (!hist[k]) continue;
      let n = 0;
      const r = k >> 8, g = (k >> 4) & 15, b = k & 15;
      for (let dr = -1; dr <= 1; dr++) for (let dg = -1; dg <= 1; dg++) for (let db = -1; db <= 1; db++) {
        const rr = r + dr, gg = g + dg, bb = b + db;
        if (rr < 0 || gg < 0 || bb < 0 || rr > 15 || gg > 15 || bb > 15) continue;
        n += hist[(rr << 8) | (gg << 4) | bb];
      }
      if (n > bestCount) { bestCount = n; best = k; }
    }
    if (best < 0 || bestCount < total * 0.45) return -1;
    const c = hist[best];
    return (Math.floor(sr[best] / c) << 16) | (Math.floor(sg[best] / c) << 8) | Math.floor(sb[best] / c);
  }
  function maskOf(px, w, h, bg) {
    const br = (bg >> 16) & 255, bgg = (bg >> 8) & 255, bb = bg & 255, m = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const c = px[i];
      const d = Math.max(Math.abs(((c >> 16) & 255) - br), Math.abs(((c >> 8) & 255) - bgg), Math.abs((c & 255) - bb));
      if (d > 48) m[i] = 1;
    }
    return m;
  }
  const any = (fg, w, x0, x1, y0, y1) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (fg[y * w + x]) return true; return false; };
  function framed(fg, w, panels) {
    let sum = 0;
    for (const b of panels) {
      const band = Math.max(2, jround(Math.min(width(b), height(b)) * 0.02));
      let hit = 0, total = 0;
      for (let x = b[0]; x < b[2]; x++) { total += 2; if (any(fg, w, x, x + 1, b[1], b[1] + band)) hit++; if (any(fg, w, x, x + 1, b[3] - band, b[3])) hit++; }
      for (let y = b[1]; y < b[3]; y++) { total += 2; if (any(fg, w, b[0], b[0] + band, y, y + 1)) hit++; if (any(fg, w, b[2] - band, b[2], y, y + 1)) hit++; }
      sum += total === 0 ? 0 : hit / total;
    }
    return sum / panels.length;
  }
  function inkOutside(fg, w, h, panels) {
    const inn = new Uint8Array(w * h), pad = Math.max(1, jround(Math.max(w, h) * 0.004));
    for (const b of panels) for (let y = Math.max(0, b[1] - pad); y < Math.min(h, b[3] + pad); y++) inn.fill(1, y * w + Math.max(0, b[0] - pad), y * w + Math.min(w, b[2] + pad));
    let total = 0, outside = 0;
    for (let i = 0; i < w * h; i++) { if (!fg[i]) continue; total++; if (!inn[i]) outside++; }
    return total === 0 ? 1 : outside / total;
  }
  function components(fg, w, h, minPixels) {
    const out = [];
    let stack = new Int32Array(Math.max(1024, (w * h) >> 2));
    for (let start = 0; start < w * h; start++) {
      if (fg[start] !== 1) continue;
      let sp = 0;
      stack[sp++] = start; fg[start] = 2;
      let l = w, t = h, r = -1, b = -1, n = 0;
      while (sp > 0) {
        const p = stack[--sp], x = p % w, y = (p / w) | 0;
        n++;
        if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= h) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            if (xx < 0 || xx >= w) continue;
            const q = yy * w + xx;
            if (fg[q] === 1) {
              fg[q] = 2;
              if (sp === stack.length) { const ns = new Int32Array(stack.length * 2); ns.set(stack); stack = ns; }
              stack[sp++] = q;
            }
          }
        }
      }
      if (n >= minPixels) out.push([l, t, r + 1, b + 1, n]);
    }
    return out;
  }
  function merge(input, near, pageArea) {
    const boxes = input.slice();
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < boxes.length && !changed; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i], b = boxes[j];
          const small = Math.min(area(a), area(b));
          const contained = inter(a, b, 0) >= small * 0.6;
          const fragment = small < pageArea * 0.03 && (inter(a, b, near) >= small * 0.5 || inter(b, a, near) >= small * 0.5);
          if (contained || fragment) {
            boxes[i] = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3]), a[4] + b[4]];
            boxes.splice(j, 1);
            changed = true;
            break;
          }
        }
      }
    }
    return boxes;
  }
  function trim(fg, w, r) {
    let l = r[2], t = r[3], rr = r[0] - 1, b = r[1] - 1, n = 0;
    for (let y = r[1]; y < r[3]; y++) for (let x = r[0]; x < r[2]; x++) if (fg[y * w + x]) { n++; if (x < l) l = x; if (x > rr) rr = x; if (y < t) t = y; if (y > b) b = y; }
    return n === 0 ? null : [l, t, rr + 1, b + 1, n];
  }
  function cut(fg, w, h, r, hor) {
    const l = r[0], t = r[1], rr = r[2], b = r[3];
    const len = hor ? b - t : rr - l, span = hor ? rr - l : b - t;
    const edge = Math.max(2, jround(span * 0.015));
    const gutter = new Uint8Array(Math.max(0, len));
    for (let i = 0; i < len; i++) {
      let count = 0, endsFree = true;
      for (let k = 0; k < span; k++) {
        const x = hor ? l + k : l + i, y = hor ? t + i : t + k;
        if (fg[y * w + x]) { count++; if (k < edge || k >= span - edge) endsFree = false; }
      }
      gutter[i] = endsFree && count <= span * 0.3 ? 1 : 0;
    }
    const minRun = Math.max(3, jround((hor ? h : w) * 0.007)), minPart = jround((hor ? h : w) * 0.06);
    const parts = [];
    let partStart = 0, i = 0;
    while (i < len) {
      if (!gutter[i]) { i++; continue; }
      let j = i;
      while (j < len && gutter[j]) j++;
      if (i > 0 && j < len && j - i >= minRun && i - partStart >= minPart && len - j >= minPart) {
        parts.push(hor ? [l, t + partStart, rr, t + i, 0] : [l + partStart, t, l + i, b, 0]);
        partStart = j;
      }
      i = j;
    }
    if (!parts.length) return parts;
    parts.push(hor ? [l, t + partStart, rr, b, 0] : [l + partStart, t, rr, b, 0]);
    return parts;
  }
  function xyCut(fg, w, h, region, depth) {
    const r = trim(fg, w, region);
    if (!r) return [];
    if (depth < 5) {
      let parts = cut(fg, w, h, r, true);
      if (parts.length < 2) parts = cut(fg, w, h, r, false);
      if (parts.length >= 2) return parts.flatMap(p => xyCut(fg, w, h, p, depth + 1));
    }
    return [r];
  }
  function groups(boxes, vertical, reverse) {
    const s = boxes.slice().sort((a, b) => (vertical ? a[1] - b[1] : reverse ? b[2] - a[2] : a[0] - b[0]));
    const out = [];
    let cur = [], edge = 0, minSize = Infinity;
    for (const b of s) {
      const start = vertical ? b[1] : (reverse ? -b[2] : b[0]);
      const end = vertical ? b[3] : (reverse ? -b[0] : b[2]);
      const size = end - start;
      if (cur.length && start >= edge - Math.min(size, minSize) * 0.2) { out.push(cur); cur = []; edge = -Infinity; minSize = Infinity; }
      if (!cur.length) edge = end;
      cur.push(b); edge = Math.max(edge, end); minSize = Math.min(minSize, size);
    }
    if (cur.length) out.push(cur);
    return out;
  }
  function order(boxes, rtl, mid, out, depth) {
    if (boxes.length <= 1 || depth > 8) { out.push(...boxes); return; }
    if (mid > 0) {
      const left = [], right = [];
      let crossing = false;
      for (const b of boxes) {
        if (b[0] < mid - width(b) * 0.1 && b[2] > mid + width(b) * 0.1) crossing = true;
        ((b[0] + b[2]) >> 1 < mid ? left : right).push(b);
      }
      if (!crossing && left.length && right.length) { order(rtl ? right : left, rtl, -1, out, depth + 1); order(rtl ? left : right, rtl, -1, out, depth + 1); return; }
    }
    const rows = groups(boxes, true, false);
    if (rows.length > 1) { rows.forEach(g => order(g, rtl, -1, out, depth + 1)); return; }
    const cols = groups(boxes, false, rtl);
    if (cols.length > 1) { cols.forEach(g => order(g, rtl, -1, out, depth + 1)); return; }
    const rest = boxes.slice().sort((a, b) => (Math.abs(a[1] - b[1]) > Math.min(height(a), height(b)) / 4 ? a[1] - b[1] : rtl ? b[2] - a[2] : a[0] - b[0]));
    out.push(...rest);
  }
  return function detect(rgba, w, h, rtl) {
    if (w < 40 || h < 40) return [];
    const px = new Int32Array(w * h);
    for (let i = 0; i < px.length; i++) px[i] = (rgba[i * 4] << 16) | (rgba[i * 4 + 1] << 8) | rgba[i * 4 + 2];
    const bg = background(px, w, h);
    if (bg < 0) return [];
    const fg = maskOf(px, w, h, bg), pageArea = w * h;
    let boxes = components(fg, w, h, Math.max(12, jround(pageArea * 0.0004)));
    for (let i = 0; i < fg.length; i++) if (fg[i] === 2) fg[i] = 1;
    boxes = merge(boxes, Math.max(2, jround(Math.max(w, h) * 0.006)), pageArea);
    const split = [];
    for (const b of boxes) { if (area(b) >= pageArea * 0.12) split.push(...xyCut(fg, w, h, b, 0)); else split.push(b); }
    const panels = split.filter(b => area(b) >= pageArea * 0.012 && width(b) >= w * 0.06 && height(b) >= h * 0.04);
    if (panels.length < 2) return [];
    let covered = 0;
    for (const b of panels) { covered += area(b); if (area(b) > pageArea * 0.85) return []; }
    if (covered < pageArea * 0.3) return [];
    if (inkOutside(fg, w, h, panels) > 0.08) return [];
    if (framed(fg, w, panels) < 0.6) return [];
    const ordered = [];
    order(panels, rtl, w > h * 1.15 ? (w >> 1) : -1, ordered, 0);
    const padX = w * 0.008, padY = h * 0.008;
    return ordered.map(b => [Math.max(0, (b[0] - padX) / w), Math.max(0, (b[1] - padY) / h), Math.min(1, (b[2] + padX) / w), Math.min(1, (b[3] + padY) / h)]);
  };
})();
async function panelsOf(canvasLike, rtl) {
  const c = document.createElement('canvas');
  const k = Math.min(1, 640 / Math.max(canvasLike.width, canvasLike.height));
  c.width = Math.max(1, Math.round(canvasLike.width * k)); c.height = Math.max(1, Math.round(canvasLike.height * k));
  const x = c.getContext('2d', {willReadFrequently: true});
  x.drawImage(canvasLike, 0, 0, c.width, c.height);
  const d = x.getImageData(0, 0, c.width, c.height);
  const r = detectPanels(d.data, c.width, c.height, rtl);
  freeCanvas(c);
  return r;
}

// ---------------------------------------------------------------- covers
let coverChain = Promise.resolve();
const coverFailed = new Set();
function makeCover(id) {
  const run = async () => {
    const c = byId(id); if (!c) return null;
    const key = coverKey(c);
    const have = await coverGet(key);
    if (have) return have;
    if (coverFailed.has(key)) return null;
    try {
      if (c.kind === 'pdf') return null;
      const doc = await openDoc(id, true);
      if (!doc.names.length) throw new Error('empty');
      const p = Math.max(0, Math.min(doc.names.length - 1, c.coverPage || 0));
      if (!c.pages || !c.type) { c.pages = doc.names.length; c.type = formatName(c); saveSoon(); }
      const cv = await pageCanvas(doc, p, 0, 0).finally(() => releaseTemp(doc));
      const k = Math.min(1, 320 / cv.width, 480 / cv.height);
      const o = document.createElement('canvas');
      o.width = Math.max(1, Math.round(cv.width * k)); o.height = Math.max(1, Math.round(cv.height * k));
      o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height);
      freeCanvas(cv);
      const b = await toBlob(o, 'image/jpeg', 0.8);
      freeCanvas(o);
      await coverPut(key, b);
      return b;
    } catch (e) { coverFailed.add(key); return null; }
  };
  const p = coverChain.then(run, run);
  coverChain = p.then(() => {}, () => {});
  return p;
}

/* Part 3: the /api routes (port of winapp/src/api.cpp), adding files, history file, duplicates, PIN. */

const ok = () => ({ok: true});
const b64blob = (data, type) => { const bin = atob(data), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], {type}); };
const bytesB64 = u => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
const b64bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

// ---------------------------------------------------------------- PIN
async function pinHash(pin, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  return bytesB64(new Uint8Array(await crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 120000}, key, 256)));
}
const pinEnabled = () => !!S.settings.pin_hash;
async function pinCheck(pin) {
  if (!pinEnabled()) return true;
  const h = await pinHash(pin, b64bytes(S.settings.pin_salt));
  let r = h.length ^ S.settings.pin_hash.length;
  for (let i = 0; i < h.length; i++) r |= h.charCodeAt(i) ^ (S.settings.pin_hash.charCodeAt(i) || 0);
  return r === 0;
}
const lockState = () => ({locked: !unlocked, theme: setting('theme', 'dark'), language: setting('language', 'system')});

// ---------------------------------------------------------------- state
let coverBytes = 0;
function stateJson() {
  const s = {};
  for (const [k, v] of Object.entries(S.settings)) if (!k.startsWith('pin_')) s[k] = v;
  const single = singleColls(), colls = [];
  for (const k of S.colls) {
    const items = [], titles = [];
    for (const id of members(k)) { const c = byId(id); if (c) { items.push(id); titles.push(c.title); } }
    if (k.auto && (!items.length || (items.length < 2 && !single))) continue;
    const m = {id: k.id, name: k.name, auto: !!k.auto, items};
    const gaps = SK.missing(titles);
    if (gaps.length) { m.missing = SK.rangesText(gaps); m.missingCount = SK.rangesCount(gaps); }
    colls.push(m);
  }
  return {
    version: VERSION, libraryVersion: version, windows: false, ios: true, settings: s, pin: pinEnabled(), folders: [], comics: comics().map(comicList), collections: colls,
    queue: S.queue, formats: 'CBZ/ZIP, CBR/RAR, CB7/7Z, CBT/TAR, PDF, EPUB (images)', cacheSize: coverBytes, dataDir: 'Safari (iOS)', portable: false, removedCount: 0
  };
}
function detailsJson(c) {
  const m = comicFull(c);
  const f = ms => { if (!(ms > 0)) return ''; const d = new Date(ms); return d.getFullYear() + '. ' + pad2(d.getMonth() + 1) + '. ' + pad2(d.getDate()) + '. ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); };
  m.addedText = f(c.added); m.lastReadText = f(c.lastRead);
  const single = singleColls();
  m.collections = collectionsOf(c.id).filter(k => single || !k.auto || members(k).length >= 2).map(k => k.name);
  m.exists = true;
  return m;
}

// ---------------------------------------------------------------- adding files
const SUPPORTED = ['cbz', 'zip', 'cbr', 'rar', 'cb7', '7z', 'cbt', 'tar', 'pdf', 'epub'];
async function addFile(file) {
  const name = file.name, e = extOf(name);
  const dup = comics().find(c => c.path === name && c.size === file.size);
  if (dup) return {id: dup.id};
  if (!SUPPORTED.includes(e)) fail(415, 'Nem támogatott fájl: ' + name);
  const kind = await sniffKind(file, name);
  if (!kind) fail(415, 'Nem támogatott fájl: ' + name);
  const c = {id: S.next++, title: titleFromName(name), path: name, folder: '', size: file.size, added: now(), modified: file.lastModified || 0, kind, type: '', pages: 0,
    page: 0, scrollFrac: 0, lastRead: 0, finished: false, finishedAt: 0, favorite: false, direction: -1, rotation: '', coverPage: 0, bookmarks: [], rating: 0, note: '', ratedAt: 0, cv: 0};
  await filePut(c.id, file);
  S.comics[c.id] = c;
  try {
    if (kind !== 'pdf') {
      const d = await openDoc(c.id, true);
      releaseTemp(d);
      if (!d.names.length) fail(422, 'A fájlban nem található megjeleníthető kép.');
      c.pages = d.names.length;
      c.type = formatName(c);
    } else c.type = 'PDF';
  } catch (err) {
    delete S.comics[c.id];
    await fileDel(c.id).catch(() => {});
    throw err;
  }
  return {id: c.id, fresh: true};
}
async function addFiles(files) {
  const ids = [], failed = [];
  let added = 0;
  scanning = true;
  try {
    for (const f of files) {
      scanMessage = 'scan:' + f.name;
      try { const r = await addFile(f); ids.push(r.id); if (r.fresh) added++; }
      catch (e) { failed.push({name: f.name, error: e instanceof HttpError ? e.message : 'Nem sikerült: ' + f.name}); }
    }
    autoCollections();
    changed();
    await saveNow();
  } finally { scanning = false; scanMessage = added ? 'added:' + added : ''; }
  ids.forEach(id => { const c = byId(id); if (c && c.kind !== 'pdf') makeCover(id).then(b => { if (b) { coverBytes += b.size; changed(); } }); });
  return {ids, failed, added};
}

// ---------------------------------------------------------------- history
const HISTORY_FORMAT = 'comic-reader-pro-history';
function historyExport() {
  const root = {format: HISTORY_FORMAT, version: 1, app: VERSION, device: 'ios', created: now()};
  const list = [], seen = new Set();
  for (const c of comics()) {
    const any = c.lastRead > 0 || c.finished || c.favorite || (c.bookmarks || []).length || c.rating > 0 || c.note;
    if (!any || seen.has(histKey(c))) continue;
    seen.add(histKey(c));
    const m = {key: histKey(c), title: c.title};
    if (c.lastRead > 0) { m.lastRead = c.lastRead; m.page = c.page; if (c.pages > 0) m.pages = c.pages; if (c.scrollFrac) m.frac = c.scrollFrac; }
    if (c.finished) { m.finished = true; m.finishedAt = c.finishedAt; }
    if (c.favorite) m.favorite = true;
    if ((c.bookmarks || []).length) m.bookmarks = c.bookmarks;
    if (c.rating > 0 || c.note) { m.rating = c.rating; m.note = c.note; m.ratedAt = c.ratedAt || 0; }
    list.push(m);
  }
  root.comics = list;
  levelCounts();
  root.level = {read: S.lvRead, added: S.lvAdded, quiz: S.lvQuiz};
  root.badges = S.badges;
  root.flags = S.flags.filter(f => f !== 'transfer');
  root.quizBest = settingInt('quiz_best', 0); root.quizGames = 0; root.daily = {}; root.who = [];
  addFlag('transfer'); changed();
  const d = new Date();
  const name = 'ComicReaderPro-elozmenyek-' + d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + '-' + pad2(d.getHours()) + pad2(d.getMinutes()) + '.json';
  return {path: name, data: JSON.stringify(root, null, 2)};
}
function mergeComic(c, m) {
  const lastRead = num(m.lastRead, 0);
  if (lastRead > (c.lastRead || 0)) { c.lastRead = lastRead; c.page = num(m.page, 0); const p = num(m.pages, 0); if (p > 0) c.pages = p; c.scrollFrac = typeof m.frac === 'number' ? m.frac : 0; }
  if (m.finished === true && !c.finished) { c.finished = true; c.finishedAt = num(m.finishedAt, now()); }
  if (m.favorite === true) c.favorite = true;
  if (Array.isArray(m.bookmarks)) { const set = new Set(c.bookmarks || []); m.bookmarks.forEach(v => { if (typeof v === 'number') set.add(Math.trunc(v)); }); c.bookmarks = Array.from(set).sort((a, b) => a - b); }
  const ratedAt = num(m.ratedAt, 0);
  if ('rating' in m && ratedAt > (c.ratedAt || 0)) { c.rating = Math.max(0, Math.min(5, num(m.rating, 0))); c.note = typeof m.note === 'string' ? m.note : ''; c.ratedAt = ratedAt; }
}
function historyImport(text) {
  let root;
  try { root = JSON.parse(text); } catch (e) { fail(400, 'Ez nem előzményfájl'); }
  if (!root || root.format !== HISTORY_FORMAT) fail(400, 'Ez nem előzményfájl');
  let found = 0, unknown = 0;
  const byKey = new Map();
  comics().forEach(c => { const k = histKey(c); if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(c); });
  (Array.isArray(root.comics) ? root.comics : []).forEach(m => {
    if (!m || typeof m !== 'object') return;
    const l = byKey.get(typeof m.key === 'string' ? m.key : '');
    if (!l) { unknown++; return; }
    found++; l.forEach(c => mergeComic(c, m));
  });
  const lv = root.level && typeof root.level === 'object' ? root.level : {};
  const strs = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string') : []);
  S.lvRead = Array.from(new Set(S.lvRead.concat(strs(lv.read)))); S.lvAdded = Array.from(new Set(S.lvAdded.concat(strs(lv.added))));
  S.lvQuiz = Math.max(S.lvQuiz, num(lv.quiz, 0));
  if (root.badges && typeof root.badges === 'object') for (const [k, v] of Object.entries(root.badges)) if (typeof v === 'number' && (!S.badges[k] || (v > 0 && v < S.badges[k]))) S.badges[k] = v;
  strs(root.flags).forEach(addFlag);
  addFlag('transfer');
  changed();
  return {found, unknown};
}

// ---------------------------------------------------------------- duplicates
async function quickHash(id) {
  const blob = await fileGet(id); if (!blob) return '';
  const len = blob.size, PART = 65536;
  const a = new Uint8Array(await blob.slice(0, PART).arrayBuffer());
  let tail = new Uint8Array(0);
  if (len > PART) tail = new Uint8Array(await blob.slice(Math.max(PART, len - PART)).arrayBuffer());
  const all = new Uint8Array(a.length + tail.length); all.set(a); all.set(tail, a.length);
  return bytesB64(new Uint8Array(await crypto.subtle.digest('SHA-256', all))) + len;
}
async function findDuplicates() {
  const bySize = new Map();
  comics().forEach(c => { if (c.size > 0) { if (!bySize.has(c.size)) bySize.set(c.size, []); bySize.get(c.size).push(c); } });
  const out = [];
  for (const l of bySize.values()) {
    if (l.length < 2) continue;
    const byHash = new Map();
    for (const c of l) { const h = await quickHash(c.id); if (!h) continue; if (!byHash.has(h)) byHash.set(h, []); byHash.get(h).push(c); }
    byHash.forEach(g => { if (g.length > 1) out.push(g); });
  }
  return out.sort((a, b) => b[0].size * (b.length - 1) - a[0].size * (a.length - 1));
}

// ---------------------------------------------------------------- saving a page
async function savePage(c, n, data) {
  let blob, ext;
  if (data) { blob = b64blob(data, 'image/png'); ext = 'png'; }
  else {
    const doc = await openDoc(c.id);
    if (doc.kind === 'pdf') fail(400, 'PDF oldal');
    if ((doc.rot[n] & 3) === 0) { blob = await doc.pageBlob(n); ext = extOf(doc.names[n]) === 'jpeg' ? 'jpg' : extOf(doc.names[n]); }
    else { const cv = await pageCanvas(doc, n, 0, 0); blob = await toBlob(cv, 'image/png'); freeCanvas(cv); ext = 'png'; }
  }
  const name = (c.title.replace(/[\\/:*?"<>|]/g, '_') + ' - ' + (n + 1) + '.' + ext);
  const file = new File([blob], name, {type: blob.type || 'image/' + ext});
  try {
    if (navigator.canShare && navigator.canShare({files: [file]})) { await navigator.share({files: [file]}); return name; }
  } catch (e) { if (e && e.name === 'AbortError') return name; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  return name;
}

// ---------------------------------------------------------------- routes
const OPEN_LIMIT = 100000;
async function route(r, q, b) {
  const num1 = k => { const v = q.get(k); if (v === null || v === '' || !/^-?\d+$/.test(v)) fail(400, 'Hiányzó adat'); return Number(v); };
  const bid = () => { if (b.id === undefined || b.id === null) fail(400, 'Hibás azonosító'); return findComic(jstring(b.id)); };
  switch (r) {
    case 'ping': return {library: version, scanning, scanMessage, open: [], locked: !unlocked};
    case 'bye': return ok();
    case 'lock': return lockState();
    case 'unlock': {
      if (now() < failedUntil) fail(429, 'Várj egy kicsit, mielőtt újra próbálod.');
      if (unlocked || await pinCheck(jstring(b.pin))) { unlocked = true; failures = 0; return lockState(); }
      failures++; failedUntil = now() + Math.min(30000, 500 * (2 ** Math.min(failures, 6)));
      fail(401, 'Hibás PIN');
      break;
    }
    case 'state': return stateJson();
    case 'settings': {
      for (const [k, v] of Object.entries(b)) {
        if (k.startsWith('pin_') || !/^[a-z_0-9]{1,40}$/.test(k)) continue;
        if (v === null) delete S.settings[k]; else S.settings[k] = jstring(v);
      }
      if ('auto_collections' in b || 'auto_collections_single' in b) autoCollections();
      changed();
      return ok();
    }
    case 'pin': {
      const action = jstring(b.action);
      if (pinEnabled() && !(await pinCheck(b.old === undefined ? 'null' : jstring(b.old)))) fail(401, 'Hibás PIN');
      if (action === 'off') { delete S.settings.pin_hash; delete S.settings.pin_salt; }
      else {
        const p = jstring(b.pin);
        if (!/^\d{4,12}$/.test(p)) fail(400, 'A PIN 4–12 számjegyből álljon.');
        const salt = crypto.getRandomValues(new Uint8Array(16));
        S.settings.pin_salt = bytesB64(salt); S.settings.pin_hash = await pinHash(p, salt);
      }
      saveSoon();
      return ok();
    }
    case 'comic': {
      const c = bid();
      if ('favorite' in b) c.favorite = b.favorite === true;
      if ('finished' in b) { c.finished = b.finished === true; c.finishedAt = c.finished ? now() : 0; if (!c.finished) { c.page = 0; c.scrollFrac = 0; c.lastRead = 0; } }
      if ('queued' in b) setQueued(c.id, b.queued === true);
      if ('direction' in b) c.direction = num(b.direction, -1);
      if ('coverPage' in b) { c.cv = (c.cv || 0) + 1; c.coverPage = num(b.coverPage, 0); makeCover(c.id).then(x => x && changed()); }
      if ('bookmarks' in b) c.bookmarks = Array.isArray(b.bookmarks) ? b.bookmarks.filter(x => typeof x === 'number').map(Math.trunc).sort((x, y) => x - y) : [];
      if ('restart' in b) { c.page = 0; c.scrollFrac = 0; c.finished = false; }
      if ('rating' in b || 'note' in b) {
        if ('rating' in b) c.rating = Math.max(0, Math.min(5, num(b.rating, 0)));
        if ('note' in b) c.note = b.note === null ? '' : Array.from(jstring(b.note).trim()).slice(0, 2000).join('');
        c.ratedAt = now();
      }
      changed();
      return comicFull(c);
    }
    case 'comic/remove': {
      const ids = Array.isArray(b.ids) ? b.ids : [typeof b.id === 'number' ? b.id : -1];
      let n = 0;
      for (const id of ids) {
        const c = byId(id); if (!c) continue;
        closeDoc(c.id);
        const ck = coverKey(c);
        removeComic(c.id);
        fileDel(c.id).catch(() => {});
        idb('covers', 'readwrite', s => s.delete(ck)).catch(() => {});
        n++;
      }
      changed(); saveNow();
      return {ok: true, removed: n};
    }
    case 'trash': {
      const c = bid(); closeDoc(c.id); removeComic(c.id); fileDel(c.id).catch(() => {}); changed(); saveNow(); return ok();
    }
    case 'removed': return {items: []};
    case 'removed/restore': return ok();
    case 'details': return detailsJson(findComic(q.get('id') || ''));
    case 'collections/create': {
      if (b.name === undefined) fail(400, 'Hiányzó adat: name');
      const name = String(b.name).trim();
      if (!name || Array.from(name).length > 80) fail(400, 'Adj meg egy nevet');
      const k = createColl(name, false, '');
      if ('comic' in b) setInColl(k.id, num(b.comic, 0), true);
      changed();
      return {ok: true, id: k.id};
    }
    case 'collections/rename': {
      const k = coll(num(b.id, 0)), name = String(b.name || '').trim();
      if (!k || !name) fail(400, 'Hibás adat');
      k.name = Array.from(name).slice(0, 80).join('');
      changed(); return ok();
    }
    case 'collections/delete': deleteColl(num(b.id, 0)); changed(); return ok();
    case 'collections/set': {
      const id = num(b.id, 0), inn = b.in === true;
      if (Array.isArray(b.comics)) b.comics.forEach(x => { if (typeof x === 'number') setInColl(id, x, inn); });
      else setInColl(id, num(b.comic, 0), inn);
      changed(); return ok();
    }
    case 'queue/move': {
      const id = num(b.id, 0), delta = num(b.delta, 0), i = S.queue.indexOf(id), j = i + delta;
      if (i >= 0 && j >= 0 && j < S.queue.length) { const t = S.queue[i]; S.queue[i] = S.queue[j]; S.queue[j] = t; }
      changed(); return ok();
    }
    case 'queue/add': {
      (Array.isArray(b.ids) ? b.ids : []).forEach(id => { if (typeof id === 'number' && byId(id) && !S.queue.includes(id)) setQueued(id, true); });
      changed(); return ok();
    }
    case 'folders/add': return fail(400, 'Ez nem mappa');
    case 'folders/remove': return ok();
    case 'rescan': return ok();
    case 'fs': return {places: [], path: '', parent: null, dirs: [], files: []};
    case 'cover/put': {
      const c = bid();
      await coverPut(coverKey(c), b64blob(jstring(b.data), 'image/jpeg'));
      if (typeof b.pages === 'number' && !(c.pages > 0)) { c.pages = Math.max(0, Math.min(OPEN_LIMIT, Math.trunc(b.pages))); c.type = 'PDF'; saveSoon(); }
      return ok();
    }
    case 'pattern': return ok();
    case 'open': {
      const c = bid();
      const doc = await openDoc(c.id);
      if (doc.kind === 'pdf') c.type = 'PDF';
      else {
        if (!doc.names.length) fail(422, 'A fájlban nem található megjeleníthető kép.');
        c.pages = doc.names.length; c.type = formatName(c);
      }
      const m = comicFull(c);
      m.mangaHint = c.direction < 0 && doc.info.includes('<Manga>YesAndRightToLeft</Manga>');
      m.format = formatName(c); m.pdf = doc.kind === 'pdf'; m.pdfjs = doc.kind === 'pdf';
      m.rot = Array.from(doc.rot);
      return m;
    }
    case 'pdfinfo': {
      const c = bid(), doc = await openDoc(c.id);
      if (doc.kind !== 'pdf') fail(400, 'Nem PDF');
      const pages = Math.max(0, Math.min(OPEN_LIMIT, num(b.pages, 0)));
      doc.rot = rotParse(c.rotation, pages);
      c.pages = pages; c.type = 'PDF'; saveSoon();
      return {ok: true, rot: Array.from(doc.rot)};
    }
    case 'close': closeDoc(num(b.id, 0)); changed(); return ok();
    case 'pageinfo': {
      const doc = await openDoc(num1('id')), n = num1('n');
      if (n < 0 || n >= doc.names.length) fail(404, 'Nincs ilyen oldal');
      const sz = await doc.size(n), m = {w: sz[0], h: sz[1]};
      if (q.get('crop') === '1') m.crop = await pageCrop(doc, n);
      return m;
    }
    case 'sizes': {
      const doc = await openDoc(num1('id')), w = [], h = [];
      for (let i = 0; i < doc.names.length; i++) {
        try { const s = await doc.size(i); w.push(s[0]); h.push(s[1]); } catch (e) { w.push(0); h.push(0); }
      }
      return {w, h};
    }
    case 'panels': {
      const rtl = b.rtl === true || b.rtl === 1 || q.get('rtl') === '1';
      if (b.data) {
        const bm = await createImageBitmap(b64blob(jstring(b.data), 'image/jpeg')).catch(() => fail(400, 'Hibás kép'));
        const cv = document.createElement('canvas'); cv.width = bm.width; cv.height = bm.height; cv.getContext('2d').drawImage(bm, 0, 0);
        const panels = await panelsOf(cv, rtl); freeCanvas(cv);
        return {panels};
      }
      const doc = await openDoc(num1('id')), n = num1('n');
      if (n < 0 || n >= doc.names.length) fail(404, 'Nincs ilyen oldal');
      const cv = await pageCanvas(doc, n, 640, 0);
      const panels = await panelsOf(cv, rtl); freeCanvas(cv);
      return {panels};
    }
    case 'rotate': {
      const c = bid(), doc = await openDoc(c.id);
      const page = num(b.page, -1), quarters = num(b.quarters, 0), q2 = doc.rot;
      if (quarters < 0) q2.fill(0);
      else if (page < 0) for (let i = 0; i < q2.length; i++) q2[i] = (q2[i] + quarters) & 3;
      else if (page < q2.length) q2[page] = (q2[page] + quarters) & 3;
      c.rotation = rotFormat(q2);
      if (page < 0 || page === (c.coverPage || 0)) { c.cv = (c.cv || 0) + 1; makeCover(c.id).then(x => x && changed()); }
      pageCache.clear(); doc.crops = [];
      changed();
      return {ok: true, rotation: c.rotation, pages: Array.from(q2)};
    }
    case 'progress': {
      const c = bid();
      c.page = num(b.page, c.page);
      if (typeof b.frac === 'number') c.scrollFrac = b.frac;
      c.lastRead = now();
      if (b.finished === true && !c.finished) { c.finished = true; c.finishedAt = now(); }
      saveSoon();
      return ok();
    }
    case 'log': logReading(num(b.id, 0), num(b.seconds, 0), num(b.pages, 0)); saveSoon(); return ok();
    case 'stats': {
      const s = statsCompute(num(q.get('days'), 7));
      return {pages: s.pages, seconds: s.seconds, duration: durationText(s.seconds), finished: s.finished, comics: s.comics, streak: s.streak, bestStreak: s.bestStreak,
        chartDays: s.chartDays, chartPages: s.chartPages, chartSeconds: s.chartSeconds, chartLabels: s.chartLabels, top: s.top};
    }
    case 'level': case 'level/quiz': return levelJson();
    case 'badges': return badgesState();
    case 'history/export': return historyExport();
    case 'history/import': return historyImport(jstring(b.text));
    case 'duplicates': {
      const groups = await findDuplicates();
      let waste = 0;
      const out = groups.map(g => { waste += g[0].size * (g.length - 1); return g.map(c => ({id: c.id, title: c.title, path: c.path, size: c.size, lastRead: c.lastRead || 0, finished: !!c.finished})); });
      return {groups: out, waste};
    }
    case 'savepage': { const c = bid(); const path = await savePage(c, num(b.n, 0), b.data ? jstring(b.data) : ''); return {ok: true, path}; }
    case 'reveal': return ok();
    case 'covers/regen': case 'cache/clear': {
      await coverClear(); coverBytes = 0; coverFailed.clear(); pageCache.clear();
      comics().forEach(c => { c.cv = (c.cv || 0) + 1; });
      changed();
      return ok();
    }
    case 'stats/reset': S.log = {}; changed(); return ok();
    case 'remote/open': case 'remote/window': return ok();
    default: return fail(404, 'Nincs ilyen: ' + r);
  }
}

/* Part 4: the bridge between the unchanged web UI and this back end: a fetch() shim for /api/..., a message channel
   for the service worker (pictures, covers) and the file picker. */

const base = new URL('.', location.href).pathname;
const realFetch = window.fetch.bind(window);
let booted = null;
async function boot() {
  S = (await kvGet('state')) || fresh();
  const d = fresh();
  for (const k of Object.keys(d)) if (S[k] === undefined) S[k] = d[k];
  unlocked = !pinEnabled();
  const keys = await coverKeys().catch(() => []);
  coverBytes = 0;
  // sizes of the covers are not worth a scan; the settings page shows the number of covers times a typical size
  coverBytes = keys.length * 24000;
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator) {
    const wasControlled = !!navigator.serviceWorker.controller;
    try { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; } catch (e) { /* the app still works without pictures from the worker */ }
    if (!navigator.serviceWorker.controller) {
      await new Promise(res => { navigator.serviceWorker.addEventListener('controllerchange', res, {once: true}); setTimeout(res, 3000); });
    }
    // first visit: the fonts and files were asked for before the worker existed; start again once, now with the worker
    let again = false;
    try { again = !sessionStorage.getItem('crp-first'); sessionStorage.setItem('crp-first', '1'); } catch (e) { /* private mode */ }
    if (!wasControlled && navigator.serviceWorker.controller && again) { location.reload(); await new Promise(() => {}); }
  }
}
const ready = () => (booted = booted || boot());

function json(status, obj) { return new Response(JSON.stringify(obj), {status, headers: {'Content-Type': 'application/json'}}); }
window.fetch = async function (input, init) {
  const u = new URL(typeof input === 'string' ? input : input.url, location.href);
  if (!u.pathname.startsWith(base + 'api/')) return realFetch(input, init);
  const r = u.pathname.slice(base.length + 4);
  let body = {};
  const method = (init && init.method) || 'GET';
  if (method === 'POST' && init && init.body) { try { body = JSON.parse(init.body); } catch (e) { return json(400, {error: 'Hibás JSON'}); } }
  try {
    await ready();
    if (!unlocked && r !== 'ping' && r !== 'unlock' && r !== 'lock') fail(423, 'Zárolva');
    return json(200, await route(r, u.searchParams, body));
  } catch (e) {
    if (e instanceof HttpError) return json(e.code, {error: e.message});
    console.error(e);
    return json(500, {error: String(e && e.message || e)});
  }
};

// pictures, covers and PDF files are asked for by the service worker
async function serveBinary(url) {
  await ready();
  const u = new URL(url), r = u.pathname.slice(base.length + 4), q = u.searchParams;
  if (!unlocked) return {status: 423};
  try {
    if (r === 'page') {
      const blob = await pageResponseBlob(Number(q.get('id')), Number(q.get('n')), Number(q.get('max') || 0));
      return {status: 200, blob, type: blob.type || 'image/jpeg'};
    }
    if (r === 'cover') {
      const c = byId(Number(q.get('id')));
      if (!c) return {status: 404};
      let b = await coverGet(coverKey(c));
      if (!b) b = await makeCover(c.id);
      return b ? {status: 200, blob: b, type: 'image/jpeg'} : {status: 404};
    }
    if (r === 'file') {
      const b = await fileGet(Number(q.get('id')));
      return b ? {status: 200, blob: b, type: 'application/pdf'} : {status: 404};
    }
  } catch (e) { return {status: e instanceof HttpError ? e.code : 500}; }
  return {status: 404};
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', ev => {
    const m = ev.data;
    if (!m || m.type !== 'crp-get' || !ev.ports[0]) return;
    serveBinary(m.url).then(res => ev.ports[0].postMessage(res), () => ev.ports[0].postMessage({status: 500}));
  });
}

// ---------------------------------------------------------------- what the UI calls directly
function pickFiles(accept, multiple) {
  return new Promise(res => {
    const i = document.createElement('input');
    i.type = 'file'; i.multiple = multiple !== false; i.style.display = 'none';
    if (accept) i.accept = accept;
    document.body.appendChild(i);
    let done = false;
    const finish = v => { if (done) return; done = true; i.remove(); res(v); };
    i.addEventListener('change', () => finish(Array.from(i.files)));
    i.addEventListener('cancel', () => finish([]));
    i.click();
  });
}
window.CRP_IOS = {
  ready,
  pickFiles,
  async add(files) { await ready(); const r = await addFiles(files); return r; },
  async pdfBytes(id) { await ready(); const b = await fileGet(id); if (!b) throw new Error('A fájl nem található'); return b.arrayBuffer(); },
  async readText(file) { return file.text(); },
  download(name, text, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], {type: type || 'application/json'})); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
};
ready();

})();
