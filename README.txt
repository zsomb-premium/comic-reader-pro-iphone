Comic Reader Pro 4.3 - iPhone / iPad (weboldal / web app)
==========================================================

MAGYAR
------
Offline képregényolvasó iPhone-ra és iPadre. Ugyanaz a felület és ugyanazok a funkciók, mint a
Windows/Linux/Android változatban: könyvtár, gyűjtemények, statisztika, szint, beállítások, PIN-zár, témák,
magyar/angol nyelv; az olvasóban 2 oldalas nézet, oldalak elforgatása, panelenkénti olvasás, vágás (margók
levágása), könyvjelzők, oldal-miniatűrök, értékelés és jegyzet, duplikátumkeresés, előzmények exportja/importja.
A képregény-kvíz, a napi kihívás, a "Ki vagyok én?" játék és a kitűzők is megvannak, és a kvíz ugyanazokat a kérdéseket
adja, mint a többi változat (a napi kihívás mindenhol ugyanaz).

Formátumok: CBZ/ZIP, CBR/RAR (minden fajtája a RAR 1.5-től a RAR 7-ig, a "solid" is), CB7/7Z, CBT/TAR (gz/xz/bz2 is),
PDF, EPUB (képes), MOBI/AZW3 (DRM nélkül), képfájlok (JPG, PNG, WebP, GIF, BMP; a TIFF, HEIC és AVIF csak annyira,
amennyit a Safari megjelenít). Egyszerre kiválasztott több kép egyetlen képregény lesz (név szerint rendezve) - ez a
képmappa megfelelője, mert a Safari nem tud mappát megnyitni. Nem támogatott: jelszóval védett vagy több fájlra darabolt
(part1, part2...) archívum, DRM-es Kindle fájl.

Követelmények
  - iOS / iPadOS 15 vagy újabb, Safari
  - egy ingyenes GitHub-fiók (a weboldal tárhelyének)
  - ~10-100 képregény ajánlott, de 100 felett is használható, amíg a készüléken van hely a másolatoknak (ugyanannyi
    helyet foglalnak, mint maguk a fájlok; ha betelik, az alkalmazás szól)

Telepítés (minden Safariból megy, számítógép nem kell)
  1. Pakold ki ezt a zipet (Fájlok alkalmazás). A fájlok mind egy szinten vannak - ez szándékos, mert az
     iPad-es Safari nem tud mappát feltölteni a GitHubra.
  2. github.com: Sign in -> New repository (pl. "kepregeny", Public) -> "uploading an existing file".
  3. Húzd/válaszd be az összes kicsomagolt fájlt (az assets.pack is kell!), majd Commit changes.
  4. Settings -> Pages -> Source: "Deploy from a branch" -> Branch: main, mappa: / (root) -> Save.
  5. 1-2 perc múlva a cím: https://FELHASZNALONEV.github.io/kepregeny/ - nyisd meg Safariban.
  6. Megosztás gomb -> "Főképernyőhöz adás". Innentől saját alkalmazásként indul, internet nélkül is.
  A Pro és a Light kiadást két külön GitHub-tárolóba (repository) töltsd fel; egy címen belül sem zavarják egymást
  (külön adatbázist és tárat használnak).

Frissítés régebbi változatról (a könyvtár, a beállítások és a statisztika megmarad)
  1. Töltsd fel az új zip kicsomagolt fájljait ugyanabba a GitHub-tárolóba (Add file -> Upload files), majd Commit
     changes: az azonos nevű régi fájlok helyére kerülnek.
  2. 1-2 perc múlva indítsd el az alkalmazást internetkapcsolattal, és várj fél percet: ilyenkor tölti le az új
     változatot. Ezután zárd be teljesen (az alkalmazásváltóban húzd felfelé), és indítsd el újra: már az új fut. A
     4.2-es változattól kezdve az alkalmazás ezt magától jelzi, és felajánlja az újraindítást.
  Ne töröld az alkalmazást a főképernyőről, mert azzal a könyvtár is elvész.

Újdonságok a 4.3-ban
  - Gyorsabb hozzáadás és borítók: a borítók külön szálakon készülnek, és a képregények azonnal bekerülnek a könyvtárba,
    olvashatóan; a fájlok átmásolása ezután, a háttérben megy (a könyvtár felső sora kiírja, mennyi van hátra).
    Számítógépen, Chrome-ban mérve 150 képregénynél (7,3 GB): az első 2,4 helyett 0,5 másodperc múlva látszik, a képernyő
    6,3 helyett 1,4 másodperc alatt telik meg borítókkal, és 123 helyett 35 másodperc alatt bent van mind.
  - Szinte azonnali megnyitás: az alkalmazás már akkor előkészíti a képregényt, amikor az ujjad a borítóra ér. A Safari
    motorjában mérve a koppintástól az oldalig 0,13 helyett 0,04 másodperc telik el. A bezárt képregények egy ideig
    készenlétben maradnak.
  - Simább oldalváltás a könyvtár, a Statisztika és a többi oldal között: eddig minden oldalváltás után újra betöltötte az
    egész könyvtárat.
  - A kitűzők a Statisztika oldal legalján vannak.
  - Javítva:
      - A napi kihívás, a "Ki vagyok én?" és a végeredményük egy-két másodperc után eltűnhetett, és a kvízmenü jött vissza.
        Most egy megkezdett játékhoz másik oldalról is vissza lehet térni.
      - A Statisztika szintkártyáján és a Beállításokban a szövegek és a gombok iPhone-on egymásra csúsztak. Az iPhone-on
        és iPaden értelmetlen beállítások (mappák, Lomtár) eltűntek.
      - A RAR 1.5-2.x képregények megjegyzést tartalmazó fájljai nem nyíltak meg.

