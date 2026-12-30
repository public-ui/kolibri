/**
 * Replaces the `visibility: inherit` of Stencil's hydrated CSS with `visibility: unset` in the
 * build outputs `dist` and `www`.
 *
 * The CSS is a string constant of the Stencil runtime, emitted as a `<style data-styles>` element:
 * the tags hide before hydration and flip back with `.hydrated`. happy-dom does not evaluate
 * `visibility: inherit`, leaving components invisible in component tests. For the inherited
 * property `visibility` the two values are equivalent in the browser, so `unset` is a no-op there.
 *
 * The constant is `HYDRATED_CSS` of the Stencil runtime, pinned here as `@stencil/core` 4.45.3 —
 * defined in [runtime-constants.ts](https://github.com/stenciljs/core/blob/v4.45.3/src/runtime/runtime-constants.ts#L62)
 * and emitted by [bootstrap-lazy.ts](https://github.com/stenciljs/core/blob/v4.45.3/src/runtime/bootstrap-lazy.ts#L273).
 *
 * Fails the build unless the original CSS was found and replaced (outputs that are already patched
 * pass), so a changed Stencil template surfaces here instead of passing unnoticed.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUTS = ['dist', 'www'];
const BEFORE = '{visibility:hidden}.hydrated{visibility:inherit}';
const AFTER = '{visibility:hidden}.hydrated{visibility:unset}';

function* walk(dir) {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) {
			yield* walk(path);
		} else {
			yield path;
		}
	}
}

const files = OUTPUTS.flatMap((output) => {
	try {
		return [...walk(output)].filter((path) => path.endsWith('.js'));
	} catch {
		return [];
	}
});

let patched = 0;
let alreadyPatched = false;
for (const path of files) {
	const code = readFileSync(path, 'utf8');
	if (code.includes(AFTER)) {
		alreadyPatched = true;
	}
	if (!code.includes(BEFORE)) {
		continue;
	}
	writeFileSync(path, code.split(BEFORE).join(AFTER));
	patched++;
}

const leftovers = files.filter((path) => readFileSync(path, 'utf8').includes(BEFORE));
if (leftovers.length > 0 || (patched === 0 && !alreadyPatched)) {
	console.error(
		`Expected the hydrated CSS "${BEFORE}" in the build outputs to be replaced with "${AFTER}", ` +
			`${leftovers.length > 0 ? `but it remains in ${leftovers.join(', ')}` : 'but it was not found in any output file'}. ` +
			'Check whether the Stencil runtime changed its hydrated CSS template.',
	);
	process.exit(1);
}

console.log(`Patched the hydrated CSS to visibility: unset in ${patched} file(s).`);
