# Breaking Changes for version 6

## Browser baseline ES2022

`@public-ui/components` is compiled to ES2022 instead of ES2017. Browsers need full ES2022 support:

| Browser       | Minimum version |
| ------------- | --------------- |
| Chrome / Edge | 94              |
| Firefox       | 93              |
| Safari        | 16.4            |

Applications that support older browsers have to transpile `@public-ui/components` in their own build.

## Dedicated components for switch and toggle button

The `_variant` values `switch` and `button` of `kol-input-checkbox` are deprecated:

| Deprecated                               | Replacement           |
| ---------------------------------------- | --------------------- |
| `<kol-input-checkbox _variant="button">` | `<kol-toggle-button>` |
| `<kol-input-checkbox _variant="switch">` | `<kol-switch>`        |

The migration tool of `@public-ui/kolibri-cli` renames these tags. Bound values such as `_variant={variant}`
have to be changed by hand.

## Checkbox renamed to `kol-checkbox`

The tag `kol-input-checkbox` is renamed to `kol-checkbox`. The migration tool of `@public-ui/kolibri-cli`
renames the tag in markup and JSX.

The component is a theming contract change as well: the shadow DOM classes move with the tag name.

| Old class                              | New class                        |
| -------------------------------------- | -------------------------------- |
| `kol-input-checkbox`                   | `kol-checkbox`                   |
| `kol-input-checkbox--variant-*`        | `kol-checkbox--variant-*`        |
| `kol-input-checkbox--label-align-*`    | `kol-checkbox--label-align-*`    |
| `kol-input-checkbox__field-control`    | `kol-checkbox__field-control`    |
| `kol-input-checkbox__field-control--*` | `kol-checkbox__field-control--*` |
| `kol-checkbox`                         | `kol-checkbox-control`           |
| `kol-checkbox--*`                      | `kol-checkbox-control--*`        |
| `kol-checkbox__icon`                   | `kol-checkbox-control__icon`     |
| `kol-checkbox__input`                  | `kol-checkbox-control__input`    |

`kol-checkbox` now names the whole field, and the label around the native checkbox is `kol-checkbox-control`.
Themes that style the old classes have to rename their selectors, the inner block first. The migration tool
renames both blocks in stylesheets.
