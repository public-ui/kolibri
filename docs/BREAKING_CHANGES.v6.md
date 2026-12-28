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

## Dedicated components for switch and toggle button

The `_variant` values `switch` and `button` of `kol-input-checkbox` are deprecated:

| Deprecated                               | Replacement           |
| ---------------------------------------- | --------------------- |
| `<kol-input-checkbox _variant="button">` | `<kol-toggle-button>` |
| `<kol-input-checkbox _variant="switch">` | `<kol-switch>`        |

The migration tool of `@public-ui/kolibri-cli` renames these tags. Bound values such as `_variant={variant}`
have to be changed by hand.
