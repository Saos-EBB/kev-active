# kev-active – adhdActivated

Die laute Fassung meines Portfolios: Über mich, Projekte und Kontakt als ein Raum mit Schädel, Sägeblättern und Blut, gebaut in TypeScript ohne Frontend-Framework.

Live: https://kev-active.vercel.app/adhdActivated

| Route | Inhalt |
|---|---|
| `/` | leitet auf `/adhdActivated` weiter |
| `/adhdActivated` | der Raum (Startseite) |
| `/adhdActivated/about` | Über mich, mit Hammer und Tastatur |
| `/adhdActivated/projects` | Projekte, je Projekt ein Modell im Rahmen |
| `/adhdActivated/projects/<id>` | ein Projekt direkt geöffnet, z. B. `/adhdActivated/projects/yourbrand` |
| `/adhdActivated/contact` | Kontakt als Piñata |
| `/adhdActivated/end` | das Finale („END IT“) |
| `/adhdActivated/privacy`, `/adhdActivated/imprint` | Datenschutz, Impressum |
| `/agressiveIntro` | alter Name, leitet dauerhaft auf `/adhdActivated` weiter |

## Die Idee

Aus meiner eigenen Beschreibung der Seite (`pages/links/links.ts` in [kev-me](https://github.com/Saos-EBB/kev-me)):

> Dieselben Inhalte als Raum: Ein Sägeblatt trifft einen Schädel, und das Blut macht die Wege zu Über mich, Projekten und Kontakt erst sichtbar. Am Ende fliegen alle Blätter.

> Die laute Variante, bei der man etwas anfassen kann: Der Hammer zerschlägt die Tastatur, und was aus der Piñata fällt, lässt sich herumwerfen. Jeder Treffer schüttelt den Bildschirm, blitzt kurz auf und wirft Funken.

Die Inhalte sind dieselben wie auf der ruhigen Hauptseite [lessAdhd](https://kev-less.vercel.app/lessAdhd), nur anders erzählt. Nach dem ersten Klick ist alles freiwillig: Die Wörter öffnen ihre Seite direkt, oder die Führung (zwei Pfeile) klickt sich durch die Geschichte bis zum Ende.

Entstanden ist die Seite laut `git log` am 2026-11-01 als `/agressiveIntro` (ein Raum mit Werkzeug-Story), bekam am Tag darauf echte CC0-Modelle, Piñata, Führung, zweites Theme und Sprachwahl und wurde am 2026-11-02 als `/adhdActivated` zur Startseite von kev.dev. Die Effekte (Shake, Flash, Funken, Licht im Raum) kamen danach als „laute“ Ebene dazu; die letzten Commits vor der Abspaltung sind vor allem Performance-Arbeit für Handys.

## Die Technik dahinter

**Stack:** Vite 8 + TypeScript, kein Frontend-Framework. three.js für Schädel und Modelle, GSAP für Zeitabläufe, Lenis für weiches Scrollen, Canvas 2D für Wandfarbe und Spritzer. Kein Backend, kein `api/`.

**Eine Seite, ein Modul.** `pages/adhdActivated/aggressive-intro.ts` baut den ganzen Raum per Template-String auf und steuert Ablauf, Seiten, Führung und Finale. Die Szenen liegen daneben: `tool-scene.ts` (Hammer zerschlägt die Tastatur), `project-frame.ts` (das nächste Modell kickt das alte aus dem Rahmen), `pinata-burst.ts` (Lama-Piñata, Inhalt lässt sich werfen), `room-light.ts` (Licht, Schatten und spiegelnder Boden, gemalt mit Verläufen, nicht berechnet). Gemeinsame Drahtgitter-Bausteine in `wire-kit.ts`, Modell-Lader in `models.ts`.

**Pfad-Routing ohne Router.** `targetOf()` und `syncRoute()` in `aggressive-intro.ts` lesen `location.pathname` unter `/adhdActivated`; `setUrl()` schreibt per `history.pushState`, `popstate` öffnet wieder, was die Adresse nennt. Deep Links funktionieren, weil `vercel.json` alles unter `/adhdActivated/*` auf dieselbe HTML-Datei umschreibt. Für `npm run dev` und `npm run preview` macht das Plugin `site-routes` in `vite.config.ts` dieselben Weiterleitungen.

**Schädel-Szene.** `src/contact/skull/skull-scene.ts` (+ `blood.ts`, `parts.ts`): Nach dem Aufstieg ist alles eine geschlossene Funktion der Zeit, das Blut wird auf der GPU aus derselben Zeit berechnet. Deshalb kann reduzierte Bewegung einfach ans Ende springen.

**Modelle als Binärdateien.** `public/models/*.bin` enthalten nur Geometrie (Vertex- und Dreieckszahl, Positionen, Indizes), `models.ts` lädt sie direkt in eine `BufferGeometry`. Jedes Dreieck wird als Linie gezeichnet, die mit der Tiefe verblasst.

**Laute Ebene.** `loud.ts` + `loud.css` hängen an `data-fx="loud"`, das ein Inline-Skript in `index.html` setzt. Ohne das Attribut tun sie nichts. Vollbild-Blitze haben einen Mindestabstand (`FLASH_GAP`), nie drei pro Sekunde. Handys bekommen einmalig beim Laden eine leichtere Fassung ohne Effekte, die jedes Frame einen Vollbild-Canvas filtern oder zurücklesen.

**Größe und Sprache ohne Neuladen.** Anders als die Hauptseite misst der Raum alles neu, wenn sich die Fenstergröße ändert (`measureScreen()`), und wechselt die Sprache an Ort und Stelle (`switchLang()` + `live()` in `src/i18n/index.ts`). Das Theme (Weiß auf Kirschrot oder Babyblau auf Weiß, `ai-theme.ts`) wechselt ebenfalls live, mit dem Farb-Überlauf aus `src/theme/spill.ts`.

**Scroll-Schleife nur bei Bedarf.** Die beiden Lenis-Instanzen laufen nicht dauerhaft: `scrollTick()` stoppt nach sechs Frames ohne Bewegung, `wakeScroll()` startet sie beim nächsten Rad-Ereignis neu.

**Engineering-Overlay.** `src/engineering/` öffnet über `#eng/<projekt>/…` einen Modul-Graphen zu YourBrand, TschoBBo und kev.dev. Nur der Router (`index.ts`) lädt mit der Seite, `overlay.ts` und die Daten sind ein eigener Chunk.

**Build.** `vite.config.ts` hat eine `PAGES`-Tabelle (URL-Name → Ordner). Das Plugin `page-urls` verschiebt die gebaute Seite nach `dist/adhdActivated.html`, damit die URL nicht vom Ordner abhängt. Schriften werden nie ins CSS eingebettet (`assetsInlineLimit`).

## Pros und Cons

Pros:
- Wenig Abhängigkeiten: vier Laufzeit-Pakete (`three`, `gsap`, `lenis`, `@mediapipe/tasks-vision`), kein Framework.
- Echte URLs für jede Seite und jedes Projekt, Zurück-Taste und Deep Links funktionieren, ohne Router-Bibliothek.
- Sprache, Theme und Fenstergröße wechseln ohne Neuladen.
- Viel Arbeit gegen unnötige Frames: Scroll-Schleife mit Idle-Stopp, ruhende Szenen gedrosselt, leichtere Handy-Variante.
- Ablauf als Funktion der Zeit statt Physik-Schritte: wiederholbar und leicht ans Ende zu springen.

Cons:
- Großes Haupt-Bundle: `adhdActivated-*.js` hat 807 kB (241 kB gzip), dazu 24 kB CSS (`npm run build`). three.js steckt komplett drin, Vite warnt vor Chunks über 500 kB.
- `FORCE_MOTION = true` in `wire-kit.ts` ignoriert „Bewegung reduzieren“ für alle Besucher. Für eine Seite mit Bildschirm-Wackeln und Blitzen ist das ein echtes Barrierefreiheits-Problem.
- Altlasten aus kev.dev: Die Widgets aus `src/projects/widgets/` und MediaPipe werden mitgebaut (u. a. eine 11,8 MB große `.wasm`), sind auf dieser Seite aber nicht erreichbar. `dist/` wächst dadurch auf rund 36 MB. Auch der Datenschutztext beschreibt Dienste (YouTube, CheerpJ, FaceDots), die die Seite nicht nutzt.
- Ein Modul mit über 1200 Zeilen (`aggressive-intro.ts`) steuert fast alles; Zustand liegt in Modul-Variablen.
- Keine Tests, keine CI, keine Security-Header oder CSP in `vercel.json`. `targetOf()` prüft Pfade mit `in` statt `Object.hasOwn`, `/adhdActivated/__proto__` würde als Seite gelten.
- Der Footer-Link `[more stuff]` zeigt auf `/links`, das es in diesem Repo nicht gibt (404). Die Seite liegt jetzt unter https://kev-me.vercel.app/links.

## Lokal starten

```sh
npm install
npm run dev      # Vite-Dev-Server, / leitet auf /adhdActivated weiter
npm run build    # tsc (nur Typprüfung) + vite build nach dist/
npm run preview  # dist/ ausliefern, mit denselben Weiterleitungen
```

Es gibt keine Tests und keinen Linter; `npm run build` ist die einzige Prüfung.

## Herkunft

Am 2026-12-02 aus dem Monorepo [Saos-EBB/kev.dev](https://github.com/Saos-EBB/kev.dev) (archiviert) herausgelöst, die Git-History ist erhalten. Die alte Adresse kev-dev-gamma.vercel.app leitet auf die neuen Einzel-Deploys weiter.

Verwandte Repos:

| Repo | Live | Inhalt |
|---|---|---|
| [kev-me](https://github.com/Saos-EBB/kev-me) | https://kev-me.vercel.app | aktuelle Seite, `/links` mit allen Seiten |
| [kev-less](https://github.com/Saos-EBB/kev-less) | https://kev-less.vercel.app | lessAdhd, die ruhige Hauptseite |
| [kev-ct](https://github.com/Saos-EBB/kev-ct) | https://kev-ct.vercel.app | das Portfolio als Kopf-CT |
| [kev-adhdlab](https://github.com/Saos-EBB/kev-adhdlab) | https://kev-adhdlab-saos.vercel.app | Experimentier-Kopie der Startseite |
| [kev-legacy](https://github.com/Saos-EBB/kev-legacy) | https://kev-legacy-saos.vercel.app | frühere Fassungen im Überblick |
| [YourBrand](https://github.com/Saos-EBB/YourBrand) (Ordner `concept-page`) | https://yourbrand-concept.vercel.app | YourBrand-Konzeptseite |

## Lizenz

Alle Rechte vorbehalten, siehe [`LICENSE`](LICENSE): Lesen und lokal ausführen zur Beurteilung ist erlaubt, alles andere nur mit schriftlicher Erlaubnis. Fremde Bestandteile (Bibliotheken, Modelle, Schrift, CheerpJ) stehen unter ihren eigenen Lizenzen, aufgelistet in [`NOTICE.md`](NOTICE.md).
