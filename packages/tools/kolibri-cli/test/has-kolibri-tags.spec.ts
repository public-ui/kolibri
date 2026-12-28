import fs from 'fs';
import assert from 'node:assert';
import os from 'os';
import path from 'path';
import { hasKoliBriTags } from '../src/migrate/shares/reuse';

describe('hasKoliBriTags', () => {
	['<kol-button></kol-button>', '\n\t<KolButton />'].forEach((markup) => {
		it(`detects ${markup.trim()}`, () => {
			const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
			fs.writeFileSync(path.join(tmpDir, 'component.tsx'), markup);
			assert.ok(hasKoliBriTags(tmpDir));
		});
	});
});
