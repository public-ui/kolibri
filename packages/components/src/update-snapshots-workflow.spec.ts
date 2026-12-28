import fs from 'node:fs';
import path from 'node:path';

/**
 * The workflow regenerates the unit snapshots only, so none of its steps may select the e2e
 * references in `__snapshots__/*.e2e.ts/`.
 */
const WORKFLOW = path.join(__dirname, '../../../.github/workflows/update-snapshots.yml');

describe('update-snapshots workflow', () => {
	it('leaves the e2e snapshot references alone', () => {
		const selectors = fs
			.readFileSync(WORKFLOW, 'utf8')
			.split('\n')
			.filter((line) => /(-path|grep -E) '[^']*__snapshots__/.test(line));

		expect(selectors.length).toBeGreaterThan(0);
		expect(selectors.filter((line) => !/(! -path '\*\.e2e\.ts\/\*'|grep -v '\\\.e2e\\\.ts\/')/.test(line))).toEqual([]);
	});
});