Újdonságok a 4.2.1-ben
  - Minden CBR megnyílik: a "solid" tömörítésű RAR4 is, ami eddig nem, és a régi RAR 1.5-2.x is. A kicsomagolást a RAR
    készítőjének kódja (UnRAR) végzi.
  - A "solid" CBR és a CB7 oldalai is azonnal megjelennek: az alkalmazás a hozzáadás után a háttérben egyszer kicsomagolja
    őket. Ha előtte nyitod meg, olvasható, csak a hátsó oldalakra kell néhány másodpercet várni.
  - A CBT fájlokat sem tölti be többé egészben a memóriába.
  - Ha az iOS a háttérben leállítja az alkalmazás tárát, eddig "Ez az oldal nem jeleníthető meg" hiba jött, és semmi nem
    mentődött, amíg újra nem indítottad. Most visszatéréskor magától rendbe jön, és ugyanannál az oldalnál folytatja.
  - Ha az iOS olvasás közben teljesen bezárta az alkalmazást, és fél órán belül visszatérsz, ugyanott nyílik meg.

Újdonságok a 4.2-ben
  - Sokkal gyorsabb hozzáadás: a képregények azonnal, sorban megjelennek a borítójukkal, közben is lehet olvasni.
    Számítógépen, Chrome-ban mérve 120 képregénynél (6,1 GB) az első képernyő 60 helyett 2,6 másodperc alatt telt meg.
  - A nagy CBZ, CBR, PDF és EPUB fájlokból csak a szükséges részt olvassa, nem az egészet a memóriába.
  - Ha a hozzáadás félbeszakad, a már átmásolt képregények a következő indításkor visszakerülnek a könyvtárba.
  - Új panelenkénti olvasás: ha egy oldalon nem ismeri fel biztosan a paneleket, a teljes oldalt mutatja; a ferde
    paneleket a saját körvonalukkal emeli ki; a következő oldalt előre elkészíti.

Használat
  - Első indításkor az oldal egyszer újratölt (ekkor települ az offline tár) - ez normális.
  - Hozzáadás -> Fájlok megnyitása...: válaszd ki a képregényeket (Fájlok / iCloud Drive / Letöltések), akár egyszerre
    százat is. Sorban megjelennek, és azonnal olvashatók. Hagyd nyitva az alkalmazást, amíg a könyvtár felső sorában
    a "Másolás az eszközre" felirat látszik; ha félbeszakad, a már átmásoltak megmaradnak, a többi kikerül a
    könyvtárból (az alkalmazás szól), azokat add hozzá újra.
    A fájlok másolata a készülék böngészőtárában marad (az eredetihez nem nyúl).
  - Előzmények átvitele másik eszközre: Beállítások -> előzmények exportja (JSON) / importja.
    Az előzményfájl a kvíz-eredményeket és a napi kihívások eredményeit is viszi, és a Pro és a Light kiadás
    között is átjárható.
  - Kiegészítés: ha a Safari-adatokat törlöd vagy az alkalmazást eltávolítod, a könyvtár is elvész -
    előtte exportáld az előzményeket. Az iOS korlátozhatja a böngészőtárat, ezért
    érdemes a főképernyős ikonról használni.
  - Biztonság: nincs internetes kérés az oldal betöltése után, a képregényfájlokból nem ír vissza semmit.
    Opcionális PIN-zár a Beállításokban.

Ismert korlátok: valódi iPhone-on/iPaden nem tudtam kipróbálni, csak számítógépen, a Safari motorjában (WebKit) és
Chrome-ban (a TIFF/HEIC/AVIF megjelenítése a Safari verzióján múlik). A legtöbb fájlból csak az éppen kellő részt olvassa
be, de a 160 MB feletti 7Z egészben kerül a memóriába, ezért 500 MB felett gondot okozhat, és a hátsó oldalai lassabbak
(ilyenkor érdemes CBZ-vé alakítani). A "solid" CBR és a CB7 háttérben futó kicsomagolásához átmenetileg a képregény
méretének 2-3-szorosa kell szabad helyként; ha nincs annyi, a fájl úgy marad, ahogy van, és lassabban, de olvasható. Ha
szűkös a memória, a Beállítások > Teljesítmény > Memóriakorlát 500 MB / 1 GB / 2 GB értéke kisebb felbontásban mutatja a
nagy oldalakat; ez nem kemény korlát, a Safari alapmemóriája nem számít bele. Az olvasó "teljes képernyő" gombja iOS-en
rejtett.

ENGLISH
-------
An offline comic reader for iPhone and iPad, with the same interface and features as the Windows/Linux/
Android versions: library, collections, statistics, level, settings, PIN lock, themes, Hungarian/
English; in the reader 2-page view, page rotation, panel-by-panel reading, crop, bookmarks, thumbnails,
ratings and notes, duplicate finder, history export/import.
The comic quiz, the daily challenge, "Who am I?" and the badges are included, and the quiz asks the same questions as in
the other versions (the daily challenge is the same everywhere).

Formats: CBZ/ZIP, CBR/RAR (every kind from RAR 1.5 to RAR 7, "solid" too), CB7/7Z, CBT/TAR (gz/xz/bz2 too), PDF, EPUB
(image-based), MOBI/AZW3 (without DRM), image files (JPG, PNG, WebP, GIF, BMP; TIFF, HEIC and AVIF only as far as Safari
shows them). Several pictures picked together become one comic (sorted by name) - this replaces image folders, because
Safari cannot open a folder. Not supported: password-protected archives, archives split into several files (part1,
part2...), DRM-protected Kindle files.

Requirements
  - iOS / iPadOS 15 or newer, Safari
  - a free GitHub account (to host the web page)
  - designed for roughly 10-100 comics; more than 100 work too, as long as the device has room for the copies (they take
    as much storage as the files; the app tells you when it is full)

Installation (all in Safari, no computer needed)
  1. Unzip this file (Files app). All files are in one flat folder on purpose: Safari on iPad cannot upload
     folders to GitHub.
  2. github.com: Sign in -> New repository (e.g. "comics", Public) -> "uploading an existing file".
  3. Add ALL unzipped files (assets.pack is required), then Commit changes.
  4. Settings -> Pages -> Source: "Deploy from a branch" -> Branch: main, folder: / (root) -> Save.
  5. After 1-2 minutes open https://USERNAME.github.io/comics/ in Safari.
  6. Share button -> "Add to Home Screen". It then starts like an app and works offline.
  Put the Pro and the Light edition into two separate GitHub repositories; even under one address they do not
  disturb each other (they use their own database and storage).

