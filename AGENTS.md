# Agent Instructions

This repository is a monorepo managed with **pnpm** and **Nx**. It contains multiple packages under `packages/` such as web components, themes, adapters, samples and tooling.

## Handling hints

We have a monorepo structure with multiple packages, each with its own `package.json`. The root `package.json` contains shared dependencies and scripts. Use `pnpm` commands to manage dependencies and run scripts across packages.

- To install dependencies, use `pnpm i` at the root level. This will install all dependencies for all packages.
- If you change a dependency in a package:
  - Use only exact version numbers in `package.json`. Other peers will not be able to use the package if you can use a range version.
  - You need to run `pnpm i` at the root level. This updates the lockfile and ensures all packages are using the correct versions.
- Never add a `packageManager` field to any `package.json` file.
- Avoid that branch name may contain hidden characters.
- Development workflow: `git pull` → `pnpm i` → `pnpm -r build` → `pnpm dev` only in the packages being changed → work on the code. No `dev` or `preview` script builds dependencies. Never run a build while a watcher is active, the components build clears the watcher's output. See [CONTRIBUTING.md](CONTRIBUTING.md#daily-workflow).
- If something does not work, check in the event of an error whether all dependent submodules have been built.
- To build a single package faster, run commands with downstream dependents using `pnpm --filter ...<package>` (e.g., `pnpm --filter ...@public-ui/sample-react build`). A package's build never builds another package: `pnpm -r build` builds each package exactly once in topological order. Build a package together with its dependencies using `pnpm --filter <package>... build` (e.g. components, which needs the kolicons font from `@public-ui/icons`).

## 🚨 Format-first rule

> **Stop before you commit:** run the formatter so CI never rejects your patch for style drift.

1. Run `pnpm format` from the repo root whenever you change code, docs or configs.
2. If you only touched one package, you may instead run `pnpm --filter <package> format` for a quicker pass.
3. Re-stage the affected files (`git add -u`) so the formatted result is what lands in the commit.

No package scripts in this repo need extra flags such as `-- --write`; the scripts already know when to write changes versus just check.

## Semantic Versioning

This repository follows **Semantic Versioning** (SemVer) for all packages. Each package version is defined in its own `package.json` file. The versioning scheme is as follows:

- **Major version**: Incremented for incompatible API changes.
- **Minor version**: Incremented for adding functionality in a backwards-compatible manner.
- **Patch version**: Incremented for backwards-compatible bug fixes.

