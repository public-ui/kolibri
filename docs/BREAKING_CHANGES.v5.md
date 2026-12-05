# Breaking Changes for version 5

## Introduction

New major versions of KoliBri are developed with the goal of simplifying maintenance and support and promoting further development.

For more information, see the [KoliBri Maintenance and Support Strategy](https://github.com/public-ui/kolibri/blob/develop/MIGRATION.md).

## Removal of the `@public-ui/themes` meta package

The `@public-ui/themes` meta package only ever re-exported and bundled the individual theme packages.
It was never meant to be used directly and is the reason for a circular dependency between the themes,
the visual-tests runner and the sample app.

Starting with version 4 the package is **deprecated**; it will be **removed in version 5**. Migrate to
the individual `@public-ui/theme-*` packages instead. When an application uses several themes (as the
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

Import the font CSS once in the application entry point. It declares the `@font-face` rules at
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
`LinkProps`, `ButtonLinkProps`, `LinkButtonProps`, `SplitButtonProps`, …) stay. Type the public
props of a migrated element through the element itself, e.g. `Pick<HTMLKolAbbrElement, '_label'>`,
or through the internal prop definitions in `src/internal/props`.

## The disabled model is a theme option (`disabledBehavior`)

A component with `_disabled` renders the native `disabled` attribute, exactly as before: the element
cannot be reached with the keyboard, is not operable and its tooltip is unreachable. This behavior is
the default for every theme.

The focusable disabled model is opt-in through the theme feature flag `disabledBehavior`. With the
value `'focusable'`, a disabled element renders `aria-disabled="true"` instead, stays focusable and in
the tab order, is announced as unavailable by screen readers, has a reachable tooltip, and the
component blocks every activation: click, Enter, Space, typing, arrow keys, drag and drop and the
public `click()` method. Text-like inputs and textareas are additionally rendered `readonly`.

What changes when a theme opts in:

- **Tab order.** Disabled buttons, links, form fields, accordion and details headings, tabs and
  toolbar items are tab stops now. Arrow key navigation in tabs, toolbars, radio groups and listboxes
  also reaches disabled entries without selecting them.
- **Focus.** `focus()` reaches a disabled element, and every theme draws the same focus indicator on it
  as on an enabled one. The focusable model marks disabled elements by disabled color tokens instead of
  opacity, which would also dim the focus ring.
- **Links.** A disabled `kol-link` renders no `href` (so middle click and "open in new tab" cannot
  navigate) and `role="link"` instead.
- **Auxiliary controls.** A disabled field does not render its password toggle or its clear buttons,
  so the field itself stays the only tab stop. In the native model these controls stay in the DOM,
  hidden and natively disabled.
- **Selectors.** Both models address the disabled state through the BEM `--disabled` modifier of the
  block (e.g. `.kol-button--disabled`, `.kol-input--disabled`, `.kol-select--disabled`), not through
  `:disabled`, `:enabled`, `[disabled]` or `[aria-disabled]`. Only `<option>` and `<optgroup>` inside
  a native `<select>` keep the native attribute. The native model additionally marks each block root
  with a `--disabled-native` modifier, so a theme can keep its pre-focusable disabled look (opacity
  dimming) beside the focusable look.
- **Form submission** is unchanged.

A theme declares the model with the `disabledBehavior` feature flag; `@public-ui/theme-default`
documents the option and ships `'native'`. An application overrides it globally through the
`features` option of `register`:

```js
register(imports, defineCustomElements, { features: { disabledBehavior: 'focusable' } });
```

The model is enforced by the ESLint rule `kolibri/no-native-disabled` (a native `disabled` attribute
is only allowed where it is gated on the flag) and the Stylelint rule
`kolibri/common-disabled-bem-modifier`. No API changes, so there is no migration task in the KoliBri
CLI.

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
popover. The `@public-ui/kolibri-cli` migration tool removes remaining usages and imports
automatically (`npx @public-ui/kolibri-cli migrate src`).

**Before (v4):**

```tsx
import { KolTooltipWc } from '@public-ui/components';

<KolTooltipWc _align="top" _id="my-tooltip" _label="Tooltip text" />;
```

**After (v5):**

```tsx
// The element and its exports no longer exist. Remove the usage; tooltips of
// KoliBri components keep working without it.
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
usages in v4 projects and in projects on a v5 prerelease (`npx @public-ui/kolibri-cli migrate src`).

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

`@public-ui/react` and `@public-ui/react-v19` are generated with the official
[`@stencil/react-output-target`](https://www.npmjs.com/package/@stencil/react-output-target) instead
of the `@public-ui/stencil-react-output-target` fork. Each React component defines its custom element
from `@public-ui/components/custom-elements` on its first render. The lazy loader is no longer part
of a React application.

### Registration

Remove the `defineCustomElements` loader from `bootstrap`. Elements the loader defines do not receive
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

### Toaster

The toaster creates its container element itself instead of rendering it through a React component.
Define that element once before the first toast:

```ts
import { defineCustomElement as defineKolToastContainer } from '@public-ui/components/custom-elements/kol-toast-container.js';

defineKolToastContainer();
```

### Tag name transformation

The registration is the one described in the chapter above: `setTagNameTransformer` from the
adapter or `transformTagName` with `bootstrap` — one registration covers the React components and
the tags the root entry creates (the toast container of the `ToasterService`), because the adapter
bridge and `bootstrap` share it. Register it before the first render and before
`defineKolToastContainer`.

```ts
import { bootstrap } from '@public-ui/components';
import { setTagNameTransformer } from '@public-ui/react-v19';

const transformTagName = (tagName: string) => `${tagName}-app`;

setTagNameTransformer(transformTagName);
await bootstrap(DEFAULT, []);
```

### Supported React versions and types

- `@public-ui/react` supports React 18 only (peer range `18.x`), because the Stencil React runtime
  requires React 18 or 19. React 19 applications use `@public-ui/react-v19`.
- The `StyleReactProps` type export of `@public-ui/react-v19` is removed. The props of the React
  components accept `class` and CSS custom properties in `style`.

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
