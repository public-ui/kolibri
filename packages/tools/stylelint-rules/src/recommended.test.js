import { describe, it } from 'mocha';
import assert from 'node:assert/strict';
import allRules from './index.js';
import recommended from './recommended.js';

describe('recommended config', () => {
	it('activates every exported rule so that extending the config turns all rules on by default', () => {
		const enabledRules = Object.keys(recommended.rules);
		for (const plugin of allRules) {
			const { ruleName } = plugin;
			assert.ok(enabledRules.includes(ruleName), `Recommended config must enable "${ruleName}" — a rule missing there stays off for every consumer.`);
			assert.equal(recommended.rules[ruleName], true, `Recommended config must enable "${ruleName}" without options.`);
		}
		assert.deepEqual(enabledRules.sort(), Object.keys(recommended.rules).sort(), 'Recommended config must not enable unknown rules.');
	});

	it('registers the plugin so that extending the config needs no own plugins entry', () => {
		assert.deepEqual(recommended.plugins, ['@public-ui/stylelint-rules']);
	});
});