The public API of a component is its props, methods, events, slots and exported types, including their behaviour. Its internal DOM structure and the BEM classes on it are a **theming contract** instead: changing them is a **theming breaking change**, not a hard breaking change. It ships in at least a minor release, carries the label `release:theming` (changelog section _Theming_), lists the old and new classes in the pull request and adapts all themes of this repository in the same change. Theme authors adapt their themes through their own visual snapshots and the zero-visual-delta workflow. See [Theming Contract](packages/components/docs/ARC42-SKELETON.md#theming-contract-shadow-dom-structure-and-bem-classes).

If we deprecate a feature, we will mark it as deprecated in the code and documentation, but we will not remove it immediately. Instead, we will provide a migration guide (migration\*.md) for users to transition to the new feature. Also we provide a migration tool in the `packages/tools/kolibri-cli` package to help with the migration process. You have to add a migration task from the previous version to the new version in the `packages/tools/kolibri-cli/src/migrations` folder. In the migration package, are a lot of migration tasks already implemented, so you can use them as a reference.

## Project Structure

- `packages/components` – Stencil based web components
  - `packages/components/src/component` – components
  - `packages/components/src/schema` – schema definitions for all components
- `packages/samples` – sample applications demonstrating usage
  - `packages/samples/angular` – Angular sample app; do not edit
  - `packages/samples/react` – React sample app; all samples; write component samples here
- `packages/adapters/*` – generated framework integration packages; do not edit
- `packages/themes` – style themes and assets
  - `packages/themes/default` – primary maintained standard theme
  - All other themes are not actively maintained
- `packages/tools/kolibri-cli` – helper CLI for migration
- Documentation lives in `docs/`.
- `kol-tooltip-wc` (`packages/components/src/components/tooltip/component.tsx`) is the only `-wc` web component (`shadow: false`). It stays deprecated and is kept only for DESYBRI: do not remove, migrate or replace it, and do not use it in new code. Every other component that embeds another one renders that component's functional component through an item (see the skeleton ARC42, _Embedded Components (Items)_).
- Do always ignore and do not edit all `assets` folders in all packages, as these are generated by the build process and should not be edited manually. If you need to change something in the assets, you have to change it in the source code and rebuild the package.

## Theming

The theming is realized with adopted style sheets on web components and will be adopted at the mounted hook of the components. All following styling rules are only relevant for the `components` and `themes` packages.

### The 5 styling layers

1. **A11y Preset layer**: This layer comes out of the `adopted-style-sheets` package and contains the basic styles for accessibility. It is applied to all components.
2. **Basis Global layer**: This layer contains the basis global styles for all components and comes out of the `@public-ui/components` package. It is applied only component specific layout styles without margins and paddings. Generally, the styling works without colors, as the colors should only be set through the custom Theme Layer. It never contains a color scheme (dark/light).
3. **Basis Component layer**: This layer contains the basis styles for one component and comes out of the `@public-ui/components` package. It is applied only component specific layout styles without margins and paddings. Generally, the styling works without colors, as the colors should only be set through the custom Theme Layer. It never contains a color scheme (dark/light).
4. **Theme Global layer**: This layer contains the global styles for all components of a theme and comes out of a own theme package, like `@public-ui/theme-default`. Color schemes (dark/light) are defined here via theme tokens.
5. **Theme Component layer**: This layer contains the component specific styles for one component of a theme and comes out of a own theme package, like `@public-ui/theme-default`.

> **Base styling vs. theming — dark/light lives in the theme.** The base styling of the components package (layers 1–3) is responsible for layout and structure only. It knows no dark/light color scheme: no `prefers-color-scheme`, no `color-scheme`, no `light-dark()`, no scheme tokens. Black and white in the base layers are a contrast fallback, not a color design. Dark/light theming is anchored and implemented exclusively in the theme packages (layers 4–5). See [`docs/BASE_STYLING_VS_THEMING_CONCEPT.md`](docs/BASE_STYLING_VS_THEMING_CONCEPT.md).

### Global accessibility styles

```css
/*
 * This file contains all rules for accessibility.
 */
@layer kol-global {
	:host {
		/*
		 * Minimum size of interactive elements.
		 */
		--a11y-min-size: #{rem(44)};
		/*
		 * No element should be used without a background and font color whose contrast ratio has
		 * not been checked. By initially setting the background color to white and the font color
		 * to black, the contrast ratio is ensured and explicit adjustment is forced.
		 */
		background-color: white;
		color: black;
	}

	* {
		/*
		 * This rule enables the word dividing for all texts. That is important for high zoom levels.
		 */
		hyphens: auto;
		/*
		 * Verdana is an accessible font that can be used without requiring additional loading time.
		 */
		font-family: Verdana;
		/*
		 * Letter spacing is required for all texts.
		 */
		letter-spacing: inherit;
		/*
		 * This rule enables the word dividing for all texts. That is important for high zoom levels.
		 */
		word-break: break-word;
		/*
		 * Word spacing is required for all texts.
		 */
		word-spacing: inherit;
	}

	/*
	 * All interactive elements should have a minimum size of rem(44).
	 */
	/* input:not([type='checkbox'], [type='radio'], [type='range']), */
	/* option, */
	/* select, */
	/* textarea, */
	[role='button'],
	button:not([role='link']),
	.kol-input .input {
		min-height: var(--a11y-min-size);
		min-width: var(--a11y-min-size);
	}

	/*
	 * Some interactive elements should not inherit the font-family and font-size.
	 */
	a,
	button,
	h1,
	h2,
	h3,
	h4,
	h5,
	h6,
	input,
	option,
	select,
	textarea {
		/*
		 * All elements should inherit the font family from his parent element.
		 */
		font-family: inherit;
		/*
		 * All elements should inherit the font size from his parent element.
		 */
		font-size: inherit;
	}
}

/**
 * Sometimes we need the semantic element for accessibility reasons,
 * but we don't want to show it.
 *
 * - https://www.a11yproject.com/posts/how-to-hide-content/
 */
.visually-hidden {
	clip: rect(0 0 0 0);
	clip-path: inset(50%);
	height: 1px;
	overflow: hidden;
	position: absolute;
	white-space: nowrap;
	width: 1px;
}
```

### Styling rules

The basis global layer set the default font-size and box-sizing for all components.

```css
@layer kol-global {
	:host {
		font-size: rem(16);
		/*
		 * The max-width is needed to prevent the table from overflowing the
		 * parent node, if the table is wider than the parent node.
		 */
		max-width: 100%;
	}

	* {
		/*
		 * We prefer to box-sizing: border-box for all elements.
		 */
		box-sizing: border-box;
	}
  ...
}
```

### Custom Theming rules

The custom theme layer is used to set the colors and other theme specific styles. The custom theme layer should not contain any layout styles, as these are already set in the basis global and component layers.

Dark/light color schemes are implemented in the theme layers only. Define all colors that differ between light and dark as tokens on `:host` in the theme global layer and switch the scheme there (`color-scheme` + `light-dark()`, `@media (prefers-color-scheme: dark)`, or an opt-in attribute). The theme component layer only references those tokens and never contains its own scheme media queries. Alternatively, a theme may ship a separate dark export that is registered as an additional theme and switched via the `kol-theme` attribute. The base styling of the components package must never be involved in this.

For example, generally the font-family is set in the theme global layer, on the `:host` element, so that all components inherit the font-family from the theme. The font-size is set in the basis global layer, so that all components inherit the font-size from the basis global layer. But it is possible to set a other base font-size in the theme global layer, if needed.

```css
@layer kol-theme-global {
	:host {
		--font-family: var(--kolibri-font-family, Verdana, Arial, Calibri, Helvetica, sans-serif);
		--font-size: var(--kolibri-font-size, #{rem(16)});
    ...
	}

	:host {
		font-size: var(--font-size);

		* {
			font-family: var(--font-family);
		}
	}
  ...
}
```

In the theme component layer, you can set what ever you need to realize your own custom style guidelines. For example, you can set the colors, borders, shadows, etc. for the component.

```css
@layer kol-theme-component {
  ...
}
```

### Color schemes

A theme carries one palette per color scheme in a single declaration, resolved by the CSS
`light-dark()` function:

```scss
@layer kol-theme-global {
	:host {
		--color-text: var(--kolibri-color-text, light-dark(#202020, #{$dark-color-text}));
	}
}
```

Rules that hold for every theme:

- **Never declare `color-scheme` in a theme**, and never write `@media (prefers-color-scheme: …)`.
  `color-scheme` is an inherited property and inheritance follows the flat tree, so it crosses the
  shadow boundary on its own: each component resolves `light-dark()` against whatever the consuming
  application has in effect where the component sits. A declaration on `:host` would replace that
  inherited value, and the page and the components in it could then disagree — which is exactly the
  bug this rule exists to prevent.
- The application owns the scheme, in plain CSS: `:root { color-scheme: light dark }` to follow the
  operating system, `color-scheme: dark` on any element to force a subtree. Consequently an
  application that declares nothing stays light, whatever the operating system says. Dark mode is
  opt-in; `color-scheme.css` in a theme package ships that one line plus the page colors.
- Sass does not evaluate variables inside `var()`. Interpolate them (`#{$dark-color-text}`).
- An application stylesheet that uses `light-dark()` must not be downlevelled. A CSS minifier
  targeting older browsers rewrites it into a `prefers-color-scheme` media query with space
  toggles, and that replacement ignores the `color-scheme` property. A theme's CSS is a string
  adopted into the shadow roots at runtime and is never processed by the application's CSS
  pipeline, so the page would follow the operating system while the components follow
  `color-scheme`. Both sample host apps therefore pin `build.cssTarget` in their Vite config.
- The base layer hardcodes `black` and `white` in a few places. Where it routes them through a
  token, override the token (`--kol-a11y-font-color` / `--kol-a11y-background-color` in `a11y.scss`
  are the sanctioned hook for the host box of every component); elsewhere restate the declaration in
  a theme layer, which sits above `kol-a11y`, `kol-global` and `kol-component`. Keep the light
  branch byte identical to the base value so no light snapshot moves.
- What a theme layer cannot reach are the color stops of a `@keyframes` rule declared in the base
  layer: an animation's own values win over any normal declaration, whatever the layer. Such a case
  needs a change in `packages/components`.
- Depth is a surface scale, not a shadow: a lighter surface sits higher. A light palette collapses
  that scale onto white and draws depth with a shadow instead; a dark one carries it in the surfaces
  and replaces the shadow with a hard edge. Since `light-dark()` is a color function and cannot
  switch a `box-shadow` geometry, state both branches at once and switch them by their colors — the
  shadow token transparent in dark mode, the edge token transparent in light mode. A container that
  paints a surface of its own passes it down through `--kol-surface`, which reaches slotted
  components too, so their host box matches the surface they were placed on.

### CSS Custom Properties and SASS Variables

CSS custom properties remain part of the global cascade and are not isolated by the Shadow DOM.
Overusing them (in theme files as well as in component styles) can collide with variables defined
on a host page, and every custom property you declare is implicitly overridable from outside,
whether you intended that or not.

**Prefer plain CSS over a custom property.** Before adding a custom property, check whether the
platform already gives the consumer a way to control it — the standard box model (`width`,
`height`), inherited properties (`color`, `font-size` via `em`), or relative units (`%`, container
query units). A component that simply fills its host (`width: 100%; height: 100%` inside, a sane
default `width`/`height` on `:host`) can be resized with plain CSS, exactly like a native element —
no bespoke API, no documentation burden, nothing to keep in sync. Only reach for a custom property
when the value genuinely cannot be derived this way (e.g. a semantic color token that isn't just
`currentColor`, or a value with no corresponding native CSS mechanism).

**Rule:** only declare a CSS custom property when it is a deliberate, documented customization
point (a `--kol-<component>-<name>` design token). For anything else — internal aliases,
intermediate values, ratios, or derived defaults — use a SASS `$variable` instead. SASS variables
are resolved at build time, can't leak into the global cascade, and can't be overridden from a host
page, so they can't accidentally become part of the public API.

Do not introduce a second, internal custom property just to make the code more readable:

```scss
// ❌ Bad: `--color-bar` is an unintended, additional public custom property.
// It reacts to overrides from a host page exactly like `--kol-progress-color-bar`,
// even though only the latter was meant to be part of the API.
.kol-progress {
	--color-bar: var(--kol-progress-color-bar, #0075ff);

	&__bar-progress {
		fill: var(--color-bar);
	}
}
```

```scss
// ✅ Good: the SASS variable holds the default value; the only custom property
// is `--kol-progress-color-bar`, referenced directly wherever needed.
$kol-progress-default-color-bar: #0075ff;

.kol-progress {
	&__bar-progress {
		fill: var(--kol-progress-color-bar, #{$kol-progress-default-color-bar});
	}
}
```

Any further unit conversion or math that doesn't depend on a runtime custom property (e.g. `to-rem()`,
ratios, breakpoints) belongs in SASS, not in an extra layer of `calc()`/custom-property indirection.

