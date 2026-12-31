# 9. Architekturentscheidungen

Dieser Abschnitt dokumentiert die bedeutenden Architekturentscheidungen, die während der Entwicklung von Public UI - KoliBri getroffen wurden. Jeder Architecture Decision Record (ADR) erfasst den Kontext, die Entscheidung und die Konsequenzen wichtiger Entscheidungen und bietet Transparenz und Begründung für zukünftige Wartende und Beitragende.

## 9.1 Entscheidungsaufzeichnungen

### ADR-001: Web Components als Fundament verwenden

**Status:** Akzeptiert

**Kontext:**
KoliBri muss Framework-agnostisch sein und mit jedem JavaScript-Framework (React, Angular, Vue) oder Vanilla JavaScript funktionieren. Wir benötigen eine Technologie, die standardisiert ist und langfristig unterstützt wird.

**Entscheidung:**
Web Components (Custom Elements, Shadow DOM) als Fundament für alle Komponenten verwenden.

**Konsequenzen:**

- ✅ Framework-agnostisch by Design
- ✅ Basiert auf W3C-Standards (langfristige Stabilität)
- ✅ Native Browser-Unterstützung (kein Framework-Overhead)
- ✅ Echte Kapselung via Shadow DOM
- ❌ Erfordert Polyfills für ältere Browser
- ❌ Shadow DOM kann bestimmte Styling-Szenarien erschweren
- ❌ Begrenzt auf Custom Elements API-Fähigkeiten

**Betrachtete Alternativen:**

- React-Komponenten: Zu stark an React-Ökosystem gekoppelt
- Framework-spezifische Bibliotheken: Verletzt Framework-agnostisches Ziel
- Reines HTML/CSS: Keine Komponenten-Logik oder Wiederverwendbarkeit

### ADR-002: Stencil.js als Compiler verwenden

**Status:** Akzeptiert

**Kontext:**
Das direkte Schreiben von Web Components ist verbose und fehleranfällig. Wir benötigen ein Tool, das die Entwicklererfahrung verbessert und dennoch Standard-Web-Components generiert.

**Entscheidung:**
Stencil.js als Web-Component-Compiler verwenden.

**Konsequenzen:**

- ✅ Hervorragende Entwicklererfahrung (TypeScript, JSX, Decorators)
- ✅ Generiert Framework-Adapter automatisch
- ✅ Optimierte Ausgabe (Lazy Loading, Code-Splitting)
- ✅ Starke TypeScript-Unterstützung
- ❌ Abhängigkeit vom Stencil-Projekt
- ❌ Lernkurve für Beitragende
- ❌ Build-Schritt erforderlich

**Betrachtete Alternativen:**

- Lit: Gute DX, aber keine automatische Framework-Adapter-Generierung
- Native Web Components: Zu verbose, schlechte DX
- Polymer: Deprecated und nicht aktiv gewartet
- Custom Solution: Zu viel Wartungsaufwand

### ADR-003: Themes von Komponenten trennen

**Status:** Akzeptiert

**Kontext:**
Verschiedene Organisationen benötigen verschiedene visuelle Designs (Corporate Design, Design-Systeme). Die Kopplung von Styling mit Komponenten erschwert die Anpassung.

**Entscheidung:**
Themes in unabhängige Pakete trennen, die zur Laufzeit registriert werden können.

**Konsequenzen:**

- ✅ Organisationen können benutzerdefinierte Themes ohne Forking erstellen
- ✅ Runtime-Theme-Wechsel möglich
- ✅ Mehrere Themes können unabhängig gewartet werden
- ✅ Theme-Updates erfordern keine Komponenten-Rebuilds
- ❌ Komplexere Architektur
- ❌ Theme- und Komponentenversionen müssen synchronisiert werden
- ❌ Zusätzliche Pakete zu warten

**Betrachtete Alternativen:**

- Nur CSS-Variablen: Unzureichend für komplexes Theming
- Inline-Styles: Koppelt Styling mit Logik
- Mehrere Komponentenversionen: Wartungs-Alptraum
- Fork pro Organisation: Fragmentierung, keine Zusammenarbeit

### ADR-004: Shadow DOM für Kapselung verwenden

**Status:** Akzeptiert

**Kontext:**
Komponenten benötigen Style-Isolation, um CSS-Konflikte zu verhindern. Globales CSS in großen Anwendungen führt oft zu unbeabsichtigten Seiteneffekten.

**Entscheidung:**
Shadow DOM für alle Komponenten verwenden, um echte Style-Kapselung zu erreichen.

**Konsequenzen:**

- ✅ Perfekte Style-Isolation
- ✅ Keine CSS-Namenskonflikte
- ✅ Komponenten können nicht versehentlich durch globale Styles kaputt gehen
- ✅ Vorhersagbares Rendering-Verhalten
- ❌ Kann Komponenten-Interna nicht von außen stylen (by Design)
- ❌ Einige CSS-Selektoren funktionieren nicht über Shadow-Grenze
- ❌ Etwas komplexeres Debugging

**Betrachtete Alternativen:**

- Kein Shadow DOM: Style-Konflikte und unvorhersagbares Verhalten
- Scoped Styles (wie Vue): Keine echte Kapselung
- CSS Modules: Erfordert Build-Tooling, nicht standardbasiert
- BEM-Benennung: Konventionen können gebrochen werden, nicht erzwungen

### ADR-005: Adopted Style Sheets verwenden

**Status:** Akzeptiert

**Kontext:**
Themes müssen effizient auf viele Komponenteninstanzen angewendet werden. Traditionelle Style-Injection wäre ineffizient und würde viele duplizierte Style-Elemente erstellen.

**Entscheidung:**
Adopted Style Sheets API für Theme-Anwendung verwenden.

**Konsequenzen:**

- ✅ Effizientes Style-Sharing über Komponenten
- ✅ Runtime-Theme-Wechsel ohne Neu-Rendering
- ✅ Memory-effizient (Styles geteilt, nicht dupliziert)
- ✅ Schnelle Theme-Änderungen
- ❌ Erfordert modernen Browser (oder Polyfill)
- ❌ Komplexere Theming-Implementierung

**Betrachtete Alternativen:**

- Style-Tags in jeder Komponente: Ineffizient, memory-intensiv
- Globale Styles mit CSS Custom Properties: Bricht Kapselung
- Inline-Styles: Nicht wartbar, keine CSS-Features
- Einzelnes Style-Tag: Schwer zu verwalten, keine Kapselung

### ADR-006: TypeScript verwenden

**Status:** Akzeptiert

**Kontext:**
JavaScripts dynamische Natur führt zu Runtime-Fehlern, die zur Compile-Zeit abgefangen werden könnten. Komponenten-APIs benötigen starke Typisierung für gute Entwicklererfahrung.

**Entscheidung:**
Gesamten Code in TypeScript mit aktiviertem Strict-Modus schreiben.

**Konsequenzen:**

- ✅ Typsicherheit fängt Fehler früh ab
- ✅ Hervorragende IDE-Unterstützung (Autocomplete, Refactoring)
- ✅ Selbstdokumentierender Code durch Typen
- ✅ Bessere Wartbarkeit
- ❌ Kompilierungsschritt erforderlich
- ❌ Lernkurve für Beitragende
- ❌ Verboserer Code

**Betrachtete Alternativen:**

