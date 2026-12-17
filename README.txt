COMIC READER PRO – iPhone / iPad (Safari, Home Screen web app)  v3.13
=====================================================================

MAGYAR
------
Mi ez?  Minimális, internet nélkül működő képregényolvasó iPhone-ra és iPadre,
10–100 képregényre optimalizálva. Kvíz nincs benne. Telepítés nélkül (App
Store nélkül), a Safariból a Főképernyőre téve ikonként, teljes képernyőn fut.
Tud: CBZ/ZIP és PDF olvasás, borítók, keresés, oldalanként mentett pozíció,
jobbról balra (manga) mód, csúsztatás / koppintás lapozás, dupla koppintás =
nagyítás. CBR/RAR/7z nem támogatott (alakítsd CBZ-re).

Követelmények: iOS/iPadOS 15 vagy újabb, Safari. Egy GitHub-fiók (ingyenes).
Semmi mást nem kell telepíteni. Az app nem használ hálózatot a fájljaidhoz,
mindent csak a készüléken tárol (böngészőadatbázis), nem tölt fel semmit.

1) Feltöltés GitHubra (egyszer)
   - github.com → New repository, név pl. "comicreader", Public.
   - Add file → Upload files → válaszd ki EZT A ZIP-ET kicsomagolva
     (a Fájlok appban koppints a zipre, majd jelöld ki az összes fájlt). A fájlok
     mind egy szinten vannak, mappa nincs. Commit changes.
   - Settings → Pages → Source: "Deploy from a branch", Branch: main, / (root) → Save.
   - 1–2 perc múlva a cím: https://FELHASZNALONEV.github.io/comicreader/
2) Telepítés a Főképernyőre
   - Nyisd meg a címet SAFARIBAN (nem más böngészőben).
   - Megosztás gomb → "Főképernyőhöz adás" → Hozzáadás.
3) Használat
   - Indítsd az ikonról, "Hozzáadás": válassz CBZ/ZIP/PDF fájlokat a Fájlok appból.
   - Az első megnyitás után internet nélkül is megy.
   - A képregények az alkalmazás saját tárhelyére másolódnak. Törlés: a borítón az ×.
Tipp: a tárhely a készülék szabad helyétől függ; ha az iOS tárhelyet szabadít fel,
a Főképernyőre tett app adatait védi, böngészőfülön futva viszont törölhet.
Frissítés: töltsd fel az új fájlokat ugyanabba a repóba (felülírás), az app
a következő indításkor frissül.
Fontos: a GitHub Pages ingyenes csomagban nyilvános, de csak az alkalmazás kódját
tartalmazza; a képregényeid sosem kerülnek GitHubra.

ENGLISH
-------
What is it?  A minimal offline comic reader for iPhone and iPad, tuned for 10–100
comics, no quiz. No App Store: put it on the Home Screen from Safari and it runs
full screen like an app. Reads CBZ/ZIP and PDF, covers, search, saved position,
right-to-left (manga) mode, swipe/tap to turn pages, double-tap to zoom.
CBR/RAR/7z are not supported (convert to CBZ).

Requirements: iOS/iPadOS 15 or newer, Safari, and a free GitHub account.
Nothing else to install. Your comics never leave the device (stored in the
browser database); nothing is uploaded.

1) Publish on GitHub (once)
   - github.com → New repository (e.g. "comicreader"), Public.
   - Add file → Upload files → upload ALL files of this zip (unzip in the Files
     app first; all files are flat, no folders) → Commit changes.
   - Settings → Pages → Deploy from a branch → main, / (root) → Save.
   - After 1–2 minutes: https://USERNAME.github.io/comicreader/
2) Install: open that address in SAFARI → Share → Add to Home Screen.
3) Use: open from the icon, tap "Add", pick CBZ/ZIP/PDF files from Files.
   Works offline after the first launch. Remove a comic with the × on its cover.
Update: upload the new files over the old ones in the same repository.
The repository contains only the app code, never your comics.

LICENCES
--------
Comic Reader Pro web app: © the author, all rights reserved for the app code.
JSZip 3.10.1 – MIT (or GPL-3.0-or-later) – Stuart Knightley et al.
PDF.js 3.11.174 – Apache License 2.0 – Mozilla and contributors
 (http://www.apache.org/licenses/LICENSE-2.0).
