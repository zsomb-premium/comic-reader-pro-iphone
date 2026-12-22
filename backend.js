(function () {
/* Comic Reader Pro – iPhone/iPad back end (runs inside the page; replaces the native C++ core).
   Part 1: helpers, storage, library model (port of winapp/src/store.cpp, core.cpp, features.cpp). */
'use strict';
const VERSION = "4.3";
const BADGE_GROUPS = [{"id": "read", "hu": "Olvasás", "en": "Reading"}, {"id": "streak", "hu": "Sorozatok és napszak", "en": "Streaks and time of day"}, {"id": "days", "hu": "Olvasónapok és maratonok", "en": "Reading days and marathons"}, {"id": "volume", "hu": "Oldalak és idő", "en": "Pages and time"}, {"id": "library", "hu": "Könyvtár", "en": "Library"}, {"id": "more", "hu": "Értékelés és más", "en": "Ratings and more"}, {"id": "quiz", "hu": "Kvíz", "en": "Quiz"}, {"id": "who", "hu": "Ki vagyok én?", "en": "Who am I?"}, {"id": "level", "hu": "Szint", "en": "Level"}];
const BADGE_DEFS = [{"group": "read", "id": "read1", "emoji": "📖", "metric": "read", "target": 1, "hu": "Első képregény", "en": "First comic", "descHu": "Olvass végig egy képregényt", "descEn": "Read a comic to the end"}, {"group": "read", "id": "read5", "emoji": "📘", "metric": "read", "target": 5, "hu": "Bemelegítés", "en": "Warm-up", "descHu": "Olvass végig 5 képregényt", "descEn": "Read 5 comics to the end"}, {"group": "read", "id": "read10", "emoji": "📚", "metric": "read", "target": 10, "hu": "Könyvmoly", "en": "Bookworm", "descHu": "Olvass végig 10 képregényt", "descEn": "Read 10 comics to the end"}, {"group": "read", "id": "read25", "emoji": "🔖", "metric": "read", "target": 25, "hu": "Negyedszáz", "en": "Twenty-five", "descHu": "Olvass végig 25 képregényt", "descEn": "Read 25 comics to the end"}, {"group": "read", "id": "read50", "emoji": "🎖️", "metric": "read", "target": 50, "hu": "Félszáz", "en": "Fifty", "descHu": "Olvass végig 50 képregényt", "descEn": "Read 50 comics to the end"}, {"group": "read", "id": "read100", "emoji": "🏆", "metric": "read", "target": 100, "hu": "Százas klub", "en": "The 100 Club", "descHu": "Olvass végig 100 képregényt", "descEn": "Read 100 comics to the end"}, {"group": "read", "id": "read250", "emoji": "💎", "metric": "read", "target": 250, "hu": "Szakértő olvasó", "en": "Expert reader", "descHu": "Olvass végig 250 képregényt", "descEn": "Read 250 comics to the end"}, {"group": "read", "id": "read500", "emoji": "👑", "metric": "read", "target": 500, "hu": "Képregény-legenda", "en": "Comic legend", "descHu": "Olvass végig 500 képregényt", "descEn": "Read 500 comics to the end"}, {"group": "read", "id": "read1000", "emoji": "🌟", "metric": "read", "target": 1000, "hu": "Ezres klub", "en": "The 1000 Club", "descHu": "Olvass végig 1000 képregényt", "descEn": "Read 1,000 comics to the end"}, {"group": "read", "id": "read2500", "emoji": "🌠", "metric": "read", "target": 2500, "hu": "Élő enciklopédia", "en": "Living encyclopedia", "descHu": "Olvass végig 2500 képregényt", "descEn": "Read 2,500 comics to the end"}, {"group": "read", "id": "read5000", "emoji": "🎆", "metric": "read", "target": 5000, "hu": "Ötezres klub", "en": "The 5000 Club", "descHu": "Olvass végig 5000 képregényt", "descEn": "Read 5,000 comics to the end"}, {"group": "streak", "id": "streak3", "emoji": "✨", "metric": "streak", "target": 3, "hu": "Hármas sorozat", "en": "Three in a row", "descHu": "Olvass 3 egymást követő napon", "descEn": "Read on 3 days in a row"}, {"group": "streak", "id": "streak7", "emoji": "🔥", "metric": "streak", "target": 7, "hu": "Egyhetes lendület", "en": "One-week streak", "descHu": "Olvass 7 egymást követő napon", "descEn": "Read on 7 days in a row"}, {"group": "streak", "id": "streak14", "emoji": "💫", "metric": "streak", "target": 14, "hu": "Kéthetes sorozat", "en": "Two-week streak", "descHu": "Olvass 14 egymást követő napon", "descEn": "Read on 14 days in a row"}, {"group": "streak", "id": "streak30", "emoji": "☄️", "metric": "streak", "target": 30, "hu": "Kitartó olvasó", "en": "Steadfast reader", "descHu": "Olvass 30 egymást követő napon", "descEn": "Read on 30 days in a row"}, {"group": "streak", "id": "streak60", "emoji": "🌈", "metric": "streak", "target": 60, "hu": "Két hónap", "en": "Two months", "descHu": "Olvass 60 egymást követő napon", "descEn": "Read on 60 days in a row"}, {"group": "streak", "id": "streak100", "emoji": "🌋", "metric": "streak", "target": 100, "hu": "Megszállott", "en": "Devoted", "descHu": "Olvass 100 egymást követő napon", "descEn": "Read on 100 days in a row"}, {"group": "streak", "id": "streak365", "emoji": "🎇", "metric": "streak", "target": 365, "hu": "Egy egész év", "en": "A whole year", "descHu": "Olvass 365 egymást követő napon", "descEn": "Read on 365 days in a row"}, {"group": "streak", "id": "night", "emoji": "🦉", "metric": "night", "target": 1, "hu": "Éjjeli bagoly", "en": "Night owl", "descHu": "Olvass éjfél után", "descEn": "Read after midnight"}, {"group": "streak", "id": "early", "emoji": "🐦", "metric": "early", "target": 1, "hu": "Korán kelő", "en": "Early bird", "descHu": "Olvass hajnali 5 és 7 óra között", "descEn": "Read between 5 and 7 in the morning"}, {"group": "days", "id": "days7", "emoji": "📆", "metric": "activeDays", "target": 7, "hu": "Hét olvasónap", "en": "Seven reading days", "descHu": "Olvass összesen 7 különböző napon", "descEn": "Read on 7 different days in total"}, {"group": "days", "id": "days30", "emoji": "🌙", "metric": "activeDays", "target": 30, "hu": "Harminc olvasónap", "en": "Thirty reading days", "descHu": "Olvass összesen 30 különböző napon", "descEn": "Read on 30 different days in total"}, {"group": "days", "id": "days100", "emoji": "🌕", "metric": "activeDays", "target": 100, "hu": "Száz olvasónap", "en": "A hundred reading days", "descHu": "Olvass összesen 100 különböző napon", "descEn": "Read on 100 different days in total"}, {"group": "days", "id": "days365", "emoji": "🌍", "metric": "activeDays", "target": 365, "hu": "Olvasóév", "en": "Reading year", "descHu": "Olvass összesen 365 különböző napon", "descEn": "Read on 365 different days in total"}, {"group": "days", "id": "day100", "emoji": "🏃", "metric": "dayPages", "target": 100, "hu": "Sűrű nap", "en": "Busy day", "descHu": "Olvass el 100 oldalt egyetlen nap alatt", "descEn": "Read 100 pages in a single day"}, {"group": "days", "id": "day250", "emoji": "🚴", "metric": "dayPages", "target": 250, "hu": "Maratoni nap", "en": "Marathon day", "descHu": "Olvass el 250 oldalt egyetlen nap alatt", "descEn": "Read 250 pages in a single day"}, {"group": "days", "id": "day500", "emoji": "🗻", "metric": "dayPages", "target": 500, "hu": "Csúcsnap", "en": "Peak day", "descHu": "Olvass el 500 oldalt egyetlen nap alatt", "descEn": "Read 500 pages in a single day"}, {"group": "volume", "id": "pages100", "emoji": "🔰", "metric": "pages", "target": 100, "hu": "Száz oldal", "en": "A hundred pages", "descHu": "Olvass el összesen 100 oldalt", "descEn": "Read 100 pages in total"}, {"group": "volume", "id": "pages1k", "emoji": "📄", "metric": "pages", "target": 1000, "hu": "Ezer oldal", "en": "A thousand pages", "descHu": "Olvass el összesen 1000 oldalt", "descEn": "Read 1,000 pages in total"}, {"group": "volume", "id": "pages5k", "emoji": "📰", "metric": "pages", "target": 5000, "hu": "Ötezer oldal", "en": "Five thousand pages", "descHu": "Olvass el összesen 5000 oldalt", "descEn": "Read 5,000 pages in total"}, {"group": "volume", "id": "pages10k", "emoji": "📃", "metric": "pages", "target": 10000, "hu": "Tízezer oldal", "en": "Ten thousand pages", "descHu": "Olvass el összesen 10 000 oldalt", "descEn": "Read 10,000 pages in total"}, {"group": "volume", "id": "pages25k", "emoji": "📕", "metric": "pages", "target": 25000, "hu": "Huszonötezer oldal", "en": "25,000 pages", "descHu": "Olvass el összesen 25 000 oldalt", "descEn": "Read 25,000 pages in total"}, {"group": "volume", "id": "pages50k", "emoji": "📜", "metric": "pages", "target": 50000, "hu": "Ötvenezer oldal", "en": "Fifty thousand pages", "descHu": "Olvass el összesen 50 000 oldalt", "descEn": "Read 50,000 pages in total"}, {"group": "volume", "id": "pages100k", "emoji": "🗼", "metric": "pages", "target": 100000, "hu": "Százezer oldal", "en": "A hundred thousand pages", "descHu": "Olvass el összesen 100 000 oldalt", "descEn": "Read 100,000 pages in total"}, {"group": "volume", "id": "hours1", "emoji": "🕐", "metric": "hours", "target": 1, "hu": "Az első óra", "en": "The first hour", "descHu": "Olvass összesen 1 órát", "descEn": "Read for 1 hour in total"}, {"group": "volume", "id": "hours10", "emoji": "⏰", "metric": "hours", "target": 10, "hu": "Tíz óra", "en": "Ten hours", "descHu": "Olvass összesen 10 órát", "descEn": "Read for 10 hours in total"}, {"group": "volume", "id": "hours24", "emoji": "⏱️", "metric": "hours", "target": 24, "hu": "Egy teljes nap", "en": "A whole day", "descHu": "Olvass összesen 24 órát", "descEn": "Read for 24 hours in total"}, {"group": "volume", "id": "hours50", "emoji": "⏳", "metric": "hours", "target": 50, "hu": "Ötven óra", "en": "Fifty hours", "descHu": "Olvass összesen 50 órát", "descEn": "Read for 50 hours in total"}, {"group": "volume", "id": "hours100", "emoji": "⌛", "metric": "hours", "target": 100, "hu": "Százórás", "en": "A hundred hours", "descHu": "Olvass összesen 100 órát", "descEn": "Read for 100 hours in total"}, {"group": "volume", "id": "hours250", "emoji": "🌅", "metric": "hours", "target": 250, "hu": "Kétszázötven óra", "en": "250 hours", "descHu": "Olvass összesen 250 órát", "descEn": "Read for 250 hours in total"}, {"group": "volume", "id": "hours500", "emoji": "🌄", "metric": "hours", "target": 500, "hu": "Ötszáz óra", "en": "Five hundred hours", "descHu": "Olvass összesen 500 órát", "descEn": "Read for 500 hours in total"}, {"group": "library", "id": "added1", "emoji": "📥", "metric": "added", "target": 1, "hu": "Az első kötet", "en": "The first volume", "descHu": "Adj hozzá egy képregényt a könyvtáradhoz", "descEn": "Add a comic to your library"}, {"group": "library", "id": "added10", "emoji": "🗂️", "metric": "added", "target": 10, "hu": "Gyűjtögető", "en": "Getting started", "descHu": "Adj hozzá 10 képregényt a könyvtáradhoz", "descEn": "Add 10 comics to your library"}, {"group": "library", "id": "added50", "emoji": "📦", "metric": "added", "target": 50, "hu": "Ötven kötet", "en": "Fifty volumes", "descHu": "Adj hozzá 50 képregényt a könyvtáradhoz", "descEn": "Add 50 comics to your library"}, {"group": "library", "id": "added100", "emoji": "🗃️", "metric": "added", "target": 100, "hu": "Gyűjtő", "en": "Collector", "descHu": "Adj hozzá 100 képregényt a könyvtáradhoz", "descEn": "Add 100 comics to your library"}, {"group": "library", "id": "added500", "emoji": "🏪", "metric": "added", "target": 500, "hu": "Képregénybolt", "en": "Comic shop", "descHu": "Adj hozzá 500 képregényt a könyvtáradhoz", "descEn": "Add 500 comics to your library"}, {"group": "library", "id": "added1000", "emoji": "🏛️", "metric": "added", "target": 1000, "hu": "Nagy gyűjtő", "en": "Big collector", "descHu": "Adj hozzá 1000 képregényt a könyvtáradhoz", "descEn": "Add 1,000 comics to your library"}, {"group": "library", "id": "added5000", "emoji": "🌆", "metric": "added", "target": 5000, "hu": "Képregényváros", "en": "Comic city", "descHu": "Adj hozzá 5000 képregényt a könyvtáradhoz", "descEn": "Add 5,000 comics to your library"}, {"group": "library", "id": "added10000", "emoji": "🏰", "metric": "added", "target": 10000, "hu": "Archívum", "en": "The archive", "descHu": "Adj hozzá 10 000 képregényt a könyvtáradhoz", "descEn": "Add 10,000 comics to your library"}, {"group": "library", "id": "series", "emoji": "🧩", "metric": "series", "target": 1, "hu": "Sorozatfaló", "en": "Series binger", "descHu": "Olvass végig egy legalább 5 részes gyűjteményt", "descEn": "Finish a collection of at least 5 parts"}, {"group": "library", "id": "series5", "emoji": "🧱", "metric": "series", "target": 5, "hu": "Sorozatbajnok", "en": "Series champion", "descHu": "Olvass végig 5 legalább 5 részes gyűjteményt", "descEn": "Finish 5 collections of at least 5 parts"}, {"group": "library", "id": "series10", "emoji": "🔗", "metric": "series", "target": 10, "hu": "Sorozatmester", "en": "Series master", "descHu": "Olvass végig 10 legalább 5 részes gyűjteményt", "descEn": "Finish 10 collections of at least 5 parts"}, {"group": "library", "id": "series25", "emoji": "🔱", "metric": "series", "target": 25, "hu": "Sorozatlegenda", "en": "Series legend", "descHu": "Olvass végig 25 legalább 5 részes gyűjteményt", "descEn": "Finish 25 collections of at least 5 parts"}, {"group": "library", "id": "fav1", "emoji": "❤️", "metric": "favs", "target": 1, "hu": "Első kedvenc", "en": "First favourite", "descHu": "Jelölj meg egy képregényt kedvencnek", "descEn": "Mark a comic as a favourite"}, {"group": "library", "id": "fav5", "emoji": "💕", "metric": "favs", "target": 5, "hu": "Kedvencek", "en": "Favourites", "descHu": "Jelölj meg 5 képregényt kedvencnek", "descEn": "Mark 5 comics as favourites"}, {"group": "library", "id": "fav25", "emoji": "💖", "metric": "favs", "target": 25, "hu": "Rajongó", "en": "Fan", "descHu": "Jelölj meg 25 képregényt kedvencnek", "descEn": "Mark 25 comics as favourites"}, {"group": "library", "id": "fav100", "emoji": "💘", "metric": "favs", "target": 100, "hu": "Nagy rajongó", "en": "Super fan", "descHu": "Jelölj meg 100 képregényt kedvencnek", "descEn": "Mark 100 comics as favourites"}, {"group": "library", "id": "bm1", "emoji": "📑", "metric": "bookmarks", "target": 1, "hu": "Első könyvjelző", "en": "First bookmark", "descHu": "Tegyél könyvjelzőt egy oldalra", "descEn": "Bookmark a page"}, {"group": "library", "id": "bm5", "emoji": "📎", "metric": "bookmarks", "target": 5, "hu": "Öt könyvjelző", "en": "Five bookmarks", "descHu": "Tegyél 5 könyvjelzőt", "descEn": "Add 5 bookmarks"}, {"group": "library", "id": "bm25", "emoji": "📌", "metric": "bookmarks", "target": 25, "hu": "Jelölgető", "en": "Bookmarker", "descHu": "Tegyél 25 könyvjelzőt", "descEn": "Add 25 bookmarks"}, {"group": "library", "id": "bm100", "emoji": "📍", "metric": "bookmarks", "target": 100, "hu": "Könyvjelző-gyűjtő", "en": "Bookmark collector", "descHu": "Tegyél 100 könyvjelzőt", "descEn": "Add 100 bookmarks"}, {"group": "library", "id": "coll1", "emoji": "📁", "metric": "collections", "target": 1, "hu": "Rendszerező", "en": "Organizer", "descHu": "Készíts egy saját gyűjteményt", "descEn": "Make a collection of your own"}, {"group": "library", "id": "coll3", "emoji": "📂", "metric": "collections", "target": 3, "hu": "Három gyűjtemény", "en": "Three collections", "descHu": "Készíts 3 saját gyűjteményt", "descEn": "Make 3 collections of your own"}, {"group": "library", "id": "coll10", "emoji": "🗄️", "metric": "collections", "target": 10, "hu": "Polcrendező", "en": "Shelf keeper", "descHu": "Készíts 10 saját gyűjteményt", "descEn": "Make 10 collections of your own"}, {"group": "library", "id": "coll25", "emoji": "🏢", "metric": "collections", "target": 25, "hu": "Archivátor", "en": "Archivist", "descHu": "Készíts 25 saját gyűjteményt", "descEn": "Make 25 collections of your own"}, {"group": "more", "id": "rated1", "emoji": "⭐", "metric": "rated", "target": 1, "hu": "Első értékelés", "en": "First rating", "descHu": "Értékelj egy képregényt", "descEn": "Rate a comic"}, {"group": "more", "id": "rated10", "emoji": "🎭", "metric": "rated", "target": 10, "hu": "Kritikus", "en": "Critic", "descHu": "Értékelj 10 képregényt", "descEn": "Rate 10 comics"}, {"group": "more", "id": "rated25", "emoji": "🎬", "metric": "rated", "target": 25, "hu": "Kritikusjelölt", "en": "Aspiring critic", "descHu": "Értékelj 25 képregényt", "descEn": "Rate 25 comics"}, {"group": "more", "id": "rated50", "emoji": "🧐", "metric": "rated", "target": 50, "hu": "Főkritikus", "en": "Chief critic", "descHu": "Értékelj 50 képregényt", "descEn": "Rate 50 comics"}, {"group": "more", "id": "rated100", "emoji": "🎥", "metric": "rated", "target": 100, "hu": "Zsűritag", "en": "Jury member", "descHu": "Értékelj 100 képregényt", "descEn": "Rate 100 comics"}, {"group": "more", "id": "rated250", "emoji": "🍿", "metric": "rated", "target": 250, "hu": "Díjátadó", "en": "Awards host", "descHu": "Értékelj 250 képregényt", "descEn": "Rate 250 comics"}, {"group": "more", "id": "notes1", "emoji": "📓", "metric": "notes", "target": 1, "hu": "Első jegyzet", "en": "First note", "descHu": "Írj jegyzetet egy képregényhez", "descEn": "Write a note on a comic"}, {"group": "more", "id": "notes5", "emoji": "📝", "metric": "notes", "target": 5, "hu": "Jegyzetelő", "en": "Note-taker", "descHu": "Írj jegyzetet 5 képregényhez", "descEn": "Write notes on 5 comics"}, {"group": "more", "id": "notes25", "emoji": "📒", "metric": "notes", "target": 25, "hu": "Naplóíró", "en": "Diarist", "descHu": "Írj jegyzetet 25 képregényhez", "descEn": "Write notes on 25 comics"}, {"group": "more", "id": "notes100", "emoji": "📔", "metric": "notes", "target": 100, "hu": "Krónikás", "en": "Chronicler", "descHu": "Írj jegyzetet 100 képregényhez", "descEn": "Write notes on 100 comics"}, {"group": "more", "id": "transfer", "emoji": "🧳", "metric": "transfer", "target": 1, "hu": "Költözés", "en": "Moving day", "descHu": "Mentsd el vagy töltsd be az előzményeidet", "descEn": "Save or load your history file"}, {"group": "quiz", "id": "quiz11", "emoji": "🎓", "metric": "quiz", "target": 11, "hu": "Kvízújonc", "en": "Quiz rookie", "descHu": "Érj el 10-nél több pontot a klasszikus kvízben", "descEn": "Score more than 10 points in the classic quiz"}, {"group": "quiz", "id": "quiz25", "emoji": "🧠", "metric": "quiz", "target": 26, "hu": "Kvízmester", "en": "Quiz master", "descHu": "Érj el 25-nél több pontot a klasszikus kvízben", "descEn": "Score more than 25 points in the classic quiz"}, {"group": "quiz", "id": "quiz40", "emoji": "🏅", "metric": "quiz", "target": 41, "hu": "Kvízlegenda", "en": "Quiz legend", "descHu": "Érj el 40-nél több pontot a klasszikus kvízben", "descEn": "Score more than 40 points in the classic quiz"}, {"group": "quiz", "id": "quiz60", "emoji": "🏁", "metric": "quiz", "target": 61, "hu": "Kvízbajnok", "en": "Quiz champion", "descHu": "Érj el 60-nál több pontot a klasszikus kvízben", "descEn": "Score more than 60 points in the classic quiz"}, {"group": "quiz", "id": "quiz100", "emoji": "💯", "metric": "quiz", "target": 101, "hu": "Százpontos", "en": "Hundred points", "descHu": "Érj el 100-nál több pontot a klasszikus kvízben", "descEn": "Score more than 100 points in the classic quiz"}, {"group": "quiz", "id": "games1", "emoji": "🎲", "metric": "quizGames", "target": 1, "hu": "Első játék", "en": "First game", "descHu": "Játssz le egy klasszikus kvízjátékot", "descEn": "Play a classic quiz game"}, {"group": "quiz", "id": "games10", "emoji": "🎮", "metric": "quizGames", "target": 10, "hu": "Játékos", "en": "Player", "descHu": "Játssz le 10 klasszikus kvízjátékot", "descEn": "Play 10 classic quiz games"}, {"group": "quiz", "id": "games25", "emoji": "🎳", "metric": "quizGames", "target": 25, "hu": "Törzsjátékos", "en": "Regular", "descHu": "Játssz le 25 klasszikus kvízjátékot", "descEn": "Play 25 classic quiz games"}, {"group": "quiz", "id": "games50", "emoji": "🕹️", "metric": "quizGames", "target": 50, "hu": "Kvízfüggő", "en": "Quiz addict", "descHu": "Játssz le 50 klasszikus kvízjátékot", "descEn": "Play 50 classic quiz games"}, {"group": "quiz", "id": "games100", "emoji": "🎪", "metric": "quizGames", "target": 100, "hu": "Kvízmaraton", "en": "Quiz marathon", "descHu": "Játssz le 100 klasszikus kvízjátékot", "descEn": "Play 100 classic quiz games"}, {"group": "quiz", "id": "games250", "emoji": "🎡", "metric": "quizGames", "target": 250, "hu": "Kvízvilág", "en": "Quiz world", "descHu": "Játssz le 250 klasszikus kvízjátékot", "descEn": "Play 250 classic quiz games"}, {"group": "quiz", "id": "daily1", "emoji": "📅", "metric": "daily", "target": 1, "hu": "Napi kihívó", "en": "Daily challenger", "descHu": "Teljesíts egy napi kvízkihívást", "descEn": "Complete a daily quiz challenge"}, {"group": "quiz", "id": "daily7", "emoji": "🗓️", "metric": "daily", "target": 7, "hu": "Heti játékos", "en": "Weekly player", "descHu": "Teljesíts 7 napi kvízkihívást", "descEn": "Complete 7 daily quiz challenges"}, {"group": "quiz", "id": "daily14", "emoji": "📋", "metric": "daily", "target": 14, "hu": "Kéthetes kihívó", "en": "Fortnight challenger", "descHu": "Teljesíts 14 napi kvízkihívást", "descEn": "Complete 14 daily quiz challenges"}, {"group": "quiz", "id": "daily30", "emoji": "🏵️", "metric": "daily", "target": 30, "hu": "Havi bajnok", "en": "Monthly champion", "descHu": "Teljesíts 30 napi kvízkihívást", "descEn": "Complete 30 daily quiz challenges"}, {"group": "quiz", "id": "daily100", "emoji": "🎊", "metric": "daily", "target": 100, "hu": "Százszoros kihívó", "en": "Hundred challenges", "descHu": "Teljesíts 100 napi kvízkihívást", "descEn": "Complete 100 daily quiz challenges"}, {"group": "quiz", "id": "daily365", "emoji": "🎉", "metric": "daily", "target": 365, "hu": "Kvízév", "en": "Quiz year", "descHu": "Teljesíts 365 napi kvízkihívást", "descEn": "Complete 365 daily quiz challenges"}, {"group": "quiz", "id": "dailyPerfect", "emoji": "🎯", "metric": "dailyPerfect", "target": 1, "hu": "Hibátlan nap", "en": "Perfect day", "descHu": "Válaszolj jól a napi kihívás mind a 10 kérdésére", "descEn": "Answer all 10 questions of the daily challenge correctly"}, {"group": "quiz", "id": "dailyPerfect5", "emoji": "🥇", "metric": "dailyPerfect", "target": 5, "hu": "Ötszörös hibátlan", "en": "Five perfect days", "descHu": "Légy hibátlan a napi kihívásban 5 különböző napon", "descEn": "Be perfect in the daily challenge on 5 different days"}, {"group": "quiz", "id": "dailyPerfect10", "emoji": "🏹", "metric": "dailyPerfect", "target": 10, "hu": "Tízszeres hibátlan", "en": "Ten perfect days", "descHu": "Légy hibátlan a napi kihívásban 10 különböző napon", "descEn": "Be perfect in the daily challenge on 10 different days"}, {"group": "quiz", "id": "dailyPerfect25", "emoji": "🔮", "metric": "dailyPerfect", "target": 25, "hu": "Huszonötszörös hibátlan", "en": "25 perfect days", "descHu": "Légy hibátlan a napi kihívásban 25 különböző napon", "descEn": "Be perfect in the daily challenge on 25 different days"}, {"group": "quiz", "id": "dailyPerfect50", "emoji": "🌞", "metric": "dailyPerfect", "target": 50, "hu": "Ötvenszeres hibátlan", "en": "Fifty perfect days", "descHu": "Légy hibátlan a napi kihívásban 50 különböző napon", "descEn": "Be perfect in the daily challenge on 50 different days"}, {"group": "quiz", "id": "dailyStreak3", "emoji": "🔔", "metric": "dailyStreak", "target": 3, "hu": "Napi hármas", "en": "Daily three", "descHu": "Teljesítsd a napi kihívást 3 egymást követő napon", "descEn": "Complete the daily challenge on 3 days in a row"}, {"group": "quiz", "id": "dailyStreak7", "emoji": "⚡", "metric": "dailyStreak", "target": 7, "hu": "Napi sorozat", "en": "Daily streak", "descHu": "Teljesítsd a napi kihívást 7 egymást követő napon", "descEn": "Complete the daily challenge on 7 days in a row"}, {"group": "quiz", "id": "dailyStreak14", "emoji": "🔋", "metric": "dailyStreak", "target": 14, "hu": "Két hét kihívás", "en": "Two weeks of challenges", "descHu": "Teljesítsd a napi kihívást 14 egymást követő napon", "descEn": "Complete the daily challenge on 14 days in a row"}, {"group": "quiz", "id": "dailyStreak30", "emoji": "🎢", "metric": "dailyStreak", "target": 30, "hu": "Egy hónap kihívás", "en": "A month of challenges", "descHu": "Teljesítsd a napi kihívást 30 egymást követő napon", "descEn": "Complete the daily challenge on 30 days in a row"}, {"group": "who", "id": "who1", "emoji": "🔍", "metric": "who", "target": 1, "hu": "Első találat", "en": "First catch", "descHu": "Találj ki egy szereplőt a „Ki vagyok én?” játékban", "descEn": "Guess a character in the “Who am I?” game"}, {"group": "who", "id": "who10", "emoji": "🕵️", "metric": "who", "target": 10, "hu": "Detektív", "en": "Detective", "descHu": "Találj ki 10 szereplőt a „Ki vagyok én?” játékban", "descEn": "Guess 10 characters in the “Who am I?” game"}, {"group": "who", "id": "who25", "emoji": "🔑", "metric": "who", "target": 25, "hu": "Nyomozótanonc", "en": "Junior detective", "descHu": "Találj ki 25 szereplőt a „Ki vagyok én?” játékban", "descEn": "Guess 25 characters in the “Who am I?” game"}, {"group": "who", "id": "who50", "emoji": "🔎", "metric": "who", "target": 50, "hu": "Nyomozó", "en": "Investigator", "descHu": "Találj ki 50 szereplőt a „Ki vagyok én?” játékban", "descEn": "Guess 50 characters in the “Who am I?” game"}, {"group": "who", "id": "who100", "emoji": "🔐", "metric": "who", "target": 100, "hu": "Szuperdetektív", "en": "Super detective", "descHu": "Találj ki 100 szereplőt a „Ki vagyok én?” játékban", "descEn": "Guess 100 characters in the “Who am I?” game"}, {"group": "who", "id": "who200", "emoji": "🛡️", "metric": "who", "target": 200, "hu": "Főfelügyelő", "en": "Chief inspector", "descHu": "Találj ki 200 szereplőt a „Ki vagyok én?” játékban", "descEn": "Guess 200 characters in the “Who am I?” game"}, {"group": "who", "id": "who500", "emoji": "👮", "metric": "who", "target": 500, "hu": "Rendőrfőkapitány", "en": "Police commissioner", "descHu": "Találj ki 500 szereplőt a „Ki vagyok én?” játékban", "descEn": "Guess 500 characters in the “Who am I?” game"}, {"group": "who", "id": "whoFirst", "emoji": "💡", "metric": "whoFirst", "target": 1, "hu": "Első ránézésre", "en": "At first glance", "descHu": "Találj ki egy szereplőt az első segítségből", "descEn": "Guess a character from the first hint"}, {"group": "who", "id": "whoFirst10", "emoji": "👁️", "metric": "whoFirst", "target": 10, "hu": "Sasszem", "en": "Eagle eye", "descHu": "Találj ki 10 szereplőt az első segítségből", "descEn": "Guess 10 characters from the first hint"}, {"group": "who", "id": "whoFirst25", "emoji": "👀", "metric": "whoFirst", "target": 25, "hu": "Sólyomszem", "en": "Hawk eye", "descHu": "Találj ki 25 szereplőt az első segítségből", "descEn": "Guess 25 characters from the first hint"}, {"group": "who", "id": "whoFirst100", "emoji": "🦅", "metric": "whoFirst", "target": 100, "hu": "Gondolatolvasó", "en": "Mind reader", "descHu": "Találj ki 100 szereplőt az első segítségből", "descEn": "Guess 100 characters from the first hint"}, {"group": "who", "id": "whoPerfect", "emoji": "🎩", "metric": "whoPerfect", "target": 1, "hu": "Tökéletes nyomozás", "en": "Perfect case", "descHu": "Találd ki mind a 10 szereplőt egy játékban", "descEn": "Guess all 10 characters in one game"}, {"group": "who", "id": "whoPerfect5", "emoji": "🎻", "metric": "whoPerfect", "target": 5, "hu": "Öt tökéletes nyomozás", "en": "Five perfect cases", "descHu": "Találd ki mind a 10 szereplőt 5 különböző játékban", "descEn": "Guess all 10 characters in 5 different games"}, {"group": "who", "id": "whoPerfect25", "emoji": "🎼", "metric": "whoPerfect", "target": 25, "hu": "Huszonöt tökéletes nyomozás", "en": "25 perfect cases", "descHu": "Találd ki mind a 10 szereplőt 25 különböző játékban", "descEn": "Guess all 10 characters in 25 different games"}, {"group": "level", "id": "level2", "emoji": "🌿", "metric": "level", "target": 2, "hu": "Második szint", "en": "Level two", "descHu": "Érd el a 2. szintet", "descEn": "Reach level 2"}, {"group": "level", "id": "level5", "emoji": "🌱", "metric": "level", "target": 5, "hu": "Ötödik szint", "en": "Level five", "descHu": "Érd el az 5. szintet", "descEn": "Reach level 5"}, {"group": "level", "id": "level10", "emoji": "🚀", "metric": "level", "target": 10, "hu": "Tízes szint", "en": "Level ten", "descHu": "Érd el a 10. szintet", "descEn": "Reach level 10"}, {"group": "level", "id": "level15", "emoji": "🌳", "metric": "level", "target": 15, "hu": "Tizenötös szint", "en": "Level 15", "descHu": "Érd el a 15. szintet", "descEn": "Reach level 15"}, {"group": "level", "id": "level25", "emoji": "🛸", "metric": "level", "target": 25, "hu": "Huszonötös szint", "en": "Level 25", "descHu": "Érd el a 25. szintet", "descEn": "Reach level 25"}, {"group": "level", "id": "level50", "emoji": "🌌", "metric": "level", "target": 50, "hu": "Ötvenes szint", "en": "Level 50", "descHu": "Érd el az 50. szintet", "descEn": "Reach level 50"}, {"group": "level", "id": "level75", "emoji": "🌃", "metric": "level", "target": 75, "hu": "Hetvenötös szint", "en": "Level 75", "descHu": "Érd el a 75. szintet", "descEn": "Reach level 75"}, {"group": "level", "id": "level100", "emoji": "🔭", "metric": "level", "target": 100, "hu": "Százas szint", "en": "Level 100", "descHu": "Érd el a 100. szintet", "descEn": "Reach level 100"}];
const IMG_RE = /\.(jpe?g|jpe|jfif|png|webp|gif|avif|bmp|dib|tiff?|heic|heif)$/i;
const MIME = {jpg: 'image/jpeg', jpeg: 'image/jpeg', jpe: 'image/jpeg', jfif: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif',
  bmp: 'image/bmp', dib: 'image/bmp', tif: 'image/tiff', tiff: 'image/tiff', heic: 'image/heic', heif: 'image/heif'};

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
const DB_NAME = 'crp-ios';
let dbp = null;
const openDb = () => new Promise((ok, no) => {
  const r = indexedDB.open(DB_NAME, 1);
  r.onupgradeneeded = () => { const d = r.result; ['kv', 'files', 'covers'].forEach(s => d.createObjectStore(s)); };
  r.onsuccess = () => { r.result.onclose = () => { dbp = null; }; ok(r.result); };
  r.onerror = () => no(r.error);
});
/** One step in the database. iOS can end the connection while the app is in the background: then it is opened again, once. */
async function idb(store, mode, fn) {
  for (let again = false; ; again = true) {
    const p = dbp || (dbp = openDb());
    try {
      const db = await p;
      return await new Promise((ok, no) => {
        const t = db.transaction(store, mode);
        const rq = fn(t.objectStore(store));
        t.oncomplete = () => ok(rq && rq.result);
        t.onerror = t.onabort = () => no(t.error || (rq && rq.error) || new Error('db'));
      });
    } catch (e) {
      const ours = !!e && ['QuotaExceededError', 'DataError', 'DataCloneError', 'NotFoundError'].includes(e.name);
      if (dbp === p && !ours) { dbp = null; p.then(db => db.close()).catch(() => {}); }
      if (again || ours) { if (!ours) setTimeout(lookAround, 0); throw e; }
    }
  }
}
const kvGet = k => idb('kv', 'readonly', s => s.get(k));
/** (commit: nothing more follows, so it is written even if the app is closed in this moment) */
const put = (store, v, k) => idb(store, 'readwrite', s => { const r = s.put(v, k); if (s.transaction.commit) s.transaction.commit(); return r; });
const kvPut = (k, v) => put('kv', v, k);
const kvDel = k => idb('kv', 'readwrite', s => s.delete(k));
/** Comics that are in the library already while their files are still being copied into the database: id -> the file that was picked. */
const waiting = new Map();
const fileGet = async id => waiting.get(id) || idb('files', 'readonly', s => s.get(id));
const filePut = (id, b) => put('files', b, id);
const fileDel = id => { waiting.delete(id); ['pdf', 'idx'].forEach(k => kvDel(k + id).catch(() => {})); return idb('files', 'readwrite', s => s.delete(id)); };
const coverGet = k => idb('covers', 'readonly', s => s.get(k));
const coverPut = (k, b) => put('covers', b, k);
const coverClear = () => idb('covers', 'readwrite', s => s.clear());
const coverKeys = () => idb('covers', 'readonly', s => s.getAllKeys());

// ---------------------------------------------------------------- state
let S = null, version = 1, saveTimer = 0, unlocked = true, failedUntil = 0, failures = 0;
let scanning = false, scanMessage = '';
function fresh() {
  return {next: 1, comics: {}, colls: [], ignored: [], queue: [], log: {}, lvAdded: [], lvRead: [], lvQuiz: 0, badges: {}, flags: [], settings: {}, daily: {}, who: [], quizGames: 0, reading: null};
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

// ---------------------------------------------------------------- statistics, level, badges (Comic Reader Light has none)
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
  const s = {days, pages: 0, seconds: 0, finished: 0, comics: 0, streak: 0, bestStreak: 0, activeDays: 0, bestDayPages: 0, chartPages: [], chartSeconds: [], chartLabels: [], chartDays: [], top: []};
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
    if (pg > s.bestDayPages) s.bestDayPages = pg;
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
  m.streak = st.bestStreak; m.activeDays = st.activeDays; m.dayPages = st.bestDayPages; m.pages = st.pages; m.hours = Math.floor(st.seconds / 3600);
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
  m.quiz = settingInt('quiz_best', 0); m.quizGames = S.quizGames || 0;
  const dl = dailyOf(S.daily || {}, todayBasic(), QUIZ_DAILY), w = whoStats();
  m.daily = dl[2]; m.dailyPerfect = dl[3]; m.dailyStreak = dl[5];
  m.who = w[WHO_FOUND]; m.whoFirst = w[WHO_FIRST]; m.whoPerfect = w[WHO_PERFECT];
  return m;
}
function badgesState() {
  const metrics = badgeMetrics(), defs = BADGE_DEFS;
  const value = d => Math.max(0, Math.min(d.target, metrics[d.metric] || 0));
  const fresh = [];
  for (const d of defs) if (value(d) >= d.target && !S.badges[d.id]) { S.badges[d.id] = now(); fresh.push(d.id); }
  if (fresh.length) saveSoon();
  return {
    badges: defs.map(d => ({id: d.id, group: d.group, emoji: d.emoji, hu: d.hu, en: d.en, descHu: d.descHu, descEn: d.descEn, value: value(d), target: d.target, earned: S.badges[d.id] || 0})),
    groups: BADGE_GROUPS, fresh
  };
}

// ---------------------------------------------------------------- game counters (core.cpp: gamestats)
const QUIZ_DAILY = 10, WHO_LEVELS = 4;
const WHO_FOUND = 3, WHO_FIRST = 4, WHO_BEST4 = 5, WHO_PERFECT = 6, WHO_GAMES = 7;
const WHO_SIZE = 8;
function epochDay(day) {
  if (!/^\d{8}$/.test(day)) return -1;
  let y = parseInt(day.slice(0, 4), 10);
  const m = parseInt(day.slice(4, 6), 10), d = parseInt(day.slice(6, 8), 10);
  if (m < 1 || m > 12 || d < 1 || d > 31) return -1;
  y -= m <= 2 ? 1 : 0;
  const era = Math.floor((y >= 0 ? y : y - 399) / 400);
  const yoe = y - era * 400;
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}
// {today (-1: not played), best, days, perfect, streak, longest}
function dailyOf(results, today, perfectScore) {
  let best = 0, perfect = 0, n = 0;
  const days = new Set();
  for (const [k, v] of Object.entries(results)) {
    n++; best = Math.max(best, v);
    if (v >= perfectScore) perfect++;
    const ed = epochDay(k); if (ed >= 0) days.add(ed);
  }
  const sorted = Array.from(days).sort((a, b) => a - b);
  let longest = 0, run = 0, prev = null;
  for (const x of sorted) { run = prev !== null && x === prev + 1 ? run + 1 : 1; longest = Math.max(longest, run); prev = x; }
  const t = epochDay(today);
  let streak = 0;
  if (t >= 0) { let x = days.has(t) ? t : t - 1; while (days.has(x)) { streak++; x--; } }
  return [Object.prototype.hasOwnProperty.call(results, today) ? results[today] : -1, best, n, perfect, streak, longest];
}
const whoBest = d => { d = Math.max(1, Math.min(4, d)); return d <= 3 ? d - 1 : WHO_BEST4; };
function whoGameCount(w, difficulty, score, found, first, characters) {
  const b = whoBest(difficulty);
  w[b] = Math.max(w[b], score);
  w[WHO_FOUND] += Math.max(0, found);
  w[WHO_FIRST] += Math.max(0, first);
  if (characters > 0 && found >= characters) w[WHO_PERFECT]++;
  w[WHO_GAMES]++;
}
const todayBasic = () => { const d = new Date(); return String(d.getFullYear()) + pad2(d.getMonth() + 1) + pad2(d.getDate()); };
const quizBonus = score => (score > 25 ? 4 : score > 20 ? 3 : score > 15 ? 2 : score > 10 ? 1 : 0);
const whoStats = () => { const w = (S.who || []).slice(0, WHO_SIZE); while (w.length < WHO_SIZE) w.push(0); return w; };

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

// ---------------------------------------------------------------- archives: what is in them, and one page alone
/* The pages of a ZIP and of a RAR are found by the headers of the file, and a page is read from its own place: a comic of 100 MB is
   never read into the memory as a whole to show its cover or a page. The packed files of a RAR are unpacked by the core of UnRAR.
   Only what cannot be done this way (7z, TAR, unusual ZIPs) goes to libarchive with the whole file. */
const readBytes = async (blob, from, to) => new Uint8Array(await blob.slice(Math.max(0, from), to).arrayBuffer());
const u16 = (u, i) => u[i] | (u[i + 1] << 8), u32 = (u, i) => (u[i] | (u[i + 1] << 8) | (u[i + 2] << 16) | (u[i + 3] << 24)) >>> 0, u64 = (u, i) => u32(u, i) + u32(u, i + 4) * 4294967296;
const CRC = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; } return t; })();
const crc32 = (u, from, to) => { let c = 0xFFFFFFFF; for (let i = from; i < to; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
const fileName = u => { try { return new TextDecoder('utf-8', {fatal: true}).decode(u); } catch (e) { return new TextDecoder('windows-1252').decode(u); } };
const PASSWORD = 'Jelszóval védett archívum (nem támogatott)';
/** Unpacks deflated ('deflate-raw') or zlib ('deflate') data; null when it is damaged or longer than the limit. Safari can do this since 16.4. */
const CAN_INFLATE = typeof DecompressionStream !== 'undefined';
async function inflated(u, limit, kind) {
  const d = new DecompressionStream(kind || 'deflate'), w = d.writable.getWriter(), r = d.readable.getReader(), parts = [];
  let n = 0;
  w.write(u).catch(() => {});
  w.close().catch(() => {});
  try {
    for (;;) {
      const {done, value} = await r.read();
      if (done) break;
      parts.push(value);
      if ((n += value.length) > limit) { r.cancel().catch(() => {}); return null; }
    }
  } catch (e) { if (!n) return null; }                          // (something may stand after the data)
  const out = new Uint8Array(n);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

/** The files of a ZIP: [{name, method, packed, size, crc, at (its local header)}]; null when its directory cannot be read. */
async function zipIndex(blob) {
  const len = blob.size, from = Math.max(0, len - 66000);
  let t = await readBytes(blob, from, len), end = -1;
  for (let i = t.length - 22; i >= 0; i--) if (t[i] === 0x50 && t[i + 1] === 0x4B && t[i + 2] === 5 && t[i + 3] === 6 && i + 22 + u16(t, i + 20) <= t.length) { end = i; break; }
  if (end < 0) return null;
  let n = u16(t, end + 10), size = u32(t, end + 12), at = u32(t, end + 16), stop = from + end;
  if ((n === 0xFFFF || size === 0xFFFFFFFF || at === 0xFFFFFFFF) && end >= 20 && u32(t, end - 20) === 0x07064b50) {
    const z = await readBytes(blob, u64(t, end - 12), u64(t, end - 12) + 56);
    if (z.length < 56 || u32(z, 0) !== 0x06064b50) return null;
    n = u64(z, 32); size = u64(z, 40); at = u64(z, 48); stop = u64(t, end - 12);
  }
  const base = stop - size - at;                                // something may stand before the ZIP
  if (base < 0 || size > 64e6) return null;
  const d = base + at >= from ? t.subarray(base + at - from, base + at - from + size) : await readBytes(blob, base + at, base + at + size), out = [];
  for (let p = 0; p + 46 <= d.length && out.length < n;) {
    if (u32(d, p) !== 0x02014b50) return null;
    const nl = u16(d, p + 28), xl = u16(d, p + 30), e = {method: u16(d, p + 10), crc: u32(d, p + 16), packed: u32(d, p + 20), size: u32(d, p + 24), at: u32(d, p + 42), locked: (u16(d, p + 8) & 1) === 1};
    e.name = fileName(d.subarray(p + 46, p + 46 + nl)).replace(/\\/g, '/');
    for (let x = p + 46 + nl, stopx = x + xl; x + 4 <= stopx;) {
      const id = u16(d, x), l = u16(d, x + 2);
      if (id === 1) {                                           // ZIP64: the numbers that did not fit
        let q = x + 4;
        if (e.size === 0xFFFFFFFF) { e.size = u64(d, q); q += 8; }
        if (e.packed === 0xFFFFFFFF) { e.packed = u64(d, q); q += 8; }
        if (e.at === 0xFFFFFFFF) e.at = u64(d, q);
      }
      x += 4 + l;
    }
    e.at += base;
    if (e.at + 30 + e.packed > len) return null;                // cut off: let libarchive save what it can
    if (!e.name.endsWith('/')) out.push(e);
    p += 46 + nl + xl + u16(d, p + 32);
  }
  return out;
}
/** One file of a ZIP. A stored one is just a part of the big file: nothing is read here. */
async function zipFile(blob, e) {
  const h = await readBytes(blob, e.at, e.at + 30);
  if (h.length < 30 || u32(h, 0) !== 0x04034b50) throw new Error('zip');
  const from = e.at + 30 + u16(h, 26) + u16(h, 28), data = blob.slice(from, from + e.packed);
  if (e.method === 0) return data;
  if (CAN_INFLATE) { const u = await inflated(new Uint8Array(await data.arrayBuffer()), 536870912, 'deflate-raw').catch(() => null); if (u) return new Blob([u]); }
  // an older Safari: a ZIP of this single file for JSZip
  const l = new Uint8Array(31), c = new Uint8Array(47), w = (u, i, v, k) => { for (let j = 0; j < k; j++) u[i + j] = Math.floor(v / 2 ** (8 * j)) & 255; };
  const common = (u, i) => { w(u, i, 20, 2); w(u, i + 4, 8, 2); w(u, i + 10, e.crc, 4); w(u, i + 14, e.packed, 4); w(u, i + 18, e.size, 4); w(u, i + 22, 1, 2); };
  w(l, 0, 0x04034b50, 4); common(l, 4); l[30] = 120;
  w(c, 0, 0x02014b50, 4); w(c, 4, 20, 2); common(c, 6); c[46] = 120;
  const f = new Uint8Array(22);
  w(f, 0, 0x06054b50, 4); w(f, 8, 1, 2); w(f, 10, 1, 2); w(f, 12, 47, 4); w(f, 16, 31 + e.packed, 4);
  return (await JSZip.loadAsync(new Blob([l, data, c, f]))).file('x').async('blob');
}

// the Unicode name in a RAR 4: the plain name, a zero byte, then the differences to it in a small code of their own
function rarName(p, unicode) {
  const z = p.indexOf(0);
  if (!unicode || z < 0 || z + 1 >= p.length) return fileName(z >= 0 ? p.subarray(0, z) : p);
  const e = p.subarray(z + 1), en = e.length, u = [], old = k => (k < z ? p[k] : 0);
  let i = 0, flags = 0, bits = 0;
  const hi = e[i++];
  while (i < en && u.length < 4096) {
    if (!bits) { flags = e[i++]; bits = 8; if (i >= en) break; }
    bits -= 2;
    const what = (flags >> bits) & 3;
    if (what === 0) u.push(e[i++]);
    else if (what === 1) u.push(e[i++] | (hi << 8));
    else if (what === 2) { if (i + 1 >= en) break; u.push(e[i] | (e[i + 1] << 8)); i += 2; }
    else {
      const l = e[i++];
      if (l & 0x80) { if (i >= en) break; const add = e[i++]; for (let k = 0; k < (l & 0x7F) + 2; k++) u.push(((old(u.length) + add) & 255) | (hi << 8)); }
      else for (let k = 0; k < l + 2; k++) u.push(old(u.length));
    }
  }
  return String.fromCharCode.apply(null, u.filter(x => x));
}
/** The files of a RAR 1.5 - 7: [{name, data (where it begins), packed, size (-1: not known), crc (-1: not known), stored, solid, locked, split,
    ver (of the packing), win (its dictionary)}] in the order they are in the archive; null when it is not understood. */
async function rarIndex(blob) {
  const len = blob.size, files = [];
  let near = new Uint8Array(0), nearAt = 0, start = false, chain = false;
  const get = async (pos, n) => {                               // (a header is read with one question to the file)
    if (pos < nearAt || pos + n > nearAt + near.length) { nearAt = pos; near = await readBytes(blob, pos, pos + Math.max(n, 1024)); }
    return pos + n <= nearAt + near.length ? near.subarray(pos - nearAt, pos - nearAt + n) : null;
  };
  const s = await get(0, 8);
  if (!s || String.fromCharCode(s[0], s[1], s[2], s[3]) !== 'Rar!' || s[4] !== 0x1A || s[5] !== 7) return null;
  if (s[6] === 0) {
    for (let pos = 7; pos + 7 <= len;) {
      let b = await get(pos, 7);
      if (!b) break;
      const type = b[2], flags = u16(b, 3), hs = u16(b, 5);
      if (hs < 7 || type < 0x72 || type > 0x7B || !(b = await get(pos, hs))) break;
      const good = (crc32(b, 2, hs) & 0xFFFF) === u16(b, 0);
      if (type === 0x73) {
        start = true;
        chain = (flags & 8) !== 0;                              // (a solid archive: RAR 1.5 says it only here)
        if (flags & 0x80) fail(422, PASSWORD);
        pos += hs;
        continue;
      }
      if (type === 0x7B) break;                                 // end of the archive
      if (type === 0x74 || type === 0x7A) {
        if (hs < 32) break;
        let packed = u32(b, 7), size = u32(b, 11), np = 32;
        if (flags & 0x100) { if (hs < 40) break; packed += u32(b, 32) * 4294967296; size += u32(b, 36) * 4294967296; np = 40; }
        const nl = u16(b, 26);
        if (np + nl > hs) break;
        if (type === 0x74) {
          // (a comment inside the header, as RAR 1.5 - 2.x wrote it, is not part of the checksum)
          if (!good && !((flags & 8) && (crc32(b, 2, np + nl) & 0xFFFF) === u16(b, 0))) return null;
          const link = b[15] === 3 && (u32(b, 28) & 0xF000) === 0xA000;
          if ((flags & 0xE0) !== 0xE0 && !link) {
            files.push({name: rarName(b.subarray(np, np + nl), (flags & 0x200) !== 0).replace(/\\/g, '/'), data: pos + hs, packed, size, crc: u32(b, 16), stored: b[25] === 0x30,
              solid: b[24] < 20 ? chain && files.length > 0 : (flags & 0x10) !== 0, locked: (flags & 4) !== 0, split: (flags & 3) !== 0, ver: Math.max(15, b[24]), win: 0x10000 << ((flags & 0xE0) >> 5)});
          }
        }
        pos += hs + packed;
        continue;
      }
      pos += hs + ((flags & 0x8000) && hs >= 11 ? u32(b, 7) : 0);
    }
  } else if (s[6] === 1 && s[7] === 0) {
    let p = 0, b = null, ok = true;
    const vint = e => { let v = 0, m = 1; for (let k = 0; k < 10; k++) { if (p >= e) { ok = false; return 0; } const c = b[p++]; v += (c & 0x7F) * m; if (!(c & 0x80)) return v; m *= 128; } ok = false; return 0; };
    for (let pos = 8; pos + 7 <= len;) {
      if (!(b = await get(pos, 7))) break;
      p = 4; ok = true;
      const hs = vint(7), total = p + hs, first = p;
      if (!ok || !hs || hs > 2097152 || !(b = await get(pos, total)) || crc32(b, 4, total) !== u32(b, 0)) break;
      p = first;
      const type = vint(total), flags = vint(total), extra = flags & 1 ? vint(total) : 0, data = flags & 2 ? vint(total) : 0;
      if (!ok || extra > total - p || data > len) break;
      if (type === 1) start = true;
      else if (type === 4) fail(422, PASSWORD);
      else if (type === 5) break;
      else if (type === 2) {
        const ff = vint(total), size = vint(total);
        vint(total);
        if (ff & 2) p += 4;
        const crc = ff & 4 ? u32(b, p) : -1;
        if (ff & 4) p += 4;
        const comp = vint(total), old = (comp & 0x3F) === 0;
        vint(total);
        const nl = vint(total);
        if (!ok || p + nl > total) break;
        const f = {name: fileName(b.subarray(p, p + nl)), data: pos + total, packed: data, size: ff & 8 ? -1 : size, crc, stored: ((comp >> 7) & 7) === 0, solid: (comp & 0x40) !== 0,
          locked: false, split: (flags & 0x18) !== 0, ver: old || comp & 0x100000 ? 50 : 70, win: 131072 * 2 ** ((comp >> 10) & (old ? 15 : 31))};
        if (!old) f.win += f.win / 32 * ((comp >> 15) & 31);
        let file = (ff & 1) === 0;
        for (let x = total - extra; x < total;) {               // extra records: 1 = encrypted, 5 = link
          p = x;
          const rs = vint(total);
          if (!ok || !rs || rs > total - p) break;
          x = p + rs;
          const rt = vint(x);
          if (rt === 1) f.locked = true;
          if (rt === 5) file = false;
        }
        if (file) files.push(f);
      }
      pos += total + data;
    }
  }
  return start ? files : null;
}
/** The core of UnRAR (unrar/rar.wasm: every packing from RAR 1.5 to 7), run beside the window in a worker. */
const rarCore = () => {
  let mod = null, core = null, file = null, pos = 0, end = 0, buf = new Uint8Array(0), at = 0, out = null, n = 0;
  const memory = (p, l) => new Uint8Array(core.memory.buffer, p >>> 0, l), io = {
    read(to, most) {
      if (at >= buf.length && file) {                           // (a big one is read from the file in pieces)
        buf = new Uint8Array(new FileReaderSync().readAsArrayBuffer(file.slice(pos, Math.min(end, pos + 1048576))));
        at = 0; pos += buf.length;
      }
      const l = Math.min(most, buf.length - at);
      memory(to, l).set(buf.subarray(at, at + l));
      at += l;
      return l;
    },
    write(from, l) {
      if (!out) return;
      if (n + l > 268435456) throw new Error('big');            // (no page is like that: a damaged file, or one that is meant to fill the memory)
      if (n + l > out.length) { const o = out; out = new Uint8Array(Math.max(n + l, o.length * 2)); out.set(o); }
      out.set(memory(from, l), n);
      n += l;
    }
  };
  return {
    /** Unpacks file f: {u: its bytes, crc: their CRC32, good: they are what was packed}; data: the packed bytes, or the whole RAR as a Blob.
        In a solid archive the files must come one after the other. */
    unpack(wasm, data, f, want) {
      if (!mod) mod = new WebAssembly.Module(wasm);
      if (!core) { core = new WebAssembly.Instance(mod, {io}).exports; core._initialize(); }
      const here = data instanceof Uint8Array;
      file = here ? null : data; pos = f.data; end = f.data + f.packed; buf = here ? data : new Uint8Array(0); at = n = 0;
      out = want ? new Uint8Array(f.size >= 0 ? Math.min(f.size, 268435456) : 1048576) : null;
      let sum = -1;
      try { sum = core.unpack(f.ver, f.win, f.solid ? 1 : 0, f.size) >>> 0; } catch (e) { core = null; }     // (damaged data or not enough memory: a new one next time)
      const u = out ? (n === out.length ? out : out.slice(0, n)) : null;
      out = file = null;
      return {u, crc: sum, good: f.crc < 0 ? sum >= 0 : sum === f.crc};
    }
  };
};
const RAR_WASM = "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CyAFIQIDQCADIAEtAAA6AAAgAkF/aiECIANBAWohAyABQQFqIQEgBEF/aiIEDQALCyAFQQhJDQADQCADIAEtAAA6AAAgAyABLQABOgABIAMgAS0AAjoAAiADIAEtAAM6AAMgAyABLQAEOgAEIAMgAS0ABToABSADIAEtAAY6AAYgAyABLQAHOgAHIANBCGohAyABQQhqIQEgAkF4aiICDQALCyAAC+wSAwZ/An4CfwJAQQAoApiagIAAIgQNAEHogQUQl4CAgAAiBEEMakEAOgAAIARBEGpBiIACEJiAgIAAQQBBiIACEKGAgIAANgIAIARBuPoBakEAQYQCEKGAgIAAGiAEQbDyA2pBADYCACAEQfD6BGpBADYCACAEQajyA2pCADcDACAEQgA3AhQgBEEcakIANwIAIARBJGpCADcCACAEQSxqQgA3AgAgBEE0akEANgIAIARBnIEFakEAOgAAIARBADYC8IAFQYiAAhCYgICAAEEAQYiAAhChgICAACEFIARCADcCpIEFIARBoIEFaiAFNgIAIARBrIEFakIANwIAIARBtIEFakIANwIAIARBvIEFakIANwIAIARBxIEFakEANgIAIARCADcD0IEFIARBADoAyvwBIARBADsByPwBIARBADoAvPwBIARBADYCtPoBIARBgJaAgAA2AgAgBEHYgQVqQgA3AwAgBEHggQVqQQA6AAAgBEEAEKWAgIAAIARB9JICakIANwIAIARB7JICakIANwIAIARCADcC5JICIARCgIGAgJCACDcCjJMCIARCgICAgIAQNwKEkwIgBEIANwL8kgIgBEKAgICAgKANNwLckgIgBEEANgJkQQEhBkEAIQcDQCAEIAdqIgVB2oACaiAGQX9qIgg7AQAgBUHa/AFqIAhBCHQiCDsBACAFQdqEAmogCDsBACAFQdyEAmogBkEIdCIJOwEAIAVB3IgCakEAIAlrOwEAIAVB3IACaiAGOwEAIAVB3PwBaiAJOwEAIAVB2ogCakEAIAhrOwEAIAZBAmohBiAHQQRqIgdBgARHDQALIARB2owCakEAQYAGEKGAgIAAGiAEQdqEAmogBEHajgJqEKaAgIAAQQAgBDYCmJqAgAALQQBBfzYCgJaAgAACQAJAIAFEAAAAAAAA8ENjIAFEAAAAAAAAAABmcUUNACABsSEKDAELQgAhCgsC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AEElai0AAEEIdCACcjsBACAAQSZqIABBJ2otAABBCHQgAnI7AQAgAEEoaiAAQSlqLQAAQQh0IAJyOwEAIABBKmogAEErai0AAEEIdCACcjsBACAAQSxqIABBLWotAABBCHQgAnI7AQAgAEEuaiAAQS9qLQAAQQh0IAJyOwEAIABBMGogAEExai0AAEEIdCACcjsBACAAQTJqIABBM2otAABBCHQgAnI7AQAgAEE0aiAAQTVqLQAAQQh0IAJyOwEAIABBNmogAEE3ai0AAEEIdCACcjsBACAAQThqIABBOWotAABBCHQgAnI7AQAgAEE6aiAAQTtqLQAAQQh0IAJyOwEAIABBPGogAEE9ai0AAEEIdCACcjsBACAAQT5qIABBP2otAABBCHQgAnI7AQAgAEHAAGohACACQX9qIgJBf0cNAAsgAUEHakEAQfkBEKGAgIAAGiABQSA6AAYgAUHggAE7AAQgAUHggYOFeDYAAAu29QEFBH8Bfg9/BH4UfwJAAkACQAJAAkACQAJAAkACQCABQXFqDjgABAQEBAMEBAQEBAMEBAIEBAQEBAQEBAQEBAQEBAQEBAQEBAEEBAQEBAQEBAQEBAQEBAQEBAQEAQQLIAAtALz8AQ0DIAAgAhClgICAAAJAIAINACAAQgA3AuSSAiAAQYHAADYCkJMCIABBgOoANgLgkgIgAEKAgYCAgBA3A4iTAiAAQfSSAmpCADcCACAAQeySAmpCADcCAAsgAEIANwL8kgIgAEEANgLckgIgAEEANgKEkwIgAEEANgJkAkAgACgCBCIBQQBKDQAgACAAQfQAaigCACABayAAKAJsajYCbCAAQRBqKAIAQYCAAhCAgICAACEDIAAoAmQhAQJAIANBAUgNACAAIAEgA2oiATYCZAsgACABQWJqIgE2AmggACAAKAIEIgM2AnQgACgCbCIEQX9GDQAgACABIAMgBGpBf2oiAyABIANIGzYCaAsCQAJAIAINAEEBIQNBACEEA0AgACAEaiIBQdqAAmogA0F/aiIFOwEAIAFB2vwBaiAFQQh0IgU7AQAgAUHahAJqIAU7AQAgAUHchAJqIANBCHQiBjsBACABQdyIAmpBACAGazsBACABQdyAAmogAzsBACABQdz8AWogBjsBACABQdqIAmpBACAFazsBACADQQJqIQMgBEEEaiIEQYAERw0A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IAAgBDYC0AwgBEUNASAAKALkDCEBCyAAIAE2AuAMIARBADYACCAEQYACOwAAIARBgQI7AAICQAJAIAAgAEG5lgFqLQAAIgNBAnRqQciWAWoiASgCACIERQ0AIAEgBCgCADYCACAAKALIDEEEaiAENgAAIAAgBDYC1AwMAQsgACAAKALAlgEiBCAAIANqQZSVAWoiBS0AAEEMbGoiATYCwJYBAkAgASAAKALElgFNDQAgACABIAUtAABBdGxqNgLAlgEgBiADEKuAgIAAIQQLIAAoAsgMQQRqIAQ2AAAgACAENgLUDCAERQ0BCyAAQQA6APEUIAAgACgC7Aw2AugMIAAoAsgMIQFBCCEEQQEhAwNAIAEoAAQgBGpBeGogA0F/ajoAACABKAAEIARqQXlqQQE6AAAgASgABCAEakF6akEANgAAIAEoAAQgBGpBfmogAzoAACABKAAEIARqQX9qQQE6AAAgASgABCAEakEANgAAIARBDGohBCADQf8BRyEFIANBAmohAyAFDQALQQAhBUECIQEDQCAAIAVqIgRB5BVqQYCAAUHd+QAgAW5rIgM7AQAgBEHUFWogAzsBACAEQcQVaiADOwEAIARBtBVqIAM7AQAgBEGkFWogAzsBACAEQZQVaiADOwEAIARBhBVqIAM7AQAgBEH0FGogAzsBACAEQeYVakGAgAFBvz4gAW5rIgM7AQAgBEHWFWogAzsBACAEQcYVaiADOwEAIARBthVqIAM7AQAgBEGmFWogAzsBACAEQZYVaiADOwEAIARBhhVqIAM7AQAgBEH2FGogAzsBACAEQegVakGAgAFBv7MBIAFuayIDOwEAIARB2BVqIAM7AQAgBEHIFWogAzsBACAEQbgVaiADOwEAIARBqBVqIAM7AQAgBEGYFWogAzsBACAEQYgVaiADOwEAIARB+BRqIAM7AQAgBEHqFWpBgIABQfORASABbmsiAzsBACAEQdoVaiADOwEAIARByhVqIAM7AQAgBEG6FWogAzsBACAEQaoVaiADOwEAIARBmhVqIAM7AQAgBEGKFWogAzsBACAEQfoUaiADOwEAIARB7BVqQYCAAUGhyQEgAW5rIgM7AQAgBEHcFWogAzsBACAEQcwVaiADOwEAIARBvBVqIAM7AQAgBEGsFWogAzsBACAEQZwVaiADOwEAIARBjBVqIAM7AQAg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";
/** A worker with the unpacker in it; it does its jobs one after the other. */
class Unpacker {
  constructor() {
    this.jobs = new Map(); this.n = 0; this.idle = 0;
    this.w = new Worker(URL.createObjectURL(new Blob(['const R = (' + rarCore + ')(); let W = null; onmessage = e => { const d = e.data; if (d.wasm) { W = d.wasm; return; } '
      + 'let r = null; try { r = R.unpack(W, d.data, d.f, d.want); } catch (x) { /* none */ } postMessage({id: d.id, r}, r && r.u ? [r.u.buffer] : []); };'], {type: 'text/javascript'})));
    this.w.onmessage = e => { const f = this.jobs.get(e.data.id); this.jobs.delete(e.data.id); if (f) f(e.data.r); };
    this.w.onerror = () => this.close();
    this.w.postMessage({wasm: b64bytes(RAR_WASM)});
  }
  /** {u: the bytes of file f (null when it was only needed for the ones after it), good, crc}; null: not possible. */
  unpack(data, f, want) { return new Promise(res => { if (!this.w) { res(null); return; } this.jobs.set(++this.n, res); this.w.postMessage({id: this.n, data, f, want}, data instanceof Uint8Array ? [data.buffer] : []); }); }
  close() { if (this.w) this.w.terminate(); this.w = null; this.jobs.forEach(f => f(null)); this.jobs.clear(); }
}
/** What the unpacker gets of file f: its packed bytes (only something really big is read by the worker itself). */
const packedOf = async (blob, f) => (f.packed < 48e6 ? readBytes(blob, f.data, f.data + f.packed) : blob);
let unpacker = null;                                            // the one for single pages; it ends when it has nothing to do for a while
/** RAR 5 - 7: the dictionary does not have to be bigger than everything that is packed with it (it can be 1 GB, more than a phone has). */
const smallWindow = (f, all) => (f.ver >= 50 && all >= 0 && f.win > all ? {...f, win: Math.max(262144, all)} : f);
/** One file of a RAR that is not solid. */
async function rarFile(blob, f) {
  if (f.split || f.data + f.packed > blob.size) throw new Error('rar');
  if (f.stored) return blob.slice(f.data, f.data + (f.size >= 0 ? Math.min(f.size, f.packed) : f.packed));
  const data = await packedOf(blob, f), w = unpacker && unpacker.w ? unpacker : (unpacker = new Unpacker());
  clearTimeout(w.idle);
  const r = await w.unpack(data, smallWindow(f, f.size), true);
  if (!w.jobs.size) { clearTimeout(w.idle); w.idle = setTimeout(() => { if (!w.jobs.size) { w.close(); if (unpacker === w) unpacker = null; } }, 30000); }
  if (!r || !r.u || !r.u.length) throw new Error('rar');
  return new Blob([r.u]);
}

// Pieces of a big file that is being made; what is left over when the app is closed meanwhile is deleted at the next start.
const TMP = 'tmp-' + Date.now().toString(36) + '-';
let tmpCount = 0;
async function dropPieces() {
  for (const k of await idb('kv', 'readonly', s => s.getAllKeys())) if (typeof k === 'string' && k.startsWith('tmp-') && !k.startsWith(TMP)) await kvDel(k);
}
/** A ZIP without packing, made of the pictures of an archive whose pages cannot be read alone. What is ready goes to the disk on the way:
    a big comic does not have to fit into the memory. */
class ZipMaker {
  constructor() { this.pieces = []; this.kept = []; this.dir = []; this.part = []; this.partSize = 0; this.at = 0; this.writing = Promise.resolve(); this.where = new Map(); }
  static wants(name) { return IMG_RE.test(name) || isInfo(name); }
  /** A file that is in it already, or null. */
  get(name) { const e = this.where.get(name); return !e ? null : e.u ? new Blob([e.u]) : this.pieces[e.k].slice(e.at, e.at + e.size); }
  async add(name, u, crc) {
    const n = new TextEncoder().encode(name), l = new Uint8Array(30 + n.length), c = new Uint8Array(46 + n.length), put = ZipMaker.put;
    const common = (h, i) => { put(h, i, 20, 2); put(h, i + 2, 0x800, 2); put(h, i + 8, 0x21, 2); put(h, i + 10, crc, 4); put(h, i + 14, u.length, 4); put(h, i + 18, u.length, 4); put(h, i + 22, n.length, 2); };
    put(l, 0, 0x04034b50, 4); common(l, 4); l.set(n, 30);
    put(c, 0, 0x02014b50, 4); put(c, 4, 20, 2); common(c, 6); put(c, 42, this.at, 4); c.set(n, 46);
    this.where.set(name, {k: this.pieces.length, at: this.partSize + l.length, size: u.length, u});
    this.dir.push(c); this.part.push(l, u);
    this.partSize += l.length + u.length; this.at += l.length + u.length;
    if (this.partSize < 24e6) return;
    const b = new Blob(this.part), key = TMP + (++tmpCount), k = this.pieces.length;
    this.part = []; this.partSize = 0;
    this.pieces.push(b);
    this.where.forEach(e => { if (e.k === k) e.u = null; });
    await this.writing;                                         // (a piece is written while the next one is made)
    this.writing = kvPut(key, b).then(() => { this.kept.push(key); return kvGet(key); }).then(x => { if (x) this.pieces[k] = x; }).catch(() => { /* no room on the disk: it stays in the memory */ });
  }
  async file(name, modified) {
    await this.writing;
    if (this.at > 4.2e9 || this.dir.length > 65000) fail(413, 'Túl nagy archívum: ' + name);
    const size = this.dir.reduce((n, c) => n + c.length, 0), end = new Uint8Array(22), put = ZipMaker.put;
    put(end, 0, 0x06054b50, 4); put(end, 8, this.dir.length, 2); put(end, 10, this.dir.length, 2); put(end, 12, size, 4); put(end, 16, this.at, 4);
    return new File([...this.pieces, ...this.part, ...this.dir, end], name, {type: 'application/zip', lastModified: modified || 0});
  }
  /** To be called when the file is not needed any more. */
  async done() { await this.writing; for (const k of this.kept.splice(0)) await kvDel(k).catch(() => {}); }
}
ZipMaker.put = (u, i, v, k) => { for (let j = 0; j < k; j++) u[i + j] = Math.floor(v / 2 ** (8 * j)) & 255; };
/** A solid RAR: a page needs all that is before it. So its pictures are unpacked one after the other, as far as somebody needs them. */
class SolidRar {
  constructor(blob, files) {
    this.blob = blob; this.files = files; this.z = new ZipMaker(); this.w = null; this.next = 0; this.waits = []; this.all = this.over = this.kept = false; this.good = true; this.running = null; this.ahead = null;
    this.sum = files.some(f => f.size < 0) ? -1 : files.reduce((n, f) => n + (f.stored ? 0 : f.size), 0);
    this.last = files.length - 1;
    while (this.last >= 0 && !ZipMaker.wants(files[this.last].name)) this.last--;
  }
  /** The file with this name, as soon as it is there. */
  async get(name) {
    if (!this.z.where.has(name)) await new Promise((ok, no) => { this.waits.push({name, ok, no}); this.run(); });
    return this.z.get(name);
  }
  /** Unpacks the rest too: all pictures as a ZIP. It takes the place of the RAR, so it is given only when every one of them is right. */
  async file(name, modified) { this.all = true; while (!this.over) await this.run(); if (!this.good) throw new Error('rar'); return this.z.file(name, modified); }
  run() { if (!this.running) this.running = this.steps().catch(() => { this.over = true; this.good = false; }).then(() => { this.running = null; if (this.over) this.end(); else if (this.waits.length) this.run(); }); return this.running; }
  async steps() {
    while (!this.over && (this.all || this.waits.length)) {
      const f = this.files[this.next], next = this.files[this.next + 1];
      if (this.next > this.last) { this.over = true; break; }
      const want = ZipMaker.wants(f.name), here = !f.split && f.data < this.blob.size;           // (or it is in another file, or the end is missing)
      let u = null, crc = 0, good = here;
      if (f.stored) { if (want && here) { u = await readBytes(this.blob, f.data, f.data + f.packed); crc = crc32(u, 0, u.length); good = f.crc < 0 || crc === f.crc; } }
      else if (here) {
        const data = await (this.ahead && this.ahead.f === f ? this.ahead.data : packedOf(this.blob, f));
        this.ahead = null;
        if (this.next < this.last && !next.stored && !next.split && next.packed < 8e6) { this.ahead = {f: next, data: packedOf(this.blob, next)}; this.ahead.data.catch(() => {}); }     // (read while this one is unpacked)
        const r = await (this.w = this.w || new Unpacker()).unpack(data, smallWindow(f, this.sum), want);
        if (r) { u = r.u; crc = r.crc >= 0 ? r.crc : u ? crc32(u, 0, u.length) : 0; }
        good = !!r && r.good;
      }
      if (this.over) break;
      if (want && (!good || !u || (f.size >= 0 && u.length !== f.size))) this.good = false;
      if (want) await this.z.add(f.name, u || new Uint8Array(0), u ? crc : 0);                    // (a damaged page keeps its place)
      this.next++;
      this.waits = this.waits.filter(w => { if (w.name !== f.name) return true; w.ok(); return false; });
    }
  }
  end() { if (this.w) this.w.close(); this.w = null; this.waits.splice(0).forEach(w => (this.z.where.has(w.name) ? w.ok() : w.no(new Error('rar')))); }
  close() { if (!this.over) this.good = false; this.over = true; this.end(); this.z.done(); }
}
/** All pictures of a 7z or of a packed TAR (that is not too big) go into z at once, by libarchive. */
async function wholeToZip(blob, z) {
  const a = await (await archiveLib()).open(blob);
  try {
    if (await a.hasEncryptedData().catch(() => null)) fail(422, PASSWORD);
    for (const e of await a.client.extractFiles()) {
      const u = e.fileData;
      e.fileData = null;
      if (u && u.length && ZipMaker.wants(e.path)) await z.add(e.path, u, crc32(u, 0, u.length));
    }
  } finally { a.close().catch(() => {}); }
}

/** The files of a TAR without packing: [{name, data, size}]; null when it is not one, or an unusual one. */
async function tarIndex(blob) {
  const out = [], text = (u, i, n) => { let e = i; while (e < i + n && u[e]) e++; return fileName(u.subarray(i, e)); };
  const number = (u, i, n) => { if (u[i] & 0x80) { let v = 0; for (let k = i + 1; k < i + n; k++) v = v * 256 + u[k]; return v; } const v = parseInt(text(u, i, n).trim() || '0', 8); return v >= 0 ? v : -1; };
  let near = new Uint8Array(0), nearAt = 0, name = '', size = -1;
  for (let pos = 0; pos + 512 <= blob.size;) {
    if (pos < nearAt || pos + 512 > nearAt + near.length) { nearAt = pos; near = await readBytes(blob, pos, pos + 1536); }
    const h = near.subarray(pos - nearAt, pos - nearAt + 512);
    if (h.length < 512) return null;
    if (h.every(x => x === 0)) break;
    let sum = 256;
    for (let i = 0; i < 512; i++) if (i < 148 || i >= 156) sum += h[i];
    if (sum !== number(h, 148, 8)) return null;
    const type = String.fromCharCode(h[156] || 48), n = size >= 0 ? size : number(h, 124, 12), data = pos + 512;
    if (n < 0) return null;
    if (type === 'L' || type === 'x') {                         // the name (and the size) of the next file, when it is long
      if (n > 1e6) return null;
      const u = await readBytes(blob, data, data + n);
      if (type === 'L') name = text(u, 0, u.length);
      else for (let i = 0; i < u.length;) {
        let sp = i, l = 0;
        while (sp < u.length && u[sp] !== 32) l = l * 10 + u[sp++] - 48;
        if (!(l > sp - i + 1) || i + l > u.length) break;
        const r = fileName(u.subarray(sp + 1, i + l - 1)), eq = r.indexOf('=');
        if (r.slice(0, eq) === 'path') name = r.slice(eq + 1);
        if (r.slice(0, eq) === 'size') size = Number(r.slice(eq + 1));
        i += l;
      }
    } else if ('01234567g'.includes(type)) {
      const prefix = text(h, 257, 5) === 'ustar' && h[262] === 0 ? text(h, 345, 155) : '';
      if ((type === '0' || type === '7') && data + n <= blob.size) out.push({name: name || (prefix ? prefix + '/' : '') + text(h, 0, 100), data, size: n});
      if (type !== 'g') { name = ''; size = -1; }
    } else return null;
    pos = data + Math.ceil((type >= '1' && type <= '6' ? 0 : n) / 512) * 512;
  }
  return out.length ? out : null;
}

// ---------------------------------------------------------------- PDF comics made of pictures
/* Scans and "pictures to PDF" files have one picture on every page. Then the pictures are taken straight out of the file and such a
   PDF opens and turns its pages like a CBZ; pdf.js would need a second or more for every page on a phone. When a page has anything
   else on it (text, drawings, several pictures, unusual colours), the whole PDF is left to pdf.js.
   (A port of winapp/src/pdf.cpp, which explains the steps.) */
const PDF_NO = new Error('pdf');
const pdfWhite = c => c === 32 || c === 10 || c === 13 || c === 9 || c === 12 || c === 0;
const pdfDelim = c => c === 40 || c === 41 || c === 60 || c === 62 || c === 91 || c === 93 || c === 123 || c === 125 || c === 47 || c === 37;
const hexDigit = c => (c >= 48 && c <= 57 ? c - 48 : c >= 97 && c <= 102 ? c - 87 : c >= 65 && c <= 70 ? c - 55 : -1);
// the objects of a PDF: null, true, false, number, '/Name', Uint8Array (a string), [array], PdfDict, PdfRef, PdfWord
class PdfRef { constructor(n) { this.n = n; } }
class PdfWord { constructor(w) { this.w = w; } }
class PdfDict {
  constructor() { this.m = new Map(); this.stream = -1; }      // stream: where the data begins in the file
  get(k) { const v = this.m.get(k); return v === undefined ? null : v; }
}
class PdfLexer {
  constructor(u) { this.u = u; this.n = u.length; this.p = 0; this.over = false; }   // over: the bytes ran out, more of the file is needed
  space() {
    const u = this.u, n = this.n;
    while (this.p < n) {
      if (pdfWhite(u[this.p])) this.p++;
      else if (u[this.p] === 37) while (this.p < n && u[this.p] !== 10 && u[this.p] !== 13) this.p++;
      else return;
    }
    this.over = true;
  }
  /** One object or word; refs: "12 0 R" is a reference (not in page contents). */
  next(refs, depth = 0) {
    this.space();
    const u = this.u, n = this.n;
    if (this.p >= n || depth > 40) throw PDF_NO;
    const c = u[this.p];
    if (c === 47) {
      let s = '/';
      for (this.p++; this.p < n && !pdfWhite(u[this.p]) && !pdfDelim(u[this.p]); this.p++) {
        const a = u[this.p] === 35 && this.p + 2 < n ? hexDigit(u[this.p + 1]) : -1, b = a >= 0 ? hexDigit(u[this.p + 2]) : -1;
        if (b >= 0) { s += String.fromCharCode(a * 16 + b); this.p += 2; } else s += String.fromCharCode(u[this.p]);
      }
      if (this.p >= n) this.over = true;
      return s;
    }
    if (c === 40) {
      const out = [];
      let level = 1;
      for (this.p++; this.p < n; this.p++) {
        let x = u[this.p];
        if (x === 92) {
          if (++this.p >= n) break;
          x = u[this.p];
          if (x >= 48 && x <= 55) {
            let v = x - 48;
            for (let k = 0; k < 2 && this.p + 1 < n && u[this.p + 1] >= 48 && u[this.p + 1] <= 55; k++) v = v * 8 + u[++this.p] - 48;
            out.push(v & 255);
          } else if (x === 13 || x === 10) { if (x === 13 && u[this.p + 1] === 10) this.p++; }
          else out.push(x === 110 ? 10 : x === 114 ? 13 : x === 116 ? 9 : x === 98 ? 8 : x === 102 ? 12 : x);
          continue;
        }
        if (x === 40) level++;
        if (x === 41 && --level === 0) { this.p++; return Uint8Array.from(out); }
        out.push(x);
      }
      this.over = true;
      throw PDF_NO;
    }
    if (c === 60) {
      if (this.p + 1 >= n) { this.over = true; throw PDF_NO; }
      if (u[this.p + 1] !== 60) {
        const out = [];
        let hi = -1;
        for (this.p++; this.p < n; this.p++) {
          if (u[this.p] === 62) { if (hi >= 0) out.push(hi * 16); this.p++; return Uint8Array.from(out); }
          const v = hexDigit(u[this.p]);
          if (v < 0) { if (pdfWhite(u[this.p])) continue; throw PDF_NO; }
          if (hi < 0) hi = v; else { out.push(hi * 16 + v); hi = -1; }
        }
        this.over = true;
        throw PDF_NO;
      }
      const o = new PdfDict();
      this.p += 2;
      for (;;) {
        this.space();
        if (this.p + 1 >= n) { this.over = true; throw PDF_NO; }
        if (u[this.p] === 62 && u[this.p + 1] === 62) { this.p += 2; return o; }
        const k = this.next(refs, depth + 1);
        if (typeof k !== 'string') throw PDF_NO;
        const v = this.next(refs, depth + 1);
        if (v instanceof PdfWord) throw PDF_NO;
        o.m.set(k.slice(1), v);
      }
    }
    if (c === 91) {
      const o = [];
      this.p++;
      for (;;) {
        this.space();
        if (this.p >= n) throw PDF_NO;
        if (u[this.p] === 93) { this.p++; return o; }
        const v = this.next(refs, depth + 1);
        if (v instanceof PdfWord) throw PDF_NO;
        o.push(v);
      }
    }
    if ((c >= 48 && c <= 57) || c === 43 || c === 45 || c === 46) {
      const v = this.number();
      if (refs && this.whole && v >= 0) {                       // "12 0 R"
        const back = this.p, was = this.over;
        this.space();
        if (this.p < n && u[this.p] >= 48 && u[this.p] <= 57) {
          this.number();
          if (this.whole) {
            this.space();
            if (this.p < n && u[this.p] === 82 && (this.p + 1 >= n || pdfWhite(u[this.p + 1]) || pdfDelim(u[this.p + 1]))) {
              if (this.p + 1 >= n) this.over = true;
              this.p++;
              return new PdfRef(v);
            }
          }
        }
        if (this.p >= n) return v;                              // cut off: over is set
        this.p = back;
        this.over = was;
      }
      return v;
    }
    if (pdfDelim(c)) throw PDF_NO;
    let w = '';
    while (this.p < n && !pdfWhite(u[this.p]) && !pdfDelim(u[this.p])) w += String.fromCharCode(u[this.p++]);
    if (this.p >= n) this.over = true;
    return w === 'true' ? true : w === 'false' ? false : w === 'null' ? null : new PdfWord(w);
  }
  number() {
    const u = this.u, n = this.n;
    let v = 0, sign = 1, scale = 1, digits = 0;
    this.whole = true;
    while (this.p < n && (u[this.p] === 43 || u[this.p] === 45)) { if (u[this.p] === 45) sign = -1; this.p++; }
    for (; this.p < n; this.p++) {
      const c = u[this.p];
      if (c >= 48 && c <= 57) { digits++; if (this.whole) v = v * 10 + c - 48; else { scale /= 10; v += scale * (c - 48); } }
      else if (c === 46 && this.whole) this.whole = false;
      else break;
    }
    if (this.p >= n) this.over = true;
    if (!digits) throw PDF_NO;
    return v * sign;
  }
}
const isWord = (o, w) => o instanceof PdfWord && o.w === w;
const pdfInt = (o, d) => (typeof o === 'number' && Math.abs(o) < 2e9 ? Math.trunc(o) : d);
const isDict = o => o instanceof PdfDict;

/** Rows stored as differences (PNG filters) -> plain rows. */
function plainRows(b, predictor, colors, bits, columns) {
  if (predictor <= 1) return b;
  if (predictor < 10 || colors < 1 || colors > 4 || columns < 1 || columns > 100000 || bits < 1 || bits > 16) return null;
  const bpp = Math.max(1, (colors * bits) >> 3), row = (columns * colors * bits + 7) >> 3, rows = Math.floor(b.length / (row + 1)), out = new Uint8Array(rows * row);
  for (let y = 0; y < rows; y++) {
    const s = y * (row + 1), t = y * row, f = b[s];
    if (f > 4) return null;
    for (let i = 0; i < row; i++) {
      const l = i >= bpp ? out[t + i - bpp] : 0, up = y ? out[t + i - row] : 0, ul = y && i >= bpp ? out[t + i - row - bpp] : 0;
      let add = 0;
      if (f === 1) add = l; else if (f === 2) add = up; else if (f === 3) add = (l + up) >> 1;
      else if (f === 4) { const q = l + up - ul, a = Math.abs(q - l), d = Math.abs(q - up), e = Math.abs(q - ul); add = a <= d && a <= e ? l : d <= e ? up : ul; }
      out[t + i] = b[s + 1 + i] + add;
    }
  }
  return out;
}

// matrices [a, b, c, d, e, f] and rectangles [x0, y0, x1, y1]
const mThen = (p, m) => [p[0] * m[0] + p[1] * m[2], p[0] * m[1] + p[1] * m[3], p[2] * m[0] + p[3] * m[2], p[2] * m[1] + p[3] * m[3], p[4] * m[0] + p[5] * m[2] + m[4], p[4] * m[1] + p[5] * m[3] + m[5]];
const mStraight = m => { const big = Math.max(Math.abs(m[0]), Math.abs(m[1]), Math.abs(m[2]), Math.abs(m[3])) * 0.002; return (Math.abs(m[1]) <= big && Math.abs(m[2]) <= big) || (Math.abs(m[0]) <= big && Math.abs(m[3]) <= big); };
const rIn = (r, m) => { const x = [], y = []; for (const [a, b] of [[r[0], r[1]], [r[2], r[1]], [r[0], r[3]], [r[2], r[3]]]) { x.push(a * m[0] + b * m[2] + m[4]); y.push(a * m[1] + b * m[3] + m[5]); } return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
const rCut = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])];
const PDF_IGNORED = new Set('BT ET Tc Tw Tz TL Tf Ts Td TD Tm T* w J j M d ri i BMC EMC MP DP g G rg RG k K cs CS sc SC scn SCN BX EX h'.split(' '));

class PdfPictures {
  constructor(blob) { this.blob = blob; this.len = blob.size; this.xref = new Map(); this.cache = new Map(); this.packs = new Map(); this.trailer = null; this.pages = 0; }

  // -------------------------------------------------------------- objects
  async objectAt(off, num) {
    if (!(off > 0) || off >= this.len) throw PDF_NO;
    for (let want = 2048; want <= 16777216; want *= 4) {
      const b = await readBytes(this.blob, off, Math.min(this.len, off + want)), whole = off + b.length >= this.len, x = new PdfLexer(b);
      let o, ok = false;
      try {
        const n = x.next(false), g = x.next(false), w = x.next(false);
        if (typeof n !== 'number' || typeof g !== 'number' || !isWord(w, 'obj') || (num >= 0 && n !== num)) throw PDF_NO;
        o = x.next(true);
        ok = true;
      } catch (e) { if (whole || !x.over) throw PDF_NO; }
      if (!ok) continue;
      if (isDict(o)) {                                          // a stream?
        x.space();
        if (x.p + 8 <= x.n || whole) {
          if (x.p + 6 <= x.n && String.fromCharCode(...b.subarray(x.p, x.p + 6)) === 'stream') {
            let q = x.p + 6;
            if (b[q] === 13) q++;
            if (b[q] === 10) q++;
            o.stream = off + q;
          }
          return o;
        }
      } else if (!x.over || whole) { if (o instanceof PdfWord) throw PDF_NO; return o; }
    }
    throw PDF_NO;
  }
  async get(num, depth = 0) {
    if (this.cache.has(num)) return this.cache.get(num);
    const x = this.xref.get(num);
    let o = null;
    if (x && depth <= 8) {
      try {
        if (x[0] === 1) o = await this.objectAt(x[1], num);
        else if (x[0] === 2) {
          const p = await this.pack(x[1], depth + 1), at = p ? p.index.get(num) : undefined;
          if (at !== undefined) { o = new PdfLexer(p.data.subarray(at)).next(true); if (o instanceof PdfWord) o = null; }
        }
      } catch (e) { if (e !== PDF_NO) throw e; o = null; }
    }
    if (this.cache.size > 60000) throw PDF_NO;                  // far more than any real comic needs
    this.cache.set(num, o);
    return o;
  }
  async val(o, depth = 0) { for (let i = 0; i < 16 && o instanceof PdfRef; i++) o = await this.get(o.n, depth); return o; }
  async pack(num, depth) {
    if (this.packs.has(num)) return this.packs.get(num);
    let p = null;
    const o = await this.get(num, depth);
    if (isDict(o) && o.stream >= 0 && o.get('Type') === '/ObjStm') {
      const data = await this.stream(o, 67108864).catch(() => null), n = pdfInt(await this.val(o.get('N')), 0), first = pdfInt(await this.val(o.get('First')), 0);
      if (data && n >= 0 && n <= 1000000 && first >= 0 && first <= data.length) {
        p = {data, index: new Map()};
        const l = new PdfLexer(data.subarray(0, first));
        try { for (let i = 0; i < n; i++) { const a = l.next(false), b = l.next(false); if (typeof a !== 'number' || typeof b !== 'number') break; if (first + b < data.length && !p.index.has(a)) p.index.set(a, first + Math.max(0, b)); } } catch (e) { /* what was read is good */ }
      }
    }
    this.packs.set(num, p);
    return p;
  }
  /** Where the bytes of a stream are: [offset, length]. */
  async range(o) {
    const l = await this.val(o.get('Length'));
    if (o.stream < 0 || typeof l !== 'number' || l < 0 || o.stream + l > this.len) throw PDF_NO;
    const t = await readBytes(this.blob, o.stream + l, o.stream + l + 16);
    let i = 0;
    while (i < t.length && pdfWhite(t[i])) i++;
    if (t.length - i >= 9 ? String.fromCharCode(...t.subarray(i, i + 9)) !== 'endstream' : !(i > 0 && t.length === 16)) throw PDF_NO;
    return [o.stream, l];
  }
  /** The unpacked data of a small stream (tables, page contents). */
  async stream(o, limit) {
    const [off, len] = await this.range(o);
    if (len > limit) throw PDF_NO;
    let raw = await readBytes(this.blob, off, off + len);
    const f = await this.val(o.get('Filter')), p = await this.val(o.get('DecodeParms'));
    const filters = typeof f === 'string' ? [f] : Array.isArray(f) ? f : [], parms = typeof f === 'string' ? [p] : Array.isArray(p) ? p : [];
    for (let i = 0; i < filters.length; i++) {
      const name = await this.val(filters[i]), q = await this.val(parms[i] === undefined ? null : parms[i]);
      if (name !== '/FlateDecode' && name !== '/Fl') throw PDF_NO;
      raw = await inflated(raw, limit);
      if (raw && isDict(q)) raw = plainRows(raw, pdfInt(await this.val(q.get('Predictor')), 1), pdfInt(await this.val(q.get('Colors')), 1), pdfInt(await this.val(q.get('BitsPerComponent')), 8), pdfInt(await this.val(q.get('Columns')), 1));
      if (!raw) throw PDF_NO;
    }
    return raw;
  }

  // -------------------------------------------------------------- the table of the objects
  put(num, type, at) { if (num <= 8000000 && !this.xref.has(num)) this.xref.set(num, [type, at]); }      // the newest part of the file is read first
  async tableAt(off) {
    for (let want = 65536; want <= 268435456; want *= 4) {
      const b = await readBytes(this.blob, off, Math.min(this.len, off + want)), whole = off + b.length >= this.len, x = new PdfLexer(b), list = [];
      let dict = null;
      try {
        if (!isWord(x.next(false), 'xref')) return null;
        for (;;) {
          const a = x.next(false);
          if (isWord(a, 'trailer')) break;
          const n = x.next(false);
          if (typeof a !== 'number' || typeof n !== 'number') throw PDF_NO;
          let first = Math.max(0, a);
          for (let i = 0; i < n; i++) {
            const o = x.next(false), g = x.next(false), k = x.next(false);
            if (typeof o !== 'number' || !(k instanceof PdfWord)) throw PDF_NO;
            if (i === 0 && first === 1 && k.w === 'f' && g === 65535) first = 0;          // a known slip of some programs
            list.push([first + i, k.w === 'n' ? 1 : 3, k.w === 'n' ? o : 0]);
          }
        }
        dict = x.next(true);
        if (!isDict(dict) || (x.over && !whole)) { if (x.over && !whole) continue; return null; }
      } catch (e) { if (e !== PDF_NO) throw e; if (x.over && !whole) continue; return null; }
      list.forEach(e => this.put(e[0], e[1], e[2]));
      return dict;
    }
    return null;
  }
  async streamTableAt(off) {
    const d = await this.objectAt(off, -1);
    if (!isDict(d) || d.stream < 0 || d.get('Type') !== '/XRef' || typeof d.get('Length') !== 'number') throw PDF_NO;
    const b = await this.stream(d, 268435456), w = d.get('W');
    if (!Array.isArray(w) || w.length < 3 || w.slice(0, 3).some(v => !(v >= 0 && v <= 8))) throw PDF_NO;
    const row = w[0] + w[1] + w[2], idx = Array.isArray(d.get('Index')) ? d.get('Index') : [0, pdfInt(d.get('Size'), 0)];
    if (!row) throw PDF_NO;
    let p = 0;
    for (let k = 0; k + 1 < idx.length; k += 2)
      for (let i = 0; i < idx[k + 1] && p + row <= b.length; i++, p += row) {
        const v = [1, 0, 0];
        let q = p;
        for (let c = 0; c < 3; c++) { if (w[c] > 0) v[c] = 0; for (let j = 0; j < w[c]; j++) v[c] = v[c] * 256 + b[q++]; }
        this.put(idx[k] + i, v[0] === 1 ? 1 : v[0] === 2 ? 2 : 3, v[1]);
      }
    return d;
  }
  async open() {
    const head = await readBytes(this.blob, 0, 8);
    if (String.fromCharCode(...head.subarray(0, 5)) !== '%PDF-') throw PDF_NO;
    const tail = await readBytes(this.blob, this.len - 2048, this.len), t = Array.from(tail, c => String.fromCharCode(c)).join(''), s = t.lastIndexOf('startxref');
    if (s < 0) throw PDF_NO;
    let off = parseInt(t.slice(s + 9), 10);
    const seen = new Set();
    while (off > 0 && off < this.len && !seen.has(off)) {
      seen.add(off);
      if (seen.size > 200) throw PDF_NO;
      const d = (await this.tableAt(off)) || await this.streamTableAt(off);
      if (seen.size === 1) this.trailer = d;
      if (typeof d.get('XRefStm') === 'number') await this.streamTableAt(d.get('XRefStm'));
      off = typeof d.get('Prev') === 'number' ? d.get('Prev') : 0;
    }
    if (!this.trailer || this.trailer.get('Encrypt') !== null) throw PDF_NO;
    const root = await this.val(this.trailer.get('Root')), tree = isDict(root) ? await this.val(root.get('Pages')) : null;
    if (!isDict(tree) || (await this.val(root.get('OCProperties'))) !== null) throw PDF_NO;      // layers can hide things
    this.pages = pdfInt(await this.val(tree.get('Count')), 0);
    if (!(this.pages > 0 && this.pages <= 5000)) throw PDF_NO;
    this.leaves = [];
    await this.walk(root.get('Pages'), {}, new Set(), 0);
    if (this.leaves.length !== this.pages) throw PDF_NO;
  }

  // -------------------------------------------------------------- pages
  async walk(ref, up, path, depth) {
    if (depth > 40 || this.leaves.length > 5000 || (ref instanceof PdfRef && path.has(ref.n))) throw PDF_NO;
    const node = await this.val(ref);
    if (!isDict(node)) throw PDF_NO;
    if (ref instanceof PdfRef) path.add(ref.n);
    const l = {page: node};
    for (const k of ['Resources', 'MediaBox', 'CropBox', 'Rotate']) { const v = node.get(k); l[k] = v !== null ? v : up[k] === undefined ? null : up[k]; }
    const kids = await this.val(node.get('Kids'));
    if (Array.isArray(kids)) for (const k of kids) await this.walk(k, l, path, depth + 1);
    else this.leaves.push(l);
    if (ref instanceof PdfRef) path.delete(ref.n);
  }
  async box(o) {
    const a = await this.val(o);
    if (!Array.isArray(a) || a.length < 4) return null;
    const v = [];
    for (let i = 0; i < 4; i++) { const x = await this.val(a[i]); if (typeof x !== 'number') return null; v.push(x); }
    const r = [Math.min(v[0], v[2]), Math.min(v[1], v[3]), Math.max(v[0], v[2]), Math.max(v[1], v[3])];
    return r[2] - r[0] > 1 && r[3] - r[1] > 1 ? r : null;
  }
  /** l: what is visible on the page so far; s: the state of the drawing. */
  async drawImage(l, s, img) {
    if (!s.plain || !mStraight(s.m) || img.get('OC') !== null) throw PDF_NO;
    const r = rIn([0, 0, 1, 1], s.m), b = l.box, w = b[2] - b[0], h = b[3] - b[1], tx = w * 0.012, ty = h * 0.012, seen = rCut(r, b);
    if (seen[2] - seen[0] <= 0 || seen[3] - seen[1] <= 0) return;                           // outside of the page
    const c = rCut(seen, s.clip);
    const cut = c[0] > seen[0] + tx || c[1] > seen[1] + ty || c[2] < seen[2] - tx || c[3] < seen[3] - ty || r[0] < b[0] - tx || r[1] < b[1] - ty || r[2] > b[2] + tx || r[3] > b[3] + ty;
    const covers = r[0] <= b[0] + tx && r[1] <= b[1] + ty && r[2] >= b[2] - tx && r[3] >= b[3] - ty;
    if (cut || (await this.val(img.get('SMask'))) !== null || (await this.val(img.get('Mask'))) !== null || (await this.val(img.get('ImageMask'))) === true) { l.other = true; return; }
    if (covers) { l.other = false; l.have = true; }                                         // hides everything before it
    else {
      if (l.have || l.other || (seen[2] - seen[0]) * (seen[3] - seen[1]) < w * h * 0.4) { l.other = true; return; }
      l.have = true;                                                                        // alone on the page with an empty margin
    }
    l.image = img;
    l.at = s.m;
  }
  async run(l, code, resources, s, depth) {
    if (depth > 5) throw PDF_NO;
    const res = await this.val(resources), x = new PdfLexer(code), saved = [];
    const from = async (kind, name) => { const d = isDict(res) ? await this.val(res.get(kind)) : null; return isDict(d) && typeof name === 'string' ? this.val(d.get(name.slice(1))) : null; };
    let args = [], path = null, rects = 0, clipNext = false, pts = [];                      // rects: 0 = no path yet, 1 = one rectangle, 2 = anything else
    const num = i => (typeof args[i] === 'number' ? args[i] : 0);
    const polygon = () => {                                                                 // m l l l (l) h drawn as a rectangle
      if (pts.length === 5 && Math.abs(pts[0][0] - pts[4][0]) < 0.01 && Math.abs(pts[0][1] - pts[4][1]) < 0.01) pts.pop();
      if (pts.length !== 4 || rects !== 0) { if (pts.length) rects = 2; return; }
      for (let i = 0; i < 4; i++) { const p = pts[i], q = pts[(i + 1) & 3]; if (Math.abs(p[0] - q[0]) > 0.01 && Math.abs(p[1] - q[1]) > 0.01) { rects = 2; return; } }
      const X = pts.map(p => p[0]), Y = pts.map(p => p[1]);
      path = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)];
      rects = 1;
    };
    const endPath = paint => {
      polygon();
      if (clipNext) { if (rects !== 1 || !mStraight(s.m)) throw PDF_NO; s.clip = rCut(s.clip, rIn(path, s.m)); }
      if (paint && rects !== 0) l.other = true;
      rects = 0; pts = []; clipNext = false;
    };
    for (;;) {
      x.space();
      if (x.p >= x.n) break;
      const o = x.next(false);
      if (++l.steps > 400000) throw PDF_NO;
      if (!(o instanceof PdfWord)) { args.push(o); if (args.length > 64) throw PDF_NO; continue; }
      const w = o.w, last = args[args.length - 1];
      switch (w) {
        case 'q': if (saved.length > 64) throw PDF_NO; saved.push(Object.assign({}, s)); break;
        case 'Q': if (saved.length) s = saved.pop(); break;
        case 'cm': if (args.length < 6) throw PDF_NO; s.m = mThen([num(0), num(1), num(2), num(3), num(4), num(5)], s.m); break;
        case 'Do': {
          const xo = await from('XObject', last);
          if (!isDict(xo) || xo.stream < 0) throw PDF_NO;
          const sub = await this.val(xo.get('Subtype'));
          if (sub === '/Image') await this.drawImage(l, s, xo);
          else if (sub === '/Form') {
            if (xo.get('OC') !== null || (isDict(await this.val(xo.get('Group'))) && !s.plain)) throw PDF_NO;
            const c = await this.stream(xo, 4194304), t = Object.assign({}, s), m = await this.val(xo.get('Matrix')), bb = await this.box(xo.get('BBox'));
            if (Array.isArray(m) && m.length === 6) { const v = []; for (const e of m) v.push(Number(await this.val(e)) || 0); t.m = mThen(v, s.m); }
            if (bb) { if (!mStraight(t.m)) throw PDF_NO; t.clip = rCut(t.clip, rIn(bb, t.m)); }
            await this.run(l, c, xo.get('Resources') !== null ? xo.get('Resources') : resources, t, depth + 1);
          } else throw PDF_NO;
          break;
        }
        case 'gs': {
          const g = await from('ExtGState', last);
          if (!isDict(g)) throw PDF_NO;
          const sm = await this.val(g.get('SMask')), ca = await this.val(g.get('ca')), bm = await this.val(g.get('BM'));
          if ((sm !== null && sm !== '/None') || (typeof ca === 'number' && ca < 0.999) || (bm !== null && bm !== '/Normal' && bm !== '/Compatible')) s.plain = false;
          break;
        }
        case 're':
          if (args.length < 4) throw PDF_NO;
          polygon(); pts = [];
          path = [Math.min(num(0), num(0) + num(2)), Math.min(num(1), num(1) + num(3)), Math.max(num(0), num(0) + num(2)), Math.max(num(1), num(1) + num(3))];
          rects = rects === 0 ? 1 : 2;
          break;
        case 'm': polygon(); pts = [[num(0), num(1)]]; break;
        case 'l': pts.push([num(0), num(1)]); break;
        case 'c': case 'v': case 'y': rects = 2; break;
        case 'W': case 'W*': clipNext = true; break;
        case 'n': endPath(false); break;
        case 'f': case 'F': case 'f*': case 'B': case 'B*': case 'b': case 'b*': case 'S': case 's': endPath(true); break;
        case 'sh': l.other = true; break;
        case 'Tr': s.textMode = pdfInt(last, 0); break;
        case 'Tj': case 'TJ': case "'": case '"': if (s.textMode !== 3) l.other = true; break;             // 3: invisible (recognized text)
        case 'BDC': if (args[0] === '/OC') throw PDF_NO; break;
        default: if (!PDF_IGNORED.has(w)) throw PDF_NO;
      }
      args = [];
    }
  }

  // -------------------------------------------------------------- the picture
  /** 1 grey, 3 colour, else not usable; into: the palette of indexed colours is put there. */
  async colorsOf(o, into, depth = 0) {
    const cs = await this.val(o);
    if (depth > 4) return 0;
    if (typeof cs === 'string') return ['/DeviceGray', '/CalGray', '/G'].includes(cs) ? 1 : ['/DeviceRGB', '/CalRGB', '/RGB'].includes(cs) ? 3 : 0;
    if (!Array.isArray(cs) || !cs.length) return 0;
    const k = await this.val(cs[0]);
    if (cs.length === 1) return this.colorsOf(k, null, depth + 1);
    if (k === '/CalGray') return 1;
    if (k === '/CalRGB') return 3;
    if (k === '/ICCBased') { const p = await this.val(cs[1]), n = isDict(p) ? await this.val(p.get('N')) : 0; return n === 1 || n === 3 ? n : 0; }
    if ((k === '/Indexed' || k === '/I') && into && cs.length >= 4) {
      const n = await this.colorsOf(cs[1], null, depth + 1), hi = pdfInt(await this.val(cs[2]), -1), t = await this.val(cs[3]);
      const b = t instanceof Uint8Array ? t : isDict(t) && t.stream >= 0 ? await this.stream(t, 1048576) : null;
      if (!b || !n || hi < 0 || hi > 255 || b.length < (hi + 1) * n) return 0;
      for (let i = 0; i <= hi; i++) for (let c = 0; c < 3; c++) into.push(b[i * n + (n === 3 ? c : 0)]);
      return 1;
    }
    return 0;
  }
  /** What the picture is: {at, len, w, h} for a JPEG; packed: compressed once more; bits, colors, palette: rows as in a PNG file. */
  async describe(img) {
    const w = pdfInt(await this.val(img.get('Width')), 0), h = pdfInt(await this.val(img.get('Height')), 0), palette = [];
    if (w < 16 || h < 16 || w > 60000 || h > 60000) throw PDF_NO;
    const [at, len] = await this.range(img), f = await this.val(img.get('Filter')), po = await this.val(img.get('DecodeParms')), filters = [], parms = [];
    if (typeof f === 'string') { filters.push(f); parms.push(Array.isArray(po) ? await this.val(po.length ? po[0] : null) : po); }
    else if (Array.isArray(f)) for (let i = 0; i < f.length; i++) { filters.push(await this.val(f[i])); parms.push(Array.isArray(po) ? await this.val(i < po.length ? po[i] : null) : f.length === 1 ? po : null); }
    const flate = x => x === '/FlateDecode' || x === '/Fl', dct = x => x === '/DCTDecode' || x === '/DCT', parm = async (d, k, def) => (isDict(d) ? pdfInt(await this.val(d.get(k)), def) : def);
    const colors = await this.colorsOf(img.get('ColorSpace'), palette), bits = pdfInt(await this.val(img.get('BitsPerComponent')), 8), dec = await this.val(img.get('Decode'));
    if (Array.isArray(dec)) for (let i = 0; i < dec.length; i++) { const v = Number(await this.val(dec[i])) || 0; if (Math.abs(v - (i % 2 ? (palette.length ? 2 ** bits - 1 : 1) : 0)) > 1e-6) throw PDF_NO; }
    if (!colors) throw PDF_NO;
    if ((filters.length === 1 && dct(filters[0])) || (filters.length === 2 && flate(filters[0]) && dct(filters[1]))) {
      const packed = filters.length === 2, q = parms[parms.length - 1];
      if (palette.length || (isDict(q) && (await this.val(q.get('ColorTransform'))) !== null) || (packed && (await parm(parms[0], 'Predictor', 1)) !== 1)) throw PDF_NO;
      const head = packed ? await inflated(await readBytes(this.blob, at, at + Math.min(len, 262144)), 16777216) : null;
      if (packed && !head) throw PDF_NO;
      await this.jpegFits(async (o, n) => (packed ? head.subarray(o, o + n) : readBytes(this.blob, at + o, at + Math.min(len, o + n))), w, h, colors);
      return packed ? {at, len, w, h, packed} : {at, len, w, h};
    }
    if (filters.length === 1 && flate(filters[0]) && [1, 2, 4, 8].includes(bits) && (colors === 1 || bits === 8)) {
      const p = await parm(parms[0], 'Predictor', 1);
      if (p >= 10 && p <= 15 && (await parm(parms[0], 'Columns', 1)) === w && (await parm(parms[0], 'Colors', 1)) === colors && (await parm(parms[0], 'BitsPerComponent', 8)) === bits) return {at, len, w, h, bits, colors, palette};
    }
    throw PDF_NO;
  }
  /** The JPEG must be what the page says: same size, 1 or 3 colours (a CMYK one is shown differently by the browsers). */
  async jpegFits(read, w, h, colors) {
    let from = 0, b = await read(0, 4096), at = 2;
    const rd = async (o, n) => { if (o < from || o + n > from + b.length) { from = o; b = await read(o, 4096); } if (b.length < n) throw PDF_NO; return b.subarray(o - from, o - from + n); };
    const s = await rd(0, 2);
    if (s[0] !== 0xFF || s[1] !== 0xD8) throw PDF_NO;
    for (let i = 0; i < 400; i++) {
      const c = await rd(at, 4), m = c[1], len = (c[2] << 8) | c[3];
      if (c[0] !== 0xFF) throw PDF_NO;
      if (m === 0xFF) { at++; continue; }
      if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) {
        const d = await rd(at + 4, 6);
        if (m > 0xC2 || d[0] !== 8 || ((d[1] << 8) | d[2]) !== h || ((d[3] << 8) | d[4]) !== w || d[5] !== colors) throw PDF_NO;
        return;
      }
      if (m === 0xDA || m === 0xD9 || len < 2) throw PDF_NO;
      at += 2 + len;
    }
    throw PDF_NO;
  }
  async picture(n) {
    const f = this.leaves[n], media = await this.box(f.MediaBox), crop = await this.box(f.CropBox);
    if (!media) throw PDF_NO;
    const l = {box: crop ? rCut(media, crop) : media, other: false, have: false, image: null, at: null, steps: 0};
    if (l.box[2] - l.box[0] < 1 || l.box[3] - l.box[1] < 1) throw PDF_NO;
    const an = await this.val(f.page.get('Annots'));
    if (Array.isArray(an)) for (const a of an) { const x = await this.val(a); if (!isDict(x) || (await this.val(x.get('Subtype'))) !== '/Link') throw PDF_NO; }
    const c = await this.val(f.page.get('Contents')), parts = [];
    let size = 0;
    if (Array.isArray(c) && c.length > 64) throw PDF_NO;
    for (const r of Array.isArray(c) ? c : [c]) {
      const o = await this.val(r);
      if (!isDict(o) || o.stream < 0) throw PDF_NO;
      const b = await this.stream(o, 4194304);
      if ((size += b.length + 1) > 4194304) throw PDF_NO;
      parts.push(b);
    }
    const code = new Uint8Array(size);
    let at = 0;
    for (const p of parts) { code.set(p, at); at += p.length; code[at++] = 10; }
    await this.run(l, code, f.Resources, {m: [1, 0, 0, 1, 0, 0], clip: l.box, plain: true, textMode: 0}, 0);
    const m = l.at, rotate = pdfInt(await this.val(f.Rotate), 0);
    if (!l.have || l.other || rotate % 360 !== 0 || Math.abs(m[0]) < Math.abs(m[1]) || !(m[0] > 0 && m[3] > 0)) throw PDF_NO;      // (only upright ones)
    return this.describe(l.image);
  }
}
/** Every page is one upright picture: the list of them, else null. */
async function pdfPictures(blob) {
  if (!CAN_INFLATE) return null;
  try {
    const p = new PdfPictures(blob), out = [];
    await p.open();
    for (let i = 0; i < p.pages; i++) out.push(await p.picture(i));
    return out;
  } catch (e) { return null; }
}
/** One of them as a file the browser can show. */
async function pdfPicture(blob, p) {
  const data = blob.slice(p.at, p.at + p.len);
  if (p.packed) return new Blob([await inflated(new Uint8Array(await data.arrayBuffer()), 536870912)], {type: 'image/jpeg'});
  if (!p.bits) return blob.slice(p.at, p.at + p.len, 'image/jpeg');
  // the rows are packed as in a PNG file: only the frame is missing
  const chunk = (type, u) => { const b = new Uint8Array(u.length + 12), v = new DataView(b.buffer); v.setUint32(0, u.length); for (let i = 0; i < 4; i++) b[4 + i] = type.charCodeAt(i); b.set(u, 8); v.setUint32(u.length + 8, crc32(b, 4, u.length + 8)); return b; };
  const h = new Uint8Array(13), v = new DataView(h.buffer);
  v.setUint32(0, p.w); v.setUint32(4, p.h); h[8] = p.bits; h[9] = p.palette.length ? 3 : p.colors === 3 ? 2 : 0;
  return new Blob([new Uint8Array([0x89, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), p.palette.length ? chunk('PLTE', Uint8Array.from(p.palette)) : new Uint8Array(0),
    chunk('IDAT', new Uint8Array(await data.arrayBuffer())), chunk('IEND', new Uint8Array(0))], {type: 'image/png'});
}

// ---------------------------------------------------------------- panel finder
/* Finds the panels of a comic page. Only a division that is certain is used: a page where anything is doubtful gives no panels at
   all, and the reader shows it whole. The same steps as in winapp/src/panels.cpp (explained there) and util/PanelDetector.java:
   keep the three alike (they are compared by a test).

   scale(w, h): how much smaller the page should be made (1 = as it is).
   detect(rgba, w, h, rtl): the panels in reading order: [left, top, right, bottom] as fractions of the page; a slanted one also has
   the x, y of its four corners. */
const panelFinder = () => {
  const whole = x => Math.floor(x + 0.5), min = Math.min, max = Math.max, abs = Math.abs;
  const scale = (w, h) => min(1, Math.sqrt((w > h * 1.15 ? 880000 : 430000) / (w * h)));

  class Ints {
    constructor() { this.v = new Int32Array(16); this.n = 0; }
    add(x) { if (this.n === this.v.length) { const v = new Int32Array(this.n * 2); v.set(this.v); this.v = v; } this.v[this.n++] = x; }
    addAll(o) { for (let i = 0; i < o.n; i++) this.add(o.v[i]); }
  }
  const newColour = (r, g, b) => ({r, g, b, tol: 0, spread: 8, calm: 2, paper: false, plain: false});
  const newPart = () => ({ids: [], l: 0, t: 0, r: 0, b: 0, n: 0, framed: false, single: false, x0: 0, y0: 0, x1: 0, y1: 0, outline: null});
  const newPiece = (l, t) => ({l, t, r: 0, b: 0, n: 0});

  // -------------------------------------------------------------- 1. colours and pieces
  const distance = (p, c) => max(abs((p >> 16) - c.r), abs(((p >> 8) & 255) - c.g), abs((p & 255) - c.b));

  function settle(g, ring, near, c) {
    const w = g.w, h = g.h, px = g.px, step = ring > 0 ? 1 : 3;
    let count = 0;
    for (let turn = 0; turn < 3; turn++) {
      let r = 0, gr = 0, b = 0;
      count = 0;
      for (let y = 0; y < h; y += step) {
        const all = ring === 0 || y < ring || y >= h - ring;
        for (let x = 0; x < w; x += step) {
          if (!all && x === ring) x = w - ring;
          const p = px[y * w + x];
          if (distance(p, c) > near) continue;
          r += p >> 16; gr += (p >> 8) & 255; b += p & 255; count++;
        }
      }
      if (!count) return 0;
      c.r = whole(r / count); c.g = whole(gr / count); c.b = whole(b / count);
    }
    return count * step * step;
  }
  function addColour(out, c) {
    for (const o of out) if (abs(o.r - c.r) < 12 && abs(o.g - c.g) < 12 && abs(o.b - c.b) < 12) return;
    out.push(c);
  }
  function spreadOf(d, rest, c) {
    let tol = 10, n = 0, most = 0, sum = 0;
    for (let i = 0; i <= tol; i++) { n += d[i]; sum += i * d[i]; }
    while (tol < 44) {
      let next = 0;
      for (let i = tol + 1; i <= tol + 5; i++) next += d[i];
      if (next <= n * rest) break;
      for (let i = tol + 1; i <= tol + 2; i++) { n += d[i]; sum += i * d[i]; }
      tol += 2;
    }
    if (tol >= 40 || n === 0) return false;
    c.tol = tol; c.calm = sum / n; c.spread = 0;
    while (c.spread < tol && (most += d[c.spread]) < n * 0.98) c.spread++;
    return true;
  }
  function around(v, bits, k) {
    const top = (1 << bits) - 1, r = k >> (2 * bits), gr = (k >> bits) & top, b = k & top;
    let m = 0;
    for (let i = max(0, r - 1); i <= min(top, r + 1); i++)
      for (let j = max(0, gr - 1); j <= min(top, gr + 1); j++)
        for (let l = max(0, b - 1); l <= min(top, b + 1); l++) m += v[(i << (2 * bits)) | (j << bits) | l];
    return m;
  }
  function colours(g, inner) {
    const out = [], w = g.w, h = g.h, px = g.px, ring = max(2, whole(min(w, h) * 0.015));
    const n = new Int32Array(32768), rim = new Int32Array(32768), wide = new Int32Array(4096), total = w * h;
    let edge = 0;
    for (let y = 0; y < h; y++) {
      const all = y < ring || y >= h - ring;
      for (let x = 0; x < w; x++) {
        const p = px[y * w + x], r = p >> 16, gr = (p >> 8) & 255, b = p & 255, k = ((r >> 3) << 10) | ((gr >> 3) << 5) | (b >> 3);
        n[k]++;
        if (all || x < ring || x >= w - ring) { rim[k]++; wide[((r >> 4) << 8) | ((gr >> 4) << 4) | (b >> 4)]++; edge++; }
      }
    }
    const used = new Uint8Array(32768);
    for (let kind = 0; kind < (inner ? 1 : 7); kind++) {        // the page edge; light, pure white; dark, pure black; two plain colours
      const bits = kind === 0 ? 4 : 5, top = (1 << bits) - 1, v = kind === 0 ? wide : n;
      let best = -1, most = 0;
      for (let k = 0; k < 1 << (3 * bits); k++) {
        if (v[k] === 0) continue;
        const r = k >> (2 * bits), gr = (k >> bits) & top, b = k & top;
        if ((kind === 1 && min(r, gr, b) < 26) || (kind === 2 && k !== 32767) || (kind === 3 && max(r, gr, b) > 5) || (kind === 4 && k !== 0)) continue;
        if (kind > 4 && (used[k] || v[k] * 27 <= most || around(rim, 5, k) < edge * 0.01)) continue;
        const m = kind === 2 || kind === 4 ? v[k] : around(v, bits, k);
        if (m > most) { most = m; best = k; }
      }
      if (best < 0 || most < (kind === 0 ? edge * (inner ? 0.7 : 0.25) : kind < 5 ? total * 0.006 : total * 0.015)) continue;
      const size = 256 >> bits, half = size >> 1;
      const c = newColour((best >> (2 * bits)) * size + half, ((best >> bits) & top) * size + half, (best & top) * size + half);
      if (kind === 0) settle(g, ring, 24, c);
      if (settle(g, kind === 0 ? ring : 0, kind === 2 || kind === 4 ? 5 : 10, c) === 0) continue;
      for (let k = 0; k < 32768; k++)
        if (abs((k >> 10) * 8 + 4 - c.r) < 20 && abs(((k >> 5) & 31) * 8 + 4 - c.g) < 20 && abs((k & 31) * 8 + 4 - c.b) < 20) used[k] = 1;
      c.tol = 12; c.plain = kind > 4;
      if (kind === 0) {
        const d = new Int32Array(256);
        for (let y = 0; y < h; y++) {
          const all = y < ring || y >= h - ring;
          for (let x = 0; x < w; x++) {
            if (!all && x === ring) x = w - ring;
            d[distance(px[y * w + x], c)]++;
          }
        }
        // the second try is for pages where drawings run over some of the edges
        if ((!spreadOf(d, 0.012, c) || c.tol > 22) && !spreadOf(d, 0.04, c)) continue;
        c.paper = true;
        let k = 0;
        for (let i = 0; i <= c.tol + 6; i++) k += d[i];
        if (k >= edge * 0.9) { out.push(c); return out; }       // a margin all around: the gutters have its colour
      }
      addColour(out, c);
    }
    return out;
  }

  /** The runs of marked pixels in every row, joined with those they touch in the row above. */
  class Runs {
    constructor() { this.row = null; this.a = new Int32Array(1024); this.b = new Int32Array(1024); this.up = new Int32Array(1024); this.n = 0; }
    root(i) { const up = this.up; while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; }
    find(on, w, h, reach) {
      const row = this.row = new Int32Array(h + 1);
      let {a, b, up} = this, n = 0;
      const root = i => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; };
      const grow = o => { const v = new Int32Array(n * 2); v.set(o); return v; };
      for (let y = 0; y < h; y++) {
        const above = n, at = y * w;
        let p = y ? row[y - 1] : 0;
        row[y] = above;
        for (let x = 0; x < w;) {
          if (!on[at + x]) { x++; continue; }
          const from = x, k = n;
          while (x < w && on[at + x]) x++;
          if (n === a.length) { a = grow(a); b = grow(b); up = grow(up); }
          a[n] = from; b[n] = x; up[n++] = k;
          while (p < above && b[p] + reach <= from) p++;
          for (let q = p; q < above && a[q] < x + reach; q++) {
            const u = root(q), v = root(k);
            if (u < v) up[v] = u; else up[u] = v;
          }
        }
      }
      row[h] = n;
      this.a = a; this.b = b; this.up = up; this.n = n;
    }
  }
  function edgeAt(w, h, side, i, d) {
    let x = side & 1 ? d : i, y = side & 1 ? i : d;
    if (side & 2) x = w - 1 - x;
    if (side & 4) y = h - 1 - y;
    return y * w + x;
  }
  function findEdges(g) {
    const w = g.w, h = g.h, px = g.px;
    for (let side = 0; side < 8; side++) {
      const down = side & 1, len = down ? h : w, limit = whole((down ? w : h) * 0.04), p = px[edgeAt(w, h, side, 0, 0)];
      const c = newColour(p >> 16, (p >> 8) & 255, p & 255), deep = new Int32Array(len);
      let run = 0, far = 0;
      while (run < len && distance(px[edgeAt(w, h, side, run, 0)], c) <= 16) {
        let d = 1;
        while (d <= limit && distance(px[edgeAt(w, h, side, run, d)], c) <= 24) d++;
        if (d > limit) far++;                                   // something else of this colour goes on here
        deep[run++] = d;
      }
      if (run < len * 0.2 || far > run * 0.2) continue;
      // a strip as thin as the line of a frame counts only if it gets thinner away from the corner (crooked paper)
      const third = Math.floor(run / 3), near = deep.slice(0, third).sort()[third >> 1], end = deep.slice(run - third, run).sort()[third >> 1];
      if (near < 3 || (near < 6 && near < end * 1.5)) continue;
      for (let i = 0; i < run; i++) if (deep[i] > limit) deep[i] = near;
      for (let i = 0; i < run; i++) {
        for (let d = 0; d <= deep[i]; d++) g.strip.add(edgeAt(w, h, side, i, d));
        for (let d = 1; d <= 3; d++) g.behind.add(edgeAt(w, h, side, i, deep[i] + d));
      }
    }
  }
  function splitPage(g, tol, thin) {
    const w = g.w, h = g.h, on = new Uint8Array(w * h), down = new Int32Array(w), diff = g.diff;
    for (let y = h - 1; y >= 0; y--) {                          // a thin x thin square of the gutter colour begins here
      let right = 0;
      for (let x = w - 1, i = y * w + x; x >= 0; x--, i--) {
        down[x] = diff[i] <= tol ? down[x] + 1 : 0;
        right = down[x] >= thin ? right + 1 : 0;
        on[i] = right >= thin ? 1 : 0;
      }
    }
    const r = new Runs();
    r.find(on, w, h, 0);
    const edge = new Uint8Array(r.n);                           // joined to the edge of the page
    for (let y = 0; y < h; y++)
      for (let k = r.row[y]; k < r.row[y + 1]; k++) if (y === 0 || y === h - thin || r.a[k] === 0 || r.b[k] === w - thin + 1) edge[r.root(k)] = 1;
    for (let z = 0; z < g.behind.n; z++) {
      const q = g.behind.v[z], x = q % w, y = (q - x) / w;
      if (!on[q]) continue;
      for (let k = r.row[y]; k < r.row[y + 1]; k++) if (r.a[k] <= x && x < r.b[k]) { edge[r.root(k)] = 1; break; }
    }
    on.fill(1);                                                 // now: 1 = drawing, 0 = gutter
    for (let y = 0; y < h; y++)
      for (let k = r.row[y]; k < r.row[y + 1]; k++)
        if (edge[r.root(k)]) for (let yy = y; yy < y + thin; yy++) on.fill(0, yy * w + r.a[k], yy * w + r.b[k] + thin - 1);
    for (let z = 0; z < g.strip.n; z++) on[g.strip.v[z]] = 0;
    r.find(on, w, h, 1);
    const p = new Array(r.n).fill(null), inner = new Int32Array(r.n), number = new Int32Array(r.n), ex = whole(w * 0.045), ey = whole(h * 0.045);
    for (let y = 0; y < h; y++)
      for (let k = r.row[y]; k < r.row[y + 1]; k++) {
        const a = r.a[k], b = r.b[k], u = r.root(k);
        let o = p[u];
        if (!o) { o = p[u] = newPiece(a, y); o.r = b; }
        o.l = min(o.l, a); o.r = max(o.r, b); o.b = y + 1; o.n += b - a;
        if (y >= ey && y < h - ey) inner[u] += max(0, min(b, w - ex) - max(a, ex));
      }
    g.pieces = [newPiece(0, 0)];
    for (let k = 0; k < r.n; k++) {
      const o = p[k];
      if (!o) continue;
      // specks, and what only runs along the edge of the page (a crooked or dark scan) or is the fold of a book, are not drawings
      const rim = o.l === 0 || o.t === 0 || o.r === w || o.b === h;
      if (o.n < 6 || (rim && (inner[k] <= o.n * 0.02 || o.r - o.l <= w * 0.035 || o.b - o.t <= h * 0.035))) continue;
      number[k] = g.pieces.length;
      g.pieces.push(o);
    }
    if (g.id) g.id.fill(0); else g.id = new Int32Array(w * h);
    for (let y = 0; y < h; y++)
      for (let k = r.row[y]; k < r.row[y + 1]; k++) { const m = number[r.root(k)]; if (m) g.id.fill(m, y * w + r.a[k], y * w + r.b[k]); }
  }
  function findLines(g) {
    const v = [], P = g.pieces, line = g.line = new Int32Array(P.length), root = i => { while (line[i] !== i) i = line[i]; return i; };
    for (let i = 1; i < P.length; i++) {
      const p = P[i];
      line[i] = i;
      if (p.b - p.t >= 3 && p.b - p.t <= g.h * 0.06 && p.r - p.l <= g.w * 0.25) v.push(i);
    }
    if (v.length > 4000) return;
    v.sort((a, b) => P[a].l - P[b].l);
    for (let i = 0; i < v.length; i++) {
      const a = P[v[i]], ha = a.b - a.t;
      for (let j = i + 1; j < v.length; j++) {
        const b = P[v[j]];
        if (b.l - a.r > g.h * 0.06) break;
        const hb = b.b - b.t, hi = max(ha, hb), lo = min(ha, hb);
        if (hi > lo * 2 || b.l - a.r > hi * 0.9 || min(a.b, b.b) - max(a.t, b.t) < lo * 0.5) continue;
        const x = root(v[i]), y = root(v[j]);
        if (x !== y) line[y] = x;
      }
    }
    for (const i of v) line[i] = root(i);
  }

  // -------------------------------------------------------------- 2. gutters
  function bounds(g, s) {
    s.l = g.w; s.t = g.h; s.r = s.b = s.n = 0;
    for (const k of s.ids) {
      const p = g.pieces[k];
      s.l = min(s.l, p.l); s.t = min(s.t, p.t); s.r = max(s.r, p.r); s.b = max(s.b, p.b); s.n += p.n;
    }
  }
  /** The pixel (y * w + x) at place i along and c across the gutter lines of a part; -1 = outside of the page. */
  function spot(g, s, down, slope, i, c) {
    const j = c + whole(slope * (i - ((down ? s.b - s.t : s.r - s.l) >> 1))), x = down ? s.l + j : s.l + i, y = down ? s.t + i : s.t + j;
    return x >= 0 && y >= 0 && x < g.w && y < g.h ? y * g.w + x : -1;
  }
  const thereIs = (g, which, at) => at >= 0 && which[g.id[at]] === 1;
  const big = (g, w, h, n) => h >= g.h * 0.045 && w >= g.w * 0.06 && (n >= g.w * g.h * 0.008 || (w * h >= g.w * g.h * 0.02 && h >= g.h * 0.08 && n >= (w + h) * 1.6));
  const bigPiece = (g, p) => big(g, p.r - p.l, p.b - p.t, p.n);

  function edgeShare(g, s, solid, down, slope, c, dir, wide, there) {
    const len = down ? s.b - s.t : s.r - s.l, start = max(4, whole(g.size * 0.008)), deep = max(8, whole(g.size * 0.022));
    let hit = 0;
    for (let i = 0; i < len; i++) {
      let k = 0, m = 0;
      while (k < start && !thereIs(g, solid, spot(g, s, down, slope, i, c + dir * k))) k++;
      if (k === start) continue;
      for (let q = 0; q < deep; q++) if (thereIs(g, solid, spot(g, s, down, slope, i, c + dir * (k + q)))) m++;
      if (m >= deep * 0.85) { hit++; if (there) there[i] = 1; }
    }
    if (hit >= len * 0.9) return hit / len;
    let thick = 0;                                              // the straight line of a frame is as good, if it is thinner than the gutter
    for (let k = 0; k <= start + wide; k++) {
      let m = 0;
      for (let i = 0; i < len; i++) if (thereIs(g, solid, spot(g, s, down, slope, i, c + dir * k))) m++;
      if (m >= len * 0.9) { thick++; continue; }
      if (!thick) { if (k >= start) break; continue; }
      if (thick >= wide) break;
      if (there) for (let i = 0; i < len; i++) if (thereIs(g, solid, spot(g, s, down, slope, i, c + dir * (k - 1)))) there[i] = 1;
      return 0.95;
    }
    return hit / len;
  }
  function quiet(g, s, q, tol) {
    const len = q.down ? s.b - s.t : s.r - s.l, wide = q.to - q.from;
    let a = q.from, b = q.to, mean = 1e9;
    const at = new Float64Array(len), best = new Float64Array(len).fill(-1);
    if (wide > 8) { a += 2; b -= 2; }
    for (let c = a; c < b; c++) {
      let sum = 0, n = 0, take = false;
      for (let i = 0; i < len; i++) {
        const p = spot(g, s, q.down, q.slope, i, c), empty = p >= 0 && g.id[p] === 0;
        at[i] = empty ? g.diff[p] : -1;
        if (empty) { sum += at[i]; n++; }
      }
      if (n === 0) continue;
      if (wide > 8) {
        if (sum / n > g.colour.calm * 1.5 + (wide > (q.down ? g.w : g.h) * 0.06 ? 1.5 : 3.5)) return false;
        take = c === (a + b) >> 1;
      } else take = sum / n < mean;
      if (take) { mean = sum / n; best.set(at); }
    }
    if (mean > (wide <= 2 ? tol * 0.9 : g.colour.calm * 1.5 + 3.5)) return false;
    const span = max(8, whole(g.size * 0.014)), pale = max(g.colour.calm * 2 + 5, g.colour.spread + 2, wide <= 2 ? tol : 0);
    let run = 0, have = 0;
    for (let i = 0; i < len; i++) {
      if (best[i] >= 0) { run += best[i]; have++; }
      if (i >= span && best[i - span] >= 0) { run -= best[i - span]; have--; }
      if (have >= span * 0.75 && run / have > pale) return false;
    }
    return true;
  }
  function dense(mine, all, across, start, deep, from, dir, least) {
    const far = from + dir * (start + (deep >> 1));
    if (far >= 0 && far < across && mine[far] >= all[far] * least) return true;
    for (let k = 0; k <= start; k++) { const c = from + dir * k; if (c >= 0 && c < across && mine[c] >= all[c] * 0.88) return true; }
    return false;
  }
  function findGutters(g, s, freeAt, step, solid, tol, down, slope, out) {
    const len = down ? s.b - s.t : s.r - s.l, across = down ? s.r - s.l : s.b - s.t, least = whole((down ? g.w : g.h) * 0.045), w = g.w, l = s.l, t = s.t;
    if (across < least * 2 + 1 || len < 12) return;
    const e = max(3, whole(len * 0.03)), all = new Int32Array(across + 1), ends = new Int32Array(across + 1), shift = new Int32Array(len);
    for (let i = 0; i < len; i++) {
      const sh = shift[i] = whole(slope * (i - (len >> 1))), a = max(0, -sh), b = min(across, across - sh);
      if (a >= b || i % step) continue;
      all[a]++; all[b]--;
      if (i < e || i >= len - e) { ends[a]++; ends[b]--; }
    }
    for (let c = 1; c < across; c++) { all[c] += all[c - 1]; ends[c] += ends[c - 1]; }
    const mine = all.slice(0, across), f = freeAt.v, fn = freeAt.n;
    for (let z = 0; z < fn; z++) {
      const q = f[z], x = q % w, y = (q - x) / w, i = down ? y - t : x - l, c = (down ? x - l : y - t) - shift[i];
      if (c < 0 || c >= across) continue;
      mine[c]--;
      if (i < e || i >= len - e) ends[c]--;
    }
    const want = Math.floor((len + step - 1) / step) * 0.8, start = max(4, whole(g.size * 0.008)), deep = max(8, whole(g.size * 0.022));
    const ok = c => all[c] >= want && mine[c] <= all[c] * 0.3 && ends[c] === 0;
    let c = least;
    while (c < across - least) {
      if (!ok(c)) { c++; continue; }
      let d = c, freeFrom = -1, freeTo = -1, sum = 0;           // a run of lines; one that is quite free is kept apart from one that is crossed
      while (d < across - least && ok(d)) {
        sum += 1 - mine[d] / all[d];
        if (mine[d] === 0) { if (freeFrom < 0) freeFrom = d; if (freeTo < 0 || freeTo === d) freeTo = d + 1; }
        d++;
      }
      const free = freeFrom >= 0, q = {down, slope, free, from: free ? freeFrom : c, to: free ? freeTo : d, score: 0};
      const b1 = dense(mine, all, across, start, deep, q.from - 1, -1, free ? 0.3 : 0.6), b2 = dense(mine, all, across, start, deep, q.to, 1, free ? 0.3 : 0.6);
      c = d;
      if (free ? !b1 && !b2 : !b1 || !b2) continue;
      const before = edgeShare(g, s, solid, down, slope, q.from - 1, -1, q.to - q.from, null), after = edgeShare(g, s, solid, down, slope, q.to, 1, q.to - q.from, null);
      const low = min(before, after), high = max(before, after);
      if ((free ? high >= 0.4 && (q.to - q.from >= 2 || low >= 0.4) : low >= 0.8) && quiet(g, s, q, tol)) { q.score = sum * (0.5 + low + high) * (free ? 2 : 1); out.push(q); }
    }
  }
  const light = p => ((p >> 16) + 2 * ((p >> 8) & 255) + (p & 255)) >> 2;
  function lineAcross(g, s, q, i) {
    const reach = whole(g.size * 0.085);
    for (let off = -2; off <= 2; off++) {
      let both = true;
      for (let dir = -1; dir <= 1 && both; dir += 2) {
        const start = dir < 0 ? q.from - 2 : q.to + 1;
        let seen = 0, edge = 0;
        for (let k = 0; k < reach; k++) {
          let low = 255, high = 0, d = -2;
          for (; d <= 2; d++) {
            const p = spot(g, s, q.down, q.slope, i + off + d, start + dir * k);
            if (p < 0) break;
            const v = light(g.px[p]);
            low = min(low, v); high = max(high, v);
          }
          if (d <= 2) break;                                    // the page ends here
          seen++;
          if (high - low > 36) edge++;
        }
        both = seen >= reach * 0.8 && edge >= seen * 0.85;
      }
      if (both) return true;
    }
    return false;
  }
  const bigEnough = (g, s) => (s.r - s.l) * (s.b - s.t) >= g.w * g.h * 0.012 && big(g, s.r - s.l, s.b - s.t, s.n);

  function divide(g, s, solid, q, a, b) {
    const middle = (q.from + q.to) >> 1, len = q.down ? s.b - s.t : s.r - s.l, w = g.w, down = q.down, l = s.l, t = s.t, page = g.w * g.h;
    const shift = new Int32Array(max(1, len)), cut = [], thin = [], where = new Uint8Array(g.line.length);
    for (let i = 0; i < len; i++) shift[i] = whole(q.slope * (i - (len >> 1))) + middle;
    for (const k of s.ids) {
      const p = g.pieces[k], id = g.id;
      let one = 0, two = 0, far1 = 0, far2 = 0;
      for (let y = p.t; y < p.b; y++)
        for (let x = p.l; x < p.r; x++) {
          if (id[y * w + x] !== k) continue;
          const d = down ? x - l - shift[y - t] : y - t - shift[x - l];     // how far after the middle of the gutter
          if (d >= 0) { two++; if (d > far2) far2 = d; } else { one++; if (-d > far1) far1 = -d; }
        }
      const less = min(one, two);
      if (less > 0 && (less >= p.n * 0.2 || less >= page * 0.004)) { (p.n >= page * 0.004 ? cut : thin).push(k); continue; }
      if (less > 0 && (one < two ? far1 : far2) > max(6, whole(g.size * 0.02))) { thin.push(k); continue; }     // a hairline along the edges
      if (k < g.line.length) {
        const u = g.line[k];
        where[u] |= two > one ? 2 : 1;
        if (where[u] === 3) return false;
      }
      (two > one ? b : a).ids.push(k);
    }
    if (cut.length) {
      if (q.free || cut.length > 1) return false;
      // what lies over the gutter must be a balloon or a figure: right beside it the two drawings go on along the gutter
      const limit = (q.to - q.from) + whole(g.size * 0.022), beside = max(8, whole(g.size * 0.018)), over = cut[0];
      const one = new Uint8Array(len), two = new Uint8Array(len);
      const number = (i, c) => { const p = spot(g, s, down, q.slope, i, c); return p < 0 ? -1 : g.id[p]; };
      let last = -1;
      edgeShare(g, s, solid, down, q.slope, q.from - 1, -1, q.to - q.from, one);
      edgeShare(g, s, solid, down, q.slope, q.to, 1, q.to - q.from, two);
      for (let i = 0; i <= len; i++) {
        const busy = i < len && number(i, middle) === over;
        if (busy === (last >= 0)) continue;
        let seen = 0, good = 0;
        for (let f = busy ? i - 1 : i, m = 0; m < beside && f >= 0 && f < len; m++, f += busy ? -1 : 1) {
          if (number(f, middle) === over) break;                // the next thing over the gutter
          seen++;
          if (one[f] || two[f]) good++;
          let up = 0, dn = 0;
          while (up <= limit && number(f, middle - up) === 0) up++;
          while (dn <= limit && number(f, middle + dn) === 0) dn++;
          if (up > limit && dn > limit) return false;
        }
        if (seen >= 6 && good < seen * 0.6) return false;
        if (lineAcross(g, s, q, busy ? i : i - 1)) return false;
        if (busy) last = i;
        else { g.crossed.push([spot(g, s, down, q.slope, last, middle), spot(g, s, down, q.slope, i - 1, middle)]); last = -1; }
      }
    }
    if (q.free && thin.length) return false;
    for (const k of cut.concat(thin)) {
      const n = g.pieces.length, p = g.pieces[k], p1 = newPiece(g.w, g.h), p2 = newPiece(g.w, g.h);
      for (let y = p.t; y < p.b; y++)
        for (let x = p.l; x < p.r; x++) {
          const i = y * w + x;
          if (g.id[i] !== k) continue;
          const far = (down ? x - l - shift[y - t] : y - t - shift[x - l]) >= 0, o = far ? p2 : p1;
          if (far) g.id[i] = n;
          o.l = min(o.l, x); o.t = min(o.t, y); o.r = max(o.r, x + 1); o.b = max(o.b, y + 1); o.n++;
        }
      g.pieces[k] = p1;
      g.pieces.push(p2);
      a.ids.push(k);
      b.ids.push(n);
    }
    bounds(g, a);
    bounds(g, b);
    return true;
  }

  // -------------------------------------------------------------- 3. framed panels
  /** The straight line on which most of the points lie: position = a + b * place. v[i]: position at place from + i, -1 = nothing there. */
  function straight(v, a, b, from) {
    const best = {a: 0, b: 0, hit: 0}, n = b - a;
    if (n < 8) return best;
    const K = 20, near = 1.6 + n * 0.005, step = Math.floor(n / 160) + 1, at = [];
    let ba = 0, bb = 0, most = 0;
    for (let k = 0; k < K; k++) at.push(a + whole((n - 1) * (0.04 + 0.92 * k / (K - 1))));
    for (let i = 0; i < K; i++)
      for (let j = i + 5; j < K; j++) {
        const p = at[i], q = at[j];
        if (v[p] < 0 || v[q] < 0 || q <= p) continue;
        const m = (v[q] - v[p]) / (q - p), o = v[p] - m * p;
        if (abs(m) > 0.6) continue;
        let c = 0;
        for (let k = a; k < b; k += step) if (v[k] >= 0 && abs(v[k] - (o + m * k)) <= near) c++;
        if (c > most) { most = c; ba = o; bb = m; }
      }
    if (!most) return best;
    let m = 0, sx = 0, sy = 0, sxx = 0, sxy = 0, c = 0;         // the mean line of the points near it
    for (let k = a; k < b; k++) {
      if (v[k] < 0 || abs(v[k] - (ba + bb * k)) > near) continue;
      m++; sx += k; sy += v[k]; sxx += k * k; sxy += k * v[k];
    }
    const q = m * sxx - sx * sx;
    if (m >= 4 && q > 1e-9) { bb = (m * sxy - sx * sy) / q; ba = (sy - bb * sx) / m; }
    for (let k = a; k < b; k++) if (v[k] >= 0 && abs(v[k] - (ba + bb * k)) <= near) c++;
    best.b = bb; best.a = ba - bb * from; best.hit = c / n;
    return best;
  }
  const along = (s, at) => s.a + s.b * at;

  /** The four sides of a piece: left, top, right, bottom. */
  function findSides(g, k) {
    const p = g.pieces[k], bw = p.r - p.l, bh = p.b - p.t, id = g.id;
    const L = new Int32Array(bh).fill(-1), R = new Int32Array(bh).fill(-1), T = new Int32Array(bw).fill(-1), B = new Int32Array(bw).fill(-1);
    for (let y = p.t; y < p.b; y++)
      for (let x = p.l; x < p.r; x++)
        if (id[y * g.w + x] === k) {
          const i = y - p.t, j = x - p.l;
          if (L[i] < 0) L[i] = x;
          R[i] = x + 1;
          if (T[j] < 0) T[j] = y;
          B[j] = y + 1;
        }
    let side = [straight(L, 0, bh, p.t), straight(T, 0, bw, p.l), straight(R, 0, bh, p.t), straight(B, 0, bw, p.l)];
    // once more between the corners only: a balloon that sticks out makes the box longer than the side
    for (let turn = 0; turn < 2; turn++) {
      const cx = [], cy = [];
      for (let i = 0; i < 4; i++) {                             // corners: left top, right top, right bottom, left bottom
        const v = side[i === 0 || i === 3 ? 0 : 2], h = side[i < 2 ? 1 : 3];
        cx.push((v.a + v.b * h.a) / (1 - v.b * h.b));
        cy.push(h.a + h.b * cx[i]);
      }
      const z = [straight(L, max(0, whole(cy[0]) - p.t), min(bh, whole(cy[3]) - p.t), p.t), straight(T, max(0, whole(cx[0]) - p.l), min(bw, whole(cx[1]) - p.l), p.l),
        straight(R, max(0, whole(cy[1]) - p.t), min(bh, whole(cy[2]) - p.t), p.t), straight(B, max(0, whole(cx[3]) - p.l), min(bw, whole(cx[2]) - p.l), p.l)];
      if (z.some(s => s.hit === 0)) break;
      side = z;
    }
    return side;
  }
  /** The sides of the piece when it has four straight ones and is filled, else null. */
  function panelSides(g, k) {
    const p = g.pieces[k], w = g.w;
    if (!bigPiece(g, p)) return null;
    const side = findSides(g, k);
    let low = 1, sum = 0, n = 0, out = 0, size = 0;
    for (const z of side) { low = min(low, z.hit); sum += z.hit; }
    if (low < 0.6 || sum < 3.4) return null;
    for (let y = p.t; y < p.b; y++) {
      const x0 = along(side[0], y + 0.5), x1 = along(side[2], y + 0.5);
      for (let x = p.l; x < p.r; x++) {
        const inside = x + 0.5 >= x0 && x + 0.5 <= x1 && y + 0.5 >= along(side[1], x + 0.5) && y + 0.5 <= along(side[3], x + 0.5), mine = g.id[y * w + x] === k;
        if (inside) { size++; if (mine) n++; } else if (mine) out++;
      }
    }
    // when the frame is there all around, it does not matter that the inside has the colour of the paper
    return size >= g.w * g.h * 0.01 && (n >= size * 0.9 || low >= 0.9) && out <= size * 0.2 ? side : null;
  }
  const SLOPES = [0.008, -0.008, 0.016, -0.016, 0.026, -0.026, 0.04, -0.04, 0.055, -0.055, 0.075, -0.075, 0.1, -0.1,
    0.13, -0.13, 0.17, -0.17, 0.21, -0.21, 0.26, -0.26, 0.31, -0.31, 0.37, -0.37];

  function cutUp(g, s, tol, depth, out) {
    if (depth < 12 && (s.r - s.l) * (s.b - s.t) - s.n > g.size * 0.5) {
      const w = g.w, mine = new Uint8Array(g.pieces.length), solid = new Uint8Array(g.pieces.length), freeAt = new Ints();
      for (const k of s.ids) { mine[k] = 1; solid[k] = bigPiece(g, g.pieces[k]) ? 1 : 0; }
      for (let y = s.t; y < s.b; y++) for (let x = s.l; x < s.r; x++) if (!mine[g.id[y * w + x]]) freeAt.add(y * w + x);
      for (let turn = 0; turn < 3; turn++) {                    // rows, columns, slanted ones
        const c = [];
        if (turn < 2) findGutters(g, s, freeAt, 1, solid, tol, turn === 1, 0, c);
        else {
          const some = [new Ints(), new Ints()], own = [[], []];
          for (let i = 0; i < freeAt.n; i++) {
            const q = freeAt.v[i], x = q % w, y = (q - x) / w;
            if ((x - s.l) % 3 === 0) some[0].add(q);
            if ((y - s.t) % 3 === 0) some[1].add(q);
          }
          // the slopes of the sides of the drawings; if they lead to nothing, all the usual ones
          for (const k of s.ids) {
            if (!solid[k] || own[0].length + own[1].length >= 24) continue;
            const side = findSides(g, k);
            for (let i = 0; i < 4; i++) {
              const v = own[1 - i % 2], b = side[i].b;
              if (side[i].hit >= 0.6 && abs(b) >= 0.002 && !v.some(z => abs(z - b) < 0.002)) v.push(b);
            }
          }
          for (let d = 0; d < 2; d++) for (const v of own[d]) findGutters(g, s, some[d], 3, solid, tol, d === 1, v, c);
          if (!c.length) for (const v of SLOPES) for (let d = 0; d < 2; d++) findGutters(g, s, some[d], 3, solid, tol, d === 1, v, c);
        }
        c.sort((x, y) => y.score - x.score);
        for (let i = 0; i < c.length && i < 6; i++) {
          const q = c[i], keep = q.free ? null : g.pieces.slice(), keepId = q.free ? null : g.id.slice(), marks = g.crossed.length, count = g.pieces.length;
          const a = newPart(), b = newPart();
          if (divide(g, s, solid, q, a, b) && a.ids.length && b.ids.length && bigEnough(g, a) && bigEnough(g, b)) {
            cutUp(g, a, tol, depth + 1, out);
            cutUp(g, b, tol, depth + 1, out);
            return;
          }
          if (!q.free && g.pieces.length !== count) { g.pieces = keep; g.id = keepId; }
          g.crossed.length = marks;
        }
      }
    }
    out.push(s);
  }
  function members(g, s) {
    const v = new Uint8Array(g.pieces.length);
    for (const k of s.ids) v[k] = 1;
    return v;
  }
  /** A rest of a gutter inside a part: something wide lies over it, so these are two panels that could not be divided for certain. */
  function hiddenGutter(g, s) {
    const has = members(g, s), w = g.w, id = g.id, least = whole(g.size * 0.04), start = max(4, whole(g.size * 0.008)) + 1;
    for (let dir = 0; dir < 2; dir++) {
      const down = dir === 1, len = down ? s.b - s.t : s.r - s.l, across = down ? s.r - s.l : s.b - s.t;
      if (across < least * 2 || len < least) continue;
      const mine = new Int32Array(across), wide = whole((down ? g.w : g.h) * 0.05);
      for (let y = s.t; y < s.b; y++) for (let x = s.l; x < s.r; x++) if (has[id[y * w + x]]) mine[down ? x - s.l : y - s.t]++;
      for (let c = least; c < across - least; c++) {            // a valley: at most as wide as a gutter, clearly emptier than both of its sides
        let before = 0, after = 0;
        for (let k = 1; k <= start + wide && k <= c; k++) before = max(before, mine[c - k]);
        for (let k = 1; k <= start + wide && c + k < across; k++) after = max(after, mine[c + k]);
        const full = min(before, after), depth = full - mine[c];
        if (full < len * 0.8 || depth < len * 0.18) continue;
        let up = 0, dn = 0, a0 = c, b0 = c, a1 = c, b1 = c;     // it begins at a side of the part, there is no frame before it
        while (up < len && !has[id[down ? (s.t + up) * w + s.l + c : (s.t + c) * w + s.l + up]]) up++;
        while (dn < len && !has[id[down ? (s.b - 1 - dn) * w + s.l + c : (s.t + c) * w + s.r - 1 - dn]]) dn++;
        if (max(up, dn) < len * 0.08) continue;
        while (a0 > 0 && mine[a0 - 1] <= full - depth * 0.75) a0--;         // the edges of a gutter are straight
        while (b0 < across - 1 && mine[b0 + 1] <= full - depth * 0.75) b0++;
        while (a1 > 0 && mine[a1 - 1] <= full - depth * 0.25) a1--;
        while (b1 < across - 1 && mine[b1 + 1] <= full - depth * 0.25) b1++;
        if ((b1 - a1) - (b0 - a0) <= 4 + len * 0.016) return true;
      }
    }
    return false;
  }

  // -------------------------------------------------------------- 4. order
  /** Rows (or columns) of parts, in reading order. */
  function groups(parts, rows, rtl) {
    const v = parts.slice().sort((a, b) => rows ? a.y0 - b.y0 : rtl ? b.x1 - a.x1 : a.x0 - b.x0), out = [];
    let edge = 0;
    for (const b of v) {
      const from = rows ? b.y0 : rtl ? -b.x1 : b.x0, to = rows ? b.y1 : rtl ? -b.x0 : b.x1;
      if (!out.length || from >= edge) { out.push([]); edge = to; }
      out[out.length - 1].push(b);
      edge = max(edge, to);
    }
    return out;
  }
  function order(v, rtl, middle, out) {
    if (v.length <= 1) { out.push(...v); return true; }
    if (middle > 0) {                                           // two pages side by side
      const left = v.filter(p => p.x0 + p.x1 < 2 * middle), right = v.filter(p => p.x0 + p.x1 >= 2 * middle), across = v.some(p => p.x0 < middle && p.x1 > middle);
      if (!across && left.length && right.length) {
        // When all rows go on over the middle in the same height, it may be a single wide page: then the gap in the middle is like
        // the others. Two pages with the same rows have a much wider one. In between it is not certain.
        const rows = groups(v, true, rtl);
        let same = rows.length > 1, gap = 1e9, one = false;
        for (const r of rows) {
          let x = null, y = null;                               // the two at the middle
          for (const p of r) {
            if (p.x0 + p.x1 < 2 * middle) { if (!x || p.r > x.r) x = p; } else if (!y || p.l < y.l) y = p;
          }
          if (!x || !y) { same = false; continue; }
          gap = min(gap, y.l - x.r);
          if (abs(x.t - y.t) > middle * 0.025 || abs(x.b - y.b) > middle * 0.025) same = false;
        }
        if (same) {
          const gaps = [];
          for (const a of v)
            for (const b of v) {
              const over = a.x0 + a.x1 < 2 * middle && b.x0 + b.x1 >= 2 * middle;
              if (b.l > a.x1 && b.l - a.r < middle * 0.1 && !over && min(a.y1, b.y1) > max(a.y0, b.y0)) gaps.push(b.l - a.r);
              if (b.t > a.y1 && b.t - a.b < middle * 0.1 && min(a.x1, b.x1) > max(a.x0, b.x0)) gaps.push(b.t - a.b);
            }
          gaps.sort((a, b) => a - b);
          const usual = gaps.length ? max(2, gaps[gaps.length >> 1]) : 0;
          one = gap <= usual * 1.3 + 1;
          if (!one && gap < usual * 2) return false;
        }
        if (!one) return order(rtl ? right : left, rtl, 0, out) && order(rtl ? left : right, rtl, 0, out);
      }
    }
    let c = groups(v, true, rtl);
    if (rtl && v.length === 8 && c.length === 4) {
      // manga in strips of four: two columns of four panels of the same size are read column by column
      const z = v.map(p => p.y1 - p.y0), least = min(...z), most = max(...z);
      if (c.every(r => r.length === 2 && abs(r[0].x1 - r[0].x0 - r[1].x1 + r[1].x0) < least * 0.1) && most < least * 1.08) {
        for (let side = 0; side < 2; side++) for (const r of c) out.push(r[0].x0 > r[1].x0 ? r[side] : r[1 - side]);
        return true;
      }
    }
    if (c.length < 2) {
      c = groups(v, false, rtl);
      if (c.length < 2) return false;
      // beside a high panel the others are read row by row, not column by column
      for (let i = 0; i + 1 < c.length;) {
        const both = c[i].concat(c[i + 1]);
        if (both.length < v.length && c[i].length > 1 && c[i + 1].length > 1 && groups(both, true, rtl).length > 1) c.splice(i, 2, both);
        else i++;
      }
    }
    for (const x of c) if (!order(x, rtl, 0, out)) return false;
    return true;
  }

  // -------------------------------------------------------------- all together
  /** The same colour all over? */
  function blank(g, s) {
    const has = members(g, s), w = g.w, c = newColour(0, 0, 0);
    let r = 0, gr = 0, b = 0, n = 0, near = 0;
    for (let turn = 0; turn < 2; turn++) {
      if (turn) { c.r = whole(r / n); c.g = whole(gr / n); c.b = whole(b / n); }
      for (let y = s.t; y < s.b; y++)
        for (let x = s.l; x < s.r; x++) {
          if (!has[g.id[y * w + x]]) continue;
          const p = g.px[y * w + x];
          if (!turn) { r += p >> 16; gr += (p >> 8) & 255; b += p & 255; n++; } else if (distance(p, c) <= 20) near++;
        }
    }
    return near >= n * 0.9;
  }
  /** A drawing that has nearly the gutter colour (or a part of one) would be lost: is there any between the parts? */
  function lostDrawing(g, all) {
    const S = 8, w = g.w, limit = min(g.colour.spread + 5, g.colour.tol);
    let blocks = 0, lost = 0;
    for (let y = all.t; y + S <= all.b; y += S)
      for (let x = all.l; x + S <= all.r; x += S) {
        blocks++;
        let n = 0;
        for (let yy = y; yy < y + S; yy++)
          for (let i = yy * w + x, e = i + S; i < e; i++) {
            if (g.id[i]) { yy = y + S; n = 0; break; }
            if (g.diff[i] > limit) n++;
          }
        if (n >= S * S / 2) lost++;
      }
    return lost > blocks * 0.008;
  }
  /** The white balloon that lies over a gutter between two places: its box, or null. A balloon is never cut in two. */
  function findBalloon(g, end1, end2) {
    const w = g.w, h = g.h, x1 = end1 % w, y1 = (end1 - x1) / w, x2 = end2 % w, y2 = (end2 - x2) / w, len = max(abs(x2 - x1), abs(y2 - y1)) + 1, st = [];
    let r = 0, gr = 0, b = 0;
    for (let i = 0; i < len; i++) {
      const x = x1 + whole((x2 - x1) * i / len), y = y1 + whole((y2 - y1) * i / len), p = g.px[y * w + x];
      if (min(p >> 16, (p >> 8) & 255, p & 255) < 205) continue;
      r += p >> 16; gr += (p >> 8) & 255; b += p & 255;
      st.push(y * w + x);
    }
    const bright = st.length;
    if (bright < 3 || bright < len * 0.3) return null;
    const c = newColour(whole(r / bright), whole(gr / bright), whole(b / bright)), dx = whole(w * 0.32), dy = whole(h * 0.2);
    const l = max(0, min(x1, x2) - dx), t = max(0, min(y1, y2) - dy), R = min(w, max(x1, x2) + dx + 1), B = min(h, max(y1, y2) + dy + 1);
    const seen = new Uint8Array((R - l) * (B - t));
    let n = 0, bl = w, bt = h, br = 0, bb = 0;
    for (const q of st) { const x = q % w; seen[((q - x) / w - t) * (R - l) + x - l] = 1; }
    while (st.length) {
      const q = st.pop(), x = q % w, y = (q - x) / w;
      n++;
      bl = min(bl, x); bt = min(bt, y); br = max(br, x + 1); bb = max(bb, y + 1);
      if ((x === l && l > 0) || (y === t && t > 0) || (x === R - 1 && R < w) || (y === B - 1 && B < h)) return null;      // a light drawing, not a balloon
      for (let d = 0; d < 4; d++) {
        const xx = x + (d === 0 ? 1 : d === 1 ? -1 : 0), yy = y + (d === 2 ? 1 : d === 3 ? -1 : 0);
        if (xx < l || yy < t || xx >= R || yy >= B) continue;
        const z = (yy - t) * (R - l) + xx - l, at = yy * w + xx;
        if (seen[z] || g.id[at] === 0 || distance(g.px[at], c) > 30) continue;
        seen[z] = 1;
        st.push(at);
      }
    }
    const size = (br - bl) * (bb - bt), page = w * h, line = max(1, whole(g.size * 0.004));      // line: its outline
    if (!(size >= page * 0.0012 && size <= page * 0.08 && n >= size * 0.45)) return null;
    return [max(0, bl - line), max(0, bt - line), min(w, br + line), min(h, bb + line)];
  }
  const box = s => (s.r - s.l) * (s.b - s.t);

  /** The panels with one gutter colour; null = not certain. */
  function attempt(g, tol, thin, rtl) {
    const w = g.w, h = g.h, page = w * h;
    splitPage(g, tol, thin);
    g.crossed = [];
    const P = g.pieces;
    // the drawn area; one line of small print above or below it (page number, address) does not count
    let top = h, bottom = 0, up0 = h, up1 = 0, low0 = h, low1 = 0;
    for (const p of P) if (p.n >= page * 0.005) { top = min(top, p.t); bottom = max(bottom, p.b); }
    for (let i = 1; i < P.length; i++) {
      const p = P[i];
      if (p.b <= top) { up0 = min(up0, p.t); up1 = max(up1, p.b); }
      if (p.t >= bottom) { low0 = min(low0, p.t); low1 = max(low1, p.b); }
    }
    const all = newPart(), small = max(6, h * 0.024), parts = [];
    for (let i = 1; i < P.length; i++) if (!((P[i].b <= top && up1 - up0 <= small) || (P[i].t >= bottom && low1 - low0 <= small))) all.ids.push(i);
    if (!all.ids.length) return null;                           // empty page
    findLines(g);
    bounds(g, all);
    cutUp(g, all, tol, 0, parts);
    if (parts.length < 2) return null;                          // no certain gutter
    for (let i = 0; i < parts.length;) {                        // the empty margin of the page is not a panel
      const s = parts[i];
      const strip = ((s.l === 0 || s.r === w) && s.r - s.l <= w * 0.14 && s.b - s.t >= h * 0.9) || ((s.t === 0 || s.b === h) && s.b - s.t <= h * 0.14 && s.r - s.l >= w * 0.9);
      if (strip && blank(g, s)) parts.splice(i, 1); else i++;
    }
    for (let i = 0; i < parts.length; i++)                      // parts whose boxes lie on each other (two triangles in a rectangle) are shown together
      for (let j = i + 1; j < parts.length; j++) {
        const s = parts[i], o = parts[j], x = min(s.r, o.r) - max(s.l, o.l), y = min(s.b, o.b) - max(s.t, o.t);
        if (x <= 0 || y <= 0 || x * y <= 0.5 * min(box(s), box(o))) continue;
        s.ids = s.ids.concat(o.ids);
        bounds(g, s);
        parts.splice(j, 1);
        i = 0; j = 0;
      }
    if (parts.length < 2) return null;                          // only the margin was cut off
    let framed = 0, total = 0, text = 0, frames = 0;
    for (const s of parts) {
      let k = s.ids[0], letters = 0, drawings = 0;
      for (const q of s.ids) { if (g.pieces[q].n > g.pieces[k].n) k = q; if (g.pieces[q].n < page * 0.0006) letters++; }
      const area = box(s), main = g.pieces[k], side = box(main) >= area * 0.7 ? panelSides(g, k) : null;
      s.framed = !!side;
      for (const q of s.ids) {
        const o = g.pieces[q];
        if (o.n < page * 0.012) continue;
        // a small picture that lies on a framed panel belongs to it
        const x = min(o.r, main.r) - max(o.l, main.l), y = min(o.b, main.b) - max(o.t, main.t);
        if (q !== k && s.framed && x > 0 && y > 0 && x * y >= box(o) * 0.85) continue;
        drawings++;
      }
      s.single = drawings < 2 && !hiddenGutter(g, s);
      total += area;
      if (s.framed) { framed += area; if (area >= page * 0.03) frames++; }      // (a big title can look like a small panel)
      else if (letters > 40 && main.n < area * 0.15) text += area;
      if (area > page * 0.8) return null;                       // one of them is nearly the whole page
      s.x0 = s.l; s.y0 = s.t; s.x1 = s.r; s.y1 = s.b;
      if (side) {
        const cx = (s.l + s.r) / 2, cy = (s.t + s.b) / 2, pad = max(1, g.size * 0.004);
        s.x0 = along(side[0], cy); s.x1 = along(side[2], cy); s.y0 = along(side[1], cx); s.y1 = along(side[3], cx);
        let slant = 0, l = 1e9, t = 1e9, r = -1e9, b = -1e9;    // a slanted panel: its four corners, if nothing sticks out of it
        for (const z of side) slant = max(slant, abs(z.b));
        if (slant > 0.03) {
          side[0].a -= pad; side[1].a -= pad; side[2].a += pad; side[3].a += pad;
          s.outline = [];
          for (let i = 0; i < 4; i++) {
            const z = side[i === 0 || i === 3 ? 0 : 2], q = side[i < 2 ? 1 : 3], x = (z.a + z.b * q.a) / (1 - z.b * q.b), y = q.a + q.b * x;
            l = min(l, x); r = max(r, x); t = min(t, y); b = max(b, y);
            s.outline.push(x, y);
          }
          const more = pad + g.size * 0.008;
          if (l > s.l + more || t > s.t + more || r < s.r - more || b < s.b - more) s.outline = null;
        }
      }
      const mx = (s.x1 - s.x0) * 0.1, my = (s.y1 - s.y0) * 0.1;
      s.x0 += mx; s.x1 -= mx; s.y0 += my; s.y1 -= my;
    }
    if (frames < 2 || framed < total * 0.4) return null;        // too few real panels
    if (total < page * 0.3 || text > page * 0.1) return null;   // too little of the page; mostly writing
    if (lostDrawing(g, all)) return null;                       // a pale drawing would be lost
    // A part that is not surely a single panel does no harm in a row of its own, but beside others that are not as high the order would
    // not be certain. And it should not be a big part of the page.
    let unsure = 0;
    for (const s of parts) {
      if (s.single && s.framed) continue;
      const area = box(s);
      if (!s.single) unsure += area;
      if (!s.single && area > total * 0.42) return null;        // a big part that may be several panels
      for (const o of parts) {
        const both = min(s.y1, o.y1) - max(s.y0, o.y0);
        if (o === s || both <= 0 || (o.x0 < s.x1 && o.x1 > s.x0)) continue;
        if (both < (s.y1 - s.y0) * 0.8) return null;            // what comes after what?
      }
    }
    if (unsure > total * 0.5) return null;                      // too many such parts
    const seq = [];
    if (!order(parts, rtl, w > h * 1.15 && w < h * 1.65 ? w / 2 : 0, seq)) return null;         // the order is not clear
    for (const e of g.crossed) {
      const o = findBalloon(g, e[0], e[1]);
      if (!o) continue;
      let best = null, most = 0;
      for (const p of seq) {
        const x = min(p.r, o[2]) - max(p.l, o[0]), y = min(p.b, o[3]) - max(p.t, o[1]);
        if (x > 0 && y > 0 && x * y > most) { most = x * y; best = p; }
      }
      if (!best || most >= (o[2] - o[0]) * (o[3] - o[1]) * 0.98) continue;
      if (max(best.l - o[0], o[2] - best.r) > w * 0.15 || max(best.t - o[1], o[3] - best.b) > h * 0.1) continue;
      best.l = min(best.l, o[0]); best.t = min(best.t, o[1]); best.r = max(best.r, o[2]); best.b = max(best.b, o[3]);
      best.outline = null;
    }
    const pad = 0.006;
    return seq.map(p => [max(0, p.l / w - pad), max(0, p.t / h - pad), min(1, p.r / w + pad), min(1, p.b / h + pad)]
      .concat((p.outline || []).map((v, i) => min(1, max(0, v / (i % 2 ? h : w))))));
  }
  function crop(px, w, l, t, W, H) {
    const out = new Int32Array(W * H);
    for (let y = 0; y < H; y++) out.set(px.subarray((t + y) * w + l, (t + y) * w + l + W), y * W);
    return out;
  }
  /** Is it two pages side by side? Then where the fold is, else -1. */
  function findFold(g, paper) {
    const w = g.w, h = g.h, px = g.px, from = whole(w * 0.4), to = whole(w * 0.6), like = new Uint8Array(w), c = newColour(0, 0, 0);
    let best = -1, darkest = 1e9, wide = 0;
    for (let x = from; x <= to; x++) {
      let r = 0, gr = 0, b = 0, off = 0;
      for (let y = 0; y < h; y++) { const p = px[y * w + x]; r += p >> 16; gr += (p >> 8) & 255; b += p & 255; }
      c.r = whole(r / h); c.g = whole(gr / h); c.b = whole(b / h);
      for (let y = 0; y < h; y++) if (distance(px[y * w + x], c) > 24) off++;
      if (off > h * 0.03) continue;
      const d = max(abs(c.r - paper.r), abs(c.g - paper.g), abs(c.b - paper.b)), sum = c.r + c.g + c.b;
      like[x] = d <= 20 ? 1 : 0;
      if (d > 28 && x >= w * 0.46 && x <= w * 0.54 && sum < paper.r + paper.g + paper.b && sum < darkest) { darkest = sum; best = x; }
    }
    if (best > 0) return best;                                  // the shadow
    for (let x = from; x <= to; x++) {
      if (!like[x]) continue;
      let e = x;
      while (e <= to && like[e]) e++;
      if (e - x > wide && x < w * 0.52 && e > w * 0.48) { wide = e - x; best = (x + e) >> 1; }
      x = e;
    }
    return wide >= w * 0.02 ? best : -1;
  }
  /** what: 0 = a page, 1 = one half of a double page, 2 = a page in a page. */
  function find(px, w, h, rtl, what) {
    if (w < 40 || h < 40) return [];
    const g = {w, h, px, size: Math.sqrt(w * h * (w > h * 1.15 ? 0.79 : 1.5)), colour: null, diff: null, id: null, pieces: null, line: null, strip: new Ints(), behind: new Ints(), crossed: []};
    const c = colours(g, what === 2);
    if (what === 0 && w > h * 1.15 && w < h * 1.65 && c.length && c[0].paper) {
      const x = findFold(g, c[0]);
      if (x > 0) {
        const a = find(crop(px, w, 0, 0, x, h), x, h, rtl, 1), b = find(crop(px, w, x, 0, w - x, h), w - x, h, rtl, 1);
        if (!a.length && !b.length) return [];
        if (!a.length) a.push([0, 0, 1, 1]);
        if (!b.length) b.push([0, 0, 1, 1]);
        for (const p of a) for (let i = 0; i < p.length; i += 2) p[i] = p[i] * x / w;
        for (const p of b) for (let i = 0; i < p.length; i += 2) p[i] = (x + p[i] * (w - x)) / w;
        return rtl ? b.concat(a) : a.concat(b);
      }
    }
    findEdges(g);
    const diff = g.diff = new Uint8Array(w * h);
    let l = 0, t = 0, r = 0, b = 0;                             // a single big frame on the page
    for (let turn = 0; turn < 3; turn++)                        // the usual gutters; uneven paper; hair-thin gutters
      for (let k = 0; k < c.length; k++) {
        const z = c[k];
        if (turn > 0 && (z.plain || what === 2)) continue;
        g.colour = z;
        for (let i = 0; i < diff.length; i++) diff[i] = distance(px[i], z);
        for (let i = 0; i < g.strip.n; i++) diff[g.strip.v[i]] = 0;
        const p = attempt(g, z.tol + (turn === 1 ? 10 : turn === 2 ? 4 : 0), turn === 2 ? 1 : what === 2 ? max(3, whole(g.size * 0.005)) : 2, rtl);
        if (p) return p;
        if (turn > 0 || k > 0 || what === 2) continue;
        for (const o of g.pieces) if (o.n >= w * h * 0.5 && o.n >= box(o) * 0.97) { l = o.l; t = o.t; r = o.r; b = o.b; }
      }
    if (!(r - l >= 40 && b - t >= 40 && (r - l < w || b - t < h))) return [];
    // a page in a page: dark gutters on a sheet with a light margin, or the other way round
    const cut = max(2, whole(g.size * 0.006)), W = r - l - 2 * cut, H = b - t - 2 * cut, out = find(crop(px, w, l + cut, t + cut, W, H), W, H, rtl, 2);
    for (const p of out) for (let i = 0; i < p.length; i += 2) { p[i] = (p[i] * W + l + cut) / w; p[i + 1] = (p[i + 1] * H + t + cut) / h; }
    return out;
  }
  function detect(rgba, w, h, rtl) {
    const px = new Int32Array(w * h);
    for (let i = 0, k = 0; i < px.length; i++, k += 4) px[i] = (rgba[k] << 16) | (rgba[k + 1] << 8) | rgba[k + 2];
    return find(px, w, h, rtl, 0);
  }
  return {scale, detect};
};

