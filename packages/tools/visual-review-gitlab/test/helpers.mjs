import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { PNG } from 'pngjs';

export const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'visual-review-test-'));

/** A PNG in one colour; `dots` are `[x, y]` pixels in black. */
export function png(color, { width = 10, height = 10, dots = [] } = {}) {
	const image = new PNG({ width, height });
	for (let index = 0; index < width * height; index += 1) image.data.set([...color, 255], index * 4);
	for (const [x, y] of dots) image.data.set([0, 0, 0, 255], (y * width + x) * 4);
	return PNG.sync.write(image);
}

export function writeFiles(dir, files) {
	for (const [name, data] of Object.entries(files)) {
		fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
		fs.writeFileSync(path.join(dir, name), data);
	}
	return dir;
}