Updating from an older version (the library, settings and statistics are kept)
  1. Upload the unzipped files of the new zip into the same GitHub repository (Add file -> Upload files), then Commit
     changes: they replace the old files of the same name.
  2. After 1-2 minutes start the app with an internet connection and wait half a minute: it downloads the new version
     now. Then close it completely (swipe it up in the app switcher) and start it again: the new version runs. From
     version 4.2 on the app tells you about this by itself and offers to restart.
  Do not delete the app from the home screen: the library would be lost with it.

New in 4.3
  - Faster adding and covers: covers are made on threads of their own, and the comics are in the library at once and can be
    read; the files are copied after that, in the background (the top line of the library says how many are left).
    Measured in Chrome on a computer with 150 comics (7.3 GB): the first one shows after 0.5 seconds instead of 2.4, the
    screen is full of covers after 1.4 seconds instead of 6.3, and all of them are in after 35 seconds instead of 123.
  - Comics open almost at once: the app prepares a comic as soon as your finger is on its cover. Measured in the engine of
    Safari, the page is there 0.04 seconds after the tap instead of 0.13. Closed comics stay ready for a while.
  - Smoother changes between the library, the statistics and the other pages: until now the whole library was loaded again
    after every change of the page.
  - The badges are at the very bottom of the Statistics page.
  - Fixed:
      - The daily challenge, "Who am I?" and their results could disappear after a second or two, and the quiz menu came
        back. Now you can even return from another page to a game that you have started.
      - On the level card of the Statistics page and in the Settings texts and buttons overlapped on iPhones. Settings that
        make no sense on iPhone and iPad (folders, Trash) are gone.
      - Files with a comment in RAR 1.5-2.x comics did not open.

New in 4.2.1
  - Every CBR opens: "solid" RAR4 too, which did not until now, and old RAR 1.5-2.x files. The unpacking is done by the
    code of the maker of RAR (UnRAR).
  - The pages of "solid" CBR and of CB7 comics show at once too: after adding, the app unpacks them once in the
    background. If you open one before that, you can read it, only the later pages take a few seconds.
  - CBT files are not read into the memory as a whole any more.
  - When iOS ended the storage of the app in the background, "This page cannot be shown" came up and nothing was saved
    until you started the app again. Now it puts itself right when you come back, and goes on at the same page.
  - If iOS closed the app completely while you were reading and you come back within half an hour, it opens at the same
    place.

New in 4.2
  - Much faster adding: the comics show at once, one by one, with their covers, and you can read meanwhile. Measured in
    Chrome on a computer with 120 comics (6.1 GB), the first screen was full after 2.6 seconds instead of 60.
  - Only the needed parts of big CBZ, CBR, PDF and EPUB files are read, not the whole file into the memory.
  - If adding is interrupted, the comics copied so far come back into the library at the next start.
  - New panel-by-panel reading: a page whose panels are not recognised for certain is shown whole; slanted panels are
    highlighted along their own outline; the next page is prepared in advance.

Usage
  - On the first start the page reloads once (the offline store is being installed) - this is normal.
  - Add -> Open files...: choose comics (Files / iCloud Drive / Downloads), even a hundred at once. They appear one by
    one and can be read at once. Keep the app open while the top line of the library says "Copying to the device"; if it
    is interrupted, the comics copied so far are kept, the others leave the library (the app tells you), add them again.
    A copy stays in the browser storage of the device; the original is never touched.
  - Moving history to another device: Settings -> export history (JSON) / import history. The history file also
    carries the quiz results and the daily challenge results, and works between the Pro and the Light edition.
  - Note: clearing Safari data or deleting the home-screen app removes the library - export your history
    first. Use the app from the home-screen icon so iOS keeps its storage.
  - Security: after the page has loaded there are no internet requests; comic files are only read.
    Optional PIN lock in Settings.

Known limits: not tested on a real iPhone/iPad, only on a computer, in the engine of Safari (WebKit) and in Chrome
(whether TIFF/HEIC/AVIF show depends on the Safari version). Of most files only the needed part is read, but a 7Z over
160 MB goes into the memory whole, so it may cause trouble above ~500 MB, and its later pages are slower (it is worth
converting it to CBZ). Unpacking "solid" CBR and CB7 comics in the background needs 2-3 times the size of the comic as
free space for a moment; if there is not enough, the file stays as it is, and can be read more slowly. If memory is
tight, Settings > Performance > Memory limit, 500 MB / 1 GB / 2 GB, shows big pages at a lower resolution; it is not a
hard limit, Safari's own base memory is not counted. The reader's "full screen" button is hidden on iOS.

LICENCES / LICENCEK
===================

Comic Reader Pro is our own work; the icon and the background patterns are our own drawings.
A Comic Reader Pro saját fejlesztés; az ikon és a háttérminták saját rajzok.

This package contains the following open-source components (full licence texts below):
A csomag a következő nyílt forrású összetevőket tartalmazza (a teljes licencszövegek lent):

  - JSZip 3.10.1 (ZIP/CBZ/EPUB reading) - MIT, chosen from the MIT / GPLv3 dual licence (T)
  - UnRAR 7.0.7 (RAR/CBR unpacking, its core as WebAssembly) - UnRAR licence (W); built with parts of wasi-libc and of
    the LLVM C++ library - Apache License 2.0 with the LLVM exception (the text under M)
  - libarchive.js 2.0.2 (WebAssembly) - MIT (U), with libarchive (7z, packed TAR) - BSD 2-Clause (G),
    zlib (L), bzip2 (K), xz / liblzma (J)
  - pdf.js 4.10.38 (PDF drawing, legacy build for iOS 15) - Apache License 2.0 (the text under M), with the
    Foxit/PDFium standard fonts - BSD 3-Clause (P), Liberation fonts - SIL OFL 1.1 (Q) and the Adobe CMaps -
    BSD 3-Clause (S)
  - Inter typeface - SIL Open Font License 1.1 (D)
  - Material Icons - Apache License 2.0 (the text under M)


