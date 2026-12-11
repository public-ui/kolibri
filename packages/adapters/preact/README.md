# KoliBri - Preact-Adapter

[![npm](https://img.shields.io/npm/v/@public-ui/preact)](https://www.npmjs.com/package/@public-ui/preact)
[![license](https://img.shields.io/npm/l/@public-ui/preact)](https://github.com/public-ui/kolibri/blob/develop/LICENSE)
[![downloads](https://img.shields.io/npm/dt/@public-ui/preact)](https://www.npmjs.com/package/@public-ui/preact)
[![issues](https://img.shields.io/github/issues/public-ui/kolibri)](https://github.com/public-ui/kolibri/issues)
[![pull requests](https://img.shields.io/github/issues-pr/public-ui/kolibri)](https://github.com/public-ui/kolibri/pulls)
[![size](https://img.shields.io/bundlephobia/min/@public-ui/preact)](https://bundlephobia.com/result?p=@public-ui/preact)
![contributors](https://img.shields.io/github/contributors/public-ui/kolibri)

The [Preact](https://github.com/preactjs/preact) adapter is a wrapper around the React 18 adapter `@public-ui/react-legacy`. Please refer to the [React adapter documentation](../react-legacy/README.md) for more information.

⚠️ Preact support is currently considered experimental.

## Installation

```bash
npm install @public-ui/preact
pnpm add @public-ui/preact
```

## Usage

```tsx
import { h } from 'preact';
import { KolButton } from '@public-ui/preact';

export const App = () => <KolButton _label="Hello World" />;
```
