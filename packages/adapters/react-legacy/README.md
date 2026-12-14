# KoliBri - React-Adapter for React 18.x (deprecated)

> **Deprecated:** `@public-ui/react-legacy` is removed with KoliBri 6. Upgrade to React 19 and use [`@public-ui/react`](../react/README.md) instead. Both adapters provide the same components with the same props, so only the package name of the imports changes.

[![npm](https://img.shields.io/npm/v/@public-ui/react-legacy)](https://www.npmjs.com/package/@public-ui/react-legacy)
[![license](https://img.shields.io/npm/l/@public-ui/react-legacy)](https://github.com/public-ui/kolibri/blob/develop/LICENSE)
[![downloads](https://img.shields.io/npm/dt/@public-ui/react-legacy)](https://www.npmjs.com/package/@public-ui/react-legacy)
[![issues](https://img.shields.io/github/issues/public-ui/kolibri)](https://github.com/public-ui/kolibri/issues)
[![pull requests](https://img.shields.io/github/issues-pr/public-ui/kolibri)](https://github.com/public-ui/kolibri/pulls)
[![size](https://img.shields.io/bundlephobia/min/@public-ui/react-legacy)](https://bundlephobia.com/result?p=@public-ui/react-legacy)
![contributors](https://img.shields.io/github/contributors/public-ui/kolibri)

## Motivation

Provide an adapter for [React](https://reactjs.org) 18 (peer range `18.x`) to use the KoliBri components.

## Installation

Install the adapter with `npm`, `pnpm` or `yarn`:

```bash
npm i @public-ui/react-legacy
pnpm i @public-ui/react-legacy
yarn add @public-ui/react-legacy
```

## Usage

First, initialize KoliBri with a [theme](https://github.com/public-ui/kolibri/tree/develop/packages/themes) and create a React root. The components define their custom elements on their first render, so `bootstrap` registers the theme without a loader:

```tsx
import { bootstrap } from '@public-ui/components';
import { DEFAULT } from '@public-ui/theme-default';
import React from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App';

await bootstrap(DEFAULT, []);

createRoot(document.getElementById('root') as HTMLElement).render(
	<React.StrictMode>
		<App />
	</React.StrictMode>,
);
```

Then, you can import any component from `@public-ui/react-legacy` and render it within React components:

```tsx
import { KolButton } from '@public-ui/react-legacy';
import type { FC } from 'react';

export const App: FC = () => <KolButton _label="Hello World" />;
```

For available design tokens see the [default theme README](../../themes/default/README.md).
