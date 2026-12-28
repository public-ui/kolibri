/**
 * Copies the Sass function of `@public-ui/to-rem` next to `index.scss`, which forwards it.
 *
 * `index.scss` is published as source. The Sass importer of `rollup-plugin-postcss` does not follow
 * symlinks, so in a pnpm project it finds no dependencies of `@public-ui/components`. The copy keeps
 * the published stylesheet self-contained.
 */
import { copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

copyFileSync(fileURLToPath(import.meta.resolve('@public-ui/to-rem')), new URL('../to-rem.scss', import.meta.url));