/* Part 2: opening comic files (ZIP and RAR by archives.js, 7z and TAR through WebAssembly libarchive, PDF), page pictures, crop and
   panel finders (ports of doc.cpp, image.cpp find_crop, panels.cpp), covers. */

// ---------------------------------------------------------------- file kinds
async function sniffKind(blob, name) {
  const b = new Uint8Array(await blob.slice(0, 512).arrayBuffer());
  const at = (i, s) => s.split('').every((c, k) => b[i + k] === c.charCodeAt(0));
  if (at(0, '%PDF')) return 'pdf';
  if (b[0] === 0x50 && b[1] === 0x4B) return extOf(name) === 'epub' ? 'epub' : 'zip';
  if (at(0, 'Rar!') || (b[0] === 0x37 && b[1] === 0x7A) || at(257, 'ustar') || (b[0] === 0x1F && b[1] === 0x8B) || (b[0] === 0xFD && at(1, '7zXZ')) || at(0, 'BZh')) return 'ar';
  if (at(60, 'BOOKMOBI') || at(60, 'TEXtREAd')) return 'mobi';
  if (imageExt(b) || at(0, 'BM') || (at(0, 'RIFF') && at(8, 'WEBP')) || (b[0] === 0x49 && b[1] === 0x49 && b[2] === 42 && b[3] === 0) || (b[0] === 0x4D && b[1] === 0x4D && b[2] === 0 && b[3] === 42) ||
    (at(4, 'ftyp') && /^(hei|hev|mif|avi|msf)/.test(String.fromCharCode(b[8], b[9], b[10], b[11])))) return 'image';
  const e = extOf(name);
  if (e === 'pdf') return 'pdf';
  if (e === 'epub') return 'epub';
  if (['cbz', 'zip'].includes(e)) return 'zip';
  if (['cbr', 'rar', 'cb7', '7z', 'cbt', 'tar', 'tgz', 'tbz', 'tbz2', 'txz', 'tlz', 'gz', 'xz', 'bz2', 'lzma'].includes(e)) return 'ar';
  if (['mobi', 'azw', 'azw3', 'prc', 'pdb'].includes(e)) return 'mobi';
  if (IMG_RE.test(name)) return 'image';
  return '';
}
const imageExt = b => (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF ? 'jpg' : b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47 ? 'png' : b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38 ? 'gif' : '');
const FORMAT_NAMES = {cbz: 'CBZ', zip: 'ZIP', cbr: 'CBR', rar: 'RAR', cb7: 'CB7', '7z': '7Z', cbt: 'CBT', tar: 'TAR', pdf: 'PDF', epub: 'EPUB', mobi: 'MOBI/AZW', azw: 'MOBI/AZW', azw3: 'MOBI/AZW', prc: 'MOBI/AZW',
  pdb: 'MOBI/AZW', tgz: 'TAR', tbz: 'TAR', tbz2: 'TAR', txz: 'TAR', tlz: 'TAR'};
