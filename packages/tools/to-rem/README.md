# KoliBri - to-rem

The Sass function `to-rem()` converts a pixel size to `rem` and adapts it at runtime to any root font size through the CSS custom property `--kolibri-root-font-size`. It works in every SCSS project, with or without KoliBri components.

[![npm](https://img.shields.io/npm/v/@public-ui/to-rem)](https://www.npmjs.com/package/@public-ui/to-rem)
[![license](https://img.shields.io/npm/l/@public-ui/to-rem)](https://github.com/public-ui/kolibri/blob/develop/LICENSE)
[![downloads](https://img.shields.io/npm/dt/@public-ui/to-rem)](https://www.npmjs.com/package/@public-ui/to-rem)

## Motivation

Lengths in `rem` grow with the font size a user sets in the browser, which `px` lengths do not. But `1rem` is only 16 pixels as long as the page keeps the browser default. A page with `html { font-size: 62.5% }` makes `1rem` 10 pixels, and every length written for 16 pixels shrinks with it.

This happens when an application is embedded in a page it does not control. A `rem` value fixed at build time cannot adapt to that page, so `to-rem()` leaves the division to the browser:

```scss
@function to-rem($size) {
	@return calc(#{$size} * 1rem / var(--kolibri-root-font-size, 16));
}
```

| Root font size of the page         | `--kolibri-root-font-size` | `to-rem(16)` | Rendered |
| ---------------------------------- | -------------------------- | ------------ | -------- |
| Browser default (`100%`, 16 px)    | not needed                 | `1rem`       | 16 px    |
| `html { font-size: 62.5% }`, 10 px | `10`                       | `1.6rem`     | 16 px    |
| `html { font-size: 625% }`, 100 px | `100`                      | `0.16rem`    | 16 px    |

The rendered sizes apply to a browser font size of 16 pixels. If a user chooses a larger one, a root font size in percent grows and all `to-rem()` lengths grow with it.

## Installation

```bash
npm i -D @public-ui/to-rem
pnpm i -D @public-ui/to-rem  # recommended
```

## Usage

```scss
@use '@public-ui/to-rem' as *;

.card {
	font-size: to-rem(16);
	padding: to-rem(8) to-rem(16);
	width: to-rem(var(--card-width, 320));
}
```

How the package is addressed depends on the build tool:

| Build tool                                                    | Import                               |
| ------------------------------------------------------------- | ------------------------------------ |
| webpack (`sass-loader`), Vite                                 | `@use '@public-ui/to-rem' as *;`     |
| Sass with `loadPaths: ['node_modules']`                       | `@use '@public-ui/to-rem' as *;`     |
| Sass with the `NodePackageImporter` (`--pkg-importer=node`)   | `@use 'pkg:@public-ui/to-rem' as *;` |
| `rollup-plugin-postcss`, `@stencil/sass` (KoliBri and themes) | `@use '~@public-ui/to-rem' as *;`    |

Pass the size as a number without a unit. `to-rem(16px)` produces an invalid `calc()`, which the browser ignores.

Borders, outlines, shadows and media queries usually stay in `px`: the first three distort when they grow, and a media query does not evaluate custom properties.

## Embedding in a page with a different root font size

Set `--kolibri-root-font-size` to the root font size of the page in pixels, without a unit. It is inherited, also into the shadow DOM of the KoliBri components, so it can stand on the container of the embedded application and leave the surrounding page untouched:

```css
/* The surrounding page, not under your control */
html {
	font-size: 62.5%; /* 1rem = 10px */
}

/* The embedded application */
#my-app {
	--kolibri-root-font-size: 10;
}
```

`--kolibri-root-font-size` describes the root font size and does not change it. If it does not match the page, all lengths are scaled by the wrong factor.

## Lengths that miss `to-rem()`

A length written directly in `rem` looks right at 16 pixels and breaks on any other root font size. The Stylelint rule [`kolibri/common-require-to-rem`](https://github.com/public-ui/kolibri/blob/develop/packages/tools/stylelint-rules/README.md#kolibricommon-require-to-rem) reports such lengths. KoliBri additionally runs its visual tests with a root font size of 100 pixels, where every such length is far too large and shows up immediately.