- JavaScript mit JSDoc: Begrenzte Typ-Überprüfung
- Flow: Weniger Ökosystem-Support als TypeScript
- Reines JavaScript: Zu fehleranfällig für große Codebasis
- Reason/ReScript: Zu nischig, begrenzte Adoption

### ADR-007: pnpm Workspace Monorepo verwenden

**Status:** Akzeptiert

**Kontext:**
KoliBri besteht aus vielen Paketen (Komponenten, Themes, Adapter, Tools), die zusammen entwickelt, aber unabhängig released werden müssen.

**Entscheidung:**
pnpm Workspace als Monorepo-Lösung mit Nx für Build-Orchestrierung verwenden.

**Konsequenzen:**

- ✅ Effizientes Abhängigkeitsmanagement
- ✅ Geteilte Abhängigkeiten (Festplattenplatz-Einsparungen)
- ✅ Strikte Abhängigkeitsauflösung (keine Phantom-Abhängigkeiten)
- ✅ Schnelle Installationen
- ✅ Nx bietet intelligentes Caching und Task-Orchestrierung
- ❌ Komplexeres Setup als einzelnes Paket
- ❌ pnpm weniger verbreitet als npm/yarn
- ❌ Steilere Lernkurve für neue Beitragende

**Betrachtete Alternativen:**

- npm-Workspaces: Weniger effizient als pnpm
- Yarn-Workspaces: Phantom-Abhängigkeits-Problem
- Lerna: Overhead ohne pnpm-Vorteile
- Separate Repositories: Koordinations-Alptraum

### ADR-008: Fünf-Schichten-Styling-Architektur

**Status:** Akzeptiert

**Kontext:**
Styling muss zwischen Barrierefreiheitsanforderungen, Layout-Struktur und visuellem Design getrennt werden. Teams müssen Erscheinungsbild anpassen können, ohne Barrierefreiheit oder Layout zu brechen.

**Entscheidung:**
Fünf-Schichten-Styling-Architektur implementieren:

1. A11y-Preset-Schicht (Barrierefreiheits-Baseline)
2. Basis Global-Schicht (globales Layout)
3. Basis Komponenten-Schicht (Komponenten-Layout)
4. Theme Global-Schicht (globales Theme)
5. Theme Komponenten-Schicht (Komponenten-Theme)

**Konsequenzen:**

- ✅ Klare Trennung der Verantwortlichkeiten
- ✅ Barrierefreiheit kann nicht versehentlich gebrochen werden
- ✅ Themes können Erscheinungsbild anpassen ohne Layout zu brechen
- ✅ Vorhersagbare Style-Präzedenz
- ✅ Color Schemes (Dark/Light) sind ausschließlich Theme-Sache; die Basis-Schichten bleiben scheme-neutral (siehe ADR-018)
- ❌ Anfangs komplexer zu verstehen
- ❌ Mehr Dateien zu warten
- ❌ Strikte Konventionen erforderlich

**Betrachtete Alternativen:**

- Flache CSS-Struktur: Zu einfach, Dinge zu brechen
- Zwei-Schichten (Komponente + Theme): Unzureichende Trennung
- Nur Theme-Styling: Barrierefreiheit nicht garantiert
- Inline-Styles mit Theme-Tokens: Nicht wartbar

### ADR-009: CSS Custom Properties minimieren

**Status:** Akzeptiert

**Kontext:**
CSS Custom Properties (Variablen) durchqueren die Shadow-DOM-Grenze und bleiben in der globalen Cascade. Übermäßige Verwendung kann zu Namenskonflikten und unvorhersagbarem Verhalten führen.

**Entscheidung:**
CSS Custom Properties sparsam verwenden, nur für Werte, die von außen anpassbar sein müssen. SASS-Variablen für interne Berechnungen verwenden.

**Konsequenzen:**

- ✅ Verhindert Variablen-Namenskonflikte
- ✅ Robustere Komponenten
- ✅ Klarere API-Oberfläche
- ✅ Weniger Verwirrung darüber, was anpassbar ist
- ❌ Weniger Flexibilität für fortgeschrittene Nutzer
- ❌ Mehr SASS-Kompilierung erforderlich

**Betrachtete Alternativen:**

- Starke Nutzung von CSS Custom Properties: Zu viele Konflikte
- Keine CSS Custom Properties: Nicht anpassbar genug
- Alles als Custom Properties: Globale Namespace-Verschmutzung
- Nur komponentenspezifische Präfixe: Birgt noch Konfliktrisiko

### ADR-010: LTS/STS Release-Modell

**Status:** Akzeptiert

**Kontext:**
Unternehmen benötigen stabile, langfristig unterstützte Versionen. Innovation erfordert schnelle Iteration. Diese Bedürfnisse sind im Konflikt.

**Entscheidung:**
Duales Release-Modell implementieren:

- **LTS (Long-Term Support)**: 3 Jahre Support, konservative Änderungen
- **STS (Short-Term Support)**: 15 Monate Support, schnelle Innovation

**Konsequenzen:**

- ✅ Unternehmen erhalten Stabilität (LTS)
- ✅ Innovation setzt sich fort (STS)
- ✅ Klare Erwartungen an Support-Dauer
- ✅ Vorhersagbare Upgrade-Zyklen
- ❌ Mehr Versionen zu warten
- ❌ Komplexeres Release-Management
- ❌ Dokumentation für mehrere Versionen

**Betrachtete Alternativen:**

- Einzelne Release-Linie: Kann Stabilität und Innovation nicht ausbalancieren
- Nur LTS: Verlangsamt Innovation
- Nur STS: Keine Unternehmens-Adoption
- Mehrere gleichzeitige Majors: Zu viel Wartung

### ADR-011: Strikte Einhaltung semantischer Versionierung

**Status:** Akzeptiert

**Kontext:**
Nutzer müssen darauf vertrauen können, dass Updates ihre Anwendungen nicht unerwartet brechen. Klare Versionierung hilft beim Abhängigkeitsmanagement.

**Entscheidung:**
Strikte Einhaltung der Semantic Versioning 2.0:

- Major: Breaking Changes
- Minor: Neue Features, rückwärtskompatibel
- Patch: Bugfixes, rückwärtskompatibel

**Konsequenzen:**

- ✅ Vorhersagbare Upgrade-Sicherheit
- ✅ Klare Kommunikation von Änderungen
- ✅ Besseres Abhängigkeitsmanagement
- ✅ Vertrauen von der Community
- ❌ Hauptversionen können häufig kommen
- ❌ Deprecation-Prozess braucht Zeit
- ❌ Design-Fehler können nicht einfach behoben werden

**Betrachtete Alternativen:**

- Rolling Releases: Unvorhersagbar, riskant
- Kalender-Versionierung: Kommuniziert keine Breaking Changes
- Lockeres SemVer: Untergräbt Vertrauen
- Für immer Pre-1.0: Signalisiert Instabilität

### ADR-012: Framework-Adapter auto-generieren

**Status:** Akzeptiert

**Kontext:**
Die Unterstützung mehrerer Frameworks (React, Angular, Vue, etc.) erfordert Framework-spezifische Wrapper. Diese manuell zu warten wäre zeitaufwändig und fehleranfällig.

**Entscheidung:**
Stencil Output Targets verwenden, um Framework-Adapter automatisch aus Komponentendefinitionen zu generieren.

**Konsequenzen:**