const formatName = c => {
  let e = extOf(c.path);
  if (['gz', 'xz', 'bz2', 'lzma'].includes(e)) e = extOf(strip(c.path)) || 'tar';   // "x.cbt.gz" is a CBT
  return FORMAT_NAMES[e] || (c.kind === 'ar' ? 'TAR' : (c.kind || '').toUpperCase());
};
const imgMime = n => MIME[extOf(n)] || 'image/jpeg';
const pageNames = names => names.filter(n => {
  const base = n.split('/').pop();
  return IMG_RE.test(n) && base[0] !== '.' && !n.includes('__MACOSX');
}).sort(natCmp);

/** The pictures of a Kindle book (MOBI / AZW / AZW3 without DRM): [{o: offset, l: length, ext}] (port of archive.cpp MobiSource). */
async function mobiPages(blob) {
  const len = blob.size;
  const rd = async (o, n) => new Uint8Array(await blob.slice(o, o + n).arrayBuffer());
  const be16 = (u, i) => (u[i] << 8) | u[i + 1];
  const be32 = (u, i) => ((u[i] << 24) | (u[i + 1] << 16) | (u[i + 2] << 8) | u[i + 3]) >>> 0;
  const ascii = (u, i, n) => String.fromCharCode.apply(null, u.subarray(i, i + n));
  if (len < 78) fail(422, 'Üres Kindle fájl');
  const n = be16(await rd(0, 78), 76);
  if (n < 2) fail(422, 'Üres Kindle fájl');
  const list = await rd(78, n * 8);
  if (list.length < n * 8) fail(422, 'Sérült Kindle fájl');
  const off = [];
  for (let i = 0; i < n; i++) off.push(be32(list, i * 8));
  off.push(len);
  for (let i = 0; i < n; i++) if (off[i] > len || (i > 0 && off[i] < off[i - 1])) fail(422, 'Sérült Kindle fájl');
  const r0len = Math.min(65536, off[1] - off[0]);
  const r0 = r0len > 0 ? await rd(off[0], r0len) : new Uint8Array(0);
  if (r0len >= 14 && be16(r0, 12) !== 0) fail(422, 'DRM-mel védett Kindle fájl – nem nyitható meg');
  let first = 1, thumb = -1;
  if (r0len >= 0x70 && ascii(r0, 16, 4) === 'MOBI') {
    const fi = be32(r0, 0x6C);
    if (fi > 0 && fi < n) first = fi;
    if (r0len >= 0x84 && (be32(r0, 0x80) & 0x40) !== 0) {
      const p = 16 + be32(r0, 20);
      if (p + 12 <= r0len && ascii(r0, p, 4) === 'EXTH') {
        const count = be32(r0, p + 8);
        let q = p + 12;
        for (let k = 0; k < count && q + 8 <= r0len; k++) {
          const type = be32(r0, q), rl = be32(r0, q + 4);
          if (rl < 8 || q + rl > r0len) break;
          if (type === 202 && rl >= 12) thumb = first + be32(r0, q + 8);
          q += rl;
        }
      }
    }
  }
  const pages = [];
  for (let i = first; i < n; i++) {
    const o = off[i], l = off[i + 1] - o;
    if (l < 8 || i === thumb) continue;
    const ext = imageExt(await rd(o, 8));
    if (ext) pages.push({o, l, ext});
  }
  if (!pages.length) fail(422, 'A Kindle fájlban nincsenek képek (szöveges könyv?)');
  return pages;
}