D. Inter typeface (SIL Open Font License 1.1)
---------------------------------------------

    Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter) Inter-Italic[opsz,wght].ttf: Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter)

    This Font Software is licensed under the SIL Open Font License, Version 1.1.
    This license is copied below, and is also available with a FAQ at:
    http://scripts.sil.org/OFL


    -----------------------------------------------------------
    SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
    -----------------------------------------------------------

    PREAMBLE
    The goals of the Open Font License (OFL) are to stimulate worldwide
    development of collaborative font projects, to support the font creation
    efforts of academic and linguistic communities, and to provide a free and
    open framework in which fonts may be shared and improved in partnership
    with others.

    The OFL allows the licensed fonts to be used, studied, modified and
    redistributed freely as long as they are not sold by themselves. The
    fonts, including any derivative works, can be bundled, embedded,
    redistributed and/or sold with any software provided that any reserved
    names are not used by derivative works. The fonts and derivatives,
    however, cannot be released under any other type of license. The
    requirement for fonts to remain under this license does not apply
    to any document created using the fonts or their derivatives.

    DEFINITIONS
    "Font Software" refers to the set of files released by the Copyright
    Holder(s) under this license and clearly marked as such. This may
    include source files, build scripts and documentation.

    "Reserved Font Name" refers to any names specified as such after the
    copyright statement(s).

    "Original Version" refers to the collection of Font Software components as
    distributed by the Copyright Holder(s).

    "Modified Version" refers to any derivative made by adding to, deleting,
    or substituting -- in part or in whole -- any of the components of the
    Original Version, by changing formats or by porting the Font Software to a
    new environment.

    "Author" refers to any designer, engineer, programmer, technical
    writer or other person who contributed to the Font Software.

    PERMISSION & CONDITIONS
    Permission is hereby granted, free of charge, to any person obtaining
    a copy of the Font Software, to use, study, copy, merge, embed, modify,
    redistribute, and sell modified and unmodified copies of the Font
    Software, subject to the following conditions:

    1) Neither the Font Software nor any of its individual components,
    in Original or Modified Versions, may be sold by itself.

    2) Original or Modified Versions of the Font Software may be bundled,
    redistributed and/or sold with any software, provided that each copy
    contains the above copyright notice and this license. These can be
    included either as stand-alone text files, human-readable headers or
    in the appropriate machine-readable metadata fields within text or
    binary files as long as those fields can be easily viewed by the user.

    3) No Modified Version of the Font Software may use the Reserved Font
    Name(s) unless explicit written permission is granted by the corresponding
    Copyright Holder. This restriction only applies to the primary font name as
    presented to the users.

    4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
    Software shall not be used to promote, endorse or advertise any
    Modified Version, except to acknowledge the contribution(s) of the
    Copyright Holder(s) and the Author(s) or with their explicit written
    permission.

    5) The Font Software, modified or unmodified, in part or in whole,
    must be distributed entirely under this license, and must not be
    distributed under any other license. The requirement for fonts to
    remain under this license does not apply to any document created
    using the Font Software.

    TERMINATION
    This license becomes null and void if any of the above conditions are
    not met.

    DISCLAIMER
    THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
    EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
    MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
    OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
    COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
    INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
    DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
    FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
    OTHER DEALINGS IN THE FONT SOFTWARE.

