# KoliBri - Themes

[![npm](https://img.shields.io/npm/v/@public-ui/themes)](https://www.npmjs.com/package/@public-ui/components)
[![license](https://img.shields.io/npm/l/@public-ui/themes)](https://github.com/public-ui/kolibri/blob/develop/LICENSE)
[![downloads](https://img.shields.io/npm/dt/@public-ui/themes)](https://www.npmjs.com/package/@public-ui/themes)
[![issues](https://img.shields.io/github/issues/public-ui/kolibri)](https://github.com/public-ui/kolibri/issues)
[![pull requests](https://img.shields.io/github/issues-pr/public-ui/kolibri)](https://github.com/public-ui/kolibri/pulls)
[![size](https://img.shields.io/bundlephobia/min/@public-ui/themes)](https://bundlephobia.com/result?p=@public-ui/themes)
![contributors](https://img.shields.io/github/contributors/public-ui/kolibri)

> [!WARNING]
> **`@public-ui/themes` is not published since version 5.**
>
> Version 4 is the last major version of this meta package. Depend on the individual
> `@public-ui/theme-*` packages directly instead (for example `@public-ui/theme-default`,
> `@public-ui/theme-ecl`, …). If your application uses several themes, add each one as its own
> dependency. See [docs/BREAKING_CHANGES.v5.md](https://github.com/public-ui/kolibri/blob/develop/docs/BREAKING_CHANGES.v5.md)
> for the full migration guide.

The **Themes** module contains numerous themes (style guides) for the component library. They can be loaded in combination with the Components module.

You can read more about **modularization** in the [architecture concept](https://public-ui.github.io/docs/concepts/architecture).

More about the **project** can be found in the [documentation](https://public-ui.github.io/docs).

## Installation

You can install the KoliBri themes with `npm`, `pnpm` or `yarn`:

```bash
npm i @public-ui/theme-default @public-ui/theme-ecl
pnpm i @public-ui/theme-default @public-ui/theme-ecl
yarn add @public-ui/theme-default @public-ui/theme-ecl
```

## Usage

Register the themes like this:

```tsx
import { register } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/loader';
import { DEFAULT } from '@public-ui/theme-default';
import { ECL_EC, ECL_EU } from '@public-ui/theme-ecl';

register(
	DEFAULT,
	// or provide an array to register multiple themes:
	// [DEFAULT, ECL_EC, ECL_EU]
	defineCustomElements,
)
	.then(() => {
		/* KoliBri ready */
	})
	.catch((error) => {
		/* Handle errors */
	});
```

Override theme tokens in your own stylesheet as needed. The [default theme README](./default/README.md) lists all available variables.

### Entry points

Each theme package ships the same theme in two files. The package `exports` select the right one, so an import of the package name needs no configuration.

| File                     | `@public-ui/components`       | Used by                                               |
| ------------------------ | ----------------------------- | ----------------------------------------------------- |
| `dist/index.bundler.mjs` | imported as a peer dependency | bundlers, so the application ships the code only once |
| `dist/index.mjs`         | included                      | browsers without a bundler (CDN) and Node.js          |

## Important settings

### Usage of pnpm

We use **pnpm** as package manager and there is a tiny typing issue with the default typescript setup.

**What do we know?**

This seems to be a general issue:

- <https://github.com/microsoft/TypeScript/issues/29221>
- <https://github.com/microsoft/TypeScript/issues/48212>

**Solution:**

We must activate the specific option `preserveSymlinks` in the `tsconfig.json` file.

```json
  ...
  "preserveSymlinks": true,
  ...
```
