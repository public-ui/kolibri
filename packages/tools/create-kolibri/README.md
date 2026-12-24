# Create-**[KoliBri]**

Mittels der CLI `create-kolibri` können über die Konsole verschiedene Projekte auf Basis der Komponenten-Bibliothek **[KoliBri]** erstellt werden. Jedes Template ist eine vollständige, direkt startbare Showcase-App mit identischem Inhalt: Startseite mit Light/Dark-Umschalter, Kennzahlen, Feature-Karten und einem 16-Felder-Kontaktformular mit clientseitiger Validierung, barrierefreier Fehlerliste und Bestätigungsdialog mit Datentabelle.

## Get Started

Ein neues Projekt kann mit Hilfe der Konsole schnell erstellt werden:

```
npm create kolibri@latest my-kolibri-app -- --template react
cd my-kolibri-app
npm install
npm run dev
```

Ohne `--template` fragt die CLI das Projekt interaktiv ab.

### Templates

| Template          | Framework                                         | Formular-Binding             |
| ----------------- | ------------------------------------------------- | ---------------------------- |
| `angular`         | Angular 22, native Web Components                 | Unkontrolliert + Validierung |
| `astro`           | Astro 7, Client-Scripts                           | Properties + DOM-Events      |
| `express`         | Express 5 + `@public-ui/hydrate` (SSR)            | Client-Validierung           |
| `html`            | Reines HTML/JS, kein Bundler                      | Properties + DOM-Events      |
| `nextjs`          | Next.js (App Router, Client-Rendering)            | React Hook Form              |
| `nuxt`            | Nuxt 4, Client-Plugin                             | Eingabebindung per Event     |
| `preact`          | Preact 10 + Vite                                  | Hook-Bindings                |
| `react`           | React 19 + Vite                                   | React Hook Form              |
| `react-hook-form` | React 19 + Vite + Zod                             | React Hook Form + Zod-Schema |
| `react-router`    | React Router 8 (Framework-Mode, echtes SSR)       | React Hook Form              |
| `solid`           | SolidJS + Vite                                    | Signal-Bindings              |
| `svelte`          | Svelte 5 + Vite                                   | Rune-Bindings                |
| `theme`           | KoliBri-Theme-Paket (Toolchain wie theme-default) | —                            |
| `vue`             | Vue 3 + Vite                                      | Eingabebindung per Event     |

### Optionen

```
npm create kolibri@latest <project-name> -- --template <name> [--install] [--force]
```

- `-t, --template <name>`: Template auswählen (ohne Angabe: interaktiver Prompt)
- `--install`: Abhängigkeiten direkt nach dem Anlegen installieren
- `--force`: Auspacken in ein nicht leeres Verzeichnis erlauben

Die KoliBri-Abhängigkeiten des generierten Projekts werden auf exakt die Version dieser CLI fixiert, damit Template und Bibliothek aus demselben Release stammen.

## Entwicklung im Monorepo

Die Templates leben als eigener pnpm-Workspace unter `templates/` (bewusst außerhalb des Root-Workspaces, damit ein gewöhnlicher Root-Install leicht bleibt):

```
pnpm -C templates install      # Template-Abhängigkeiten installieren
pnpm -C templates -r build     # alle Templates bauen
pnpm sync-shared               # geteilten Showcase-Code in alle Templates kopieren
pnpm sync-shared:check         # Sync-Status prüfen (verhindert Drift)
pnpm test                      # CLI-Tests (Unpack, Pinning, Flags)
pnpm test:e2e [template]       # Browser-E2E je Template (Playwright, Server-Boot inklusive)
```

Der Showcase-Inhalt (Startseite, Formular, Validierung, Dialog, Styling) liegt einmalig unter `shared/` und wird per `sync-shared` in jedes Template kopiert — generierte Projekte sind dadurch komplett autark. Das `html`-Template erhält den Code zusätzlich als transpiliertes JavaScript, weil es ohne Bundler läuft.

## License

EUPL-1.2

[KoliBri]: https://public-ui.github.io