let LA = null;
function archiveLib() {
  if (!LA) {
    LA = import('./libarchive.js').then(m => { m.Archive.init({workerUrl: 'worker-bundle.js'}); return m.Archive; });
    LA.catch(() => { LA = null; });
  }
  return LA;
}

// ---------------------------------------------------------------- documents
/* The comic that is read is open, and the ones that were closed (or that a finger is on) are kept ready for a while: opening them again needs
   no reading of the file. */
const docs = []; // {id, doc, rest: it is not on the screen, at: since when}; the last used one is the first
const REST_MS = 600000, REST_BYTES = 12e6;
// memory limit (Settings): 0 = automatic (the usual sizes). With a limit the caches shrink and pictures with more pixels than
// about 12000 per MB (at most 12 million, the canvas limit of Safari) are made smaller before they go to the page.
const memMB = () => { const v = settingInt('memory_limit', 0); return v > 0 ? v : 0; };
const docCacheBytes = () => { const m = memMB(); return m ? Math.min(40e6, Math.max(16e6, m * 1e6 / 16)) : 40e6; };
const pageCacheBytes = () => { const m = memMB(); return m ? Math.min(60e6, Math.max(16e6, m * 1e6 / 16)) : 60e6; };
const maxDocs = () => { const m = memMB(); return !m ? 4 : m < 768 ? 1 : 2; };
const maxPixels = () => { const m = memMB(); return m ? Math.min(12e6, m * 12000) : 12e6; };
const openNow = () => docs.find(e => !e.rest) || null;
/** Can it still be read? iOS can let go of what a web app holds (files, pictures) while it is in the background. */
const alive = b => b.slice(0, 1).arrayBuffer().then(u => u.byteLength > 0, () => false);
class Doc {
  // read(n): the page as a Blob
  constructor(c, kind) { this.id = c.id; this.kind = kind; this.names = []; this.rot = new Uint8Array(0); this.raw = []; this.cache = new Map(); this.coming = new Map(); this.info = ''; this.read = null; this.whole = null; this.solid = null; this.slow = 0; this.index = null; }
  count() { return this.kind === 'pdf' ? 0 : this.names.length; }
  /** (Two that want the same page at the same time get it from one reading.) */
  async pageBlob(n) {
    if (n < 0 || n >= this.names.length) fail(404, 'Nincs ilyen oldal');
    const hit = this.cache.get(n);
    if (hit) { this.cache.delete(n); if (await alive(hit)) { this.cache.set(n, hit); return hit; } }
    let p = this.coming.get(n);
    if (!p) { p = this.fetchPage(n); this.coming.set(n, p); p.catch(() => {}).then(() => this.coming.delete(n)); }
    return p;
  }
  async fetchPage(n) {
    const name = this.names[n];
    const get = async () => { const x = await this.read(n); if (!(await alive(x))) throw new Error('lost'); return x; };
    let b;
    try { b = await get().catch(async e => { if (!this.again || !(await this.again())) throw e; return get(); }); } catch (e) { fail(500, 'A kép nem olvasható: ' + name); }
    b = new Blob([b], {type: imgMime(name)});
    this.cache.set(n, b);
    this.trim(docCacheBytes(), 3);
    return b;
  }
  trim(bytes, least) {
    let total = 0;
    this.cache.forEach(x => { total += x.size; });
    for (const k of this.cache.keys()) { if (total <= bytes || this.cache.size <= least) break; total -= this.cache.get(k).size; this.cache.delete(k); }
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
  close() {
    this.cache.clear(); this.read = null;
    const w = this.whole, s = this.solid;
    this.whole = this.solid = null;
    if (w) w.then(o => o.archive.close()).catch(() => {});
    if (s && !s.kept) s.close();
  }
}

const opening = new Map();                                      // id -> the comic that is being opened just now
/** The comic with this id. how: 'read' = it comes on the screen, 'once' = only for a moment (a cover), it does not take the place of another one. */
async function openDoc(id, how) {
  const i = docs.findIndex(e => e.id === id);
  if (i >= 0) {
    const e = docs[i];
    if (how !== 'once') { docs.splice(i, 1); docs.unshift(e); e.at = now(); if (how === 'read') onScreen(e); }
    return e.doc;
  }
  if (how === 'once') return buildDoc(id);
  let p = opening.get(id);
  if (!p) {
    p = buildDoc(id).then(d => {
      docs.unshift({id, doc: d, rest: true, at: now()});
      tidyDocs();
      return d;
    });
    opening.set(id, p);
    p.catch(() => {}).then(() => opening.delete(id));
  }
  const d = await p, e = docs.find(x => x.doc === d);
  if (e && how === 'read') onScreen(e);
  return d;
}
function onScreen(e) {
  if (!e.rest) return;
  e.rest = false;
  unpackOpen(byId(e.id), e.doc);
}
let restTimer = 0;
/** Closes the comics that have waited for too long, or that are too many. */
function tidyDocs() {
  const t = now();
  for (let i = docs.length - 1; i > 0 && docs.length > maxDocs(); i--) if (docs[i].rest || i >= 2) docs.splice(i, 1)[0].doc.close();
  for (let i = docs.length - 1; i >= 0; i--) if (docs[i].rest && t - docs[i].at > REST_MS) docs.splice(i, 1)[0].doc.close();
  clearTimeout(restTimer);
  if (docs.some(e => e.rest)) restTimer = setTimeout(tidyDocs, 60000);
}
/** The app is not on the screen: iOS ends what holds much memory. */
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  for (let i = docs.length - 1; i >= 0; i--) if (docs[i].rest) docs.splice(i, 1)[0].doc.close(); else docs[i].doc.trim(REST_BYTES, 3);
  if (!makerJobs.size) stopMakers();
});
/** The reader is closed: the comic stays ready, with only a few pages in the memory. */
function restDoc(id) {
  const e = docs.find(x => x.id === id);
  if (!e) return;
  if (memMB() && memMB() < 768 || e.doc.whole) { closeDoc(id); return; }        // (whole: all of its file is in the memory)
  e.rest = true; e.at = now();
  e.doc.trim(REST_BYTES, 2);
  keepIndex(e.doc);
  tidyDocs();
}
async function buildDoc(id) {
  const c = byId(id) || fail(404, 'A képregény nincs a könyvtárban'), busy = unpacking.get(id);
  if (busy && !busy.solid) await busy.ready.catch(() => {});    // (a 7z is being unpacked just now)
  let blob = null;
  const open = async () => { const [b, known] = await Promise.all([fileGet(id), kvGet('idx' + id).catch(() => null)]); blob = b || fail(410, 'A fájl nem található:\n' + c.path); return openBlob(c, blob, known); };
  const d = await open();
  c.slow = d.slow;
  // iOS can lose its hold on the file while the app is in the background: then the comic is opened again
  d.again = async () => {
    if (await alive(blob)) return false;                        // (the page itself is bad)
    const f = await open(), w = d.whole;
    if (w) w.then(o => o.archive.close()).catch(() => {});
    if (d.solid && !d.solid.kept) d.solid.close();
    d.read = f.read; d.whole = f.whole; d.solid = f.solid;
    return true;
  };
  return d;
}
/** A comic that is read: a solid RAR is unpacked to its end meanwhile, and from then on its pages come from the ZIP. */
function unpackOpen(c, d) {
  if (!d.solid || !byId(c.id)) return;
  const names = d.names, s = d.solid;
  keepUnpacked(c, s).then(async f => {
    const z = await openBlob(c, f), at = new Map(z.names.map((n, i) => [n, i]));
    if (d.solid !== s) return;
    d.read = async n => (at.has(names[n]) ? z.read(at.get(names[n])) : fail(500, 'rar'));
    d.info = z.info; d.solid = null;
    d.index = z.names.length === names.length && z.names.every((n, i) => n === names[i]) ? z.index : null;
    keepIndex(d);
  }).catch(() => {});
}