`kol-avatar` is an example of preferring plain CSS: instead of a `--kol-avatar-size` custom property,
`:host` gets a default `width` and an `aspect-ratio: 1`, and the inner element derives its size from the
host via container query units (`cqw`/`cqh`) instead of a separate ratio calculation. Consumers resize it
the same way they'd resize any block-level element — with plain `width`/`height`.

The avatar must always stay square, even if `width` and `height` end up different (e.g. both are set
explicitly to different values), so the inner element uses `max(100cqw, 100cqh)` for both its own `width`
and `height` — the larger of the two wins, and `:host` centers it (`align-items`/`justify-content`), so it
may visually extend beyond the host on the smaller axis. Since CSS can't distinguish "our default" from
"an explicit author value" on two independent properties, only setting `width` reliably resizes the avatar
below its 100px default; setting only `height` below 100px does not shrink it, because our own default
`width` is still in effect and wins the `max()`. This is a deliberate, documented trade-off, not a bug —
achieving full symmetry would require either a custom property or JavaScript, both of which cost more
than the trade-off is worth.

### SCSS Architecture Guidelines: BEM with Smart Nesting

When writing component theme styles, follow these principles for clean, maintainable SCSS:

#### 1. **Flat BEM Structure (Root Level)**

All BEM modifiers and independent elements belong at **root level** of the mixin. Never nest BEM class names:

