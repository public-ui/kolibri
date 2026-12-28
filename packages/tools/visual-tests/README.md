# KoliBri - Visual Tests

Utilities for screenshot based regression testing of KoliBri themes.

[![npm](https://img.shields.io/npm/v/@public-ui/visual-tests)](https://www.npmjs.com/package/@public-ui/components)
[![license](https://img.shields.io/npm/l/@public-ui/visual-tests)](https://github.com/public-ui/kolibri/blob/develop/LICENSE)
[![downloads](https://img.shields.io/npm/dt/@public-ui/visual-tests)](https://www.npmjs.com/package/@public-ui/visual-tests)
[![issues](https://img.shields.io/github/issues/public-ui/kolibri)](https://github.com/public-ui/kolibri/issues)
[![pull requests](https://img.shields.io/github/issues-pr/public-ui/kolibri)](https://github.com/public-ui/kolibri/pulls)
[![size](https://img.shields.io/bundlephobia/min/@public-ui/visual-tests)](https://bundlephobia.com/result?p=@public-ui/visual-tests)
![contributors](https://img.shields.io/github/contributors/public-ui/kolibri)

## Motivation

The `KoliBri` Visual Tests provide a way to add visual regression testing to **theme** modules.  
It takes screenshots of every component defined in the [React Sample App](https://github.com/public-ui/kolibri/tree/develop/packages/samples/react) with the theme applied and compares them to their references.

## Installation

It is recommended to configure npm via `.npmrc`:

```bash
engine-strict=true
save-exact=true
```

pnpm reads its settings from `pnpm-workspace.yaml`:

```yaml
engineStrict: true
saveExact: true
shamefullyHoist: true # this is required for the visual tests to work
workspaceConcurrency: 1
```

You can install the `KoliBri` Visual Tests with `npm`, `pnpm` or `yarn`:

```bash
npm i -D @public-ui/visual-tests
pnpm i -D @public-ui/visual-tests # recommended
yarn add -D @public-ui/visual-tests
```

## Usage

Add the following npm scripts to the theme's `package.json`:

```json
{
	"scripts": {
		"test": "THEME_MODULE=src/index THEME_EXPORT=THEME_NAME kolibri-visual-test",
		"test:update:e2e": "THEME_MODULE=src/index THEME_EXPORT=THEME_NAME kolibri-visual-test --update-snapshots=changed"
	}
}
```

### Environment variables

- `THEME_MODULE`: Define the relative path to the TypeScript module containing the theme definitions. Without file extension.
- `THEME_EXPERT`: Define the name of the export within the module. (e.g., `export const THEME_NAME = {/**/};`) Defaults to `default`.
- `KOLIBRI_VISUAL_TESTS_TIMEOUT`: Define the Playwright [test timeout](https://playwright.dev/docs/test-timeouts).
- `KOLIBRI_VISUAL_TESTS_EXPECT_TIMEOUT`: Define the Playwright [expect timeout](https://playwright.dev/docs/test-timeouts).
- `KOLIBRI_VISUAL_TESTS_COLOR_SCHEME`: Choose the [CSS color scheme](https://developer.mozilla.org/docs/Web/CSS/@media/prefers-color-scheme) for the browser context. Supported values are `light` (default) and `dark`. A value other than `light` puts the baselines in `snapshots/theme-<export>-<scheme>/`, so a dark run never touches the light baseline. Specs must not set `colorScheme` themselves — a spec level value overrides this one.

Run the tests with `npm test`. Playwright compares the screenshots with the files in the folder `snapshots/theme-<export>/` of the theme package and fails on any difference; the first run writes missing files there.

In the KoliBri repository that folder is **not** committed: `pnpm snapshots:pull` downloads the baseline the CI compares against (artifact of the base branch, see [docs/visual-review.md](../../../docs/visual-review.md)), `npm run test:update:e2e` regenerates it locally – only inside the pinned Playwright container (`pnpm test:update:docker`) with results that match the CI, because the file names carry the platform.

### Visual report (`visual-report/report.json`)

Besides Playwright's own HTML report, every run writes a machine-readable summary of the screenshot comparison to `visual-report/` in the theme folder (`src/visual-reporter.js`). It is the input of the visual review in CI and lists every snapshot of the baseline with one of these states:

| status      | meaning                                                                           | files copied to `visual-report/<package>/` |
| ----------- | --------------------------------------------------------------------------------- | ------------------------------------------ |
| `unchanged` | captured and identical to the baseline                                            | –                                          |
| `changed`   | captured and different (`diffPixels`, `diffRatio` or `sizeMismatch` say how much) | `expected`, `actual`, `diff`               |
| `added`     | captured, but the baseline has no file for it                                     | `actual`                                   |
| `removed`   | the baseline has a file, but no test captured it (route scheduled or gone)        | `expected`                                 |
| `error`     | the baseline has a file, but its route failed before the block could be captured  | –                                          |

Each item carries a `hash` of its content (`sha256:…`), and the report a `digest` over all hashes – approvals in the review are bound to those, not to commits. Routes that failed for other reasons than a screenshot difference (missing blocks, invisible blocks, timeouts) are listed under `errors`; `node scripts/visual-review/assert-no-errors.mjs <package>` turns them into a non-zero exit code.

The spec captures every screenshot through `expect.soft`, so one differing block does not stop the remaining blocks of the route, and announces it with a `visual-snapshot` annotation – a passing comparison leaves no other trace, and the reporter needs that signal to tell `unchanged` from `removed`. With `--update-snapshots` the report is a manifest of the generated files instead (`mode: "update"`).

A run judges the routes it schedules: a baseline file of a registered route that a file or grep filter kept out of the run (`kolibri-visual-test theme-snapshots.spec.js --grep=<route>`) is neither confirmed nor removed. Files of routes that are no longer registered count as removed, whatever the run scheduled.

### Tag name transformer

`packages/test-tag-name-transformer` builds the app with `ENABLE_TAG_NAME_TRANSFORMER=true`, so every KoliBri element is registered under a transformed tag name (`kol-button` becomes `kol-button-sample`). It compares the handout of the sample app with the capture of theme-default: `tests/sample-app.routes.js` registers `handout/basic` for the default theme only, and the package runs the snapshot spec for that route alone. A visual difference that only appears under transformed tag names shows up in the visual review of that package.

### Element screenshots (`data-visual-block`)

Sample views in the [React Sample App](https://github.com/public-ui/kolibri/tree/develop/packages/samples/react) mark their variant blocks with the `SampleBlock` component, which renders the `data-visual-block` attribute. `SampleBlock` is the **only** place that sets the attribute — samples must not set it directly on their own elements. When a route contains such blocks, the visual tests capture **one element screenshot per block** (`<route-slug>--<block-id>.png`) instead of one full-page screenshot. This isolates diffs: a change to one variant no longer invalidates the entire page screenshot through layout shifts. Each snapshot covers the block plus a 16 px margin, so shadows and focus outlines that reach beyond the block stay visible. Everything outside the block is hidden with `visibility: hidden` during the capture, which keeps the layout, so neighbouring blocks and triggers never appear in the margin.

`SampleBlock` renders an optional heading (`heading`/`level` props) above the captured block — headings are sample chrome and stay outside the `data-visual-block` container, so heading changes never invalidate snapshots. The default container layout (`grid gap-4`) can be overridden with the `className` prop.

Wrap each block around a **single case**, so a change to one case only invalidates that case's snapshot. Samples that render the same set of cases more than once per route (the input, select and textarea samples render them with and without `_hideLabel`) group each repetition with `SampleGroup`. `SampleGroup` renders the heading but **no** `data-visual-block` container, so the nested blocks stay individual screenshots instead of being captured together. The cases component takes a `blockIdPrefix` and prefixes every block id with it, which keeps the ids unique within the route:

```tsx
// partials/variants.tsx
<SampleColumns>
	<SampleGroup heading="Email">
		<InputEmailCases blockIdPrefix="label" {...props} />
	</SampleGroup>
	<SampleGroup heading="Email (hideLabel)">
		<InputEmailCases blockIdPrefix="hide-label" {...props} _hideLabel />
	</SampleGroup>
</SampleColumns>

// partials/cases.tsx
<SampleBlock id={`${blockIdPrefix}-disabled`}>
	<KolInputEmail {...props} _disabled _value="test@mail.de" _label="E-Mail (Disabled)" />
</SampleBlock>
```

By default the block container spans the full sample width, so narrow samples produce a snapshot that is mostly empty space. Set the `fitContent` prop to shrink the container to the width its content actually needs (`width: fit-content`):

```tsx
<SampleBlock id="basic" fitContent>
	<span>
		I am <KolAbbr>e.g.</KolAbbr> an abbreviation.
	</span>
</SampleBlock>
```

Use it wherever the content has an intrinsic width and the block would otherwise be mostly empty space — inline-ish samples (abbr, badge, link, …) as well as tables and images that size themselves. Do not use it for components that stretch to fill the available width (form fields, cards): there the inline `width: fit-content` overrides the layout class and changes how they render.

### Only the component under test

A block contains the component under test and no other KoliBri component. Otherwise a styling change of KolButton alters the snapshots of every sample that places a button next to the component under test. Everything the sample needs but does not test stands outside the block:

- Triggers, toggles and notes (KolButton, KolInputCheckbox, KolAlert, …) stand before or after the block.
- Headings belong in the `heading` prop of `SampleBlock` or `SampleGroup`.
- A wrapping component such as `KolForm` encloses the block instead of standing inside it:

```tsx
<KolForm>
	<SampleBlock id="show-password">
		<KolInputPassword _label="Password" _visibilityToggle />
	</SampleBlock>
</KolForm>
```

- Components that the component under test renders itself (the closer of KolCard, the buttons of KolToolbar) belong to it and stay.
- The samples of KolForm (`form/basic`, `form/error-list`) are an exception: a form is shown with the fields it encloses, so they stay in the block.
- Composition tests (`scenarios/*`, `handout/basic`) combine components on purpose and are exempt. `input-text/variant` shows the variants of all form fields, with one block per component.
- Dialogs, drawers and open popovers lie in the top layer, outside the box of any block. Wrap such a component in a block with the `overlay` prop: the tests capture the region of the open `<dialog>` or popover in it instead of the block. The region spans every visible element of the overlay (the fixed wrapper of the drawer, the tooltip of a focused closer) plus the same margin; a modal dialog is captured alone, a popover together with the block that anchors it. The trigger next to the block stays out of the snapshot. Content inside the overlay (the buttons in the blank dialog, the closer in the drawer) is part of the snapshot.
- Blocks are independent of each other: the tests move the page until a block starts at a whole pixel before the capture, so a fractional height change of one block or of the content between the blocks does not alter the anti-aliasing of the blocks below it.

### Reflow (320 px) snapshots

Set the `narrow` prop on a block to capture it a **second time at 320 px viewport width**
(`<route-slug>--<block-id>-320.png`). 320 CSS pixels is the width WCAG 1.4.10 (Reflow) asks for, so this is where a layout that refuses to wrap, a grid that keeps two columns or a table that pushes the page into horizontal scrolling shows up:

```tsx
<SampleBlock id="basic" className="w-full grid grid-cols-2 gap-4" narrow>
	<KolCard _label="…" />
	<KolCard _label="…" />
</SampleBlock>
```

Opt in deliberately — every flagged block doubles its snapshot count, and blocks whose layout does not depend on the available width (badges, abbreviations, icons) gain nothing from it. There is no per-route switch: only the sample itself knows whether narrow width changes its layout, so the decision lives next to the block. Routes captured with `forceFullPage` have no blocks and therefore cannot opt in.

This replaces the former 400 % zoom pass (`snapshot.zoom`), which produced one whole-page screenshot per route, was switched off on 150 of 158 routes, and cascaded diffs across the entire page.

### Excluding a single block (`skipSnapshot`)

Set `skipSnapshot` to keep a block as a block but take no screenshot of it — no need to turn it back into a plain `div` and lose the heading and the layout container:

```tsx
<SampleBlock id="clock" heading="Live clock" skipSnapshot>
	<KolBadge _label={new Date().toISOString()} />
</SampleBlock>
```

Use it for samples that cannot be captured deterministically (animations, timestamps, random data) or that exist purely to be looked at. The block keeps its id — under `data-visual-block-skipped` instead of `data-visual-block` — so the tests do not see it while the debug outline still marks it, in **red** rather than blue. `narrow` has no effect on an excluded block.

If this leaves a route without a single captured block, the test fails with `no data-visual-block containers found`. That is intentional: such a route has to declare what it wants instead — `snapshot.skip` to drop it, or `snapshot.forceFullPage` to capture the whole page.

### Making the blocks visible while developing

The block containers are invisible by design. To see what an element screenshot actually captures, switch on the debug outline — captured blocks are outlined blue, blocks excluded via `skipSnapshot` red:

- `Ctrl+Alt+B` toggles it at runtime (no reload) and remembers the choice for the next visit,
- `?visualBlocks` enables it for a URL, `?visualBlocks=0` disables it again — combinable with `?hideMenus`.

The outline is drawn as a CSS `outline`, so it takes no space and doesn't shift the layout: the page looks exactly the same with and without it. It can't affect snapshots either, because Playwright starts every run with a fresh browser context (no stored preference) and the test URLs never carry `visualBlocks`.

Rules for block ids:

- kebab-case (`[a-z0-9]+(-[a-z0-9]+)*`), max. 30 characters — enforced by the test.
- Unique within a route — duplicates fail the test.
- Hard-code ids instead of deriving them from visible labels, so text changes don't rename snapshot files.
- Cases that are rendered more than once per route are prefixed via `blockIdPrefix` – the prefix counts towards the 30 character limit.
- Blocks must be visible in `?hideMenus` mode and must not have zero size.
- Overlay content that extends beyond the block's bounding box is clipped. Use the `overlay` prop for dialogs, drawers and open popovers; overlays that no block can enclose (toasts) need a full-page screenshot.

Every route must either contain at least one `data-visual-block` container or set `snapshot.forceFullPage: true` in `tests/sample-app.routes.js` — a route with neither fails the test. `forceFullPage` is meant for deliberate whole-page captures: overlays that no block can enclose (toasts), focus-dependent content (skip-nav) and composition tests (`scenarios/*`, `handout/basic`).

Snapshot files are named after the route: `button/basic` → `button-basic--<block-id>.png` (element screenshots) or `button-basic.png` (full page).

For details on theming see the [default theme README](../../themes/default/README.md).