G. libarchive 3.7.2 (BSD 2-Clause)
----------------------------------

    The libarchive distribution as a whole is Copyright by Tim Kientzle
    and is subject to the copyright notice reproduced at the bottom of
    this file.

    Each individual file in this distribution should have a clear
    copyright/licensing statement at the beginning of the file.  If any do
    not, please let me know and I will rectify it.  The following is
    intended to summarize the copyright status of the individual files;
    the actual statements in the files are controlling.

    * Except as listed below, all C sources (including .c and .h files)
      and documentation files are subject to the copyright notice reproduced
      at the bottom of this file.

    * The following source files are also subject in whole or in part to
      a 3-clause UC Regents copyright; please read the individual source
      files for details:
       libarchive/archive_read_support_filter_compress.c
       libarchive/archive_write_add_filter_compress.c
       libarchive/mtree.5

    * The following source files are in the public domain:
       libarchive/archive_getdate.c

    * The following source files are triple-licensed with the ability to choose
      from CC0 1.0 Universal, OpenSSL or Apache 2.0 licenses:
       libarchive/archive_blake2.h
       libarchive/archive_blake2_impl.h
       libarchive/archive_blake2s_ref.c
       libarchive/archive_blake2sp_ref.c

    * The build files---including Makefiles, configure scripts,
      and auxiliary scripts used as part of the compile process---have
      widely varying licensing terms.  Please check individual files before
      distributing them to see if those restrictions apply to you.

    I intend for all new source code to use the license below and hope over
    time to replace code with other licenses with new implementations that
    do use the license below.  The varying licensing of the build scripts
    seems to be an unavoidable mess.


    Copyright (c) 2003-2018 <author(s)>
    All rights reserved.

    Redistribution and use in source and binary forms, with or without
    modification, are permitted provided that the following conditions
    are met:
    1. Redistributions of source code must retain the above copyright
       notice, this list of conditions and the following disclaimer
       in this position and unchanged.
    2. Redistributions in binary form must reproduce the above copyright
       notice, this list of conditions and the following disclaimer in the
       documentation and/or other materials provided with the distribution.

    THIS SOFTWARE IS PROVIDED BY THE AUTHOR(S) ``AS IS'' AND ANY EXPRESS OR
    IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES
    OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED.
    IN NO EVENT SHALL THE AUTHOR(S) BE LIABLE FOR ANY DIRECT, INDIRECT,
    INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT
    NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
    DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
    THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
    (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF
    THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

J. xz / liblzma 5.4.5 (public domain)
-------------------------------------

    liblzma is in the public domain. / A liblzma közkincs.
    The xz tools, scripts and documentation are not part of this program.

K. bzip2 1.0.8 (bzip2 licence)
------------------------------


    --------------------------------------------------------------------------

    This program, "bzip2", the associated library "libbzip2", and all
    documentation, are copyright (C) 1996-2019 Julian R Seward.  All
    rights reserved.

    Redistribution and use in source and binary forms, with or without
    modification, are permitted provided that the following conditions
    are met:

    1. Redistributions of source code must retain the above copyright
       notice, this list of conditions and the following disclaimer.

    2. The origin of this software must not be misrepresented; you must 
       not claim that you wrote the original software.  If you use this 
       software in a product, an acknowledgment in the product 
       documentation would be appreciated but is not required.

    3. Altered source versions must be plainly marked as such, and must
       not be misrepresented as being the original software.

    4. The name of the author may not be used to endorse or promote 
       products derived from this software without specific prior written 
       permission.

    THIS SOFTWARE IS PROVIDED BY THE AUTHOR ``AS IS'' AND ANY EXPRESS
    OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
    WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
    ARE DISCLAIMED.  IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY
    DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
    DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE
    GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
    INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY,
    WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING
    NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
    SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

    Julian Seward, jseward@acm.org
    bzip2/libbzip2 version 1.0.8 of 13 July 2019

    --------------------------------------------------------------------------

L. zlib 1.3 (zlib licence)
--------------------------

    Format: http://www.debian.org/doc/packaging-manuals/copyright-format/1.0/
    Upstream-Name: zlib
    Upstream-Contact: zlib@gzip.org
    Source: http://zlib.net/
    Comment: This is the pre-packaged Debian Linux version of the zlib compression
     library.  It was packaged by Michael Alan Dorman <mdorman@debian.org>
     from sources originally retrieved from ftp.uu.net in the directory
     /pub/archiving/zip/zlib as the file zlib-1.0.4.tar.gz.
     .
     The deflate format used by zlib was defined by Phil Katz. The deflate
     and zlib specifications were written by Peter Deutsch. Thanks to all the
     people who reported problems and suggested various improvements in zlib;
     they are too numerous to cite here.
    Files-Excluded:
     contrib/ada
     contrib/amd64
     contrib/asm686
     contrib/blast
     contrib/delphi
     contrib/dotzlib
     contrib/gcc_gvmat64
     contrib/infback9
     contrib/inflate86
     contrib/iostream
     contrib/iostream2
     contrib/iostream3
     contrib/masmx64
     contrib/masmx86
     contrib/pascal
     contrib/puff
     contrib/testzlib
     contrib/untgz
     contrib/vstudio
     doc/rfc1950.txt
     doc/rfc1951.txt
     doc/rfc1952.txt
     win32

    Files: *
    Copyright: 1995-2013 Jean-loup Gailly and Mark Adler
    License: Zlib

    Files: amiga/Makefile.pup
    Copyright: 1998 by Andreas R. Kleinert
    License: Zlib

    Files: contrib/minizip/*
    Copyright: 1998-2010 Gilles Vollant
               2007-2008 Even Rouault
               2009-2010 Mathias Svensson
    License: Zlib

    Files: debian/*
    Copyright: 2000-2017 Mark Brown
    License: Zlib

    License: Zlib
     This software is provided 'as-is', without any express or implied
     warranty.  In no event will the authors be held liable for any damages
     arising from the use of this software.
     .
     Permission is granted to anyone to use this software for any purpose,
     including commercial applications, and to alter it and redistribute it
     freely, subject to the following restrictions:
     .
     1. The origin of this software must not be misrepresented; you must not
        claim that you wrote the original software. If you use this software
        in a product, an acknowledgment in the product documentation would be
        appreciated but is not required.
     2. Altered source versions must be plainly marked as such, and must not be
        misrepresented as being the original software.
     3. This notice may not be removed or altered from any source distribution.
     .
     Jean-loup Gailly        Mark Adler
     jloup@gzip.org          madler@alumni.caltech.edu
     .
     If you use the zlib library in a product, we would appreciate *not* receiving
     lengthy legal documents to sign.  The sources are provided for free but without
     warranty of any kind.  The library has been entirely written by Jean-loup
     Gailly and Mark Adler; it does not include third-party code.
     .
     If you redistribute modified sources, we would appreciate that you include in
     the file ChangeLog history information documenting your changes.  Please read
     the FAQ for more information on the distribution of modified source versions.

M. pdf.js 6.5 (4.10.38 in the Windows 7 and iPhone/iPad packages) (Apache License 2.0)
------------------------------------------------------------------------------------


                                     Apache License
                               Version 2.0, January 2004
                            http://www.apache.org/licenses/

       TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

       1. Definitions.

          "License" shall mean the terms and conditions for use, reproduction,
          and distribution as defined by Sections 1 through 9 of this document.

          "Licensor" shall mean the copyright owner or entity authorized by
          the copyright owner that is granting the License.

          "Legal Entity" shall mean the union of the acting entity and all

    ...
    Wasm parts / wasm részek:

    File LICENSE_JBIG2:
    // Copyright 2014 The PDFium Authors
    //
    // Redistribution and use in source and binary forms, with or without
    // modification, are permitted provided that the following conditions are
    // met:
    //
    //    * Redistributions of source code must retain the above copyright
    // notice, this list of conditions and the following disclaimer.
    //    * Redistributions in binary form must reproduce the above
    // copyright notice, this list of conditions and the following disclaimer
    // in the documentation and/or other materials provided with the
    // distribution.
    //    * Neither the name of Google Inc. nor the names of its
    // contributors may be used to endorse or promote products derived from
    // this software without specific prior written permission.
    //
    // THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
    // "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
    // LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR
    // A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
    // OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
    // SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
    // LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
    // DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
    // THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
    // (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
    // OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
                                     Apache License
                               Version 2.0, January 2004
                            https://www.apache.org/licenses/
       TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION
       1. Definitions.
          "License" shall mean the terms and conditions for use, reproduction,
          and distribution as defined by Sections 1 through 9 of this document.
          "Licensor" shall mean the copyright owner or entity authorized by
          the copyright owner that is granting the License.
          "Legal Entity" shall mean the union of the acting entity and all
          other entities that control, are controlled by, or are under common
          control with that entity. For the purposes of this definition,
          "control" means (i) the power, direct or indirect, to cause the
          direction or management of such entity, whether by contract or
          otherwise, or (ii) ownership of fifty percent (50%) or more of the
          outstanding shares, or (iii) beneficial ownership of such entity.
          "You" (or "Your") shall mean an individual or Legal Entity
          exercising permissions granted by this License.
          "Source" form shall mean the preferred form for making modifications,
          including but not limited to software source code, documentation
          source, and configuration files.
          "Object" form shall mean any form resulting from mechanical
          transformation or translation of a Source form, including but
          not limited to compiled object code, generated documentation,
          and conversions to other media types.
          "Work" shall mean the work of authorship, whether in Source or
          Object form, made available under the License, as indicated by a
          copyright notice that is included in or attached to the work
          (an example is provided in the Appendix below).
          "Derivative Works" shall mean any work, whether in Source or Object
          form, that is based on (or derived from) the Work and for which the
          editorial revisions, annotations, elaborations, or other modifications
          represent, as a whole, an original work of authorship. For the purposes
          of this License, Derivative Works shall not include works that remain
          separable from, or merely link (or bind by name) to the interfaces of,
          the Work and Derivative Works thereof.
          "Contribution" shall mean any work of authorship, including
          the original version of the Work and any modifications or additions
          to that Work or Derivative Works thereof, that is intentionally
          submitted to Licensor for inclusion in the Work by the copyright owner
          or by an individual or Legal Entity authorized to submit on behalf of
          the copyright owner. For the purposes of this definition, "submitted"
          means any form of electronic, verbal, or written communication sent
          to the Licensor or its representatives, including but not limited to
          communication on electronic mailing lists, source code control systems,
          and issue tracking systems that are managed by, or on behalf of, the
          Licensor for the purpose of discussing and improving the Work, but
          excluding communication that is conspicuously marked or otherwise
          designated in writing by the copyright owner as "Not a Contribution."
          "Contributor" shall mean Licensor and any individual or Legal Entity
          on behalf of whom a Contribution has been received by Licensor and
          subsequently incorporated within the Work.
       2. Grant of Copyright License. Subject to the terms and conditions of
          this License, each Contributor hereby grants to You a perpetual,
          worldwide, non-exclusive, no-charge, royalty-free, irrevocable
          copyright license to reproduce, prepare Derivative Works of,
          publicly display, publicly perform, sublicense, and distribute the
          Work and such Derivative Works in Source or Object form.
       3. Grant of Patent License. Subject to the terms and conditions of
          this License, each Contributor hereby grants to You a perpetual,
          worldwide, non-exclusive, no-charge, royalty-free, irrevocable
          (except as stated in this section) patent license to make, have made,
          use, offer to sell, sell, import, and otherwise transfer the Work,
          where such license applies only to those patent claims licensable
          by such Contributor that are necessarily infringed by their
          Contribution(s) alone or by combination of their Contribution(s)
          with the Work to which such Contribution(s) was submitted. If You
          institute patent litigation against any entity (including a
          cross-claim or counterclaim in a lawsuit) alleging that the Work
          or a Contribution incorporated within the Work constitutes direct
          or contributory patent infringement, then any patent licenses
          granted to You under this License for that Work shall terminate
          as of the date such litigation is filed.
       4. Redistribution. You may reproduce and distribute copies of the
          Work or Derivative Works thereof in any medium, with or without
          modifications, and in Source or Object form, provided that You
          meet the following conditions:
          (a) You must give any other recipients of the Work or
              Derivative Works a copy of this License; and
          (b) You must cause any modified files to carry prominent notices
              stating that You changed the files; and
          (c) You must retain, in the Source form of any Derivative Works
              that You distribute, all copyright, patent, trademark, and
              attribution notices from the Source form of the Work,
              excluding those notices that do not pertain to any part of
              the Derivative Works; and
          (d) If the Work includes a "NOTICE" text file as part of its
              distribution, then any Derivative Works that You distribute must
              include a readable copy of the attribution notices contained
              within such NOTICE file, excluding those notices that do not
              pertain to any part of the Derivative Works, in at least one
              of the following places: within a NOTICE text file distributed
              as part of the Derivative Works; within the Source form or
              documentation, if provided along with the Derivative Works; or,
              within a display generated by the Derivative Works, if and
              wherever such third-party notices normally appear. The contents
              of the NOTICE file are for informational purposes only and
              do not modify the License. You may add Your own attribution
              notices within Derivative Works that You distribute, alongside
              or as an addendum to the NOTICE text from the Work, provided
              that such additional attribution notices cannot be construed
              as modifying the License.
          You may add Your own copyright statement to Your modifications and
          may provide additional or different license terms and conditions
          for use, reproduction, or distribution of Your modifications, or
          for any such Derivative Works as a whole, provided Your use,
          reproduction, and distribution of the Work otherwise complies with
          the conditions stated in this License.
       5. Submission of Contributions. Unless You explicitly state otherwise,
          any Contribution intentionally submitted for inclusion in the Work
          by You to the Licensor shall be under the terms and conditions of
          this License, without any additional terms or conditions.
          Notwithstanding the above, nothing herein shall supersede or modify
          the terms of any separate license agreement you may have executed
          with Licensor regarding such Contributions.
       6. Trademarks. This License does not grant permission to use the trade
          names, trademarks, service marks, or product names of the Licensor,
          except as required for reasonable and customary use in describing the
          origin of the Work and reproducing the content of the NOTICE file.
       7. Disclaimer of Warranty. Unless required by applicable law or
          agreed to in writing, Licensor provides the Work (and each
          Contributor provides its Contributions) on an "AS IS" BASIS,
          WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
          implied, including, without limitation, any warranties or conditions
          of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
          PARTICULAR PURPOSE. You are solely responsible for determining the
          appropriateness of using or redistributing the Work and assume any
          risks associated with Your exercise of permissions under this License.
       8. Limitation of Liability. In no event and under no legal theory,
          whether in tort (including negligence), contract, or otherwise,
          unless required by applicable law (such as deliberate and grossly
          negligent acts) or agreed to in writing, shall any Contributor be
          liable to You for damages, including any direct, indirect, special,
          incidental, or consequential damages of any character arising as a
          result of this License or out of the use or inability to use the
          Work (including but not limited to damages for loss of goodwill,
          work stoppage, computer failure or malfunction, or any and all
          other commercial damages or losses), even if such Contributor
          has been advised of the possibility of such damages.
       9. Accepting Warranty or Additional Liability. While redistributing
          the Work or Derivative Works thereof, You may choose to offer,
          and charge a fee for, acceptance of support, warranty, indemnity,
          or other liability obligations and/or rights consistent with this
          License. However, in accepting such obligations, You may act only
          on Your own behalf and on Your sole responsibility, not on behalf
          of any other Contributor, and only if You agree to indemnify,
          defend, and hold each Contributor harmless for any liability
          incurred by, or claims asserted against, such Contributor by reason
          of your accepting any such warranty or additional liability.
       END OF TERMS AND CONDITIONS
       APPENDIX: How to apply the Apache License to your work.
          To apply the Apache License to your work, attach the following
          boilerplate notice, with the fields enclosed by brackets "[]"
          replaced with your own identifying information. (Don't include
          the brackets!)  The text should be enclosed in the appropriate
          comment syntax for the file format. We also recommend that a
          file or class name and description of purpose be included on the
          same "printed page" as the copyright notice for easier
          identification within third-party archives.
       Copyright [yyyy] [name of copyright owner]
       Licensed under the Apache License, Version 2.0 (the "License");
       you may not use this file except in compliance with the License.
       You may obtain a copy of the License at
           https://www.apache.org/licenses/LICENSE-2.0
       Unless required by applicable law or agreed to in writing, software
       distributed under the License is distributed on an "AS IS" BASIS,
       WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
       See the License for the specific language governing permissions and
       limitations under the License.

    File LICENSE_OPENJPEG:
    /*
     * The copyright in this software is being made available under the 2-clauses 
     * BSD License, included below. This software may be subject to other third 
     * party and contributor rights, including patent rights, and no such rights
     * are granted under this license.
     *
     * Copyright (c) 2002-2014, Universite catholique de Louvain (UCL), Belgium
     * Copyright (c) 2002-2014, Professor Benoit Macq
     * Copyright (c) 2003-2014, Antonin Descampe
     * Copyright (c) 2003-2009, Francois-Olivier Devaux
     * Copyright (c) 2005, Herve Drolon, FreeImage Team
     * Copyright (c) 2002-2003, Yannick Verschueren
     * Copyright (c) 2001-2003, David Janssens
     * Copyright (c) 2011-2012, Centre National d'Etudes Spatiales (CNES), France 
     * Copyright (c) 2012, CS Systemes d'Information, France
     *
     * All rights reserved.
     *
     * Redistribution and use in source and binary forms, with or without
     * modification, are permitted provided that the following conditions
     * are met:
     * 1. Redistributions of source code must retain the above copyright
     *    notice, this list of conditions and the following disclaimer.
     * 2. Redistributions in binary form must reproduce the above copyright
     *    notice, this list of conditions and the following disclaimer in the
     *    documentation and/or other materials provided with the distribution.
     *
     * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS `AS IS'
     * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
     * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
     * ARE DISCLAIMED.  IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
     * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
     * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
     * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
     * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
     * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
     * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
     * POSSIBILITY OF SUCH DAMAGE.
     */

    File LICENSE_PDFJS_JBIG2:
    Copyright 2026 Mozilla Foundation

    Licensed under the Apache License, Version 2.0 (the "License");
    you may not use this file except in compliance with the License.
    You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

    Unless required by applicable law or agreed to in writing, software
    distributed under the License is distributed on an "AS IS" BASIS,
    WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
    See the License for the specific language governing permissions and
    limitations under the License.

    File LICENSE_PDFJS_OPENJPEG:
    Copyright (c) 2024, Mozilla Foundation

    Redistribution and use in source and binary forms, with or without
    modification, are permitted provided that the following conditions are met:

    1. Redistributions of source code must retain the above copyright notice, this
       list of conditions and the following disclaimer.

    2. Redistributions in binary form must reproduce the above copyright notice,
       this list of conditions and the following disclaimer in the documentation
       and/or other materials provided with the distribution.

    THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
    AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
    IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
    DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
    FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
    DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
    SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
    CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
    OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
    OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

    File LICENSE_PDFJS_QCMS:
    MIT License

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.

    File LICENSE_PDFJS_QUICKJS:
    MIT License

    Copyright (c) 2026 Mozilla Foundation

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in
    all copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL
    THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
    THE SOFTWARE.

    File LICENSE_QCMS:
    qcms
    Copyright (C) 2009-2024 Mozilla Corporation
    Copyright (C) 1998-2007 Marti Maria

    Permission is hereby granted, free of charge, to any person obtaining 
    a copy of this software and associated documentation files (the "Software"), 
    to deal in the Software without restriction, including without limitation 
    the rights to use, copy, modify, merge, publish, distribute, sublicense, 
    and/or sell copies of the Software, and to permit persons to whom the Software 
    is furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in 
    all copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, 
    EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO 
    THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND 
    NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE 
    LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION 
    OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION 
    WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

    File LICENSE_QUICKJS:
    QuickJS Javascript Engine

    Copyright (c) 2017-2021 Fabrice Bellard
    Copyright (c) 2017-2021 Charlie Gordon

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in
    all copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL
    THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
    THE SOFTWARE.

P. Foxit / PDFium standard fonts of pdf.js (BSD 3-Clause)
---------------------------------------------------------

    Copyright 2014 PDFium Authors. All rights reserved.

    Redistribution and use in source and binary forms, with or without
    modification, are permitted provided that the following conditions are
    met:

       * Redistributions of source code must retain the above copyright
    notice, this list of conditions and the following disclaimer.
       * Redistributions in binary form must reproduce the above
    copyright notice, this list of conditions and the following disclaimer
    in the documentation and/or other materials provided with the
    distribution.
       * Neither the name of Google Inc. nor the names of its
    contributors may be used to endorse or promote products derived from
    this software without specific prior written permission.

    THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
    "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
    LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR
    A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
    OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
    SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
    LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
    DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
    THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
    (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
    OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

Q. Liberation Sans fonts 2.x of pdf.js 4.10.38 (SIL Open Font License 1.1) - Windows 7 and iPhone/iPad packages
---------------------------------------------------------------------------------------------------------------

    Digitized data copyright (c) 2010 Google Corporation
    	with Reserved Font Arimo, Tinos and Cousine.
    Copyright (c) 2012 Red Hat, Inc.
    	with Reserved Font Name Liberation.

    This Font Software is licensed under the SIL Open Font License,
    Version 1.1.

    This license is copied below, and is also available with a FAQ at:
    http://scripts.sil.org/OFL

    SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007

    PREAMBLE The goals of the Open Font License (OFL) are to stimulate
    worldwide development of collaborative font projects, to support the font
    creation efforts of academic and linguistic communities, and to provide
    a free and open framework in which fonts may be shared and improved in
    partnership with others.

    The OFL allows the licensed fonts to be used, studied, modified and
    redistributed freely as long as they are not sold by themselves.
    The fonts, including any derivative works, can be bundled, embedded,
    redistributed and/or sold with any software provided that any reserved
    names are not used by derivative works.  The fonts and derivatives,
    however, cannot be released under any other type of license.  The
    requirement for fonts to remain under this license does not apply to
    any document created using the fonts or their derivatives.



    DEFINITIONS
    "Font Software" refers to the set of files released by the Copyright
    Holder(s) under this license and clearly marked as such.
    This may include source files, build scripts and documentation.

    "Reserved Font Name" refers to any names specified as such after the
    copyright statement(s).

    "Original Version" refers to the collection of Font Software components
    as distributed by the Copyright Holder(s).

    "Modified Version" refers to any derivative made by adding to, deleting,
    or substituting ? in part or in whole ?
    any of the components of the Original Version, by changing formats or
    by porting the Font Software to a new environment.

    "Author" refers to any designer, engineer, programmer, technical writer
    or other person who contributed to the Font Software.


    PERMISSION & CONDITIONS

    Permission is hereby granted, free of charge, to any person obtaining a
    copy of the Font Software, to use, study, copy, merge, embed, modify,
    redistribute, and sell modified and unmodified copies of the Font
    Software, subject to the following conditions:

    1) Neither the Font Software nor any of its individual components,in
       Original or Modified Versions, may be sold by itself.

    2) Original or Modified Versions of the Font Software may be bundled,
       redistributed and/or sold with any software, provided that each copy
       contains the above copyright notice and this license. These can be
       included either as stand-alone text files, human-readable headers or
       in the appropriate machine-readable metadata fields within text or
       binary files as long as those fields can be easily viewed by the user.

    3) No Modified Version of the Font Software may use the Reserved Font
       Name(s) unless explicit written permission is granted by the
       corresponding Copyright Holder. This restriction only applies to the
       primary font name as presented to the users.

    4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
       Software shall not be used to promote, endorse or advertise any
       Modified Version, except to acknowledge the contribution(s) of the
       Copyright Holder(s) and the Author(s) or with their explicit written
       permission.

    5) The Font Software, modified or unmodified, in part or in whole, must
       be distributed entirely under this license, and must not be distributed
       under any other license. The requirement for fonts to remain under
       this license does not apply to any document created using the Font
       Software.



    TERMINATION
    This license becomes null and void if any of the above conditions are not met.



    DISCLAIMER
    THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
    EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
    MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
    OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT.  IN NO EVENT SHALL THE
    COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
    INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
    DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
    FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM OTHER
    DEALINGS IN THE FONT SOFTWARE.