- ✅ Keine manuelle Adapter-Wartung
- ✅ Konsistente APIs über Frameworks hinweg
- ✅ Automatische Updates wenn Komponenten sich ändern
- ✅ Weniger Code zu warten
- ❌ Abhängig von Stencil Output Target Qualität
- ❌ Begrenzte Kontrolle über generierten Code
- ❌ Framework-spezifische Eigenheiten schwerer zu adressieren

**Betrachtete Alternativen:**

- Manuelle Adapter: Zu viel Wartung
- Einzelnes Framework: Verletzt Framework-agnostisches Ziel
- Keine Adapter (Web Components direkt nutzen): Schlechte DX in einigen Frameworks
- Separate Adapter-Projekte: Koordinations-Overhead

### ADR-013: SLSA Build Level 3 für Supply-Chain-Sicherheit

**Status:** Akzeptiert

**Kontext:**
Supply-Chain-Angriffe nehmen zu. Nutzer benötigen Gewissheit, dass veröffentlichte Pakete nicht manipuliert wurden und aus verifiziertem Quellcode gebaut wurden.

**Entscheidung:**
SLSA Build Level 3 mit npm Provenance für alle veröffentlichten Pakete implementieren.

**Konsequenzen:**

- ✅ Verifizierbare Build-Provenance
- ✅ Supply-Chain-Sicherheit
- ✅ Erhöhtes Vertrauen von Nutzern
- ✅ Erfüllt Behörden-/Unternehmens-Sicherheitsanforderungen
- ❌ Komplexeres CI/CD-Setup
- ❌ Erfordert GitHub OIDC-Konfiguration
- ❌ npm Provenance-Support erforderlich

**Betrachtete Alternativen:**

- Keine Provenance: Weniger sicher, erfüllt einige Anforderungen nicht
- SLSA Level 1/2: Unzureichende Sicherheitsgarantien
- Selbstsignierte Signaturen: Nicht vom Ökosystem verifizierbar
- Nur Paketsignierung: Beweist nicht die Quelle

### ADR-014: Playwright für E2E-Testing verwenden

**Status:** Akzeptiert

**Kontext:**
Komponenten benötigen End-to-End-Tests über mehrere Browser. Test-Framework sollte moderne Webtechnologien einschließlich Web Components und Shadow DOM unterstützen.

**Entscheidung:**
Playwright als E2E-Test-Framework verwenden.

**Konsequenzen:**

- ✅ Hervorragende Shadow-DOM-Unterstützung
- ✅ Multi-Browser-Testing (Chromium, Firefox, WebKit)
- ✅ Schnell und zuverlässig
- ✅ Gute Entwicklererfahrung
- ✅ Eingebaute Barrierefreiheits-Tests (axe-core-Integration)
- ❌ Lernkurve für Beitragende
- ❌ Test-Wartungs-Overhead

**Betrachtete Alternativen:**

- Cypress: Schwächere Shadow-DOM-Unterstützung zur Zeit der Entscheidung
- Puppeteer: Nur Chrome, weniger Features
- Selenium: Älter, langsamer, komplexer
- TestCafe: Weniger Ökosystem-Support

### ADR-015: Automatisches komponentenbasiertes Lazy Loading via Stencil

**Status:** Akzeptiert

**Kontext:**
Anwendungen mit KoliBri benötigen möglicherweise nicht alle 50+ Komponenten sofort geladen. Bundle-Größe und Performance sind kritische Belange für Webanwendungen.

**Entscheidung:**
Auf Stencils eingebaute Lazy-Loading- und Code-Splitting-Fähigkeiten vertrauen, die automatisch nur die tatsächlich in der Anwendung verwendeten Komponenten auf Komponentenbasis laden.

**Konsequenzen:**

- ✅ Komponenten automatisch on-demand geladen, wenn erstmalig verwendet
- ✅ Keine manuelle Konfiguration für Lazy Loading erforderlich
- ✅ Minimale initiale Bundle-Größe
- ✅ Optimale Performance ohne Entwicklereingriff
- ✅ Jede Komponente in separates Bundle für effizientes Laden kompiliert
- ❌ Erfordert moderne Bundler-Unterstützung für ES-Module
- ❌ Zusätzliche HTTP-Requests für jede Komponente (durch HTTP/2 gemildert)

**Betrachtete Alternativen:**

- In Kategorie-Pakete aufteilen: Komplexere Wartung, weniger flexibel
- Einzelnes monolithisches Bundle: Größerer initialer Ladevorgang, langsamere Performance
- Manuelles Lazy Loading: Mehr Entwickler-Aufwand, fehleranfällig

### ADR-016: SASS-Variablen für Basis-Theme (Keine Design-Tokens)

**Status:** Akzeptiert

**Kontext:**
Design-Tokens (CSS Custom Properties) werden für Theming populär, aber sie durchqueren die Shadow-DOM-Grenze und können von außen manipuliert werden, was potenziell das Erscheinungsbild der Komponente brechen und Robustheit reduzieren kann.

**Entscheidung:**
SASS-Variablen exklusiv für interne Berechnungen und Styling im Basis-Theme verwenden. Organisationen können optional Design-Tokens in ihren benutzerdefinierten Themes verwenden, aber das Basis-Theme vermeidet sie zur Aufrechterhaltung der Komponenten-Robustheit und Vermeidung externer Manipulation.

**Konsequenzen:**

- ✅ Komponenten bleiben robust und vorhersagbar in allen Umgebungen
- ✅ Keine externe Manipulation von Komponenten-Interna via CSS-Variablen
- ✅ Ähnliche Wartbarkeitsvorteile wie Design-Tokens (Variablen, Berechnungen)
- ✅ Organisationen frei, Design-Tokens in benutzerdefinierten Themes zu verwenden
- ✅ Klare Trennung zwischen komponenten-internem Styling und externer Anpassung
- ❌ Weniger Runtime-Flexibilität im Vergleich zu CSS Custom Properties
- ❌ Theme-Änderungen erfordern Rekompilierung statt Runtime-Updates
- ❌ Kann einige moderne CSS-Features nicht nutzen, die auf Custom Properties basieren

**Betrachtete Alternativen:**

- Starke Nutzung von CSS Custom Properties: Externes Manipulationsrisiko, weniger robust
- Design Tokens W3C-Format: Gleiche Probleme wie CSS Custom Properties für Basis-Theme
- Keine Variablen überhaupt: Schlechte Wartbarkeit, Code-Duplizierung
- Nur komponenten-spezifische CSS-Variablen: Durchquert noch Shadow-DOM-Grenze

### ADR-018: Color Schemes (Dark/Light) leben in Themes, nicht im Basis-Styling

**Status:** Akzeptiert

**Kontext:**
Die Fünf-Schichten-Styling-Architektur (ADR-008) trennt Layout (Basis-Schichten in `@public-ui/components`) von visuellem Design (Theme-Schichten in `@public-ui/theme-*`). Dark/Light-Color-Schemes waren nie explizit einer Schicht zugeordnet. Ohne Regel könnte ein Color Scheme im Basis-Styling eingeführt werden. Das würde jedes Theme an eine Basis-Farbentscheidung koppeln, die Kontrastverantwortung vom Theme wegverlagern und die `unstyled`-Baseline scheme-abhängig machen.

**Entscheidung:**
Color Schemes sind ausschließlich Theme-Sache:

- Die Basis-Schichten `kol-a11y`, `kol-global` und `kol-component` fokussieren auf Layout und Struktur. Sie verwenden niemals `@media (prefers-color-scheme: …)`, die Eigenschaft `color-scheme`, `light-dark()`, scheme-abhängige Tokens oder Scheme-Modifier. Schwarz und Weiß in den Basis-Schichten bleiben ein Kontrast-Fallback, keine Farbgestaltung.
- Themes setzen Dark/Light in `kol-theme-global` über Tokens auf `:host` um (Scheme-Umschaltung an einer Stelle: `color-scheme` + `light-dark()`, `prefers-color-scheme` oder ein Opt-in-Attribut) oder liefern einen separaten Dark-Export, der als zusätzliches Theme registriert wird. `kol-theme-component` referenziert nur Tokens.
- `forced-colors` (Hochkontrast) ist ein Barrierefreiheitsmechanismus mit System-Farbschlüsselwörtern und bleibt in der Basis-Schicht `kol-forced-colors`. Es ist kein Dark Mode.

Details: [Basis-Styling vs. Theming Konzept](../BASE_STYLING_VS_THEMING_CONCEPT.md).

**Konsequenzen:**

- ✅ Basis-Styling bleibt scheme-neutral; `unstyled` rendert unter `light` und `dark` identisch
- ✅ Jedes Theme entscheidet unabhängig, ob und wie es Dark Mode anbietet
- ✅ Kontrastnachweis (WCAG) je Scheme bleibt beim Theme, dem die Farben gehören
- ✅ Klare Entscheidungsregel für das Verschieben von Styles zwischen Theme und Basis: ein Wert, der sich zwischen Light und Dark ändert, bleibt im Theme
- ❌ Dark Mode gibt es nicht „umsonst“; jedes Theme muss ihn selbst umsetzen
- ❌ Themes mit beiden Schemes benötigen Snapshots je Scheme

**Betrachtete Alternativen:**

- Color Scheme im Basis-Styling: Koppelt alle Themes an eine Basis-Palette, bricht die Layout-only-Regel
- Color Scheme als Komponenten-Prop: Verlagert eine Design-Entscheidung in die Komponenten-API
- Globale CSS Custom Properties, von der Host-Seite umgeschaltet: Nicht gekapselt, Konflikt mit ADR-009

### ADR-019: Reservierte Z-Index-Ebenen

**Status:** Akzeptiert

**Kontext:**
`z-index` entscheidet, welche Elemente über oder unter anderen liegen. Ohne Plan geraten Überlagerungen wie Tooltips, fixierte Tabellenteile oder Buttons über Klickflächen in die falsche Reihenfolge, und Anwendungen können nicht erkennen, welche Werte die Komponenten schon belegen.

**Entscheidung:**
KoliBri reserviert zwei Z-Index-Ebenen und hält alle eigenen Werte darin:

- **Untere Ebene, 1 bis 10:** Stapelung innerhalb regulärer Komponenten, zum Beispiel:
  - der Input-Container liegt über seinen Adornments und unter seinem Smart Button,
  - ein offenes Collapsible oder ein Input-Container mit offenen Vorschlägen liegt über seinen Nachbarn,
  - fixierte Tabellenspalten und -zeilen liegen über dem Inhalt der Tabelle,
  - die Punkte von `kol-spin` stapeln sich untereinander.
- **Obere Ebene, 1001 bis 1010:** Elemente, die über der Anwendung liegen:
  - die Skip-Navigation liegt am höchsten (1010),
  - danach folgen Tooltips (1007 und 1008),
  - Toasts liegen über dem Inhalt der Anwendung (1001).
- `0` hält ein Element auf der Grundebene; `auto` und die CSS-weiten Schlüsselwörter setzen keine Ebene.
- Ein Kommentar direkt über jedem `z-index` nennt, worüber oder worunter das Element liegt.
- Themes nutzen `z-index` so wenig wie möglich.

Die Stylelint-Regel `kolibri/common-z-index-layers` setzt die Ebenen und den Kommentar in den Komponenten und in jedem Theme durch.

**Konsequenzen:**

- ✅ Anwendungen wissen, welche Ebenen die Komponenten belegen: 11 bis 1000 bleiben für sie frei.
- ✅ Jeder `z-index` erklärt seinen Zweck, die Stapelreihenfolge bleibt im Review nachvollziehbar.
- ❌ Anwendungen legen ihre eigenen Überlagerungen zwischen 11 und 1000.
- ❌ Eine Komponente, die eine neue Ebene braucht, muss in die reservierten Bereiche passen.

### ADR-020: Forced-Colors-Styling-Ebenen

**Status:** Akzeptiert

**Kontext:**
Web Components müssen lesbar bleiben, wenn das Betriebssystem im Forced-Colors-Modus läuft (Windows Hoher Kontrast). Styling, das Autorenfarben fest einsetzt, bricht in diesem Modus: Rahmen verschwinden, Zustandskennzeichnungen werden unsichtbar, und Formularelemente verlieren ihr Aussehen. Die Fünf-Ebenen-Styling-Architektur (ADR-008) hat keinen eigenen Ort für Forced-Colors-Regeln — sie in die Basis- oder Theme-Layer zu mischen, würde systemgetriebene Farbanforderungen mit Marken-Styling vermischen, und keiner der Layer besitzt die System-Farbschlüsselwörter.

**Entscheidung:**
Zwei Styling-Ebenen erweitern die Layer-Reihenfolge und sind für Forced-Colors-Styling reserviert:

- `kol-forced-colors` (in `@public-ui/components`): Barrierefreiheits-Baseline unter `forced-colors: active` mit System-Farbschlüsselwörtern — Rahmen, Hervorhebungen und Zustandskennzeichnungen, die der Browser nicht umfärbt.
- `kol-theme-forced-colors` (in `@public-ui/theme-*`): Theme-spezifische Ergänzungen für Forced Colors, damit ein Theme abstimmen kann, wie seine Komponenten reagieren, ohne die Basis anzufassen.

Regeln:

- Beide Ebenen greifen nur unter `forced-colors: active`.
- Dark Mode bleibt außen vor — Forced Colors ist kein Dark Mode (siehe die Abgrenzung im Theming-Konzept).
- Themes ohne Forced-Colors-Ergänzungen lassen den Theme-Layer einfach leer.

Die Layer-Reihenfolge ist in `packages/components/src/components/_layer-order.scss` definiert: `kol-a11y, kol-global, kol-component, kol-theme-global, kol-theme-component, kol-forced-colors, kol-theme-forced-colors`.

**Konsequenzen:**

- ✅ Komponenten bleiben im Forced-Colors-Modus lesbar, ohne dass Anwendungen eigene Overrides ergänzen.
- ✅ Forced-Colors-Styling ist je Layer standardisiert; Themes und Komponenten folgen derselben Struktur.
- ✅ Die vollständige Layer-Reihenfolge (7 Layer) ist in `_layer-order.scss` dokumentiert und reproduzierbar.
- ❌ Zwei weitere Layer sind zwei weitere Stellen, die bei Styling-Änderungen geprüft werden.
- ❌ Themes ohne Forced-Colors-Ergänzungen liefern nur das Baseline-Verhalten aus.

### ADR-021: Der Host einer Komponente feuert Events wie das native Element, für das er steht

**Status:** Akzeptiert