// ---- comics whose pages cannot be read alone (solid RAR, 7z): their unpacked form takes the place of the file, once
const unpacking = new Map();   // id -> {solid: where its pages can be read meanwhile, ready: the new file}
function keepUnpacked(c, solid, blob) {
  let u = unpacking.get(c.id);
  if (u) return u.ready;
  u = {solid, ready: null};
  if (solid) solid.kept = true;
  u.ready = (async () => {
    const z = solid ? solid.z : new ZipMaker();
    try {
      if (!solid) await wholeToZip(blob, z);
      const file = solid ? await solid.file(c.path, c.modified) : await z.file(c.path, c.modified);
      if (byId(c.id) !== c) fail(404, 'A képregény nincs a könyvtárban');                 // (removed meanwhile)
      try { await filePut(c.id, file); } catch (e) { c.slow = 2; saveSoon(); throw e; }       // (no room for it: the file stays as it is)
      waiting.delete(c.id); delete c.copying;                    // (the file that was picked does not have to be copied any more)
      await kvDel('idx' + c.id).catch(() => {});
      c.kind = 'zip'; c.slow = 0;
      await saveNow();
      return (await fileGet(c.id)) || fail(404, 'A képregény nincs a könyvtárban');       // (removed just now)
    } finally { if (solid) solid.close(); else z.done(); }
  })();
  unpacking.set(c.id, u);
  u.ready.catch(() => {}).then(() => unpacking.delete(c.id));
  return u.ready;
}
/** When nothing else is to be done, such comics of the library are unpacked one after the other. c.slow: 1 = to be done, 2 = not possible. */
let tidying = false;
const tidied = new Set();
async function tidy() {
  if (tidying) return;
  tidying = true;
  const wait = ms => new Promise(ok => setTimeout(ok, ms));
  try {
    for (;;) {
      const c = comics().find(x => x.kind === 'ar' && (x.slow === undefined || x.slow === 1) && !tidied.has(x.id));
      if (!c) break;
      if (scanning || waiting.size || openNow() || document.hidden || !unlocked) { await wait(2000); continue; }
      tidied.add(c.id);
      closeDoc(c.id);
      try {
        const d = await openDoc(c.id, 'once');
        if (d.solid) await keepUnpacked(c, d.solid);
        else if (d.slow === 1) {
          const blob = await fileGet(c.id);
          d.close();
          if (blob) await keepUnpacked(c, null, blob);
        }
        d.close();
      } catch (e) { if ((c.tries = (c.tries || 0) + 1) >= 3) c.slow = 2; }                 // (damaged, or not enough memory: it is still read as it is)
      saveSoon();
      await wait(200);
    }
  } finally { tidying = false; }
}
const isInfo = n => /(^|\/)comicinfo\.xml$/i.test(n);
/** All of an archive with libarchive: {archive, entries: name -> file}. The whole file goes into the memory. */
async function openWhole(blob) {
  const A = await archiveLib();
  const archive = await A.open(blob).catch(() => fail(422, 'A fájl nem nyitható meg (sérült vagy nem támogatott archívum).'));
  let enc = null;
  try { enc = await archive.hasEncryptedData(); } catch (e) { /* unknown */ }
  if (enc) { archive.close().catch(() => {}); fail(422, PASSWORD); }
  const entries = {};
  (await archive.getFilesArray()).forEach(e => { entries[(e.path || '') + e.file.name] = e.file; });
  return {archive, entries};
}
/** What was found in the file is kept: the next time nothing has to be looked for in it. */
function keepIndex(d) {
  const x = d.index, sizes = d.raw.reduce((n, r) => n + (r ? 1 : 0), 0);
  if (!x || !byId(d.id) || (x.kept && x.sizes === sizes)) return;
  x.kept = true; x.sizes = sizes;
  kvPut('idx' + d.id, {v: 1, size: x.size, how: x.how, files: x.files, info: d.info.length < 20000 ? d.info : '', raw: d.raw.slice(0, 5000), sizes, kept: true}).catch(() => {});
}
/** Opens a comic file; c: its place in the library (kind, rotation); known: what was found in it the last time, see keepIndex. */
async function openBlob(c, blob, known) {
  const d = new Doc(c, c.kind);
  if (c.kind === 'pdf') {
    // c.pics: 1 = every page is one picture (their places are kept, so they are looked for only once), 0 = no: pdf.js draws the pages
    let l = c.pics === 0 ? null : c.pics === 1 ? await kvGet('pdf' + c.id).catch(() => null) : null;
    if (!l && c.pics !== 0 && (l = await pdfPictures(blob))) await kvPut('pdf' + c.id, l);
    c.pics = l ? 1 : 0;
    if (l) {
      d.kind = 'pics';
      d.names = l.map((p, i) => 'oldal' + (i + 1) + (p.bits ? '.png' : '.jpg'));
      d.raw = l.map(p => [p.w, p.h]);
      d.read = n => pdfPicture(blob, l[n]);
    }
    d.rot = rotParse(c.rotation, l ? l.length : c.pages || 0);
    return d;
  }
  let {how, files, info, raw} = known && known.v === 1 && known.size === blob.size ? known : {how: '', files: null, info: null, raw: []};
  if (!how && c.kind === 'mobi') {
    how = 'mobi';
    files = (await mobiPages(blob)).map((p, i) => ({name: String(i + 1).padStart(4, '0') + '.' + p.ext, data: p.o, size: p.l}));
  } else if (!how) {
    let zip = c.kind === 'zip' || c.kind === 'epub';
    if (!zip) {
      const start = await readBytes(blob, 0, 4), rar = await rarIndex(blob), tar = rar ? null : await tarIndex(blob);
      zip = u32(start, 0) === 0x04034b50;                       // (it is a ZIP by now, see keepUnpacked)
      if (rar && rar.length) { how = 'rar'; files = rar; }
      else if (tar) { how = 'tar'; files = tar; }
      else if (!zip && blob.size < 160e6) d.slow = 1;           // (7z: a page is unpacked with all that is before it)
    }
    if (zip) {
      const l = await zipIndex(blob).catch(() => null);
      if (l && l.every(f => f.method === 0 || f.method === 8 || !IMG_RE.test(f.name))) { how = 'zip'; files = l; }
    }
  }
  if (how) {
    if (files.some(f => f.locked && IMG_RE.test(f.name))) fail(422, PASSWORD);
    const solid = how === 'rar' && files.some(f => f.solid && !f.stored && IMG_RE.test(f.name));
    if (!solid) files = files.filter(f => IMG_RE.test(f.name) || isInfo(f.name));
    const by = new Map(files.map(f => [f.name, f])), about = solid ? null : files.find(f => isInfo(f.name));     // (in a solid one the info may be at the end: see unpackOpen)
    if (solid) { d.solid = (unpacking.get(c.id) || {}).solid || new SolidRar(blob, files); d.slow = 1; }
    const s = d.solid, one = how === 'zip' ? f => zipFile(blob, f) : how === 'rar' ? (s ? f => s.get(f.name) : f => rarFile(blob, f)) : async f => blob.slice(f.data, f.data + f.size);
    d.names = pageNames([...by.keys()]);
    d.read = n => one(by.get(d.names[n]));
    if (typeof info === 'string') d.info = info;
    else if (about) await one(about).then(b => b.text()).then(t => { d.info = t; }).catch(() => {});
    d.raw = raw.slice();
    d.index = {size: blob.size, how, files, kept: !!known && known.how === how && known.size === blob.size, sizes: known && known.how === how ? known.sizes : 0};
  } else {
    const w = await (d.whole = openWhole(blob)), about = Object.keys(w.entries).find(isInfo);
    d.names = pageNames(Object.keys(w.entries));
    d.read = n => w.entries[d.names[n]].extract();
    if (about) d.info = await w.entries[about].extract().then(f => f.text()).catch(() => '');
  }
  d.rot = rotParse(c.rotation, d.names.length);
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
/** The page as a canvas: rotated by the comic's own quarters, longest side about `max` (0 = original size). */
async function pageCanvas(doc, n, max, longestCap) {
  const raw = await doc.rawSize(n), big = Math.max(raw[0], raw[1]);
  let k = max > 0 ? Math.min(1, max / big) : 1;
  if (longestCap) k = Math.min(k, longestCap / big);
  return smallPage(doc, n, Math.min(k, Math.sqrt(maxPixels() / (raw[0] * raw[1])), 1));
}
/** The page k times as big, turned as the comic says. */
async function smallPage(doc, n, k) {
  const raw = await doc.rawSize(n), blob = await doc.pageBlob(n), w = Math.max(1, Math.round(raw[0] * k)), h = Math.max(1, Math.round(raw[1] * k));
  const bad = () => fail(500, 'Nem támogatott vagy sérült képformátum: ' + doc.names[n]);
  // the browser makes it smaller while it reads the picture, if it can do that
  let bm = k < 0.9 ? await createImageBitmap(blob, {resizeWidth: w, resizeHeight: h, resizeQuality: 'medium'}).catch(() => null) : null;
  if (!bm) bm = await createImageBitmap(blob).catch(bad);
  const c = drawn(bm, w, h, doc.rot[n]);
  bm.close && bm.close();
  return c;
}
/** A picture drawn w x h big, then turned by quarters. Made smaller by halves at most, or thin lines would get lost. */
function drawn(src, w, h, quarters) {
  let from = src, sw = src.width, sh = src.height;
  while (from === src || sw > w || sh > h) {
    const nw = Math.max(w, Math.ceil(sw / 2)), nh = Math.max(h, Math.ceil(sh / 2)), q = from === src ? quarters & 3 : 0;
    const c = typeof document === 'undefined' ? new OffscreenCanvas(1, 1) : document.createElement('canvas');    // (it runs beside the window, too: see coverCode)
    c.width = q & 1 ? nh : nw; c.height = q & 1 ? nw : nh;
    const x = c.getContext('2d', {alpha: false});
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.translate(c.width / 2, c.height / 2); x.rotate(q * Math.PI / 2); x.drawImage(from, -nw / 2, -nh / 2, nw, nh);
    if (from !== src) from.width = from.height = 1;
    if (q & 1) [w, h] = [h, w];
    from = c; sw = c.width; sh = c.height;
  }
  return from;
}
/** The memory limit of the settings changed: drop what was made under the old one. */
function applyMemoryLimit() {
  pageCache.clear();
  tidyDocs();
  docs.forEach(e => e.doc.cache.clear());
}
const toBlob = (c, type, q) => new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('kép'))), type, q));
const freeCanvas = c => { c.width = 1; c.height = 1; };

