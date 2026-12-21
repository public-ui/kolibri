// Copies the KNOWN_ISSUES markdown files from the repository root into the `doc`
// folder, because that folder is the published location for the package documentation.
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = resolve(packageDir, '..', '..');
const docDir = join(packageDir, 'doc');

const files = readdirSync(repoRoot)
	.filter((file) => file.startsWith('KNOWN_ISSUES') && file.endsWith('.md'))
	.sort();

if (files.length === 0) {
	throw new Error('No KNOWN_ISSUES*.md found at the repository root.');
}

mkdirSync(docDir, { recursive: true });

for (const file of files) {
	copyFileSync(join(repoRoot, file), join(docDir, file));
}