**Kontext:**
Eine KoliBri-Komponente rendert ihre nativen Controls in einem Shadow Root. Manche rendern mehrere: ein Suchfeld mit Schalter zum Leeren, ein Zahlenfeld mit Schrittschaltern, ein Split-Button. Für den Konsumenten ist die Komponente ein einziges Control. Heute kommen am Host auch Events an, die nur das Innere des Shadow Roots beschreiben, und manche kommen doppelt an: als natives Event, das den Shadow Root verlässt, und als gleichnamiges KoliBri-`CustomEvent`.

**Entscheidung:**
Bei jedem Event am Host verhält sich eine Komponente so, als wäre der Host das native Element, für das er steht (`kol-button` ein `<button>`, `kol-input-text` ein `<input>`). Wie viele native Elemente im Shadow Root liegen, ist von außen nicht sichtbar. Wo es zu einem Event einen `_on`-Callback gibt, wird er genau dann aufgerufen, wenn das Event am Host ankommt.

1. **Eine Aktion, ein Event.** Ein Listener am Host empfängt jedes Event einmal. Ausgenommen ist ein mit `capture: true` registrierter Listener: Er sieht zusätzlich das native Event, weil er läuft, bevor die Komponente es stoppen kann. Wo KoliBri ein eigenes Event feuert, bleibt dieses und trägt den Komponentenwert in `detail`; das gleichnamige native Event wird im Shadow Root gestoppt. Ausgenommen ist `keydown`: Hier erreicht das native Event selbst den Host, weil WebKit die Standardaktion auch für nicht vertrauenswürdige Tasten-Events ausführt und eine Kopie den Fokus bei Tab doppelt bewegen würde. Events ohne KoliBri-Gegenstück wie `focusin` und `focusout` bleiben nativ. Das KoliBri-Event ist ein echtes Event des nativen Typs (`FocusEvent`, `PointerEvent`, `MouseEvent`, `KeyboardEvent`, `InputEvent`, `Event`), kein `CustomEvent`. Es übernimmt die Daten des nativen Events wie `key`, `relatedTarget` und Zeigerkoordinaten und behält dessen Verhalten: `focus` und `blur` steigen nicht auf, und `preventDefault()` verhindert die native Standardaktion, zum Beispiel die Navigation eines Links.
2. **Der Fokus gehört dem Host.** `focus` und `focusin` feuern, wenn der Fokus von außen in den Host kommt, `blur` und `focusout`, wenn er den Host verlässt. Ein Fokuswechsel zwischen Elementen im Shadow Root feuert keines davon. Das gilt für Tastatur, Zeiger und programmatische Fokuswechsel und unabhängig davon, über welches innere Element der Fokus kommt oder geht. Es gilt auch für Container wie Tabs und Pagination. Ein solcher Wechsel hält `blur` und `focusout` zurück, sie gehen nicht verloren: Verlässt der Fokus später den Host, feuert jedes genau einmal, egal ob er mit Tab von einem inneren Schalter, per Klick auf eine freie Fläche oder durch einen Fensterwechsel hinausgeht. Sie beschreiben den Weg aus dem Host heraus, nicht den früheren Wechsel im Inneren.
3. **`relatedTarget`** nennt das Element außerhalb des Hosts, von dem der Fokus kommt oder zu dem er geht, soweit die Plattform es preisgibt.
4. **Ein Klick zählt einmal.** Ein Klick auf ein interaktives Element der Komponente oder auf dessen Beschriftung ist ein `click` am Host. Ein Klick auf einen nicht bedienbaren Teil wie den Hinweistext ist keiner.
5. **Versteckte Controls sind stumm.** Ein interaktives Element mit `aria-hidden` feuert am Host keine Events: kein `click`, keine Zeiger-, Maus-, Tastatur- oder Fokus-Events. Das weicht bewusst von nativen Elementen ab, deren Schrittschalter `click` feuern: Ein solches Element ist ein zweiter Weg, das sichtbare Control zu bedienen, und hat keine eigene Semantik; seine Events sind deshalb ein Implementierungsdetail. Es gilt auch für den Schieber von `kol-input-range`, obwohl er sichtbar ist und sich ziehen lässt: Sein Wert läuft über das Zahlenfeld. Ändert ein solches Element den Wert, meldet die Komponente selbst das mit `input` und `change`. Ein verstecktes Element behält den Fokus nicht; seine Bedienung setzt den Fokus auf das sichtbare Control, wie bei den Schrittschaltern eines nativen Zahlenfelds.
6. **Wert-Events folgen dem nativen Zeitpunkt.** `input` und `change` feuern, wenn das native Element sie feuern würde, egal welches innere Element den Wert geändert hat. Das Leeren eines Suchfelds feuert sofort `input` und erst beim Verlassen des Feldes `change`. Sendet ein inneres Eingabefeld sein natives `change`, weil der Fokus auf einen Schalter derselben Komponente wechselt, ist das Feld noch nicht verlassen: Die Komponente hält `change` zurück, bis der Fokus den Host verlässt. Es wartet höchstens eines, mit dem neuesten Wert, und es feuert vor `blur`; entspricht der Wert wieder dem des letzten `change`, feuert keines. Eine Bestätigung mit Enter feuert es sofort, wie bei einem nativen Feld. Alle anderen Events werden nie zurückgehalten. Die Tabelle „Wann `input` und `change` feuern“ nennt den Zeitpunkt für jedes Feld.
7. **Deaktiviert** heißt: kein `click`, kein Fokus und keine Wert-Events, wie beim nativen Attribut `disabled`. Das gilt auch für Links, obwohl ein natives `<a>` nicht deaktiviert werden kann.
8. **Inhalt in Slots** gehört nicht zum Inneren der Komponente. Seine Events steigen durch den Host auf wie durch einen nativen Container; auch `focusin` und `focusout` kommen so an. Als Ausnahme von Regel 2 feuert der Host kein `focus` und kein `blur`, wenn der Fokus zwischen Slot-Inhalt und einem Element außerhalb des Hosts wechselt, obwohl Slot-Inhalt ein Kind des Hosts ist, und die Komponente ergänzt sie nicht. Ein Wechsel zwischen dem Inneren der Komponente und ihrem Slot-Inhalt überschreitet die Grenze und gilt wie das Verlassen oder Betreten des Hosts: Wie in Regel 1 stoppt die Komponente das native Event und feuert ihr eigenes `blur` bzw. `focus` genau einmal.
9. **Höchstens ein primäres Element.** Jede Komponente hat per Definition höchstens ein primäres interaktives Element. `host.focus()` und `host.click()` wirken genau auf dieses Element und lösen dieselben Events aus wie die Bedienung von Hand: ein `focus` und `focusin` bzw. ein `click`. Anders als die nativen Methoden sind sie asynchron: Sie geben ein Promise zurück, warten, bis die Komponente gerendert ist und ihr Theme hat, und lösen es auf, nachdem das Element bedient wurde. Code, der das Ergebnis braucht, zum Beispiel `document.activeElement`, muss sie mit `await` aufrufen. Ist das Element deaktiviert, tun sie nichts.

Primäres Element, wo es nicht offensichtlich ist:

| Komponente                        | Primäres Element                                      |
| --------------------------------- | ----------------------------------------------------- |
| `kol-tabs`                        | der ausgewählte Tab                                   |
| `kol-input-radio`                 | die ausgewählte Option, sonst die erste fokussierbare |
| `kol-toolbar`                     | der gerade aktive Eintrag                             |
| `kol-input-range`                 | das Zahlenfeld                                        |
| Felder mit zusätzlichen Schaltern | die Eingabe                                           |
| `kol-split-button`                | der Hauptschalter, nicht der Umschalter               |
| `kol-accordion`, `kol-details`    | der Schalter in der Überschrift                       |
| `kol-badge`                       | der Smart-Button                                      |
| `kol-card`                        | der Link der Karte, nicht der Schließen-Schalter      |
| `kol-tree`, `kol-skip-nav`        | der erste Eintrag                                     |

Komponenten ohne primäres Element, zum Beispiel `kol-pagination`, `kol-nav` und die Tabellen, haben keine der beiden Methoden.

**Gültigkeit:**
Die Regeln gelten ab Version 5.1. Der größte Teil ist eine Fehlerbehebung, weil die Host-Events von 5.0 dem nativen Verhalten widersprechen, für das die Komponenten stehen: doppelte Events, `focus` und `blur` bei Wechseln innerhalb der Komponente und der Zeitpunkt von `change`.