const pageCache = new Map(); // key -> Blob (rendered pictures)
function cachePut(k, b) {
  pageCache.set(k, b);
  let total = 0;
  pageCache.forEach(x => { total += x.size; });
  for (const key of pageCache.keys()) { if (total <= pageCacheBytes() || pageCache.size <= 4) break; total -= pageCache.get(key).size; pageCache.delete(key); }
}
async function pageResponseBlob(id, n, max) {
  const doc = await openDoc(id);
  if (doc.kind === 'pdf') fail(400, 'A PDF oldalait az ablak rajzolja');
  if (n < 0 || n >= doc.names.length) fail(404, 'Nincs ilyen oldal');
  const rot = doc.rot[n] & 3, key = id + '/' + n + '/' + rot + '/' + max;
  const hit = pageCache.get(key);
  if (hit) { if (await alive(hit)) return hit; pageCache.delete(key); }
  if (rot === 0 && max === 0) {
    if (!memMB()) return doc.pageBlob(n);
    const raw = await doc.rawSize(n);  // with a memory limit a picture with too many pixels goes out smaller (not one that is only a little over it)
    if (raw[0] * raw[1] <= maxPixels() * 1.25) return doc.pageBlob(n);
  }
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

// ---------------------------------------------------------------- panels of a page: panels.js, run beside the window
const finder = panelFinder(), finderJobs = new Map();
let finderWorker = null, finderSeq = 0, finderIdle = 0;
function findPanels(data, w, h, rtl) {
  if (finderWorker === null) {
    try {
      finderWorker = new Worker(URL.createObjectURL(new Blob(['const F = (' + panelFinder + ')(); onmessage = e => { const d = e.data; let p = []; '
        + 'try { p = F.detect(d.data, d.w, d.h, d.rtl); } catch (x) { /* none */ } postMessage({id: d.id, p}); };'], {type: 'text/javascript'})));
      finderWorker.onmessage = e => { const f = finderJobs.get(e.data.id); finderJobs.delete(e.data.id); if (f) f(e.data.p); };
      finderWorker.onerror = () => { finderWorker = false; finderJobs.forEach(f => f([])); finderJobs.clear(); };    // not allowed here: done in the window from now on
    } catch (e) { finderWorker = false; }
  }
  if (!finderWorker) return finder.detect(data, w, h, rtl);
  clearTimeout(finderIdle);
  finderIdle = setTimeout(() => { if (finderWorker && !finderJobs.size) { finderWorker.terminate(); finderWorker = null; } }, 60000);
  return new Promise(res => { finderJobs.set(++finderSeq, res); finderWorker.postMessage({id: finderSeq, data, w, h, rtl}, [data.buffer]); });
}
/** The panels of a picture (turned by quarters first). */
async function panelsOf(src, quarters, rtl) {
  const w = src.width, h = src.height, k = finder.scale(w, h) > 1 / 1.15 ? 1 : finder.scale(w, h);
  const c = drawn(src, Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), quarters), d = c.getContext('2d').getImageData(0, 0, c.width, c.height);
  freeCanvas(c);
  return findPanels(d.data, d.width, d.height, rtl);
}

// ---------------------------------------------------------------- covers
/* A cover is made beside the window, on a processor of its own: unpacking a page of 2000 x 3000 pixels takes longer than a frame of the
   window may take, and several of them can be made at once. (Safari can do this since 16.4; an older one makes them in the window.) */
const coverCode = () => {
  onmessage = async e => {
    const {id, blob, w, h, turn} = e.data;
    try {
      let s = imageSize(new Uint8Array(await blob.slice(0, 300000).arrayBuffer())), bm = null;
      if (!s) { bm = await createImageBitmap(blob); s = [bm.width, bm.height]; }
      const k = Math.min(1, w / s[turn & 1], h / s[1 - (turn & 1)]), nw = Math.max(1, Math.round(s[0] * k)), nh = Math.max(1, Math.round(s[1] * k));
      // (the browser makes it smaller while it reads the picture, if it can do that)
      if (!bm && k < 0.9) bm = await createImageBitmap(blob, {resizeWidth: nw, resizeHeight: nh, resizeQuality: 'medium'}).catch(() => null);
      if (!bm) bm = await createImageBitmap(blob);
      const c = drawn(bm, nw, nh, turn);
      if (bm.close) bm.close();
      postMessage({id, size: s, cover: await c.convertToBlob({type: 'image/jpeg', quality: 0.8})});
    } catch (x) { postMessage({id}); }
  };
};
const CAN_BESIDE = typeof OffscreenCanvas !== 'undefined' && !!OffscreenCanvas.prototype.convertToBlob;
const coverLanes = () => { const m = memMB(), cores = navigator.hardwareConcurrency || 2; return m ? (m < 768 ? 1 : 2) : Math.max(2, Math.min(3, cores - 1)); };
const makers = [], makerJobs = new Map();                       // the workers: {w, busy}
let makersOff = !CAN_BESIDE, makerSeq = 0, makersIdle = 0;
function stopMakers() { makers.splice(0).forEach(m => m.w.terminate()); makerJobs.forEach(f => f(null)); makerJobs.clear(); }
/** {cover: a JPEG that fits into w x h, size: of the page}; null: it has to be done in the window. */
function coverBeside(blob, w, h, turn) {
  if (makersOff) return Promise.resolve(null);
  let m = makers.find(x => !x.busy);
  if (!m && makers.length < coverLanes()) {
    try {
      const u = URL.createObjectURL(new Blob([imageSize.toString() + '\n' + drawn.toString() + '\n(' + coverCode + ')();'], {type: 'text/javascript'}));
      m = {w: new Worker(u), busy: 0};
      m.w.onmessage = e => { m.busy--; const f = makerJobs.get(e.data.id); makerJobs.delete(e.data.id); if (f) f(e.data.cover ? e.data : null); };
      m.w.onerror = () => { makersOff = true; stopMakers(); };                    // not allowed here
      makers.push(m);
      setTimeout(() => URL.revokeObjectURL(u), 10000);
    } catch (e) { makersOff = true; return Promise.resolve(null); }
  }
  if (!m) m = makers.reduce((a, b) => (b.busy < a.busy ? b : a));
  clearTimeout(makersIdle);
  makersIdle = setTimeout(function idle() { if (makerJobs.size) makersIdle = setTimeout(idle, 20000); else stopMakers(); }, 20000);
  m.busy++;
  return new Promise(res => {
    const id = ++makerSeq, late = setTimeout(() => { if (makerJobs.has(id)) { makersOff = true; stopMakers(); } }, 12000);     // (it never answers: from now on in the window)
    makerJobs.set(id, r => { clearTimeout(late); res(r); });
    m.w.postMessage({id, blob, w, h, turn});
  });
}
const coverFailed = new Set(), coverJobs = [], coverWaits = new Map();
let coverRunning = 0;
/** Makes the cover of an open comic and keeps it. */
async function drawCover(c, doc) {
  const key = coverKey(c), p = Math.max(0, Math.min(doc.names.length - 1, c.coverPage || 0)), turn = doc.rot[p] & 3;
  const r = await coverBeside(await doc.pageBlob(p), 320, 480, turn);
  let b = r && r.cover;
  if (b) { if (!doc.raw[p]) doc.raw[p] = r.size; }
  else {
    const raw = await doc.rawSize(p), t = turn & 1, k = Math.min(1, 320 / raw[t], 480 / raw[1 - t]);
    const cv = await smallPage(doc, p, k);
    b = await toBlob(cv, 'image/jpeg', 0.8);
    freeCanvas(cv);
  }
  await coverPut(key, b);
  return b;
}
/** The cover of a comic, made if it is not there yet; a few at a time, the one asked for last (it is on the screen) first. Null: not possible. */
function makeCover(id) {
  const c = byId(id); if (!c || (c.kind === 'pdf' && c.pics !== 1)) return Promise.resolve(null);
  const key = coverKey(c);
  if (coverFailed.has(key)) return Promise.resolve(null);
  let p = coverWaits.get(key);
  if (!p) {
    p = new Promise(res => coverJobs.push(async () => {
      let b = await coverGet(key).catch(() => null), doc = null;
      try {
        if (!b) {
          doc = await openDoc(id, 'once');
          if (!doc.names.length) throw new Error('empty');
          if (!c.pages || !c.type) { c.pages = doc.names.length; c.type = formatName(c); saveSoon(); }
          b = await drawCover(c, doc);
          keepIndex(doc);
        }
      } catch (e) { coverFailed.add(key); }
      if (doc) releaseTemp(doc);
      coverWaits.delete(key);
      res(b || null);
    }));
    coverWaits.set(key, p);
    nextCover();
  }
  return p;
}
function nextCover() {
  while (coverRunning < coverLanes() && coverJobs.length) {
    coverRunning++;
    coverJobs.pop()().then(() => { coverRunning--; nextCover(); });
  }
}

