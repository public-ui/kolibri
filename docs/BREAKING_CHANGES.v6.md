# Breaking Changes for version 6

## Higher browser baseline: ES2022

`@public-ui/components` is compiled to ES2022. It requires at least:

| Browser | Version |
| ------- | ------- |
| Chrome  | 94      |
| Firefox | 93      |
| Safari  | 15.4    |

Applications that support older browsers have to transpile `@public-ui/components` in their own build.

## Stencil collection consumers

Components share members through decorated base classes. A project that consumes the Stencil collection
(`dist/collection`) needs a Stencil version that supports extending components.