```scss
@mixin kol-alert-theme {
	// ✅ All BEM selectors on root (flat)
	.kol-alert { ... }
	.kol-alert--variant-msg { ... }
	.kol-alert--variant-card { ... }
	.kol-alert--type-default { ... }
	.kol-alert__container { ... }
	.kol-alert__heading { ... }
}
```

**Why?** BEM classnames are independent selectors. Each class should be predictable and flat.

#### 2. **Contextual Nesting (When Variants Change Element Behavior)**

Nest **only when a modifier changes how a child element behaves**. Keep all rules for an element together:

```scss
.kol-alert__closer {
	place-self: center;

	.kol-button {
		border-radius: 50%;
		width: var(--a11y-min-size);
		height: var(--a11y-min-size);
		cursor: pointer;

		// ✅ Variant changes button styling - nest here
		.kol-alert--variant-msg & {
			--text-color: var(--alert-accent-color);
		}

		.kol-alert--variant-card & {
			--text-color: var(--color-light);
		}
	}
}
```

**Rule of thumb**: All rules for `.kol-button` in `.kol-alert__closer` stay in one place. This keeps related styles together and makes maintenance easier.

#### 3. **Never Use `$root` or `@at-root`**

❌ **Outdated pattern (removed):**

```scss
.kol-alert {
	$root: &;
	&__closer {
		@at-root #{$root}--variant-msg & { ... }
	}
}
```

