# Breaking Changes for version 6

## Browser baseline ES2022

`@public-ui/components` is compiled to ES2022 instead of ES2017. Browsers need full ES2022 support:

| Browser       | Minimum version |
| ------------- | --------------- |
| Chrome / Edge | 94              |
| Firefox       | 93              |
| Safari        | 16.4            |

Applications that support older browsers have to transpile `@public-ui/components` in their own build.

## Stencil collection consumers

`kol-accordion` and `kol-details` inherit their props from a decorated base class. Projects that consume the Stencil
collection (`dist/collection`) need a Stencil version that supports extending components.
