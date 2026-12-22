import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Puts the review page next to report.json. The report comes as a script, because a page opened from
 * the file system cannot fetch it.
 */
export function writePage(outDir, embedded, template) {
	fs.copyFileSync(template, path.join(outDir, 'index.html'));
	fs.writeFileSync(path.join(outDir, 'report.js'), `window.__VISUAL_REVIEW__ = ${JSON.stringify(embedded)};\n`);
}
