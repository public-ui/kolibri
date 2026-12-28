# KoliBri - React-Adapter

[![npm](https://img.shields.io/npm/v/@public-ui/react)](https://www.npmjs.com/package/@public-ui/react)
[![license](https://img.shields.io/npm/l/@public-ui/react)](https://github.com/public-ui/kolibri/blob/develop/LICENSE)
[![downloads](https://img.shields.io/npm/dt/@public-ui/react)](https://www.npmjs.com/package/@public-ui/react)
[![issues](https://img.shields.io/github/issues/public-ui/kolibri)](https://github.com/public-ui/kolibri/issues)
[![pull requests](https://img.shields.io/github/issues-pr/public-ui/kolibri)](https://github.com/public-ui/kolibri/pulls)
[![size](https://img.shields.io/bundlephobia/min/@public-ui/react)](https://bundlephobia.com/result?p=@public-ui/react)
![contributors](https://img.shields.io/github/contributors/public-ui/kolibri)

## Motivation

Provide an adapter for [React](https://reactjs.org) to use the KoliBri components. The adapter requires React 19 (peer range `19.x`).

React 18 applications use the deprecated [`@public-ui/react-legacy`](../react-legacy/README.md) adapter until they upgrade to React 19.

## Installation

Install the adapter with `npm`, `pnpm` or `yarn`:

```bash
npm i @public-ui/react
pnpm i @public-ui/react
yarn add @public-ui/react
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

Then, you can import any component from `@public-ui/react` and render it within React components:

```tsx
import { KolButton } from '@public-ui/react';
import type { FC } from 'react';

export const App: FC = () => <KolButton _label="Hello World" />;
```

For available design tokens see the [default theme README](../../themes/default/README.md).