Zwei Teile sind ein bewusster Breaking Change in einer Minor-Version, weil 5.0 sie anders dokumentiert hat: Die KoliBri-Events haben den nativen Typ statt `CustomEvent`, und `focus`, `blur`, `toggle` sowie das `close` von Dialogen bubbeln nicht mehr. Nach [Semantic Versioning](../../AGENTS.md#semantic-versioning) gehören sie in eine Major-Version. Sie erscheinen trotzdem mit 5.1, weil 5.0.0 erst am 24.12.2026 veröffentlicht wurde und Konsumenten von Version 4 ohnehin migrieren. Der Pull Request trägt das Label `release:breaking-change`, und die Migrationshinweise nennen alles, was Konsumenten bemerken.

Beispiel, Suchfeld mit Schalter zum Leeren:

| Aktion                                                   | Events am Host                                                                 |
| -------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Fokus kommt ins Feld (Tab oder Klick)                    | je ein `focus` und `focusin`, beim Klick auch ein `click`                      |
| Tippen                                                   | je Taste ein `keydown` und `input`                                             |
| Fokus wechselt zwischen Eingabe und Schalter             | kein `focus`, `focusin`, `blur` oder `focusout`                                |
| Klick auf den Schalter                                   | je ein `click` und `input`, da der Schalter nicht `aria-hidden` ist            |
| Fokus verlässt die Komponente, von Eingabe oder Schalter | ein `change`, falls der Wert geändert wurde, dann je ein `blur` und `focusout` |

#### Wann `input` und `change` feuern

`input` feuert in allen Formularfeldern sofort bei jeder Änderung des Werts und immer vor `change`. Der Zeitpunkt von `change` ist der native: Ein Text ist erst fertig, wenn der Nutzer das Feld verlässt, eine Auswahl ist es sofort.

| Der Wert ändert sich durch                                                                                             | `change`                                                                                                    |
| ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Tippen in `input-text`, `input-email`, `input-password`, `input-number`, `input-range`, `textarea`, `combobox`         | wenn der Fokus den Host verlässt, vor `blur`, oder mit Enter in einem einzeiligen Feld                      |
| Den Schalter zum Leeren von `input-text` und `combobox`                                                                | wenn der Fokus den Host verlässt, vor `blur`                                                                |
| Eine Auswahl in `input-checkbox`, `input-radio`, `select`, `single-select`, `input-file`, ein Vorschlag der `combobox` | sofort, nach `input`                                                                                        |
| Pfeiltasten, Schalter und Schieber von `input-number` und `input-range`                                                | sofort, nach `input`; beim Schieber mit dem Loslassen                                                       |
| `input-date`, `input-color`                                                                                            | wenn der Browser es meldet, nach `input`: bei jedem vollständigen Datum oder beim Schließen der Farbauswahl |

Ein Fokuswechsel innerhalb des Hosts, zum Beispiel auf einen Smart-Button, löst nie ein `change` aus. Die `_on`-Callbacks `onInput` und `onChange` werden zu denselben Zeitpunkten aufgerufen.

#### Event-Matrix

`+` das native Gegenstück hat dieses Event, `-` es hat es nicht. Eine KoliBri-Komponente muss an ihrem Host die `+`-Events feuern und keines der `-`-Events. KoliBri-Events ohne natives Gegenstück kommen dazu.

**Fokus und Zeiger**

| Komponente (`kol-`)                                                                                                                     | Natives Gegenstück                      | `focus` | `blur` | `focusin` | `focusout` | `click` | `mousedown` | `mouseup` | `pointerdown` | `pointerup` |
| --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | :-----: | :----: | :-------: | :--------: | :-----: | :---------: | :-------: | :-----------: | :---------: |
| `button`, `button-link`, `popover-button`, `split-button`                                                                               | `<button>`                              |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `link`, `link-button`, `tree-item`                                                                                                      | `<a href>`                              |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-text`                                                                                                                            | `<input type="text/search/tel/url">`    |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-email`                                                                                                                           | `<input type="email">`                  |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-password`                                                                                                                        | `<input type="password">`               |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-number`                                                                                                                          | `<input type="number">`                 |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `textarea`                                                                                                                              | `<textarea>`                            |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `combobox`                                                                                                                              | `<input list>`                          |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-date`                                                                                                                            | `<input type="date/time/…">`            |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-color`                                                                                                                           | `<input type="color">`                  |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-file`                                                                                                                            | `<input type="file">`                   |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-range`                                                                                                                           | `<input type="range">`                  |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-checkbox`                                                                                                                        | `<input type="checkbox">`               |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `input-radio`                                                                                                                           | `<input type="radio">`                  |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `select`, `single-select`                                                                                                               | `<select>`                              |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `accordion`, `details`                                                                                                                  | `<details>` + `<summary>`               |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `dialog`, `drawer`, `modal`                                                                                                             | `<dialog>`                              |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `form`                                                                                                                                  | `<form>`                                |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |
| `alert`, `badge`, `breadcrumb`, `card`, `nav`, `pagination`, `skip-nav`, `table-stateful`, `table-stateless`, `tabs`, `toolbar`, `tree` | Container (`<div>`, `<nav>`, `<table>`) |    +    |   +    |     +     |     +      |    +    |      +      |     +     |       +       |      +      |

**Tastatur und Text**

| Komponente (`kol-`)                                                                                                                     | Natives Gegenstück                      | `keydown` | `keyup` | `beforeinput` | `input` | `change` | `select` | `paste` | `compositionstart` |
| --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | :-------: | :-----: | :-----------: | :-----: | :------: | :------: | :-----: | :----------------: |
| `button`, `button-link`, `popover-button`, `split-button`                                                                               | `<button>`                              |     +     |    +    |       -       |    -    |    -     |    -     |    -    |         -          |
| `link`, `link-button`, `tree-item`                                                                                                      | `<a href>`                              |     +     |    +    |       -       |    -    |    -     |    -     |    -    |         -          |
| `input-text`                                                                                                                            | `<input type="text/search/tel/url">`    |     +     |    +    |       +       |    +    |    +     |    +     |    +    |         +          |
| `input-email`                                                                                                                           | `<input type="email">`                  |     +     |    +    |       +       |    +    |    +     |    +     |    +    |         +          |
| `input-password`                                                                                                                        | `<input type="password">`               |     +     |    +    |       +       |    +    |    +     |    +     |    +    |         +          |
| `input-number`                                                                                                                          | `<input type="number">`                 |     +     |    +    |       +       |    +    |    +     |    +     |    +    |         +          |
| `textarea`                                                                                                                              | `<textarea>`                            |     +     |    +    |       +       |    +    |    +     |    +     |    +    |         +          |
| `combobox`                                                                                                                              | `<input list>`                          |     +     |    +    |       +       |    +    |    +     |    +     |    +    |         +          |
| `input-date`                                                                                                                            | `<input type="date/time/…">`            |     +     |    +    |       -       |    +    |    +     |    -     |    +    |         -          |
| `input-color`                                                                                                                           | `<input type="color">`                  |     +     |    +    |       -       |    +    |    +     |    -     |    -    |         -          |
| `input-file`                                                                                                                            | `<input type="file">`                   |     +     |    +    |       -       |    +    |    +     |    -     |    -    |         -          |
| `input-range`                                                                                                                           | `<input type="range">`                  |     +     |    +    |       -       |    +    |    +     |    -     |    -    |         -          |
| `input-checkbox`                                                                                                                        | `<input type="checkbox">`               |     +     |    +    |       -       |    +    |    +     |    -     |    -    |         -          |
| `input-radio`                                                                                                                           | `<input type="radio">`                  |     +     |    +    |       -       |    +    |    +     |    -     |    -    |         -          |
| `select`, `single-select`                                                                                                               | `<select>`                              |     +     |    +    |       -       |    +    |    +     |    -     |    -    |         -          |
| `accordion`, `details`                                                                                                                  | `<details>` + `<summary>`               |     +     |    +    |       -       |    -    |    -     |    -     |    -    |         -          |
| `dialog`, `drawer`, `modal`                                                                                                             | `<dialog>`                              |     +     |    +    |       -       |    -    |    -     |    -     |    -    |         -          |
| `form`                                                                                                                                  | `<form>`                                |     +     |    +    |       -       |    -    |    -     |    -     |    -    |         -          |
| `alert`, `badge`, `breadcrumb`, `card`, `nav`, `pagination`, `skip-nav`, `table-stateful`, `table-stateless`, `tabs`, `toolbar`, `tree` | Container (`<div>`, `<nav>`, `<table>`) |     +     |    +    |       -       |    -    |    -     |    -     |    -    |         -          |

**Formular und Zustand**

| Komponente (`kol-`)                                                                                                                     | Natives Gegenstück                      | `invalid` | `submit` | `reset` | `toggle` | `close` | `cancel` |
| --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | :-------: | :------: | :-----: | :------: | :-----: | :------: |
| `button`, `button-link`, `popover-button`, `split-button`                                                                               | `<button>`                              |     -     |    -     |    -    |    -     |    -    |    -     |
| `link`, `link-button`, `tree-item`                                                                                                      | `<a href>`                              |     -     |    -     |    -    |    -     |    -    |    -     |
| `input-text`                                                                                                                            | `<input type="text/search/tel/url">`    |     +     |    -     |    -    |    -     |    -    |    -     |
| `input-email`                                                                                                                           | `<input type="email">`                  |     +     |    -     |    -    |    -     |    -    |    -     |
| `input-password`                                                                                                                        | `<input type="password">`               |     +     |    -     |    -    |    -     |    -    |    -     |
| `input-number`                                                                                                                          | `<input type="number">`                 |     +     |    -     |    -    |    -     |    -    |    -     |
| `textarea`                                                                                                                              | `<textarea>`                            |     +     |    -     |    -    |    -     |    -    |    -     |
| `combobox`                                                                                                                              | `<input list>`                          |     +     |    -     |    -    |    -     |    -    |    -     |
| `input-date`                                                                                                                            | `<input type="date/time/…">`            |     +     |    -     |    -    |    -     |    -    |    -     |
| `input-color`                                                                                                                           | `<input type="color">`                  |     -     |    -     |    -    |    -     |    -    |    -     |
| `input-file`                                                                                                                            | `<input type="file">`                   |     +     |    -     |    -    |    -     |    -    |    +     |
| `input-range`                                                                                                                           | `<input type="range">`                  |     -     |    -     |    -    |    -     |    -    |    -     |
| `input-checkbox`                                                                                                                        | `<input type="checkbox">`               |     +     |    -     |    -    |    -     |    -    |    -     |
| `input-radio`                                                                                                                           | `<input type="radio">`                  |     +     |    -     |    -    |    -     |    -    |    -     |
| `select`, `single-select`                                                                                                               | `<select>`                              |     +     |    -     |    -    |    -     |    -    |    -     |
| `accordion`, `details`                                                                                                                  | `<details>` + `<summary>`               |     -     |    -     |    -    |    +     |    -    |    -     |
| `dialog`, `drawer`, `modal`                                                                                                             | `<dialog>`                              |     -     |    -     |    -    |    +     |    +    |    +     |
| `form`                                                                                                                                  | `<form>`                                |     -     |    +     |    +    |    -     |    -    |    -     |
| `alert`, `badge`, `breadcrumb`, `card`, `nav`, `pagination`, `skip-nav`, `table-stateful`, `table-stateless`, `tabs`, `toolbar`, `tree` | Container (`<div>`, `<nav>`, `<table>`) |     -     |    -     |    -    |    -     |    -    |    -     |

- `paste` steht auch für `copy` und `cut`, `compositionstart` auch für `compositionupdate` und `compositionend`. In einem Passwortfeld senden Chromium und WebKit kein `copy` und kein `cut`, Firefox schon.
- Ein `-` bei `paste` heißt, dass die Komponente keinen Text zum Kopieren oder Einfügen hat. Der Browser sendet die Clipboard-Events an das Element, in dem die Auswahl beginnt, egal was den Fokus hat. WebKit beschränkt Strg+A auf den Inhalt der Komponente, die den Fokus hat; ein Kopieren danach kommt deshalb am Host an.
- `kol-single-select` hat kein natives Control, das sich selbst validiert, und feuert deshalb kein `invalid`.
- In jeder Zeile kommen die allgemeinen Events jedes Elements dazu: `contextmenu`, `dblclick`, `wheel`, `mouseover`, `mouseout`, `mouseenter`, `mouseleave`, die übrigen `pointer*`-, `touch*`- und Drag-Events.
- `input`, `change` und die übrigen aufsteigenden Events von Feldern im Slot laufen durch jeden Container, auch durch `<form>`. Sie sind nicht als Events des Containers gelistet.
- Die Events von `kol-input-range` kommen vom Zahlenfeld, aber nur die, die auch ein nativer Schieberegler hat; der Schieber ist `aria-hidden` (Regel 5).
- Container feuern `focus` und `blur` an der Host-Grenze, obwohl ein natives `<nav>` oder `<table>` keines hat: Der Host eines Shadow Roots ist selbst Ziel dieser Events. Ihre KoliBri-Events (`select`, `changepage`, `close` …) haben kein natives Gegenstück und stehen nicht in der Tabelle.
- `kol-split-button` ist eine Ausnahme von Regel 1: `_on.onClick` gehört zum Haupt-Button. Ein Klick auf den Umschalter kommt am Host als `click` an, ruft den Callback aber nicht auf, weil das beim Öffnen des Menüs die Hauptaktion auslösen würde.
- Nicht interaktiv und deshalb nicht gelistet: `abbr`, `avatar`, `heading`, `icon`, `image`, `kolibri`, `meter`, `progress`, `quote`, `spin`, `version`.

**Konsequenzen:**

- ✅ Konsumenten, Formularbibliotheken und Framework-Adapter können eine Komponente wie das native Element behandeln.
- ✅ Ein Umbau im Inneren einer Komponente ändert ihre Events nicht.
- ✅ `event.detail` trägt weiterhin den Komponentenwert.
- ✅ Listener außerhalb der Komponente, zum Beispiel globale Tastenkürzel an `document`, erfahren weiterhin die gedrückte Taste.
- ❌ `detail` trägt den Komponentenwert, nicht die Klickanzahl eines nativen `click`.
- ❌ Capture-Listener sehen zusätzlich das native Event, siehe Regel 1.
- ❌ Events einzelner innerer Controls sind über die Host-Events nicht beobachtbar.
- ❌ Listener, die sich auf die heutigen doppelten oder inneren Events verlassen, ändern ihr Verhalten.
- ✅ Ein gemeinsamer E2E-Test, der die Event-Matrix durchläuft, deckt alle Komponenten ab. Er vergleicht jede Komponente mit ihrem nativen Gegenstück im selben Browser, weil Browser sich unterscheiden, zum Beispiel darin, ob ein Klick einen Button fokussiert.

**Betrachtete Alternativen:**

- Das native Event behalten und das KoliBri-Event streichen: am nächsten an der Plattform, bricht aber das dokumentierte `event.detail`
- Beide Events behalten: Jeder Listener am Host läuft doppelt
- Das native Event durchlassen und das KoliBri-Event umbenennen: Auch Capture-Listener sähen dann ein Event, es bricht aber die bestehenden Event-Namen und den Wert in `event.detail`. Native Events folgen den Regeln außerdem nicht: Ein Klick auf ein Label kommt mehrfach an, `aria-hidden`-Controls feuern, und `change` verlässt den Shadow Root nicht
- Innere Fokuswechsel am Host melden: legt das Innere offen und löst Validierung zu früh aus

**Quellen:**

Die Standards beschreiben die nativen Elemente, nicht Web Components. Dass sich ein Host wie sein natives Element verhalten muss, ist die Entscheidung dieses ADR. Quellen gelesen am 31.12.2026.

| Aussage                                                                                                                                                                               | Regel  | Quelle                                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `focus` und `blur` bubbeln nicht, `focusin` und `focusout` schon; alle vier sind composed                                                                                             |  1, 2  | [UI Events, Focus Events](https://www.w3.org/TR/uievents/#events-focusevent)                                                                                                                                                                      |
| Die Zustellung endet unterhalb eines Elternknotens, der selbst das `relatedTarget` ist; ein Fokus-Event verlässt den Shadow Root also nur, wenn der Fokus dessen Grenze überschreitet |   2    | [DOM, Dispatching events](https://dom.spec.whatwg.org/#dispatching-events)                                                                                                                                                                        |
| `relatedTarget` ist das Element, das den Fokus verliert oder bekommt                                                                                                                  |   3    | [UI Events, FocusEvent](https://www.w3.org/TR/uievents/#idl-focusevent)                                                                                                                                                                           |
| `click` ist ein `PointerEvent`                                                                                                                                                        |  1, 4  | [Pointer Events, click](https://www.w3.org/TR/pointerevents/#click-auxclick-and-contextmenu)                                                                                                                                                      |
| Ein Klick auf ein Label kann zusätzlich ein `click` am zugehörigen Control auslösen                                                                                                   |   4    | [HTML, The label element](https://html.spec.whatwg.org/multipage/forms.html#the-label-element)                                                                                                                                                    |
| `aria-hidden="true"` darf nicht auf einem fokussierbaren Element stehen                                                                                                               |   5    | [Using ARIA, Fourth Rule](https://www.w3.org/TR/using-aria/#fourth)                                                                                                                                                                               |
| `input` feuert bei jeder Änderung des Werts, `change` bei dessen Übernahme: bei einer Auswahl sofort, bei getipptem Text beim Verlassen des Feldes                                    |   6    | [MDN, input event](https://developer.mozilla.org/en-US/docs/Web/API/Element/input_event), [MDN, change event](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/change_event)                                                          |
| Ein ausstehendes `change` feuert vor `blur`; es bubbelt, ist aber nicht composed                                                                                                      |   6    | [HTML, Focus update steps](https://html.spec.whatwg.org/multipage/interaction.html#focus-update-steps)                                                                                                                                            |
| Browser-Events der Bedienoberfläche sind composed, die meisten anderen nicht                                                                                                          |  1, 6  | [MDN, Event.composed](https://developer.mozilla.org/en-US/docs/Web/API/Event/composed)                                                                                                                                                            |
| Ein deaktiviertes Formularelement verhindert `click`-Events des Nutzers                                                                                                               |   7    | [HTML, The disabled attribute](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#enabling-and-disabling-form-controls:-the-disabled-attribute)                                                                              |
| Clipboard-Events gehen an das Element, in dem die Auswahl beginnt                                                                                                                     | Matrix | [Clipboard API, Fire a clipboard event (2017 draft)](https://www.w3.org/TR/2017/WD-clipboard-apis-20170929/), [WebKit, Editor.cpp](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/editing/Editor.cpp) (`findEventTargetFromSelection`) |
| Strg+A bleibt ohne Auswahl im Shadow Root, der den Fokus hat                                                                                                                          | Matrix | [WebKit, FrameSelection.cpp](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/editing/FrameSelection.cpp) (`selectAll`)                                                                                                                  |

Ohne Quelle in einem Standard, weil KoliBri es so entschieden hat: keine Events von `aria-hidden`-Controls (Regel 5), stumme deaktivierte Links (Regel 7), das asynchrone `focus()` und `click()` (Regel 9), der Komponentenwert in `detail` (Regel 1) und die Ausnahmen unter der Matrix.

Gemessen statt zitiert: `change` bei Enter und die Zeitpunkte von `input-date`, `input-color` und den Schiebereglern (in Chromium, 31.12.2026) sowie die Unterschiede zwischen den Browsern. Der E2E-Test `packages/components/src/e2e/host-events.e2e.ts` vergleicht die Events der Matrix mit den nativen Elementen in Chromium, Firefox und WebKit.

Siehe auch: [Click Event Bubble/Emission Concept](../CLICK_EVENT_BUBBLE_CONCEPT.md), [Focus Propagation Concept](../FOCUS_PROPAGATION_CONCEPT.md)

## 9.2 Offene Entscheidungen

Diese Entscheidungen werden in Betracht gezogen und werden in zukünftigen Planungszyklen adressiert, während sich das Projekt weiterentwickelt und neue Anforderungen aufkommen.

### OD-001: Server-Side-Rendering-Strategie

**Status:** Offen

**Kontext:**
SSR-Unterstützung für Web Components ist komplex. Aktueller Hydrate-Adapter ist begrenzt. Vollständige SSR-Lösung für einige Anwendungsfälle benötigt.

**Optionen:**

1. Bestehenden Hydrate-Adapter verbessern
2. Declarative Shadow DOM Ansatz
3. Mit SSR-Framework-Projekten zusammenarbeiten
4. Einschränkungen und Workarounds dokumentieren

**Entscheidungszeitlinie:** In kommenden vierteljährlichen Planungssitzungen zu überprüfen