S. Adobe CMaps of pdf.js (BSD 3-Clause)
---------------------------------------

    -----------------------------------------------------------
    Copyright 1990-2009 Adobe Systems Incorporated.
    All rights reserved.

    Redistribution and use in source and binary forms, with or
    without modification, are permitted provided that the
    following conditions are met:

    Redistributions of source code must retain the above
    copyright notice, this list of conditions and the following
    disclaimer.

    Redistributions in binary form must reproduce the above
    copyright notice, this list of conditions and the following
    disclaimer in the documentation and/or other materials
    provided with the distribution.

    Neither the name of Adobe Systems Incorporated nor the names
    of its contributors may be used to endorse or promote
    products derived from this software without specific prior
    written permission.

    THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND
    CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES,
    INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF
    MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
    DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR
    CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
    SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT
    NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
    LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION)
    HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
    CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR
    OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
    SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
    -----------------------------------------------------------

T. JSZip 3.10.1 (MIT; the MIT licence was chosen from the MIT / GPLv3 dual licence)
-----------------------------------------------------------------------------------

    The MIT License
    ===============

    Copyright (c) 2009-2016 Stuart Knightley, David Duponchel, Franz Buchinger, António Afonso

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in
    all copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
    THE SOFTWARE.

U. libarchive.js 2.0.2 (MIT)
----------------------------

    MIT License

    Copyright (c) 2018 ნიკა

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.

