# Breaking Changes for version 5

## Introduction

New major versions of KoliBri are developed with the goal of simplifying maintenance and support and promoting further development.

For more information, see the [KoliBri Maintenance and Support Strategy](https://github.com/public-ui/kolibri/blob/develop/MIGRATION.md).

### Migration tool

Run the migration tool in the root folder of the project, in the version you upgrade to. It also migrates projects on
version 1, 2 or 3 directly to version 5.

```bash
npx @public-ui/kolibri-cli@<version> migrate . --dry-run
npx @public-ui/kolibri-cli@<version> migrate .
```

`<version>` is the version of `@public-ui/components` you upgrade to, e.g. `5.0.0`. The first command only shows the
changes. The second one changes the project and writes the report `kolibri-migration.md`, which lists what is left to do.
The tool leaves out `node_modules` and the files Git ignores.

The tool migrates as much as it can, but it never deletes content of the application. Where version 5 has no
equivalent, it marks the code, comments it out or lists it in the report. For a removed feature, your team chooses the
alternative described in this document. The [README of the tool](https://github.com/public-ui/kolibri/blob/develop/packages/tools/kolibri-cli/README.md) lists all tasks.

## Removal of the `@public-ui/themes` meta package

The `@public-ui/themes` meta package only ever re-exported and bundled the individual theme packages.
It was never meant to be used directly and is the reason for a circular dependency between the themes,
the visual-tests runner and the sample app.

The package is **deprecated** since version 4 and **not published anymore since version 5**. Migrate to
the individual `@public-ui/theme-*` packages instead; `kolibri migrate` replaces the dependency and the imports. When an application uses several themes (as the
presentation app does), add every theme as its own dependency.

### Package dependency

Replace the meta package with the individual theme packages you actually use:

**Before (v4):**

```jsonc
{
	"dependencies": {
		"@public-ui/themes": "^4.0.0",
	},
}
```

**After:**

```jsonc
{
	"dependencies": {
		"@public-ui/theme-default": "^4.0.0",
		"@public-ui/theme-ecl": "^4.0.0",
	},
}
```

| Meta export | Individual package         |
| ----------- | -------------------------- |
| `DEFAULT`   | `@public-ui/theme-default` |
| `BWSt`      | `@public-ui/theme-bwst`    |
| `DesyV11`   | `@public-ui/theme-desy`    |
| `ECL_EC`    | `@public-ui/theme-ecl`     |
| `ECL_EU`    | `@public-ui/theme-ecl`     |
| `KERN_V2`   | `@public-ui/theme-kern`    |

The themes `BMF` and `ITZBund` have no successor package. Use one of the themes above or a theme of
your own. `kolibri migrate` comments them out in the imports and in lists such as a theme selection,
so the application still builds, and lists them in its report.

### Imports

**Before (v4):**

```ts
import { BWSt, DEFAULT, DesyV11, ECL_EC, ECL_EU, KERN_V2 } from '@public-ui/themes';
```

**After:**

```ts
import { BWSt } from '@public-ui/theme-bwst';
import { DEFAULT } from '@public-ui/theme-default';
import { DesyV11 } from '@public-ui/theme-desy';
import { ECL_EC, ECL_EU } from '@public-ui/theme-ecl';
import { KERN_V2 } from '@public-ui/theme-kern';
```

### Assets

The meta package aggregated the assets (fonts, icons) of all themes into a single `assets` folder.
Without it, load the assets from each individual theme package you use. The icon fonts are
importable through the packages' `./assets/*` exports — the bundler resolves the font files of the
imported CSS on its own, so no copying into a public assets directory is needed. Note that the
foreign icon fonts and fonts are peer dependencies now and are no longer part of these assets — see
[Foreign icon fonts and fonts are peer dependencies now](#foreign-icon-fonts-and-fonts-are-peer-dependencies-now).

**Before (v4):**

```jsonc
{
	"scripts": {
		"prebuild:themes": "cpy \"node_modules/@public-ui/themes/assets/**/*\" public/assets --dot",
	},
}
```

**After (v5):**

```ts
// main.ts / index.tsx
import '@public-ui/components/assets/kolicons/style.css';
import '@public-ui/theme-ecl/assets/ecl-icons/style.css'; // if you use the ECL theme
```

Only non-CSS assets such as the `kolibri.ico` favicon or the `inject-variants_*.json` data still
need to be copied, and only if your application uses them:

```jsonc
{
	"scripts": {
		"prebuild:theme-ecl": "cpy \"node_modules/@public-ui/theme-ecl/assets/{kolibri.ico,variants/**}\" public/assets --dot",
	},
}
```

## Foreign icon fonts and fonts are peer dependencies now

The theme packages no longer bundle third-party icon fonts and fonts in their `assets` folder. They
are **peer dependencies** instead: installing `@public-ui/theme-*` pulls the font packages into your
application automatically, and one CSS import per font at document level is the whole integration.
No copying of font folders into a public assets directory is needed anymore — the bundler resolves
the font files of the imported CSS on its own.

KoliBri's own fonts keep shipping with their packages: the **KolIcons** font ships with
`@public-ui/components`, and theme-specific icon fonts (`desy-icons` with `@public-ui/theme-desy`,
`ecl-icons` with `@public-ui/theme-ecl`, `material-symbols-subset` with `@public-ui/theme-kern`)
stay part of their theme. KoliBri publishes no icon font packages of its own on npm. Like the peer
dependency fonts, they are loaded with one CSS import each through the packages' `./assets/*`
exports — no copying of asset folders:

```ts
// main.ts / index.tsx
import '@public-ui/components/assets/kolicons/style.css';
import '@public-ui/theme-ecl/assets/ecl-icons/style.css';
import '@public-ui/theme-desy/assets/desy-icons/style.css';
import '@public-ui/theme-kern/assets/material-symbols-subset/style.css';
```

| Theme package              | New peer dependency                     | Replaces the bundled        |
| -------------------------- | --------------------------------------- | --------------------------- |
| `@public-ui/theme-default` | `@fortawesome/fontawesome-free` `6.7.2` | Font Awesome Free 6.1.1     |
| `@public-ui/theme-default` | `@vscode/codicons` `0.0.46-24`          | Codicons                    |
| `@public-ui/theme-bwst`    | `@fortawesome/fontawesome-free` `6.7.2` | (referenced, never shipped) |
| `@public-ui/theme-bwst`    | `@fontsource/noto-sans` `5.3.0`         | Noto Sans                   |
| `@public-ui/theme-desy`    | `@vscode/codicons` `0.0.46-24`          | Codicons                    |
| `@public-ui/theme-kern`    | `@fontsource/fira-sans` `5.3.0`         | Fira Sans                   |

### Package dependency

Install the font packages your application actually uses (the peer dependency of the theme pulls
them in automatically; an explicit dependency documents the intent and works with installers that do
not auto-install peers):

**Before (v4):** nothing to install — the fonts were checked into the theme package and had to be
copied out of `node_modules/@public-ui/theme-default/assets/…` manually.

**After (v5):**

```jsonc
{
	"dependencies": {
		"@public-ui/theme-default": "^5.0.0",
		"@fortawesome/fontawesome-free": "6.7.2",
		"@vscode/codicons": "0.0.46-24",
	},
}
```

### Integration

Import the font CSS once in the application entry point; `kolibri migrate` adds the imports next to the registration of KoliBri. It declares the `@font-face` rules at
document level, from where the shadow DOM of the components picks the fonts up. The glyph classes
stay in the theme, so `_icons="fas fa-house"` and `_icons="codicon codicon-plus"` keep working
unchanged:

**Before (v4):**

```jsonc
{
	"scripts": {
		"prebuild": "cpy \"node_modules/@public-ui/theme-default/assets/fontawesome-free/**/*\" public/assets --dot && cpy \"node_modules/@public-ui/theme-default/assets/codicons/**/*\" public/assets --dot",
	},
}
```

```html
<link rel="stylesheet" href="/assets/fontawesome-free/css/all.min.css" /> <link rel="stylesheet" href="/assets/codicons/codicon.css" />
```

**After (v5):**

```ts
// main.ts / index.tsx
import '@fortawesome/fontawesome-free/css/all.min.css';
import '@vscode/codicons/dist/codicon.css';
```

The sample host app demonstrates the new integration in `packages/samples/presentation`.

### Why peer dependencies

- **Smaller packages and clean licensing.** Third-party font binaries (Font Awesome, Codicons,
  Noto Sans, Fira Sans) no longer sit in KoliBri's git repository and npm packages; their licenses
  are fulfilled by the upstream packages themselves.
- **Upstream updates without binary commits.** Bumping a font is a package.json change instead of
  re-committing font files by hand.
- **The application owns the version.** Like the framework adapters, the fonts are the consuming
  application's choice; a peer dependency states that contract instead of hiding it in an assets
  folder.
- **Simpler integration.** A CSS import replaces the manual copying of asset folders, and relative
  or absolute font URLs (`../webfonts/…`, `/assets/codicons/…`) that depended on the deployment
  layout disappear.

### Notes

- The glyph classes of the themes follow **Font Awesome 6**; the peer dependency is pinned to the
  latest 6.x release. Font Awesome 7 renamed classes and is not covered by the theme glyph sets.
- `@public-ui/theme-bwst` already referenced Font Awesome glyphs without shipping them — those icons
  rendered with a fallback font. With the peer dependency the theme's Font Awesome icons resolve
  for the first time.
- The default font family of `@public-ui/theme-bwst` is now `Noto Sans` (as provided by
  `@fontsource/noto-sans`); the previously bundled files registered themselves as `Noto Sans
Regular`.
- The `@font-face` rules must be declared at document level. Adopted style sheets inside a shadow
  root do not register fonts, which is why the themes never carried a working declaration for these
  fonts — the bundled `@font-face` blocks were dead weight that this change removes.

## Removal of legacy schema types of skeleton-migrated components

Components migrated to the skeleton architecture no longer carry a mutable `state` bag, so the
`*States` and `*API` types of the legacy `Generic.Element.ComponentApi` shape describe nothing
anymore. They were still re-exported from `@public-ui/components` (via `schema/components`) and are
**removed**:

| Component          | Removed types                                                               |
| ------------------ | --------------------------------------------------------------------------- |
| `kol-abbr`         | `AbbrProps`, `AbbrStates`, `AbbrAPI`                                        |
| `kol-avatar`       | `AvatarProps`, `AvatarStates`, `AvatarAPI`                                  |
| `kol-button`       | `ButtonStates`, `ButtonAPI`, `RequiredButtonStates`, `OptionalButtonStates` |
| `kol-button-link`  | `ButtonLinkStates`                                                          |
| `kol-icon`         | `IconProps`, `IconStates`, `IconWatches`, `IconAPI`, `InternalIconProps`    |
| `kol-link`         | `LinkStates`, `LinkAPI`, `InternalLinkAPI`                                  |
| `kol-progress`     | `ProgressProps`, `ProgressStates`, `ProgressAPI`                            |
| `kol-quote`        | `QuoteProps`, `QuoteStates`, `QuoteAPI`                                     |
| `kol-span`         | `SpanProps`, `SpanStates`, `SpanAPI`                                        |
| `kol-spin`         | `SpinProps`, `SpinStates`, `SpinAPI`                                        |
| `kol-split-button` | `SplitButtonStates`, `SplitButtonAPI`                                       |
| `kol-tooltip`      | `TooltipProps`, `TooltipStates`, `TooltipAPI`                               |

The `*Props` types of components that still have consumers (`ButtonProps`, `InternalButtonProps`,
`LinkProps`, …) stay. Type the public
props of a migrated element through the element itself, e.g. `Pick<HTMLKolAbbrElement, '_label'>`,
or through the internal prop definitions in `src/internal/props`.

## Removal of the deprecated `kol-tooltip-wc` element

The `kol-tooltip-wc` element was the last remaining web component without Shadow DOM. It rendered the
internal tooltip of KoliBri components into the light DOM and was kept deprecated for a single
integrator only. It is removed together with the `KolTooltipWc` export, the `KolTooltipWcTag`
constant and the generated `HTMLKolTooltipWcElement` types.

Tooltips that KoliBri components render themselves (for example hints next to labels or buttons) keep
working unchanged. They are rendered by the components internally and never required the standalone
element.

There is no standalone replacement. If your application rendered `<kol-tooltip-wc>` on its own,
migrate to an application-provided tooltip, such as the native `title` attribute or a self-built
popover. The `@public-ui/kolibri-cli` migration tool comments out remaining usages, so their texts
stay, removes the imports and reports them (see [Migration tool](#migration-tool)). It reports the tag as a text,
e.g. `const KolTooltip = 'kol-tooltip-wc'`, without changing it, because the code around it decides how it renders.

**Before (v4):**

```tsx
import { KolTooltipWc } from '@public-ui/components';

<KolTooltipWc _align="top" _id="my-tooltip" _label="Tooltip text" />;
```

**After (v5):**

```tsx
// The element and its exports no longer exist. Replace the usage by a tooltip of your
// application; tooltips of KoliBri components keep working without it.
```

## Unified header types of `kol-table-stateless` and `kol-table-stateful`

`kol-table-stateless` and `kol-table-stateful` describe their headers with the same type,
`KoliBriTableHeaders`. The parallel header types of `kol-table-stateless` are **removed**:

| Removed                    | Replacement            |
| -------------------------- | ---------------------- |
| `TableHeaderCells`         | `KoliBriTableHeaders`  |
| `TableHeaderCellsPropType` | `TableHeadersPropType` |

The internal `PropTableHeaderCells` type and the `validateTableHeaders` validator are removed as well;
`kol-table-stateless` validates `_headers` itself.

The `_headers` property of `kol-table-stateless` is typed as `TableHeadersPropType`
(`Stringified<KoliBriTableHeaders>`), like the one of `kol-table-stateful`. Its header cells are
`KoliBriTableHeaderCellWithLogic`, so action columns (`type: 'action'`) and state columns
(`type: 'state'`) type-check for the stateless table, too. The payloads of the `onChangeHeaderCells`
and `onSortChange` callbacks (`ChangeHeaderCellsEventPayload`, `SortChangeEventPayload['headers']`)
are `KoliBriTableHeaders` as well.

**Before (v4):**

```ts
import type { TableHeaderCells } from '@public-ui/components';

const headers: TableHeaderCells = { horizontal: [[{ key: 'name', label: 'Name' }]] };
```

**After (v5):**

```ts
import type { KoliBriTableHeaders } from '@public-ui/components';

const headers: KoliBriTableHeaders = { horizontal: [[{ key: 'name', label: 'Name' }]] };
```

## Removal of the deprecated `_headerCells` property of `kol-table-stateless`, `_headers` is required

The `_headerCells` property (attribute `_header-cells`) of `kol-table-stateless` is **removed**. Use
`_headers`, which takes the same value. The `@public-ui/kolibri-cli` migration tool renames remaining
usages in v4 projects and in projects on a v5 prerelease (see [Migration tool](#migration-tool)).

`_headers` is **required**, as it is for `kol-table-stateful`. The header cells define the data
columns, so a table without them renders no columns and logs a development warning.

**Before (v4):**

```tsx
<KolTableStateless _label="Orders" _headerCells={headers} _data={data} />
```

**After (v5):**

```tsx
<KolTableStateless _label="Orders" _headers={headers} _data={data} />
```

## Removal of the deprecated `_customClass` property

The `_customClass` property (attribute `_custom-class`) of `kol-button`, `kol-link-button`, `kol-pagination`,
`kol-popover-button` and `kol-split-button` is **removed**, also in objects with button properties such as
`_smartButton`. It was deprecated in v4. The `CustomClassPropType` and `PropCustomClass` types are removed as well.

Pass the name to `_variant` instead. `_variant` accepts any class name, several names are separated by a space, e.g.
`_variant="primary cta"`.

**Before (v4):**

```tsx
<KolButton _label="Order" _variant="custom" _customClass="cta" />
```

**After (v5):**

```tsx
<KolButton _label="Order" _variant="cta" />
```

The class in the shadow DOM has a prefix now. Rename the selectors in your theme:

| Component                                              | Before (v4) | After (v5)         |
| ------------------------------------------------------ | ----------- | ------------------ |
| `kol-button`, `kol-popover-button`, `kol-split-button` | `.cta`      | `.kol-button--cta` |
| `kol-link-button`                                      | `.cta`      | `.kol-link--cta`   |

The box around the primary button of `kol-split-button` (`.kol-split-button__button`) keeps the name without a prefix.

`_variant="custom"` also rendered the class `.kol-button--custom` or `.kol-link--custom`. If your theme uses it, keep
`custom` in the list: `_variant="custom cta"`.

`kol-pagination` and the `_pagination` property of `kol-table-stateful` have no `_variant` and therefore no replacement.
Style the buttons in your theme with `.kol-pagination__button`.

The `@public-ui/kolibri-cli` migration tool moves `_customClass` to `_variant` where `_variant="custom"` is set and lists
the selectors to rename. It marks all other usages and reports `_customClass` in objects (see
[Migration tool](#migration-tool)).

## Framework adapters are generated with the official Stencil output targets

KoliBri 4 generated the React, Angular and Vue adapters through own forks of the Stencil output
targets (`@public-ui/stencil-{react,angular,vue}-output-target`), because the official targets
could not transform tag names. Stencil now provides the tag name transformation natively
(`setTagTransformer`), so v5 generates all three adapters with the official targets and the forks
are retired. The framework chapters below describe the per-framework changes; everything that
changes for every application follows here.

See `docs/OUTPUT_TARGETS_MIGRATION_CONCEPT.md` for the background and the decisions.

### Tag name transformation

The untyped `transformTagName` option of the lazy loader is removed:
`defineCustomElements(window, { transformTagName })` has no effect anymore. Register the
transformer with `bootstrap({ transformTagName })` or with `setTagNameTransformer` from your
adapter — one registration is enough, the adapter and `bootstrap` share it. Register it before the
first KoliBri element is defined or rendered; the registration limits the transformation to `kol-*`
tags and warns when it arrives after components were defined.

**Before (v4), option on the loader:**

```ts
import { register } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/loader';

await register(DEFAULT, defineCustomElements);
defineCustomElements(window, { transformTagName: (tagName) => `${tagName}-app` });
```

**After (v5), option on `register`/`bootstrap` (or `setTagNameTransformer` from the adapter):**

```ts
import { register } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/loader';

await register(DEFAULT, defineCustomElements, { transformTagName: (tagName) => `${tagName}-app` });
```

A transformer passed to `register`/`bootstrap` keeps working — it now registers with the native
Stencil runtime instead of rewriting the tag constants.

### The `Kol*Tag` constants keep their `kol-*` value

KoliBri 4 rewrote the exported `Kol*Tag` constants (for example `KolButtonTag`) when a transformer
was registered, so the constants carried the transformed names. The constants keep their default
value permanently now; the transformation runs inside the Stencil runtime. Code that addresses
elements by a tag constant resolves the name through `transformTag`:

**Before (v4):**

```ts
import { KolButtonTag } from '@public-ui/components';

document.querySelector(KolButtonTag); // 'kol-button-app' after the registration
```

**After (v5):**

```ts
import { KolButtonTag, transformTag } from '@public-ui/components';

document.querySelector(transformTag(KolButtonTag)); // 'kol-button-app'
```

### Adapter support

React, Angular and Vue support the tag name transformation as before. Solid, Svelte and the hydrate
package do not support it officially (see the concept document); `setTagNameTransformer` of the
Solid adapter is untested.

## React adapters register through the custom elements build

`@public-ui/react` and `@public-ui/react-legacy` are generated with the official
[`@stencil/react-output-target`](https://www.npmjs.com/package/@stencil/react-output-target) instead
of the `@public-ui/stencil-react-output-target` fork. Each React component defines its custom element
from `@public-ui/components/custom-elements` on its first render. The lazy loader is no longer part
of a React application.

### Registration

Remove the `defineCustomElements` loader from `bootstrap` (`kolibri migrate` does this for React applications). Elements the loader defines do not receive
the props of the React components, so both registrations must not be mixed.

**Before (v4):**

```ts
import { bootstrap } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/loader';

await bootstrap(DEFAULT, defineCustomElements);
```

**After (v5):**

```ts
import { bootstrap } from '@public-ui/components';

await bootstrap(DEFAULT, []);
```

### Tag name transformation

The registration is the one described in the chapter above: `setTagNameTransformer` from the
adapter or `transformTagName` with `bootstrap` — one registration covers the React components and
the tags the root entry creates, because the adapter
bridge and `bootstrap` share it. Register it before the first render.

```ts
import { bootstrap } from '@public-ui/components';
import { setTagNameTransformer } from '@public-ui/react';

const transformTagName = (tagName: string) => `${tagName}-app`;

setTagNameTransformer(transformTagName);
await bootstrap(DEFAULT, []);
```

### Supported React versions and types

- `@public-ui/react` supports React 19 only (peer range `19.x`), `@public-ui/react-legacy` supports
  React 18 only (peer range `18.x`), because the Stencil React runtime requires React 18 or 19. See
  [React 19 is the default React version](#react-19-is-the-default-react-version).
- The `StyleReactProps` type export of the React 19 adapter (`@public-ui/react-v19` in v4) is removed.
  The props of the React components accept `class` and CSS custom properties in `style`.

## React 19 is the default React version

`@public-ui/react` is the adapter for React 19 (peer range `19.x`). The React 19 adapter
`@public-ui/react-v19` of version 4 is published as `@public-ui/react` and is no longer published
under its old name. The React 18 adapter, which was `@public-ui/react` in version 4, continues as
`@public-ui/react-legacy`.

`@public-ui/react-legacy` is **deprecated** and will be **removed in version 6**. Both adapters
provide the same components with the same props, so only the package name changes. React 18
applications upgrade to React 19 and switch to `@public-ui/react` before version 6.
`@public-ui/preact` and `@public-ui/react-standalone` build on `@public-ui/react-legacy`. Preact
applications replace their peer dependency `@public-ui/react` with `@public-ui/react-legacy`.

| React version of the application | Adapter in v4          | Adapter in v5                          |
| -------------------------------- | ---------------------- | -------------------------------------- |
| React 19                         | `@public-ui/react-v19` | `@public-ui/react`                     |
| React 18                         | `@public-ui/react`     | `@public-ui/react-legacy` (deprecated) |

The `@public-ui/kolibri-cli` migration tool renames the packages in the `package.json` and in the
imports of the project automatically (see [Migration tool](#migration-tool)). It renames
`@public-ui/react` to `@public-ui/react-legacy` unless the React version installed in `node_modules`
is 19 or newer (without an installed React, the range declared in the `package.json` decides), and
then `@public-ui/react-v19` to `@public-ui/react`. A project whose installed `@public-ui/react` is
already the React 19 adapter keeps it, so later migrations within version 5 leave it unchanged.
Upgrade React before running the migration if the application switches to React 19 together with
KoliBri 5. The tool migrates script and Vue files (`.cjs`, `.cts`, `.js`, `.jsx`, `.mjs`, `.mts`,
`.ts`, `.tsx`, `.vue`) in the folder it runs in, e.g. `vite.config.ts` in the root folder. Imports in other
files, such as MDX documents, are not migrated.

### React 19 applications

**Before (v4):**

```jsonc
{
	"dependencies": {
		"@public-ui/react-v19": "^4.0.0",
	},
}
```

```tsx
import { KolButton } from '@public-ui/react-v19';
```

**After (v5):**

```jsonc
{
	"dependencies": {
		"@public-ui/react": "^5.0.0",
	},
}
```

```tsx
import { KolButton } from '@public-ui/react';
```

### React 18 applications

**Before (v4):**

```jsonc
{
	"dependencies": {
		"@public-ui/react": "^4.0.0",
	},
}
```

```tsx
import { KolButton } from '@public-ui/react';
```

**After (v5):**

```jsonc
{
	"dependencies": {
		"@public-ui/react-legacy": "^5.0.0",
	},
}
```

```tsx
import { KolButton } from '@public-ui/react-legacy';
```

## Angular adapters are generated with the official Stencil output target

`@public-ui/angular-v20` and `@public-ui/angular-v21` are generated with the official
[`@stencil/angular-output-target`](https://www.npmjs.com/package/@stencil/angular-output-target)
instead of the `@public-ui/stencil-angular-output-target` fork. The components stay standalone
components and the registration through the lazy loader (`register(DEFAULT, defineCustomElements)`)
is unchanged.

### Required inputs

Props that a KoliBri component requires are required Angular inputs, for example `_label`. A template
that omits one no longer compiles (`NG8008`). Bind every required input.

**Before (v4):**

```html
<kol-button></kol-button>
```

**After (v5):**

```html
<kol-button _label="Save"></kol-button>
```

### Methods

The component methods (`focus()`, `click()`, `getValue()`, …) are callable on the Angular component,
for example through `@ViewChild`.

### Tag name transformation

The registration is the one described in the chapter above: `setTagNameTransformer` from the
adapter or `transformTagName` with `register`/`bootstrap` — one registration is enough. Register it
before `register`/`bootstrap` runs the loader and before the first component renders. Angular
fixes the selector of a component at compile time, so under a transformer the KoliBri element
with the transformed tag renders inside the `kol-*` host of the Angular component.

```ts
import { register } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/loader';

await register(DEFAULT, defineCustomElements, { transformTagName: (tagName) => `${tagName}-app` });
```

## Vue adapter is generated with the official Stencil output target

`@public-ui/vue` is generated with the official
[`@stencil/vue-output-target`](https://www.npmjs.com/package/@stencil/vue-output-target) instead of
the `@public-ui/stencil-vue-output-target` fork. The registration through the lazy loader is
unchanged.

### Vue 3.4.38 or newer

`@public-ui/vue` requires Vue 3.4.38 or newer (peer range `^3.4.38`), the minimum of the Stencil
Vue runtime. Applications on Vue 3.0 to 3.4 stay on `@public-ui/vue` of KoliBri 4 or upgrade Vue
first.

### Tag name transformation

The components resolve their tag on every render through the Stencil runtime. The registration is
the one described in the chapter above: `setTagNameTransformer` from the adapter or
`transformTagName` with `register`/`bootstrap` — one registration is enough. Register it before
`register`/`bootstrap` runs the loader.

```ts
import { register } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/loader';
import { setTagNameTransformer } from '@public-ui/vue';

setTagNameTransformer((tagName) => `${tagName}-app`);
await register(DEFAULT, defineCustomElements);
```

## Number props of `kol-input-number` and `kol-input-range` accept `number` only

The `numberString` type is removed. The props `_value`, `_min`, `_max` and `_step` of
`kol-input-number` and `kol-input-range` accept and return `number` only — numeric strings are
rejected by the prop validation. Applications that passed strings must pass numbers instead:

```tsx
// before
<KolInputNumber _value="5" _min="0" _max="10" _step="1" />
// after
<KolInputNumber _value={5} _min={0} _max={10} _step={1} />
```

`onInput`, `onChange` and `getValue()` return a `number`, or `null` while the field is empty — no
longer the type the value was set with.

## The color pair of `kol-kolibri` accepts hex colors only

The `_color` property of `kol-kolibri` accepts hex colors only (3, 4, 6 or 8 digits), as `_color` of
`kol-avatar` and `kol-badge` already did in v4. This applies to a single color and to both colors of a
color pair. A `foregroundColor` with a color name (`white`) or a CSS color function (`rgb(…)`,
`hsl(…)`) is rejected with a development warning, and the logo keeps its previous color. Use the hex
value of the color instead:

```tsx
// before
<KolKolibri _color={{ backgroundColor: '#ffffff', foregroundColor: 'white' }} />
// after
<KolKolibri _color={{ backgroundColor: '#ffffff', foregroundColor: '#ffffff' }} />
```

The `@public-ui/kolibri-cli` migration tool does not convert these values, because they are usually
runtime data such as bound objects or JSON attributes.

## Toaster is removed

The `ToasterService` and its `kol-toast-container` element are removed, as announced in version 4
([discussion](https://github.com/public-ui/kolibri/issues/8372)). KoliBri no longer shows notifications on its own.

Use `kol-alert` for a notification in the page and `kol-dialog` for a message that needs an interaction. The
application decides where a notification appears and when it disappears.

**Before (v4):**

```ts
import { ToasterService } from '@public-ui/components';

const toaster = ToasterService.getInstance(document);
void toaster.enqueue({ description: 'The form was saved.', label: 'Saved', type: 'success' });
```

**After (v5):**

```tsx
import { KolAlert } from '@public-ui/react';

// The application renders the notice after saving and removes it on close.
export const SavedNotice = ({ onClose }: { onClose: () => void }) => (
	<KolAlert _alert _hasCloser _label="Saved" _type="success" _variant="card" _on={{ onClose }}>
		The form was saved.
	</KolAlert>
);
```

`_alert` announces the notification to screen readers. `kolibri migrate` lists the usages of `ToasterService` and
`kol-toast-container` in its report. It does not replace them, because the place and the lifetime of a notification
belong to the application.

## Removal of the `_allowMarkdown` property, the info popover content renders as markdown

The `_infoPopover._allowMarkdown` property is **removed** and deprecated since v4. The info popover
content renders as the markdown subset (bold, italic, strikethrough, inline code, line breaks, links
to http(s) URLs) **without** the property now, consistent with the badge, which has always rendered
its label as markdown.

No content changes with the removal: plain text is backward-compatible with markdown, because the
markdown renderer passes it through unchanged. Markdown syntax that an application used without the
property in v4 now renders as HTML instead of its literal characters — a content like
`Read the [documentation](https://public-ui.github.io)` shows a link now. Remove the literal syntax
from contents that should keep their characters, or escape the syntax markers with a backslash.

**Before (v4):**

```tsx
<KolInputText _label="Hints" _infoPopover={{ _label: 'hint', _content: 'Details on **request**.', _allowMarkdown: true }} />
```

**After (v5):**

```tsx
<KolInputText _label="Hints" _infoPopover={{ _label: 'hint', _content: 'Details on **request**.' }} />
```

The `@public-ui/kolibri-cli` migration tool removes remaining `_allowMarkdown` usages in v4 projects
(see [Migration tool](#migration-tool)).

## Host events behave like native events (5.1)

From 5.1 on, the host of a component emits events like the native element it stands for: `kol-button`
like a `<button>`, `kol-input-text` like an `<input>`. In 5.0, a listener on the host received some
events twice, once as the native event and once as a KoliBri `CustomEvent`, and it received events
that only described the inside of the component. The rules are in
[ADR-021](./arc42/09-architecture-decisions.md).

| Event at the host                                                | 5.0                                                                                    | From 5.1                                                                                                                     |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `click`, `keydown`, `mousedown`                                  | native event and `CustomEvent`                                                         | one event                                                                                                                    |
| `focus`, `blur`                                                  | several events, also for moves between inner elements, for example to the smart button | one `focus` when the focus enters the component, one `blur` when it leaves                                                   |
| Type of the KoliBri event                                        | `CustomEvent`                                                                          | the native type, for example `PointerEvent` or `KeyboardEvent`, with its data such as `key`; the value stays in `detail`     |
| Bubbling of `focus`, `blur`, `toggle` and the `close` of dialogs | bubbles                                                                                | does not bubble, like the native event; use `focusin` and `focusout` on a parent                                             |
| `change` of a text field                                         | also when the focus moved to a button of the field or the field was cleared            | when the focus leaves the field or on Enter, before `blur`                                                                   |
| `change` of `kol-single-select`                                  | when the focus leaves the field                                                        | at once with the choice, after `input`, like `kol-select`                                                                    |
| `input` and `change` for a file dropped on `kol-input-file`      | `change` before `input`                                                                | `input` before `change`, as for a choice in the dialog                                                                       |
| Events of `aria-hidden` controls                                 | arrived at the host, for example the steppers of `kol-input-number`                    | none; the field reports the new value with `input` and `change`                                                              |
| `_on` callbacks                                                  | independent of the event at the host                                                   | called exactly when the event arrives at the host, except `_on.onClick` of `kol-split-button`: it belongs to the main button |
| Value events of the pagination select                            | `input` and `change` at `kol-pagination` and `kol-table-stateful`                      | none; use `changepagesize`                                                                                                   |

`_on.onClick` of `kol-button` is also called for the types `submit` and `reset`. Calling
`preventDefault()` on a `click` now prevents the action of the component, for example the submit or the
opening of `kol-accordion`. The `click` of the closer of `kol-alert` arrives at the host as well.

Listeners that filter the duplicate with `instanceof CustomEvent` have to drop the filter: it does not
match the native types, so the handler would never run.

**Before:**

```ts
button.addEventListener('click', (event) => {
	if (event instanceof CustomEvent) {
		save(event.detail);
	}
});
```

**After:**

```ts
button.addEventListener('click', (event) => save(event.detail));
```

`kol-badge`, `kol-link`, `kol-select`, `kol-single-select`, `kol-skip-nav`, `kol-tree` and
`kol-tree-item` have a `click()` method now. Like `focus()`, it acts on the primary interactive
element and returns a promise.

## Custom lint rules are active by default

The custom rules of `@public-ui/eslint-config` (the `kolibri` plugin) and of `@public-ui/stylelint-rules`
were disabled by default, and every package enabled the rules it wanted in its own configuration. Rules
that nobody enabled silently never ran. Installing the plugin is a deliberate act, so from version 5 the
full rule set is active immediately; switching a rule off in the project's own configuration is the
explicit opt-out.

### ESLint

Every preset of `@public-ui/eslint-config` (`nodeConfig`, `typescriptConfig`, `themeConfig`,
`reactConfig`) registers the `kolibri` plugin and activates all six rules. A preset consumer that does
not want a rule switches it off explicitly:

**Before (v4):**

```js
import { kolibriPlugin, typescriptConfig } from '@public-ui/eslint-config';

export default [
	...typescriptConfig({ tsconfigRootDir: import.meta.dirname }),
	{
		files: ['src/**/*.ts'],
		plugins: { kolibri: kolibriPlugin },
		rules: { 'kolibri/decorator-on-own-line': 'error' },
	},
];
```

**After (v5):**

```js
import { typescriptConfig } from '@public-ui/eslint-config';

export default typescriptConfig({
	tsconfigRootDir: import.meta.dirname,
	rules: {
		'kolibri/decorator-on-own-line': 'off',
	},
});
```

### Stylelint

The plugin package exports a shareable recommended config that registers the plugin and activates every
rule. A project extends it with one line and keeps only its opt-outs:

**Before (v4):**

```json
{
	"plugins": ["@public-ui/stylelint-rules"],
	"rules": {
		"kolibri/common-no-at-root": true,
		"kolibri/common-require-to-rem": true
	}
}
```

**After (v5):**

```json
{
	"extends": ["@public-ui/stylelint-rules/recommended"]
}
```

### Changed default contexts

Three rules changed their default application so that the recommended config stays safe to extend from
any package:

| Rule                                     | Before (v4)                                           | After (v5)                                                                                                                                       |
| ---------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `kolibri/common-require-component-layer` | Inert without `layerName` and `pathPattern` options.  | Derives the layer from the file path (`/themes/` → `kol-theme-component`, otherwise `kol-component`) and matches `/src/components/`.             |
| `kolibri/common-layer-name-convention`   | Applies to every `.scss` file below a `/src/` folder. | Applies to theme files, marked by `pathPattern` (default `/packages/themes/`).                                                                   |
| `kolibri/common-no-root-selector`        | Applies to every `.scss` file below a `/src/` folder. | Applies to theme files, marked by `pathPattern` (default `/packages/themes/`), so page stylesheets outside themes keep their legitimate `:root`. |

Applications that relied on the rules being off get findings for every rule they did not enable
explicitly. The READMEs of both packages document the model.