/* Part 3b (Comic Reader Pro only): the comic quiz, the daily challenge and "Who am I?". A faithful port of winapp/src/quiz.cpp,
   who.cpp and the game counters of core.cpp / store.cpp, so the questions (and the daily challenge of a day) are the same on every
   device: JRandom is java.util.Random, the questions are built from the same fact table (quiz/facts.txt, quiz/who.txt). */

// ---------------------------------------------------------------- java.util.Random
const JR_MASK = (1n << 48n) - 1n, JR_MUL = 0x5DEECE66Dn;
class JRandom {
  constructor(seed) {
    if (seed === undefined) {
      const a = new Uint32Array(2); crypto.getRandomValues(a);
      seed = (BigInt(a[0]) << 32n) | BigInt(a[1]);
    }
    this.seed = (BigInt(seed) ^ JR_MUL) & JR_MASK;
  }
  next(bits) {
    this.seed = (this.seed * JR_MUL + 0xBn) & JR_MASK;
    return Number(this.seed >> BigInt(48 - bits)) | 0;
  }
  nextInt(bound) {
    let r = this.next(31);
    const m = bound - 1;
    if ((bound & m) === 0) return Number((BigInt(bound) * BigInt(r)) >> 31n);
    for (let u = r; ((u - (r = u % bound) + m) | 0) < 0; u = this.next(31)) { /* retry */ }
    return r;
  }
  nextBoolean() { return this.next(1) !== 0; }
  nextDouble() { return (this.next(26) * 134217728 + this.next(27)) / 9007199254740992; }
}
function jshuffle(v, r) { for (let i = v.length; i > 1; i--) { const j = r.nextInt(i), t = v[i - 1]; v[i - 1] = v[j]; v[j] = t; } }

// ---------------------------------------------------------------- the question bank (quiz.cpp)
const MARVEL = 'marvel', DC = 'dc', MANGA = 'manga', EUROPE = 'europe', OTHER = 'other';
const pubTopic = p => (p === MARVEL ? MARVEL : p === DC ? DC : OTHER);
const countryTopic = c => (c === 'jp' ? MANGA : (c === 'us' || c === 'ar' || c === '') ? OTHER : EUROPE);
const topicsOf = t => { const u = Array.from(new Set(t)).sort(); return u.length ? u : [OTHER]; };
const fAt = (f, i) => (i < f.length ? f[i] : '');
const qNum = s => { const n = parseInt(s.trim(), 10); return Number.isFinite(n) ? n : 0; };
const listOf = s => s.split(';').map(x => x.trim()).filter(x => x);
function others(all, not) { const l = []; for (const s of all) if (s !== not && !l.includes(s)) l.push(s); return l; }
const minus = (all, take) => all.filter(s => !take.includes(s));
const clampLv = l => Math.max(1, Math.min(4, l));
const isAsciiLetter = c => (c >= 65 && c <= 90) || (c >= 97 && c <= 122);
function art(word) {
  if (word.startsWith('A ') || word.startsWith('Az ')) return '';
  const u = Array.from(word);
  if (!u.length) return 'a ';
  if (u.length > 1 && 'FLMNRSXY'.includes(u[0])) {
    const c1 = u[1].codePointAt(0);
    const letter = c1 < 128 ? isAsciiLetter(c1) : c1 >= 0xC0;
    if (!letter) return 'az ';
  }
  const c = u[0].toLowerCase();
  if ('aáeéiíoóöőuúüű'.includes(c) || c === '1' || c === '5') return 'az ';
  return 'a ';
}
const enCountry = name => (name.startsWith('United ') ? 'the ' + name : name);

class Question { constructor(text, options, correct, level) { this.text = text; this.options = options; this.correct = correct; this.level = level; } multi() { return this.options.length > 4; } }

class Stem {
  constructor(id, level, canSix, topics, make) { this.id = id; this.level = level; this.canSix = canSix; this.topics = topics; this.make = make; }
  allowed(on) {
    if (!on || !on.size) return true;
    for (const t of this.topics) if (!on.has(t)) return false;
    return true;
  }
}

function one(text, right, wrong, level, rnd, n) {
  const w = [];
  for (const s of wrong) if (s !== right && !w.includes(s)) w.push(s);
  if (w.length < n - 1) return null;
  jshuffle(w, rnd);
  const opts = w.slice(0, n - 1);
  opts.push(right);
  jshuffle(opts, rnd);
  return new Question(text, opts, opts.map(o => o === right), level);
}

class Run {
  constructor(bank, rnd, topics) { this.bank = bank; this.rnd = rnd; this.topics = topics || new Set(); this.used = new Set(); this.recent = []; }
  pick(single, level, n) {
    if (level > 4) return null;
    const from = single ? this.bank.single : this.bank.multi;
    const byKind = [];
    for (const s of from) {
      if ((level === 0 || s.level === level) && !this.used.has(s.id) && (n === 4 || s.canSix) && s.allowed(this.topics)) {
        const kind = s.id.slice(0, s.id.indexOf(':') < 0 ? s.id.length : s.id.indexOf(':'));
        const e = byKind.find(k => k[0] === kind);
        if (e) e[1].push(s); else byKind.push([kind, [s]]);
      }
    }
    const kinds = byKind.map(k => k[1]);
    let fallback = null, fallbackStem = null;
    const take = (s, q) => { this.used.add(s.id); this.recent.push(q.text); if (this.recent.length > 6) this.recent.shift(); return q; };
    while (kinds.length) {
      const ki = this.rnd.nextInt(kinds.length), c = kinds[ki];
      const si = this.rnd.nextInt(c.length), s = c[si];
      c.splice(si, 1);
      if (!c.length) kinds.splice(ki, 1);
      const q = s.make(this.rnd, n);
      if (!q) continue;
      if (this.recent.includes(q.text)) { if (!fallback) { fallback = q; fallbackStem = s; } continue; }
      return take(s, q);
    }
    if (fallback) return take(fallbackStem, fallback);
    return null;
  }
  next(streak) {
    const level = streak < 7 ? 1 : streak < 16 ? 2 : streak < 26 ? 3 : 4;
    const sixChance = Math.max(0, Math.min(0.6, (streak - 3) * 0.025));
    const six = this.rnd.nextDouble() < sixChance;
    if (six && this.rnd.nextBoolean()) { const q = this.pick(false, 0, 6); if (q) return q; }
    for (let d = 0; d < 4; d++) {
      let q = this.pick(true, level + d, six ? 6 : 4);
      if (!q && level - d >= 1 && d > 0) q = this.pick(true, level - d, six ? 6 : 4);
      if (!q && six) q = this.pick(true, level + d, 4);
      if (q) return q;
    }
    this.used.clear();
    let q = this.pick(true, 0, 4);
    if (!q) q = this.pick(false, 0, 6);
    if (q) return q;
    return new Question('?', [], [], 1);
  }
}

class Bank {
  constructor(facts, hungarian) {
    this.hu = hungarian;
    this.pubs = []; this.teams = []; this.countries = [];   // [key, value] pairs in file order
    this.chars = []; this.works = []; this.single = []; this.multi = [];
    this.cur = [OTHER];
    const setPair = (list, key, val) => { const e = list.find(p => p[0] === key); if (e) e[1] = val; else list.push([key, val]); };
    for (let line of facts.split('\n')) {
      if (line.endsWith('\r')) line = line.slice(0, -1);
      if (!line || line[0] === '#') continue;
      const f = line.split('|'), k = f[0];
      if (k === 'P') setPair(this.pubs, fAt(f, 1), fAt(f, 2));
      else if (k === 'T') setPair(this.teams, fAt(f, 1), [this.tr(fAt(f, 2)), fAt(f, 3)]);
      else if (k === 'L') setPair(this.countries, fAt(f, 1), [this.tr(fAt(f, 2)), fAt(f, 3)]);
      else if (k === 'C') {
        this.chars.push({fame: qNum(fAt(f, 1)), name: this.tr(fAt(f, 2)), alias: fAt(f, 2), civil: fAt(f, 3), pub: fAt(f, 4), issue: fAt(f, 5), year: qNum(fAt(f, 6)),
          creators: listOf(fAt(f, 7)), teams: listOf(fAt(f, 8)), place: this.tr(fAt(f, 9))});
      } else if (k === 'M' || k === 'W' || k === 'G') {
        const w = {kind: k, fame: qNum(fAt(f, 1)), title: this.tr(fAt(f, 2)), year: qNum(fAt(f, 3)), creators: listOf(fAt(f, 4)), main: '', country: '', pub: '', artists: []};
        if (k === 'M') { w.main = fAt(f, 5); w.country = 'jp'; }
        else if (k === 'W') { w.country = fAt(f, 5); w.main = this.tr(fAt(f, 6)); }
        else { w.artists = listOf(fAt(f, 5)); w.pub = fAt(f, 6); }
        this.works.push(w);
      } else if (k === 'Q') {
        const lv = fAt(f, 1), slash = lv.indexOf('/');
        const level = qNum(slash < 0 ? lv : lv.slice(0, slash));
        this.cur = [slash < 0 ? OTHER : lv.slice(slash + 1)];
        const q = [];
        for (let i = this.hu ? 2 : 7; i < (this.hu ? 7 : 12); i++) q.push(fAt(f, i));
        const make = (rnd, n) => {
          if (n !== 4) return null;
          const w = [];
          for (let i = 2; i <= 4; i++) if (q[i] !== q[1] && !w.includes(q[i])) w.push(q[i]);
          if (w.length < 3) return null;
          jshuffle(w, rnd);
          const opts = w.slice(0, 3);
          opts.push(q[1]);
          jshuffle(opts, rnd);
          return new Question(q[0], opts, opts.map(o => o === q[1]), level);
        };
        this.single.push(new Stem('q' + this.cur[0] + ':' + this.single.length, level, false, this.cur, make));
      }
    }
    this.build();
  }
  tr(s) { const i = s.indexOf('~'); return i < 0 ? s : this.hu ? s.slice(0, i) : s.slice(i + 1); }
  pubName(key) { const e = this.pubs.find(p => p[0] === key); return e ? e[1] : null; }
  team(key) { const e = this.teams.find(p => p[0] === key); return e ? e[1] : null; }
  country(key) { const e = this.countries.find(p => p[0] === key); return e ? e[1] : null; }
  size(topics) {
    let n = 0;
    for (const x of this.single) if (x.allowed(topics)) n++;
    for (const x of this.multi) if (x.allowed(topics)) n++;
    return n;
  }
  newRun(rnd, topics) { return new Run(this, rnd, topics); }
  quoted(title) { return this.hu ? art(title) + '\u201E' + title + '\u201D' : '\u201C' + title + '\u201D'; }
  names(l) {
    if (l.length === 1) return l[0];
    let b = '';
    for (let i = 0; i < l.length; i++) { if (i > 0) b += i === l.length - 1 ? (this.hu ? ' \u00E9s ' : ' and ') : ', '; b += l[i]; }
    return b;
  }
  possessive(n) { return n + (n.endsWith('s') ? '\u2019' : '\u2019s'); }

  add(id, level, six, text, right, wrong) {
    const canSix = six && wrong.length >= 5;
    if (wrong.length < 3) return;
    this.single.push(new Stem(id, level, canSix, this.cur, (rnd, n) => (n === 6 && !canSix ? null : one(text, right, wrong, level, rnd, n))));
  }
  addYear(id, level, text, year) {
    if (year <= 0) return;
    this.single.push(new Stem(id, level, true, this.cur, (rnd, n) => {
      const w = [], seen = new Set([year]);
      while (w.length < n - 1) {
        const y = year + (rnd.nextBoolean() ? 1 : -1) * (1 + rnd.nextInt(8));
        if (y > 2025 || seen.has(y)) continue;
        seen.add(y); w.push(String(y));
      }
      return one(text, String(year), w, level, rnd, n);
    }));
  }
  addMulti(id, level, text, inn, out) {
    if (inn.length < 2 || out.length < 5) return;
    this.multi.push(new Stem(id, level, true, this.cur, (rnd, n) => {
      if (n !== 6) return null;
      const k = 1 + rnd.nextInt(Math.min(4, inn.length));
      const a = inn.slice(), b = out.slice();
      jshuffle(a, rnd); jshuffle(b, rnd);
      const picked = a.slice(0, k);
      const opts = picked.concat(b.slice(0, 6 - k));
      jshuffle(opts, rnd);
      return new Question(text, opts, opts.map(o => picked.includes(o)), level);
    }));
  }

  build() {
    const hu = this.hu;
    const allCivil = [], allIssues = [], allCreators = [], allPlaces = [], allNames = [], issueCount = new Map();
    for (const c of this.chars) {
      if (c.civil) allCivil.push(c.civil);
      if (c.issue) { allIssues.push(c.issue); issueCount.set(c.issue, (issueCount.get(c.issue) || 0) + 1); }
      if (c.creators.length) allCreators.push(this.names(c.creators));
      if (c.place && !allPlaces.includes(c.place)) allPlaces.push(c.place);
      allNames.push(c.name);
    }
    for (const c of this.chars) {
      const n = c.name;
      this.cur = [pubTopic(c.pub)];
      if (c.civil) {
        this.add('civil:' + n, clampLv(c.fame), true, hu ? 'Mi ' + n + ' polg\u00E1ri neve?' : 'What is ' + this.possessive(n) + ' civilian name?', c.civil, others(allCivil, c.civil));
        this.add('rcivil:' + n, clampLv(c.fame), true, hu ? 'Melyik szerepl\u0151 polg\u00E1ri neve ' + c.civil + '?' : 'Which character\u2019s civilian name is ' + c.civil + '?', n, others(allNames, n));
      }
      if (c.pub && this.pubName(c.pub) !== null) {
        const o = []; for (const e of this.pubs) if (e[0] !== c.pub) o.push(e[1]);
        this.add('pub:' + n, clampLv(c.fame - 1), false, hu ? 'Melyik kiad\u00F3 szerepl\u0151je ' + n + '?' : 'Which publisher does ' + n + ' belong to?', this.pubName(c.pub), o);
      }
      if (c.issue) {
        this.add('issue:' + n, clampLv(c.fame + 2), true, hu ? 'Melyik f\u00Fczetben jelent meg el\u0151sz\u00F6r ' + n + '?' : 'In which issue did ' + n + ' first appear?', c.issue, others(allIssues, c.issue));
        if (issueCount.get(c.issue) === 1) {
          this.add('rissue:' + n, clampLv(c.fame + 2), true, hu ? 'Ki jelent meg el\u0151sz\u00F6r ebben a f\u00Fczetben: ' + c.issue + '?' : 'Who first appeared in ' + c.issue + '?', n, others(allNames, n));
        }
      }
      if (c.year > 0) this.addYear('year:' + n, clampLv(c.fame + 2), hu ? 'Melyik \u00E9vben jelent meg el\u0151sz\u00F6r ' + n + '?' : 'In which year did ' + n + ' first appear?', c.year);
      if (c.creators.length) {
        const many = c.creators.length > 1;
        this.add('creators:' + n, clampLv(c.fame + 2), true, hu ? (many ? 'Kik ' + n + ' alkot\u00F3i?' : 'Ki ' + n + ' alkot\u00F3ja?') : 'Who created ' + n + '?', this.names(c.creators), others(allCreators, this.names(c.creators)));
      }
      if (c.teams.length) {
        const t = this.team(c.teams[0]);
        if (t) {
          const o = []; for (const x of this.teams) if (x[1][1] !== t[1]) o.push(x[1][0]);
          this.add('team:' + n, clampLv(c.fame), false, hu ? 'Melyik csapat tagja ' + n + '?' : 'Which team is ' + n + ' a member of?', t[0], o);
        }
      }
      if (c.place) this.add('place:' + n, clampLv(c.fame), false, hu ? 'Hol van ' + n + ' otthona?' : 'Where is ' + this.possessive(n) + ' home?', c.place, others(allPlaces, c.place));
    }
    // ---- manga, comics, graphic novels
    const mCreators = [], cCreators = [], gWriters = [], wTitlesM = [], wMains = [], wArtists = [], wTitlesG = [];
    for (const w of this.works) {
      const cl = w.kind === 'M' ? mCreators : w.kind === 'W' ? cCreators : gWriters;
      if (w.creators.length && !cl.includes(this.names(w.creators))) cl.push(this.names(w.creators));
      if (w.kind === 'M') wTitlesM.push(w.title);
      if (w.kind === 'G') wTitlesG.push(w.title);
      if (w.main) wMains.push(w.main);
      if (w.artists.length && !wArtists.includes(this.names(w.artists))) wArtists.push(this.names(w.artists));
    }
    const countryNames = this.countries.map(x => x[1][0]);
    for (const w of this.works) {
      const t = w.title, qt = this.quoted(t);
      this.cur = [w.kind === 'M' ? MANGA : w.kind === 'W' ? countryTopic(w.country) : pubTopic(w.pub)];
      const many = w.creators.length > 1, who_ = this.names(w.creators);
      if (w.kind === 'M') {
        this.add('mc:' + t, clampLv(w.fame + 1), true, hu ? (many ? 'Kik ' + qt + ' c\u00EDm\u0171 manga alkot\u00F3i?' : 'Ki ' + qt + ' c\u00EDm\u0171 manga alkot\u00F3ja?') : 'Who created the manga ' + qt + '?', who_, others(mCreators, who_));
        this.addYear('my:' + t, clampLv(w.fame + 2), hu ? 'Melyik \u00E9vben indult ' + qt + ' c\u00EDm\u0171 manga?' : 'In which year did the manga ' + qt + ' start?', w.year);
        if (w.main) {
          this.add('mm:' + t, clampLv(w.fame), true, hu ? 'Ki ' + qt + ' c\u00EDm\u0171 manga f\u0151szerepl\u0151je?' : 'Who is the main character of the manga ' + qt + '?', w.main, others(wMains, w.main));
          this.add('rmm:' + t, clampLv(w.fame), true, hu ? 'Melyik manga f\u0151szerepl\u0151je ' + w.main + '?' : 'In which manga is ' + w.main + ' the main character?', t, others(wTitlesM, t));
        }
      } else if (w.kind === 'W') {
        this.add('wc:' + t, clampLv(w.fame + 1), true, hu ? (many ? 'Kik ' + qt + ' c\u00EDm\u0171 k\u00E9pregény alkot\u00F3i?' : 'Ki ' + qt + ' c\u00EDm\u0171 k\u00E9pregény alkot\u00F3ja?') : 'Who created ' + qt + '?', who_, others(cCreators, who_));
        this.addYear('wy:' + t, clampLv(w.fame + 2), hu ? 'Melyik \u00E9vben jelent meg el\u0151sz\u00F6r ' + qt + '?' : 'In which year did ' + qt + ' first appear?', w.year);
        const land = this.country(w.country);
        if (land) this.add('wl:' + t, clampLv(w.fame), false, hu ? 'Melyik orsz\u00E1gb\u00F3l sz\u00E1rmazik ' + qt + ' c\u00EDm\u0171 k\u00E9pregény?' : 'Which country does ' + qt + ' come from?', land[0], others(countryNames, land[0]));
        if (w.main) this.add('wm:' + t, clampLv(w.fame), true, hu ? 'Ki ' + qt + ' c\u00EDm\u0171 k\u00E9pregény f\u0151szerepl\u0151je?' : 'Who is the main character of ' + qt + '?', w.main, others(wMains, w.main));
      } else {
        this.add('gw:' + t, clampLv(w.fame + 1), true, hu ? (many ? 'Kik \u00EDrt\u00E1k ' + qt + ' c\u00EDm\u0171 k\u00E9pregényt?' : 'Ki \u00EDrta ' + qt + ' c\u00EDm\u0171 k\u00E9pregényt?') : 'Who wrote ' + qt + '?', who_, others(gWriters, who_));
        if (w.artists.length && this.names(w.artists) !== who_) {
          const a = this.names(w.artists);
          this.add('ga:' + t, clampLv(w.fame + 2), true, hu ? 'Ki rajzolta ' + qt + ' c\u00EDm\u0171 k\u00E9pregényt?' : 'Who drew ' + qt + '?', a, others(wArtists, a));
        }
        this.addYear('gy:' + t, clampLv(w.fame + 2), hu ? 'Melyik \u00E9vben jelent meg el\u0151sz\u00F6r ' + qt + '?' : 'In which year did ' + qt + ' first appear?', w.year);
      }
    }
    this.buildEasy();
    this.buildMulti();
  }

  buildEasy() {
    const hu = this.hu, chars = this.chars, works = this.works;
    const topMarvel = [], topDc = [], knownBig = [];
    for (const c of chars) {
      if (c.fame === 1 && c.pub === MARVEL) topMarvel.push(c.name);
      if (c.fame === 1 && c.pub === DC) topDc.push(c.name);
      if (c.fame <= 2 && (c.pub === MARVEL || c.pub === DC)) knownBig.push(c.name);
    }
    this.cur = [DC, MARVEL];
    for (const c of chars) {
      const marvel = c.pub === MARVEL;
      if (c.fame > 2 || !(marvel || c.pub === DC)) continue;
      const p = this.pubName(c.pub);
      if (p !== null) this.add('rpub:' + c.name, 1, true, hu ? 'Melyik szerepl\u0151 ' + art(p) + p + ' kiad\u00F3 szerepl\u0151je?' : 'Which of these characters belongs to ' + p + '?', c.name, marvel ? topDc : topMarvel);
      if (c.teams.length) {
        const t = this.team(c.teams[0]);
        if (t) {
          const o = [];
          for (const x of chars) if (x.fame <= 2 && x.pub !== t[1] && (x.pub === MARVEL || x.pub === DC)) o.push(x.name);
          this.add('rteam:' + c.name, clampLv(c.fame), true, hu ? 'Melyik szerepl\u0151 tagja ' + art(t[0]) + t[0] + ' csapatnak?' : 'Which of these characters is a member of the ' + t[0] + '?', c.name, o);
        }
      }
      if (c.place) {
        const o = [];
        for (const x of chars) if (x.fame <= 2 && x.place && x.place !== c.place && knownBig.includes(x.name)) o.push(x.name);
        this.add('rplace:' + c.name, clampLv(c.fame), true, hu ? 'Melyik szerepl\u0151 otthona ' + c.place + '?' : 'Whose home is ' + c.place + '?', c.name, o);
      }
    }
    // who created it
    const pubsOf = new Map();
    for (const c of chars) for (const p of c.creators) { if (!pubsOf.has(p)) pubsOf.set(p, new Set()); pubsOf.get(p).add(c.pub); }
    for (const c of chars) {
      if (c.fame > 2 || !c.creators.length || !c.pub) continue;
      const cr = c.creators[0], po = pubsOf.get(cr);
      if (!po || po.size > 1) continue;
      const o = [], ts = [pubTopic(c.pub)];
      for (const x of chars) {
        if (x.fame <= 2 && x.pub && x.pub !== c.pub && !x.creators.includes(cr)) { o.push(x.name); ts.push(pubTopic(x.pub)); }
      }
      this.cur = topicsOf(ts);
      this.add('rcre:' + c.name, clampLv(c.fame), true, hu ? 'Melyik szerepl\u0151 megalkot\u00E1s\u00E1ban vett r\u00E9szt ' + cr + '?' : 'Which of these characters did ' + cr + ' create or co-create?', c.name, o);
    }
    // the oldest and the newest of four characters
    for (const c of chars) {
      if (c.fame > 2 || c.year <= 0) continue;
      const older = [], newer = [], tsOld = [pubTopic(c.pub)], tsNew = [pubTopic(c.pub)];
      for (const x of chars) {
        if (x.fame > 2 || x.year <= 0) continue;
        if (x.year >= c.year + 25) { newer.push(x.name); tsNew.push(pubTopic(x.pub)); }
        else if (x.year <= c.year - 25) { older.push(x.name); tsOld.push(pubTopic(x.pub)); }
      }
      this.cur = topicsOf(tsNew);
      this.add('roldest:' + c.name, clampLv(c.fame), true, hu ? 'Melyik szerepl\u0151 jelent meg a legkor\u00E1bban?' : 'Which of these characters appeared the earliest?', c.name, newer);
      this.cur = topicsOf(tsOld);
      this.add('rnewest:' + c.name, clampLv(c.fame), true, hu ? 'Melyik szerepl\u0151 jelent meg a legk\u00E9s\u0151bb?' : 'Which of these characters appeared the latest?', c.name, older);
    }
    // which manga, comic or graphic novel did this person make
    for (const w of works) {
      if (w.fame > 2 || !w.creators.length) continue;
      const cr = w.creators[0], o = [], ts = [];
      for (const x of works) {
        if (x.kind !== w.kind || x.fame > 2 || x.creators.includes(cr) || x.artists.includes(cr)) continue;
        o.push(x.title);
      }
      let text;
      if (w.kind === 'M') {
        this.cur = [MANGA];
        text = hu ? 'Melyik manga alkot\u00F3ja ' + cr + '?' : 'Which of these manga was created by ' + cr + '?';
      } else if (w.kind === 'W') {
        for (const x of works) if (x.kind === 'W') ts.push(countryTopic(x.country));
        this.cur = topicsOf(ts);
        text = hu ? 'Melyik k\u00E9pregényt alkotta ' + cr + '?' : 'Which of these comics was created by ' + cr + '?';
      } else {
        for (const x of works) if (x.kind === 'G') ts.push(pubTopic(x.pub));
        this.cur = topicsOf(ts);
        text = hu ? 'Melyik k\u00E9pregényt \u00EDrta ' + cr + '?' : 'Which of these comics did ' + cr + ' write?';
      }
      this.add('rwho:' + w.title, clampLv(w.fame), true, text, w.title, o);
    }
    // the publisher of a graphic novel
    for (const w of works) {
      if (w.kind !== 'G' || w.fame > 2 || !w.pub || this.pubName(w.pub) === null) continue;
      const o = []; for (const e of this.pubs) if (e[0] !== w.pub) o.push(e[1]);
      this.cur = [pubTopic(w.pub)];
      this.add('gpub:' + w.title, clampLv(w.fame), false, hu ? 'Melyik kiad\u00F3n\u00E1l jelent meg ' + this.quoted(w.title) + ' c\u00EDm\u0171 k\u00E9pregény?' : 'Which publisher released ' + this.quoted(w.title) + '?', this.pubName(w.pub), o);
    }
    // a manga among famous western comics
    const western = [];
    for (const w of works) if (w.kind !== 'M' && w.fame <= 2) western.push(w.title);
    this.cur = [MANGA];
    for (const w of works) {
      if (w.kind !== 'M' || w.fame > 2) continue;
      this.add('ismanga:' + w.title, 1, true, hu ? 'Melyik manga ezek k\u00F6z\u00FCl?' : 'Which of these is a manga?', w.title, western);
    }
    // where a comic comes from
    for (const w of works) {
      if (w.kind !== 'W' || w.fame > 2) continue;
      const land = this.country(w.country);
      if (!land) continue;
      const o = [];
      for (const x of works) {
        const xc = x.kind === 'M' ? 'jp' : x.kind === 'W' ? x.country : '';
        if (xc && xc !== w.country && x.fame <= 2) o.push(x.title);
      }
      this.cur = [countryTopic(w.country)];
      this.add('rwl:' + w.title, clampLv(w.fame), true, hu ? 'Melyik k\u00E9pregény sz\u00E1rmazik ' + land[1] + '?' : 'Which of these comics comes from ' + enCountry(land[0]) + '?', w.title, o);
    }
  }

  buildMulti() {
    const hu = this.hu, chars = this.chars, works = this.works;
    for (const p of this.pubs) {
      const inn = [], out = [];
      for (const c of chars) {
        if (!c.pub || this.pubName(c.pub) === null) continue;
        (c.pub === p[0] ? inn : out).push(c.name);
      }
      this.cur = [pubTopic(p[0])];
      this.addMulti('mpub:' + p[0], 3, hu ? 'Melyik szerepl\u0151k ' + art(p[1]) + p[1] + ' kiad\u00F3 szerepl\u0151i?' : 'Which of these characters belong to ' + p[1] + '?', inn, out);
    }
    for (const t of this.teams) {
      const inn = [], out = [];
      for (const c of chars) {
        if (c.teams.includes(t[0])) inn.push(c.name);
        else if (c.pub && c.pub !== t[1][1]) out.push(c.name);
      }
      const name = t[1][0];
      this.cur = [pubTopic(t[1][1])];
      this.addMulti('mteam:' + t[0], 3, hu ? 'Kik tagjai ' + art(name) + name + ' csapatnak?' : 'Who of these is a member of the ' + name + '?', inn, out);
    }
    const bucket = (m, k) => { let e = m.find(x => x[0] === k); if (!e) { e = [k, []]; m.push(e); } return e[1]; };
    const byCreator = [];
    for (const c of chars) for (const p of c.creators) bucket(byCreator, p).push(c.name);
    for (const e of byCreator) {
      if (e[1].length < 3) continue;
      const out = [], ts = [];
      for (const c of chars) {
        if (c.creators.length && !c.creators.includes(e[0])) out.push(c.name);
        else if (c.creators.includes(e[0])) ts.push(pubTopic(c.pub));
      }
      this.cur = topicsOf(ts);
      this.addMulti('mcre:' + e[0], 4, hu ? 'Melyik szerepl\u0151k megalkot\u00E1s\u00E1ban vett r\u00E9szt ' + e[0] + '?' : 'Which of these characters did ' + e[0] + ' (co-)create?', e[1], out);
    }
    for (let d = 1930; d <= 2010; d += 10) {
      const inn = [], out = [], ts = [];
      for (const c of chars) {
        if (c.year === 0) continue;
        (c.year >= d && c.year < d + 10 ? inn : out).push(c.name);
      }
      for (const c of chars) if (c.year !== 0) ts.push(pubTopic(c.pub));
      this.cur = topicsOf(ts);
      const suffix = (d % 100 === 40 || d % 100 === 50 || d % 100 === 70 || d % 100 === 90 || d === 2000 || d === 2010) ? 'es' : 'as';
      this.addMulti('mdec:' + d, 4, hu ? 'Melyik szerepl\u0151k jelentek meg el\u0151sz\u00F6r ' + (d < 2000 ? 'az ' : 'a ') + d + '-' + suffix + ' \u00E9vekben?' : 'Which of these characters first appeared in the ' + d + 's?', inn, out);
    }
    const mangaBy = [], writerBy = [], countryBy = [], manga = [], gn = [], comics = [];
    for (const w of works) {
      if (w.kind === 'M') for (const p of w.creators) bucket(mangaBy, p).push(w.title);
      else if (w.kind === 'G') for (const p of w.creators) bucket(writerBy, p).push(w.title);
      if (w.kind !== 'G') bucket(countryBy, w.country).push(w.title);
      (w.kind === 'M' ? manga : w.kind === 'G' ? gn : comics).push(w.title);
    }
    for (const e of mangaBy) {
      if (e[1].length < 2) continue;
      this.cur = [MANGA];
      this.addMulti('mman:' + e[0], 4, hu ? 'Melyik mang\u00E1k alkot\u00F3ja ' + e[0] + '?' : 'Which of these manga were created by ' + e[0] + '?', e[1], minus(manga, e[1]));
    }
    for (const e of writerBy) {
      if (e[1].length < 2) continue;
      const ts = [];
      for (const w of works) if (w.kind === 'G') ts.push(pubTopic(w.pub));
      this.cur = topicsOf(ts);
      this.addMulti('mwri:' + e[0], 4, hu ? 'Melyik k\u00E9pregényeket \u00EDrta ' + e[0] + '?' : 'Which of these comics did ' + e[0] + ' write?', e[1], minus(gn, e[1]));
    }
    for (const e of countryBy) {
      const land = this.country(e[0]);
      if (!land) continue;
      const ts = [];
      for (const w of works) if (w.kind !== 'G') ts.push(w.kind === 'M' ? MANGA : countryTopic(w.country));
      this.cur = topicsOf(ts);
      this.addMulti('mland:' + e[0], 3, hu ? 'Melyik k\u00E9pregények sz\u00E1rmaznak ' + land[1] + '?' : 'Which of these comics come from ' + enCountry(land[0]) + '?', e[1], minus(comics, e[1]));
    }
  }