✅ **Modern pattern (direct nesting):**

```scss
.kol-alert__closer {
	.kol-button {
		.kol-alert--variant-msg & { ... }
	}
}
```

This is clearer and doesn't require Sass variable gymnastics.

#### 4. **Structure Template**

```scss
@mixin kol-component-theme {
	// 1. Base component (no children)
	.kol-component {
		display: flex;
		width: 100%;
	}

	// 2. All BEM modifiers at root (flat)
	.kol-component--variant-a {
		...
	}

	.kol-component--type-default {
		...
	}

	// 3. Elements with contextual nesting for variants
	.kol-component__heading {
		font-weight: bold;

		.kol-component--variant-a & {
			color: red;
		}
	}

	.kol-component__content {
		padding: 1rem;

		.kol-component--variant-a & {
			background: white;
		}
	}

	// 4. Child components with variant context
	.kol-component__button {
		.kol-button {
			cursor: pointer;

			.kol-component--variant-a & {
				--text-color: var(--accent);
			}
		}
	}
}
```

### General rules for custom themes

- Do not use `!important` in your styles, as this will override the styles of the basis global and component layers.
- Do only overwrite styling definitions you will really customize. Do not set styling definitions that are already set (redundant) in the basis global and component layers, as this will override the styles of the basis global and component layers.
- Do not `inherit` styles over the `:host` element, as this will override the styles of the basis global and component layers. This makes your component less robust from outside environment styles. Only the `kol-icon` inherits some specific styles, like `color`, `font-size`, `font-family` and `line-height`, as these are needed for the icon to be displayed correctly inline to this neighbored elements.
- Do not set the default `font-family`, `font-size` or `box-sizing` in the basis or theme component layer (redundant), as these are already set in the basis global layers. If you need to set a different font-family or font-size, you can do this in the theme global layer.
- Do not set `margin` or `padding` in the basis global and component layers. If you need to set a different margin or padding, you can do this in the theme global or component layers. Exceptions in the basis layers: `0` resets of user agent spacing (`ul`, `p`, `h1`–`h6`, `button`, `fieldset`, …) and `margin: auto` to center an element, since neither sets a spacing of its own.
- Do not use `@media (prefers-color-scheme: …)`, the `color-scheme` property or the `light-dark()` function in the basis global and component layers. Dark/light color schemes are a theme concern and belong exclusively in the theme global layer (see [`docs/BASE_STYLING_VS_THEMING_CONCEPT.md`](docs/BASE_STYLING_VS_THEMING_CONCEPT.md)). `forced-colors` (high contrast) is a separate accessibility mechanism and stays in the basis `kol-forced-colors` layer.
- Do not use `overflow: hidden` in styling or theming, as it often causes issues for reuse and should be avoided. Exceptions in the basis layers, where clipping is the function itself: `.visually-hidden`, text truncation with `text-overflow`, and the non-scrolling axis of a scroll container (`overflow-x: hidden` beside `overflow-y: auto` and vice versa).
- `!important` in the basis layers is limited to forced overrides that a theme layer must not undo: inside `@media (forced-colors: active)` and `@media (prefers-reduced-motion: reduce)`, for `[hidden]` and for `.visually-hidden`.
- **Do not use `@layer` declarations in utility files**: Helper files, mixin files, and partial files (starting with `_`) should not contain `@layer` declarations. These files are utilities and should be layer-agnostic. This is enforced by the custom Stylelint rule `kolibri/no-layer-in-utility-files`.
- **Never use `$root` variables or `@at-root` in component mixins**: All selectors should be explicit. Use direct child/descendant nesting only when a modifier changes element behavior within a specific context.

