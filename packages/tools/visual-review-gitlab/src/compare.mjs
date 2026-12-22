/**
 * Compares two folders of screenshots and writes report.json in the format of the review page
 * (packages/tools/visual-review/src/types.ts) plus the images of everything that differs.
 */
import * as crypto from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

import { REPORT_FILE } from './config.mjs';

const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');

/** All PNG files below `dir` as `/`-separated relative paths. */
export function listScreenshots(dir) {
	if (!fs.existsSync(dir)) return [];
	return fs
		.readdirSync(dir, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile() && entry.name.endsWith('.png'))
		.map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)).split(path.sep).join('/'))
		.sort();
}

/**
 * Item names for screenshot paths: `chromium/form.spec.ts/error state.png` →
 * `chromium-form-spec-ts-error-state`. Paths that end up with the same name – also when they differ in
 * case only – get a hash of the path appended.
 */
export function itemNames(files) {
	const plain = new Map(
		files.map((file) => [
			file,
			file
				.replace(/\.png$/, '')
				.replace(/[^A-Za-z0-9_]+/g, '-')
				.replace(/^-+|-+$/g, '') || 'screenshot',
		]),
	);
	const counts = new Map();
	for (const name of plain.values()) counts.set(name.toLowerCase(), (counts.get(name.toLowerCase()) ?? 0) + 1);
	return new Map([...plain].map(([file, name]) => [file, counts.get(name.toLowerCase()) > 1 ? `${name}-${sha256(file).slice(0, 8)}` : name]));
}

/** `image` on a transparent canvas of the given size. */
function pad(image, width, height) {
	if (image.width === width && image.height === height) return image;
	const canvas = new PNG({ width, height });
	PNG.bitblt(image, canvas, 0, 0, image.width, image.height, 0, 0);
	return canvas;
}

/** The difference of two PNG files, or `null` when they count as equal. A different size always counts. */
export function diffImages(expectedData, actualData, { threshold, maxDiffPixels }) {
	if (expectedData.equals(actualData)) return null;
	const expected = PNG.sync.read(expectedData);
	const actual = PNG.sync.read(actualData);
	const width = Math.max(expected.width, actual.width);
	const height = Math.max(expected.height, actual.height);
	const diff = new PNG({ width, height });
	const diffPixels = pixelmatch(pad(expected, width, height).data, pad(actual, width, height).data, diff.data, width, height, { threshold });
	const sameSize = expected.width === actual.width && expected.height === actual.height;
	if (sameSize && diffPixels <= maxDiffPixels) return null;
	return {
		data: PNG.sync.write(diff),
		details: {
			diffPixels,
			diffRatio: Number((diffPixels / (width * height)).toFixed(6)),
			...(sameSize ? {} : { sizeMismatch: { expected: [expected.width, expected.height], actual: [actual.width, actual.height] } }),
		},
	};
}

/**
 * @param options.errors failed tests of the capture run. While there are any, a screenshot missing from
 *   `actualDir` counts as `error` instead of `removed`: its test may have failed before taking it.
 * @param options.context `{ pr, head, repository, runId, baseline }` for report.json
 */
export function compareFolders({ baselineDir, actualDir, outDir, packageName, threshold, maxDiffPixels, errors, context }) {
	const baseline = new Set(listScreenshots(baselineDir));
	const captured = new Set(listScreenshots(actualDir));
	if (captured.size === 0 && errors.length === 0) {
		throw new Error(`No screenshots in ${actualDir} – does snapshotPathTemplate of the Playwright configuration point there?`);
	}

	fs.rmSync(outDir, { recursive: true, force: true });
	fs.mkdirSync(path.join(outDir, packageName), { recursive: true });
	const write = (name, kind, data) => {
		const relative = `${packageName}/${name}.${kind}.png`;
		fs.writeFileSync(path.join(outDir, relative), data);
		return relative;
	};

	const summary = { unchanged: 0, changed: 0, added: 0, removed: 0, error: 0 };
	const items = [...itemNames([...new Set([...baseline, ...captured])].sort())].map(([file, name]) => {
		const expected = baseline.has(file) ? fs.readFileSync(path.join(baselineDir, file)) : null;
		const actual = captured.has(file) ? fs.readFileSync(path.join(actualDir, file)) : null;
		const item = { name, route: file, status: 'unchanged', hash: `sha256:${sha256(expected ?? actual)}` };
		if (!expected) {
			Object.assign(item, { status: 'added', actual: write(name, 'actual', actual) });
		} else if (!actual) {
			if (errors.length > 0) Object.assign(item, { status: 'error', message: 'Not captured, tests of this run failed' });
			else Object.assign(item, { status: 'removed', expected: write(name, 'expected', expected) });
		} else {
			const diff = diffImages(expected, actual, { threshold, maxDiffPixels });
			if (diff) {
				Object.assign(item, {
					status: 'changed',
					hash: `sha256:${sha256(actual)}`,
					...diff.details,
					expected: write(name, 'expected', expected),
					actual: write(name, 'actual', actual),
					diff: write(name, 'diff', diff.data),
				});
			}
		}
		summary[item.status] += 1;
		return item;
	});

	// The status belongs to the digest: a screenshot removed after its approval keeps the hash of the baseline.
	const digest = `sha256:${sha256(items.map((item) => `${item.name}:${item.status}:${item.hash}`).join('\n'))}`;
	const report = {
		schema: 1,
		...context,
		generatedAt: new Date().toISOString(),
		digest,
		summary,
		packages: [{ package: packageName, themeDir: '', summary, digest, items, errors }],
	};
	fs.writeFileSync(path.join(outDir, REPORT_FILE), JSON.stringify(report, null, '\t'));
	return report;
}