W. UnRAR 7.0.7 (UnRAR licence) - RAR unpacking
----------------------------------------------

     ******    *****   ******   UnRAR - free utility for RAR archives
     **   **  **   **  **   **  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
     ******   *******  ******    License for use and distribution of
     **   **  **   **  **   **   ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
     **   **  **   **  **   **         FREE portable version
                                       ~~~~~~~~~~~~~~~~~~~~~

          The source code of UnRAR utility is freeware. This means:

       1. All copyrights to RAR and the utility UnRAR are exclusively
          owned by the author - Alexander Roshal.

       2. UnRAR source code may be used in any software to handle
          RAR archives without limitations free of charge, but cannot be
          used to develop RAR (WinRAR) compatible archiver and to
          re-create RAR compression algorithm, which is proprietary.
          Distribution of modified UnRAR source code in separate form
          or as a part of other software is permitted, provided that
          full text of this paragraph, starting from "UnRAR source code"
          words, is included in license, or in documentation if license
          is not available, and in source code comments of resulting package.

       3. The UnRAR utility may be freely distributed. It is allowed
          to distribute UnRAR inside of other software packages.

       4. THE RAR ARCHIVER AND THE UnRAR UTILITY ARE DISTRIBUTED "AS IS".
          NO WARRANTY OF ANY KIND IS EXPRESSED OR IMPLIED.  YOU USE AT
          YOUR OWN RISK. THE AUTHOR WILL NOT BE LIABLE FOR DATA LOSS,
          DAMAGES, LOSS OF PROFITS OR ANY OTHER KIND OF LOSS WHILE USING
          OR MISUSING THIS SOFTWARE.

       5. Installing and using the UnRAR utility signifies acceptance of
          these terms and conditions of the license.

       6. If you don't agree with terms of the license you must remove
          UnRAR files from your storage devices and cease to use the
          utility.

          Thank you for your interest in RAR and UnRAR.


                                                Alexander L. Roshal