## Samples

The samples are located in `packages/samples/react` and demonstrate how to use the components in react. Each component has its own folder and the basic sample are in `basic.tsx`. Other stories can be added in the same folder. All samples of a component are registered in the `routes.ts` file.

## Coding Conventions

- Formatting is enforced via **Prettier** with settings defined in `prettier.config.js` (print width 160, single quotes, tabs).
- `.editorconfig` sets `indent_style = tab` and `max_line_length = 160` for code files. Markdown and YAML files use spaces.
- ESLint and Stylelint are run using `pnpm lint`. Lint rules should **not** be disabled via inline comments. Instead, describe the problem and work towards a clean solution.
- Lists and enumerations in code should be kept in alphanumeric order. This also applies to import specifiers and union type literals.
- Do not disable ESLint, Stylelint or TypeScript rules inline. Fix the code instead of turning such rules off.
- ESLint and Stylelint are run using `pnpm lint`.
- Lists and enumerations in code should be kept in alphabetical order (see `docs/tutorials/NEW_COMPONENT.md`).
- Commit messages follow the **Conventional Commits** specification.
- See also the [Contributing Guide](CONTRIBUTING.md) for more details on coding conventions and best practices.
- Spell "KoliBri" with this casing in all documentation and code. The only exception is the component named KolKolibri.
- Use ESM import syntax in browser code and scripts whenever supported, instead of `require` imports.
- Imports stand in two groups: the packages first, then the relative imports, separated by one blank line (pinned by `packages/components/src/tests/import-groups.spec.ts`).
- Do not create barrel files (e.g. `index.ts` that re-export modules). Import modules directly instead.
- **Exception — prop barrel:** The prop definitions and schema types of `src/schema/props` are deliberately imported via their barrel (`index.ts`): one import line covers a family of related modules, and the rule `kolibri/require-barrel-import` enforces it in `src/components`, `src/functional-components` and `src/schema/api`. The other modules of `src/schema` import each other module by module. Nothing else gets a barrel.
- A render key with several prop definitions has a folder in `src/schema/props` (`callbacks`, `icons`, `label`, `type`, `value`, `variant`, …) with one file per definition; every other prop is one file. A definition is named after what it accepts (`optionsProp`, `dateMaxProp`), and after a component only where its values, default or meaning belong to that component (`checkboxIconsProp`). A type lives in the file of the prop that uses it, `src/schema/types` holds only types that belong to no single prop.
- Tests (`*.spec.ts(x)`, `*.e2e.ts`, `__snapshots__`) live in the `tests/` subfolder of the folder they test; tests across components live in `packages/components/src/tests`.
- Stencil component classes follow one member order: statics, `@Element`, `@State`, fields, constructor, each `@Prop`, `@Event`, `@Method`, lifecycle methods, `@Listen`, helpers, `render`; a `@Watch` directly follows the `@Prop` or `@State` it observes. The same order holds for `BaseWebComponent` and every class without `@Component` that extends it (see the skeleton ARC42, _Member order_; pinned by `component-structure.spec.ts`).
- `@Prop` members and the watcher calls in `componentWillLoad` stand in alphabetical order of the prop name; a comment or a blank line in `componentWillLoad` separates calls whose order matters (see the skeleton ARC42, _Member order_; pinned by `component-structure.spec.ts`).
- `componentWillLoad` applies each prop through its watcher (`this.watchLabel(this._label)`), never through the prop definition itself (`labelProp.apply(this._label, …)`); where the watcher reacts to a change beyond applying the value, it calls the `apply…` method the watcher delegates to (see the skeleton ARC42, _WC Initialization_; pinned by `component-structure.spec.ts`).
- `@Watch` methods and lifecycle hooks (`componentDidRender`, `disconnectedCallback` included) must run safely before and without `componentWillLoad`: frameworks assign props synchronously, and elements are removed before the load lifecycle completes. Never access structures created in `componentWillLoad` (orchestration items, factories that mutate the render store at creation) from watchers or lifecycle hooks — watchers apply values through prop definitions and the render store instead (see the skeleton ARC42, _Lifecycle safety contract_; #11744, #11746).
- Reuse the prop definition of `schema/props` for a public prop name (e.g. `disabledProp` for every `_disabled`). Add a variant for the same render key only where it differs functionally, where a shared factory types it per component (callbacks, links, options) or where its meaning differs (`labelWithExpertSlotProp` beside `labelProp`), and document it in `schema/props/tests/prop-keys.spec.ts`.
- Document a prop variant's meaning once, at its type definition in `src/schema/props`. Component JSDocs and public-api pins reference the type instead of restating the meaning in their own words, so the texts cannot drift apart.
- The expert-slot sentinel of a label is the empty string `''`, never `false`: only `LabelWithExpertSlotPropType` accepts it, `labelProp` and `labelLangSegmentsProp` reject it.
- Optional `@Prop`s carry an explicit `= undefined` initializer as the documented "no default" contract and required `@Prop`s carry none (enforced by the ESLint rules `kolibri/prop-optional-requires-initializer` and `kolibri/prop-required-no-initializer`).
- Every decorator stands on a line of its own, above the class or member it decorates (enforced by the ESLint rule `kolibri/decorator-on-own-line`; `eslint --fix` applies it).
- Do not place constant declarations before import statements; imports must always be at the very top of the file.
- **Scripts must be platform-independent**: All scripts in the `scripts/` folder must work on Windows, macOS, and Linux without requiring external tools or platform-specific dependencies. Use Node.js built-in modules instead of external command-line tools like `rg`, `grep`, `find`, etc.
- Inline code documentation follows [Inline code documentation](#inline-code-documentation).

### Inline code documentation

We encourage inline code documentation (JSDoc in TypeScript/TSX, comments in SCSS and scripts), but only as much as necessary and as little as possible. This rule applies to every new or changed comment; when you touch code, bring the comments of the touched code in line with it.

- **Document what the code cannot say itself**: the purpose of public API (`@Prop`, `@Method`, `@Event`, exported functions and types), constraints, a non-obvious reason (the "why") and known limitations.
- **Do not repeat the code**: no comment that restates a name, a type or the next line. The TypeScript signature is the source of truth, so no `@param {string}` or `@returns {void}` type annotations.
- **Describe the present and the future, never the past**: state what the code is and does and, where relevant, where it is heading (`@deprecated` with its replacement, a `TODO` with an issue link). Do not write history such as "previously", "changed to", "fixed", "new:", and do not refer to the diff, the pull request or a predecessor implementation. History belongs in the commit message, the pull request and the changelog. If an earlier state still matters, state the constraint that follows from it today.
- **State the rule, not its origin**: a comment describes the current behaviour, never justifies it against a former mistake or an alternative. "The predecessor accepted X", "keeps Y valid that Z would have rejected" and "X, not X" phrasings are history dressed as reasoning — the reader needs the rule, not the deliberation.

  ```ts
  // ❌ Bad: justifies the present against a past mistake and an alternative.
  // `labelProp`, not `labelWithExpertSlotProp`: the predecessor's validateLabel accepted any
  // string; labelProp would reject one-character labels.

  // ✅ Good: the rule, in present tense.
  // The label names a landmark without an expert slot.
  ```

- **Write for human and AI readers alike**: clear, easy to follow and free of contradictions. One statement per fact, terms named exactly as in the code, no vague wording ("maybe", "somehow", "for now"). A comment never contradicts the code, another comment or the documentation. Update or delete a comment together with the code it describes, and link the authoritative document instead of copying it.
- **Published API documentation stays stable**: the JSDoc of public `@Prop`, `@Method` and `@Event` members is published (`custom-elements.json`, `docs-vscode`, adapter IntelliSense). Refactorings and migrations keep it unchanged (see [Public API Contract](packages/components/docs/ARC42-SKELETON.md#public-api-contract-migration-parity)); rewording it is a change of its own.

```ts
// ❌ Bad: repeats the signature and tells history.
/**
 * Sets the label.
 * @param {string} value - the label
 * Previously this was handled by the controller; changed in the skeleton migration.
 */
private setLabel(value: string): void {}

// ✅ Good: states the constraint the code cannot express.
/**
 * Runs before the first render, because the behaviors read the normalized label in `componentWillLoad`.
 */
private setLabel(value: string): void {}
```

## Linting and Formatting

- Run `pnpm lint` to check for linting errors across all packages. This script runs ESLint, Stylelint and TypeScript checks.
  - ⚠️ **Note**: TypeScript type checking in the lint script can require built artifacts. If you've made source code changes, lint will handle any necessary compilation. Explicit pre-build is typically unnecessary.
  - You can try to automatically fix linting issues with `pnpm lint:eslint --fix`, but this may not resolve all issues.
- Run `pnpm format` to format all code files using Prettier. You can try to automatically fix linting issues with `pnpm format -w`, but this may not resolve all issues.
- If your pull request only modifies Markdown files, skip `pnpm build`, `pnpm lint` and `pnpm test`. Just format the Markdown using `pnpm format` or Prettier.

### Pre-commit checklist

- **Always run `pnpm format` (or `pnpm --filter <package> format` for a single workspace) right before committing.** Formatting failures are one of the most common reasons for blocked quality gates, so make this the last step before `git commit` even for documentation-only changes.
- **For SCSS changes**: Always run `pnpm lint:stylelint --fix` (or `pnpm --filter <package> lint:stylelint --fix`) to automatically correct formatting, property order, and selector structure rules before committing. This ensures compliance with BEM structure and style consistency.
- After formatting, re-stage affected files with `git add -u` so the formatted content is what gets committed.

## Testing

- Run `pnpm test` from the repository root to execute all unit and integration tests.
  - ⚠️ **Note**: Test runners (Vitest, Jest, Playwright, etc.) execute an implicit build automatically before running tests. **Do NOT run a separate `pnpm build` beforehand** — this wastes time. The test scripts handle compilation and type checking internally.
- Text snapshots of the unit tests can be updated with `pnpm test:update:unit` or via the `update-snapshots.yml` GitHub workflow. Visual screenshots are **not** committed: differences are approved on the review page of the pull request (see `docs/visual-review.md`); `pnpm snapshots:pull` fetches the current baseline for local runs.
- Individual packages provide their own test scripts (e.g. `pnpm --filter @public-ui/components test:unit`).
  - These also perform implicit builds, so explicit pre-build is unnecessary.
- The **size gate** is informational: it compares the artifact sizes of `@public-ui/components` and `@public-ui/theme-default` with the baseline of the target branch and never fails a build or blocks a merge. No baseline is committed: the _Size Baseline_ workflow computes it live on every push to `develop`, `main` and `release/*`; pull-request runs download it, locally `pnpm size:pull` installs it (`pnpm size:update` writes one from a local build). After `pnpm -r build`, run `pnpm size` and give the reason for a growth in the pull request. The treemap and the restructuring candidates come from the size analysis: the manually started workflow _Size Analysis_, or locally `pnpm --filter "@public-ui/components..." build:size`, `pnpm --filter @public-ui/theme-default build` and `pnpm size:analyze`. See [`docs/SIZE_GATE.md`](docs/SIZE_GATE.md).

## Pull Request Guidelines

- PR titles should be meaningful as they appear in the release notes.
- Every PR must link to its issue and contain only changes related to that issue.
- Ensure automated tests pass and manual testing is completed when required.
- Update documentation or migration guides if your changes affect them.