  daily(day) {
    const r = new Run(this, new JRandom(BigInt(day) * 1000003n + 17n), new Set());
    const levels = [1, 1, 1, 2, 2, 2, 3, 3, 4, 4], out = [];
    for (const lv of levels) {
      let q = null;
      for (let d = 0; d < 4 && !q; d++) {
        q = r.pick(true, lv + d, 4);
        if (!q && d > 0 && lv - d >= 1) q = r.pick(true, lv - d, 4);
      }
      if (q) out.push(q);
    }
    return out;
  }
}

// ---------------------------------------------------------------- "Who am I?" (who.cpp)
const WHO_LAB = {
  pub: [['dc', 'DC', 'DC'], ['marvel', 'Marvel', 'Marvel'], ['image', 'Image', 'Image'], ['darkhorse', 'Dark Horse', 'Dark Horse'], ['other', 'Egy\u00E9b kiad\u00F3', 'Other publisher']],
  sex: [['M', 'F\u00E9rfi', 'Male'], ['F', 'N\u0151', 'Female'], ['X', 'Egy\u00E9b', 'Other']],
  species: [['H', 'Ember', 'Human'], ['M', 'Mut\u00E1ns', 'Mutant'], ['A', 'F\u00F6ld\u00F6nk\u00EDv\u00FCli', 'Alien'], ['R', 'G\u00E9p / mesters\u00E9ges', 'Machine / artificial'],
    ['G', 'Isten / kozmikus l\u00E9ny', 'God / cosmic being'], ['B', '\u00C1llat', 'Animal'], ['X', 'Sz\u00F6rny / term\u00E9szetfeletti', 'Monster / supernatural']],
  yn: [['1', 'Igen', 'Yes'], ['0', 'Nem', 'No']],
  role: [['H', 'H\u0151s', 'Hero'], ['A', 'Antih\u0151s', 'Antihero'], ['V', 'Gonosz', 'Villain']],
  src: [['A', 'Baleset / tudom\u00E1ny', 'Accident / science'], ['B', 'Sz\u00FClet\u00E9s\u00E9t\u0151l fogva', 'Born with it'], ['T', 'Technol\u00F3gia / felszerel\u00E9s', 'Technology / gear'],
    ['M', 'M\u00E1gia / misztikum', 'Magic / mysticism'], ['S', 'Kik\u00E9pz\u00E9s / \u00FCgyess\u00E9g', 'Training / skill'], ['C', 'Isteni / kozmikus', 'Divine / cosmic']],
  color: [['R', 'Piros', 'Red'], ['B', 'K\u00E9k', 'Blue'], ['K', 'Fekete', 'Black'], ['G', 'Z\u00F6ld', 'Green'], ['Y', 'S\u00E1rga', 'Yellow'], ['P', 'Lila', 'Purple'],
    ['W', 'Feh\u00E9r / ez\u00FCst', 'White / silver'], ['O', 'Narancs', 'Orange'], ['N', 'Barna / sz\u00FCrke', 'Brown / grey']],
  world: [['E', 'F\u00F6ld', 'Earth'], ['S', 'M\u00E1s bolyg\u00F3 / vil\u00E1g\u0171r', 'Other planet / space'], ['X', 'M\u00E1s birodalom / dimenzi\u00F3', 'Other realm / dimension']],
  powers: [['S', 'Szuper er\u0151', 'Super strength'], ['V', 'Szuper gyorsas\u00E1g', 'Super speed'], ['D', 'Sebezhetetlens\u00E9g', 'Invulnerability'],
    ['P', 'Telep\u00E1tia / telekin\u00E9zis', 'Telepathy / telekinesis'], ['E', 'Energia- / elemi er\u0151k', 'Energy / elemental powers'], ['H', 'Regener\u00E1ci\u00F3', 'Regeneration'],
    ['C', 'Alak- / m\u00E9retv\u00E1ltoztat\u00E1s', 'Shape / size change'], ['A', 'Fokozott \u00E9rz\u00E9kek', 'Heightened senses'], ['W', 'M\u00E1gia', 'Magic'], ['G', 'Zseni\u00E1lis elme', 'Genius mind'],
    ['F', 'Harcm\u0171v\u00E9szet / fegyverek', 'Martial arts / weapons']],
  team: [['avengers', 'Bossz\u00FA\u00E1ll\u00F3k', 'Avengers'], ['xmen', 'X-Men', 'X-Men'], ['ff', 'Fantasztikus N\u00E9gyes', 'Fantastic Four'], ['guardians', 'A galaxis \u0151rz\u0151i', 'Guardians of the Galaxy'],
    ['sinister', 'Balj\u00F3s Hatos', 'Sinister Six'], ['defenders', 'V\u00E9delmez\u0151k', 'Defenders'], ['jla', 'Igazs\u00E1g Lig\u00E1ja', 'Justice League'], ['titans', 'Tini Tit\u00E1nok', 'Teen Titans'],
    ['jsa', 'Amerikai Igazs\u00E1g T\u00E1rsas\u00E1ga', 'Justice Society of America'], ['squad', '\u00D6ngyilkos osztag', 'Suicide Squad'], ['glc', 'Z\u00F6ld L\u00E1mp\u00E1s Alakulat', 'Green Lantern Corps']]
};
function whoLab(table, k, hu) { const l = table.find(x => x[0] === k); return l ? (hu ? l[1] : l[2]) : k; }
function whoGame(data, hu, rnd) {
  const attrs = [], chars = [];
  const A = (id, h, e, type) => attrs.push({id, label: hu ? h : e, type});
  A('pub', 'Kiad\u00F3', 'Publisher', 's'); A('sex', 'Nem', 'Gender', 's'); A('species', 'Faj', 'Species', 's'); A('fly', 'Tud rep\u00FClni', 'Can fly', 's');
  for (const p of WHO_LAB.powers) A(p[0], p[1], p[2], 's');
  A('role', 'Szerep', 'Role', 's'); A('mask', '\u00C1larcot / maszkot visel', 'Wears a mask', 's'); A('src', 'Erej\u00E9nek forr\u00E1sa', 'Source of power', 's');
  A('color', 'Jelmez f\u0151 sz\u00EDne', 'Main costume colour', 's'); A('world', 'Honnan sz\u00E1rmazik', 'Where from', 's');
  A('secret', 'Titkos szem\u00E9lyazonoss\u00E1ga van', 'Has a secret identity', 's'); A('decade', 'Megjelen\u00E9s \u00E9vtizede', 'Decade of debut', 'd'); A('teams', 'Csapat', 'Team', 't');
  for (let line of data.split('\n')) {
    if (line.endsWith('\r')) line = line.slice(0, -1);
    if (!line || line[0] === '#') continue;
    const f = line.split('|');
    if (f.length < 14) continue;
    const a = [], one = (t, k) => a.push({k, t: whoLab(t, k, hu)});
    one(WHO_LAB.pub, f[2]); one(WHO_LAB.sex, f[4]); one(WHO_LAB.species, f[5]); one(WHO_LAB.yn, f[6]);
    for (const p of WHO_LAB.powers) one(WHO_LAB.yn, f[7].includes(p[0]) ? '1' : '0');
    one(WHO_LAB.role, f[8]); one(WHO_LAB.yn, f[9]);
    one(WHO_LAB.src, f[10]); one(WHO_LAB.color, f[11]); one(WHO_LAB.world, f[12]); one(WHO_LAB.yn, f[13]);
    const year = parseInt(f[3], 10) || 0, dec = Math.trunc(year / 10) * 10;
    a.push({k: dec, t: hu ? dec + '-as \u00E9vek' : dec + 's'});
    const keys = [];
    let text = '';
    if (f.length > 14 && f[14].trim()) for (const tk of f[14].split(';')) { keys.push(tk); text += (text ? ', ' : '') + whoLab(WHO_LAB.team, tk, hu); }
    if (!keys.length) text = hu ? 'Nincs csapata' : 'No team';
    a.push({k: keys, t: text});
    const both = f[1], tl = both.indexOf('~');
    chars.push({id: f[0], name: tl < 0 ? both : hu ? both.slice(0, tl) : both.slice(tl + 1), a});
  }
  const target = chars.length ? rnd.nextInt(chars.length) : 0;
  return {attrs, chars, target};
}

// ---------------------------------------------------------------- routes (api.cpp: quiz_route)
const quizBanks = {}, quizRuns = [];
let quizFacts = null, quizWho = null;
async function quizText(name) {
  const r = await realFetch('quiz/' + name);
  if (!r.ok) fail(500, 'quiz/' + name);
  return r.text();
}
async function quizBank(hu) {
  const key = hu ? 'hu' : 'en';
  if (!quizBanks[key]) {
    if (quizFacts === null) quizFacts = await quizText('facts.txt');
    quizBanks[key] = new Bank(quizFacts, hu);
  }
  return quizBanks[key];
}
const quizTopicSet = b => new Set(Array.isArray(b.topics) ? b.topics.filter(x => typeof x === 'string') : []);
const questionJson = (q, multi) => ({text: q.text, level: q.level, options: q.options, right: q.correct.map((c, i) => (c ? i : -1)).filter(i => i >= 0), multi});
function dailyStatsJson() {
  const d = dailyOf(S.daily || {}, todayBasic(), QUIZ_DAILY);
  return {today: d[0] >= 0 ? d[0] : null, best: d[1], days: d[2], perfect: d[3], streak: d[4], longest: d[5]};
}
const randomId = () => { const a = new Uint8Array(8); crypto.getRandomValues(a); return Array.from(a, x => x.toString(16).padStart(2, '0')).join(''); };
async function quizRoute(r, b) {
  const hu = b.lang === 'hu';
  if (r === 'quiz/new') {
    const bk = await quizBank(hu), t = quizTopicSet(b), id = randomId();
    quizRuns.push([id, bk.newRun(new JRandom(), t)]);
    if (quizRuns.length > 8) quizRuns.shift();
    return {run: id, total: bk.size(t)};
  }
  if (r === 'quiz/next') {
    const e = quizRuns.find(x => x[0] === (typeof b.run === 'string' ? b.run : 'null'));
    if (!e) fail(404, 'Nincs ilyen játék');
    const q = e[1].next(num(b.streak, 0));
    return questionJson(q, q.multi());
  }
  if (r === 'quiz/stats') {
    const w = whoStats(), best = [];
    for (let d = 1; d <= WHO_LEVELS; d++) best.push(w[whoBest(d)]);
    return {daily: dailyStatsJson(), who: best, count: QUIZ_DAILY};
  }
  if (r === 'quiz/daily') {
    const bk = await quizBank(hu), day = todayBasic();
    const m = dailyStatsJson();
    m.day = day; m.count = QUIZ_DAILY; m.questions = bk.daily(parseInt(day, 10)).map(q => questionJson(q, false));
    return m;
  }
  if (r === 'quiz/daily/done') {
    const day = typeof b.day === 'string' ? b.day : 'null';
    if (/^\d{8}$/.test(day)) {
      S.daily = S.daily || {};
      if (!(day in S.daily)) { S.daily[day] = Math.max(0, Math.min(QUIZ_DAILY, num(b.score, 0))); saveSoon(); }
    }
    return dailyStatsJson();
  }
  if (r === 'quiz/who2') {
    if (quizWho === null) quizWho = await quizText('who.txt');
    const g = whoGame(quizWho, hu, new JRandom());
    g.best = whoStats()[whoBest(1)];
    return g;
  }
  if (r === 'quiz/who/done') {
    const level = Math.max(1, Math.min(WHO_LEVELS, num(b.level, 1)));
    const w = whoStats();
    whoGameCount(w, level, num(b.score, 0), num(b.found, 0), num(b.first, 0), num(b.characters, 10));
    S.who = w; saveSoon();
    return {best: w[whoBest(level)]};
  }
  if (r === 'quiz/game/done') { S.quizGames = (S.quizGames || 0) + 1; saveSoon(); return {}; }
  fail(404, 'Nincs ilyen: ' + r);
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
    queue: S.queue, formats: 'CBZ/ZIP, CBR/RAR (RAR4, RAR5), CB7/7Z, CBT/TAR (gz/xz/bz2 is), PDF, EPUB, MOBI/AZW3 (DRM nélkül), képmappák és képek (JPG, PNG, WebP, GIF, BMP, TIFF, HEIC*, AVIF*)', cacheSize: coverBytes, dataDir: 'Safari (iOS)', portable: false, removedCount: 0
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
const SUPPORTED = ['cbz', 'zip', 'cbr', 'rar', 'cb7', '7z', 'cbt', 'tar', 'pdf', 'epub', 'mobi', 'azw', 'azw3', 'prc', 'pdb', 'tgz', 'tbz', 'tbz2', 'txz', 'tlz', 'gz', 'xz', 'bz2', 'lzma'];
/* In two steps: first every file is looked into and its cover is made, so that the comics are in the library (and can be read) after a
   moment; then the files are copied into the database one after the other. Until that is over a comic is read from the picked file. */
/** known: name and size -> id of the comics that are there. */
async function addFile(file, known) {
  const name = file.name, e = extOf(name), same = name + '|' + file.size;
  if (known.has(same)) return {id: known.get(same)};
  const kind = await sniffKind(file, name);
  if (!kind || kind === 'image' || (!SUPPORTED.includes(e) && kind !== 'mobi')) fail(415, 'Nem támogatott fájl: ' + name);
  const c = {id: S.next++, title: titleFromName(name), path: name, folder: '', size: file.size, added: now(), modified: file.lastModified || 0, kind, type: 'PDF', pages: 0,
    page: 0, scrollFrac: 0, lastRead: 0, finished: false, finishedAt: 0, favorite: false, direction: -1, rotation: '', coverPage: 0, bookmarks: [], rating: 0, note: '', ratedAt: 0, cv: 0};
  known.set(same, c.id);
  let doc = null;
  try {
    doc = await openBlob(c, file);
    c.slow = doc.slow;                                          // (unpacked later, see tidy)
    if (doc.kind === 'pdf') doc = null;                         // drawn by pdf.js in the window
    if (doc) {
      if (!doc.names.length) fail(422, 'A fájlban nem található megjeleníthető kép.');
      c.pages = doc.names.length;
      c.type = formatName(c);
      await drawCover(c, doc).then(b => { coverBytes += b.size; }).catch(() => { coverFailed.add(coverKey(c)); });
    }
    c.copying = 1;                                              // (its file is not there yet: see boot)
    waiting.set(c.id, file);
    S.comics[c.id] = c;
    if (doc) keepIndex(doc);
    changed();
  } catch (err) {
    known.delete(same);
    throw err;
  } finally { if (doc) doc.close(); }
  return {id: c.id, fresh: true};
}
/** Copies the files of the comics that were added. Gives back what did not work: [{name, error}]. */
let copying = null;
function copyWaiting() {
  if (!copying) copying = (async () => {
    const failed = [];
    let n = 0;
    while (waiting.size) {
      const [id, file] = waiting.entries().next().value, c = byId(id);
      if (!c) { waiting.delete(id); continue; }                 // (removed meanwhile)
      try {
        await filePut(id, file);
        delete c.copying;
        waiting.delete(id);
        if (byId(id) !== c) await fileDel(id);
        if (++n % 10 === 0) await saveNow();
      } catch (e) {
        waiting.delete(id);
        failed.push({name: file.name, error: (e && e.name === 'QuotaExceededError' ? 'Nincs elég tárhely: ' : 'Nem sikerült: ') + file.name});
        if (byId(id) === c) { dropComic(c); autoCollections(); changed(); }
      }
    }
    await saveNow();
    return failed;
  })().finally(() => { copying = null; tidy(); });
  return copying;
}
function dropComic(c) {
  closeDoc(c.id);
  const ck = coverKey(c);
  removeComic(c.id);
  fileDel(c.id).catch(() => {});
  idb('covers', 'readwrite', s => s.delete(ck)).catch(() => {});
}
/** Several pictures that were picked together make one comic (the phone has no folders to add): a CBZ made of them, sorted by name. */
function imageSetTitle(names) {
  const stems = names.map(strip);
  let p = stems[0];
  if (stems.length > 1) {
    for (const t of stems) { let i = 0; while (i < p.length && i < t.length && p[i] === t[i]) i++; p = p.slice(0, i); }
    p = p.replace(/[\s_.\-#([]+$/, '').replace(/[0-9]+$/, '').replace(/[\s_.\-#([]+$/, '');
    if (Array.from(p).length < 3) {
      const d = new Date(), l = setting('language', 'system'), hu = l === 'hu' || (l === 'system' && /^hu/i.test(navigator.language || ''));
      return (hu ? 'Képek ' : 'Images ') + d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + pad2(d.getMinutes());
    }
  }
  return p.replace(/[\\/:*?"<>|]/g, '_');
}
async function addImages(imgs, known) {
  if (imgs.reduce((n, f) => n + f.size, 0) > 700e6) fail(413, 'Túl sok kép egyszerre – válassz kevesebbet.');
  const z = new JSZip(), used = new Set();
  imgs.slice().sort((a, b) => natCmp(a.name, b.name)).forEach((f, i) => {
    let n = f.name || 'kep' + (i + 1) + '.jpg';
    if (used.has(n.toLowerCase())) n = String(i + 1).padStart(4, '0') + '_' + n;
    used.add(n.toLowerCase());
    z.file(n, f);
  });
  const blob = await z.generateAsync({type: 'blob', compression: 'STORE'});
  const file = new File([blob], imageSetTitle(imgs.map(f => f.name || 'kep.jpg')) + '.cbz', {type: 'application/zip', lastModified: Math.max.apply(null, imgs.map(f => f.lastModified || 0))});
  return addFile(file, known);
}
async function addFiles(files) {
  const ids = [], failed = [], known = new Map(comics().map(c => [c.path + '|' + c.size, c.id]));
  let added = 0;
  scanning = true;
  const message = e => (e instanceof HttpError ? e.message : 'Nem sikerült: ');
  try {
    const imgs = [], rest = [];
    for (const f of files) ((await sniffKind(f, f.name).catch(() => '')) === 'image' ? imgs : rest).push(f);
    if (imgs.length) {
      scanMessage = 'scan:' + imgs[0].name;
      try { const r = await addImages(imgs, known); ids.push(r.id); if (r.fresh) added++; }
      catch (e) { const m = message(e); imgs.forEach(f => failed.push({name: f.name, error: e instanceof HttpError ? m : m + f.name})); }
    }
    // a few at a time; the library shows them as they come
    const found = [];
    let next = 0;
    const lane = async () => {
      while (next < rest.length) {
        const i = next++, f = rest[i];
        scanMessage = 'scan:' + f.name;
        try { const r = await addFile(f, known); found[i] = r.id; if (r.fresh) added++; }
        catch (e) { const m = message(e); failed.push({name: f.name, error: e instanceof HttpError ? m : m + f.name}); }
      }
    };
    await Promise.all(Array.from({length: coverLanes()}, lane));
    found.forEach(id => { if (id) ids.push(id); });
    autoCollections();
    changed();
    await saveNow();
  } finally { scanning = false; scanMessage = added ? 'added:' + added : ''; }
  return {ids, failed, added, copied: copyWaiting()};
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
  root.quizBest = settingInt('quiz_best', 0); root.quizGames = S.quizGames || 0; root.daily = S.daily || {}; root.who = whoStats();
  addFlag('transfer'); saveSoon();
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
  if (root.daily && typeof root.daily === 'object') for (const [k, v] of Object.entries(root.daily)) if (typeof v === 'number' && (!(k in S.daily) || v > S.daily[k])) S.daily[k] = Math.trunc(v);
  if (Array.isArray(root.who)) { const w = whoStats(); for (let i = 0; i < w.length && i < root.who.length; i++) if (typeof root.who[i] === 'number') w[i] = Math.max(w[i], Math.trunc(root.who[i])); S.who = w; }
  if (typeof root.quizBest === 'number' && root.quizBest > settingInt('quiz_best', 0)) S.settings.quiz_best = String(Math.trunc(root.quizBest));
  if (typeof root.quizGames === 'number') S.quizGames = Math.max(S.quizGames || 0, Math.trunc(root.quizGames));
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
/** Another file that got the same number would have other pages (nothing is taken from the memory of the browser then). */
const fileVersion = c => c.size.toString(36) + '-' + (c.added || 0).toString(36);
async function route(r, q, b) {
  const num1 = k => { const v = q.get(k); if (v === null || v === '' || !/^-?\d+$/.test(v)) fail(400, 'Hiányzó adat'); return Number(v); };
  const bid = () => { if (b.id === undefined || b.id === null) fail(400, 'Hibás azonosító'); return findComic(jstring(b.id)); };
  switch (r) {
    case 'ping': return {library: version, scanning: scanning || waiting.size > 0, scanMessage: !scanning && waiting.size ? 'copy:' + waiting.size : scanMessage, open: unlocked ? reopen.splice(0) : [], locked: !unlocked, updated,
      lost: lostCopies.splice(0).length};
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
      if ('memory_limit' in b) applyMemoryLimit();
      if ('auto_collections' in b || 'auto_collections_single' in b) { autoCollections(); changed(); }
      else saveSoon();                                          // (the library is as it was: the window need not load it again)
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
        dropComic(c);
        n++;
      }
      changed(); saveNow();
      return {ok: true, removed: n};
    }
    case 'trash': {
      dropComic(bid()); changed(); saveNow(); return ok();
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
      const c = bid(), doc = await openDoc(c.id, 'read');
      if (doc.kind === 'pdf') c.type = 'PDF';
      else {
        if (!doc.names.length) fail(422, 'A fájlban nem található megjeleníthető kép.');
        c.pages = doc.names.length; c.type = formatName(c);
      }
      const m = comicFull(c);
      m.mangaHint = c.direction < 0 && doc.info.includes('<Manga>YesAndRightToLeft</Manga>');
      m.format = formatName(c); m.pdf = doc.kind === 'pdf'; m.pdfjs = doc.kind === 'pdf';
      m.rot = Array.from(doc.rot);
      m.v = fileVersion(c);
      S.reading = {id: c.id, at: now(), n: S.reading && S.reading.id === c.id ? S.reading.n : 0};       // (opened again if iOS ends the app, see boot)
      saveSoon();
      return m;
    }
    case 'pdfinfo': {
      const c = bid(), doc = await openDoc(c.id, 'read');
      if (doc.kind !== 'pdf') fail(400, 'Nem PDF');
      const pages = Math.max(0, Math.min(OPEN_LIMIT, num(b.pages, 0)));
      doc.rot = rotParse(c.rotation, pages);
      c.pages = pages; c.type = 'PDF'; saveSoon();
      return {ok: true, rot: Array.from(doc.rot)};
    }
    case 'close': restDoc(num(b.id, 0)); S.reading = null; changed(); return ok();
    // a finger is on this comic: it is opened, and its first page is read, before the click is over
    case 'warm': {
      const c = bid();
      if (c.slow) return {pdf: true, page: 0, pages: 0, rot: []};       // (its pages cannot be read alone, see tidy: that work waits for the click)
      const doc = await openDoc(c.id), n = doc.names.length;
      if (doc.kind === 'pdf' || !n) return {pdf: true, page: 0, pages: c.pages || 0, rot: []};
      const page = c.finished ? 0 : Math.max(0, Math.min(n - 1, c.page || 0));
      doc.pageBlob(page).catch(() => {});
      return {page, pages: n, rot: Array.from(doc.rot), v: fileVersion(c), fits: false};
    }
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
      keepIndex(doc);
      return {w, h};
    }
    case 'panels': {
      const rtl = b.rtl === true || b.rtl === 1 || q.get('rtl') === '1';
      if (b.data) {
        const bm = await createImageBitmap(b64blob(jstring(b.data), 'image/jpeg')).catch(() => fail(400, 'Hibás kép'));
        return {panels: await panelsOf(bm, 0, rtl).finally(() => bm.close && bm.close())};
      }
      const doc = await openDoc(num1('id')), n = num1('n');
      if (n < 0 || n >= doc.names.length) fail(404, 'Nincs ilyen oldal');
      const bm = await createImageBitmap(await doc.pageBlob(n)).catch(() => fail(500, 'Nem támogatott vagy sérült képformátum: ' + doc.names[n]));
      return {panels: await panelsOf(bm, doc.rot[n], rtl).finally(() => bm.close && bm.close())};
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
      const c = bid(), before = c.page;
      c.page = num(b.page, c.page);
      if (S.reading && S.reading.id === c.id) { S.reading.at = now(); if (c.page !== before) S.reading.n = 0; }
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
    case 'level': return levelJson();
    case 'level/quiz': { const bonus = quizBonus(num(b.score, 0)); if (bonus > 0) { S.lvQuiz += bonus; saveSoon(); } return levelJson(); }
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
    default:
      if (r.startsWith('quiz/')) return quizRoute(r, b);
      return fail(404, 'Nincs ilyen: ' + r);
  }
}

/* Part 4: the bridge between the unchanged web UI and this back end: a fetch() shim for /api/..., a message channel
   for the service worker (pictures, covers) and the file picker. */

const base = new URL('.', location.href).pathname;
const realFetch = window.fetch.bind(window);
let booted = null, updated = false;     // updated: a newer version of the app has been installed while this one is running
let reopen = [];                        // the comic that the window has to open by itself (see startAgain)

// ---------------------------------------------------------------- what iOS does in the background
/* While a web app is not on the screen, iOS can end the process that keeps its database and its service worker. After that nothing can be saved
   and no picture comes, until the page is loaded again. So the app looks around when it is back on the screen, and starts again at the same
   page if it has to. What is not saved yet goes over in window.name: that needs no database. */
let startedAgain = 0, looking = false;
const pause = ms => new Promise(ok => setTimeout(ok, ms));
const within = (p, ms) => Promise.race([p, pause(ms).then(() => { throw new Error('time'); })]);
async function healthy() {
  try { await within(idb('kv', 'readonly', s => s.count()), 5000); } catch (e) { return false; }
  if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return true;
  // the service worker answers this by itself; without it the question goes out to the web server, which has no such file
  return within(realFetch('api/alive').then(r => r.status === 200), 6000).catch(() => false);
}
async function lookAround() {
  if (looking || document.hidden || !S) return;
  looking = true;
  try {
    while (!(await healthy()) && (await pause(500), !(await healthy()))) {
      // (the quiz needs neither pictures nor the database; adding files ends by itself)
      if (!scanning && !waiting.size && !document.querySelector('#page-quiz.on')) { startAgain(); break; }
      await pause(2000);
    }
  } finally { looking = false; }
}
function startAgain() {
  if (now() - startedAgain < 30000) return;                     // it has not helped just now
  window.name = 'crp-again' + JSON.stringify({at: now(), state: S, open: openNow() ? openNow().id : 0});
  location.reload();
}
document.addEventListener('visibilitychange', lookAround);
addEventListener('pageshow', e => { if (e.persisted) lookAround(); });

/** Comics whose files were still being copied when the app was closed: there is nothing to read in them. How many: the window tells it, see ping. */
const lostCopies = [];
async function dropHalfCopied() {
  const l = comics().filter(c => c.copying);
  if (!l.length) return;
  const there = new Set(await idb('files', 'readonly', s => s.getAllKeys()));
  for (const c of l) {
    if (there.has(c.id)) { delete c.copying; continue; }
    lostCopies.push(c.title);
    dropComic(c);
  }
  autoCollections();
  changed();
}
/** Files that were copied but did not get into the library (Safari was closed while many were being added): they are put in now. */
async function findLost() {
  const lost = (await idb('files', 'readonly', s => s.getAllKeys())).filter(k => !S.comics[k]);
  if (!lost.length) return;
  S.next = Math.max(S.next, Math.max.apply(null, lost) + 1);
  for (const k of lost) {
    const f = await fileGet(k);
    try { if (f && f.name) { await addFile(f, new Map(comics().map(c => [c.path + '|' + c.size, c.id]))); await copyWaiting(); } } catch (e) { /* not a comic */ }
    await fileDel(k);
  }
  autoCollections();
  changed();
}
async function boot() {
  let again = null;
  if (window.name.startsWith('crp-again')) {
    try { again = JSON.parse(window.name.slice(9)); } catch (e) { /* the saved state then */ }
    window.name = '';
  }
  const state = again ? again.state : await kvGet('state');
  S = state || fresh();
  const d = fresh();
  for (const k of Object.keys(d)) if (S[k] === undefined) S[k] = d[k];
  // the comic that was being read is opened again: after a new start of our own, or when iOS ended the app a short time ago (not twice in a row)
  const r = S.reading;
  if (again) { startedAgain = again.at; saveNow(); if (again.open) reopen.push(again.open); }
  else if (r && now() - r.at < 1800000 && !r.n && S.comics[r.id]) { r.n = 1; saveNow(); reopen.push(r.id); }
  if (state) await dropHalfCopied().catch(() => {});
  if (state) setTimeout(() => findLost().catch(() => {}).then(tidy), 4000);
  dropPieces().catch(() => {});
  unlocked = !pinEnabled();
  const keys = await coverKeys().catch(() => []);
  coverBytes = 0;
  // sizes of the covers are not worth a scan; the settings page shows the number of covers times a typical size
  coverBytes = keys.length * 24000;
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator) {
    const wasControlled = !!navigator.serviceWorker.controller;
    if (wasControlled) navigator.serviceWorker.addEventListener('controllerchange', () => { updated = true; });     // the window asks for a restart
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

// pictures, covers and PDF files: the window gets them straight from here (see below), the service worker asks for the others
async function serveBinary(url) {
  await ready();
  const u = new URL(url, location.href), r = u.pathname.slice(base.length + 4), q = u.searchParams;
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
    if (r === 'preview') return {status: 404};                  // (making a small picture of a page takes as long here as the page itself)
    if (r === 'file') {
      const b = await fileGet(Number(q.get('id')));
      return b ? {status: 200, blob: b, type: 'application/pdf'} : {status: 404};
    }
  } catch (e) { return {status: e instanceof HttpError ? e.code : 500}; }
  return {status: 404};
}
// ---------------------------------------------------------------- pictures of the window
/* An address like api/page?id=…&n=… goes from the window to the service worker, from there back to this script, and the picture goes the same
   way: through three processes, with a copy at each step. What the scripts of the window ask for (img.src = …) is given to them directly
   instead; only pictures that are written into HTML take the long way. */
const PICTURE = /^(?:.*\/)?api\/(page|cover|preview)\?/, SRC = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
const coverUrls = new Map();                                    // address -> blob address: covers that were shown stay at hand
const plain = u => (u.startsWith('http') ? u.slice(u.indexOf('api/')) : u);
function takePicture(img, addr) {
  const turn = img._turn = (img._turn || 0) + 1, cover = addr.startsWith('api/cover?'), had = cover ? coverUrls.get(addr) : null;
  img._addr = addr;
  if (had) { SRC.set.call(img, had); return; }
  // until it is there the picture says that it is on its way
  let come;
  const coming = new Promise(res => { come = res; });
  Object.defineProperty(img, 'complete', {configurable: true, get: () => false});
  img.decode = () => coming.then(() => HTMLImageElement.prototype.decode.call(img));
  const over = () => { if (img._turn !== turn) return false; delete img.complete; delete img.decode; return true; };
  serveBinary(addr).catch(() => ({status: 500})).then(r => {
    if (!over()) { come(); return; }
    if (r.status !== 200 || !r.blob) { come(); img.dispatchEvent(new Event('error')); return; }
    const u = URL.createObjectURL(r.blob);
    if (cover) {
      coverUrls.set(addr, u);
      if (coverUrls.size > (memMB() ? 400 : 1500)) { const k = coverUrls.keys().next().value; URL.revokeObjectURL(coverUrls.get(k)); coverUrls.delete(k); }
    } else {
      const done = () => { img.removeEventListener('load', done); img.removeEventListener('error', done); URL.revokeObjectURL(u); };
      img.addEventListener('load', done); img.addEventListener('error', done);
    }
    SRC.set.call(img, u);
    come();
  });
}
if (SRC && SRC.set) Object.defineProperty(HTMLImageElement.prototype, 'src', {
  configurable: true, enumerable: true,
  get() { return this._addr || SRC.get.call(this); },
  set(v) {
    v = String(v);
    if (PICTURE.test(v)) { takePicture(this, plain(v)); return; }
    if (this._addr) { this._addr = ''; this._turn++; delete this.complete; delete this.decode; }
    SRC.set.call(this, v);
  }
});

/** A cover that was at hand cannot be read any more (iOS has let go of it in the background): it is asked for again, once. */
document.addEventListener('error', e => {
  const img = e.target, at = img instanceof HTMLImageElement && !img._again && img.getAttribute('src') || '';
  if (!at.startsWith('blob:')) return;
  for (const [addr, u] of coverUrls) {
    if (u !== at) continue;
    coverUrls.delete(addr);
    img._again = 1;
    e.stopImmediatePropagation();
    takePicture(img, addr);
    return;
  }
}, true);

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
  /** The address of a cover that is at hand, for HTML. */
  known: addr => coverUrls.get(addr) || '',
  pickFiles,
  async add(files) { await ready(); const r = await addFiles(files); return r; },
  async file(id) { await ready(); const b = await fileGet(id); if (!b) throw new Error('A fájl nem található'); return b; },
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
