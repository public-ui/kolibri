import * as assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatReviewComment } from '../../../../scripts/visual-review/review-comment.mjs';
import { evaluate, parseReviewers } from '../src/gate.mjs';

const hash = (char) => `sha256:${char.repeat(64)}`;
const report = {
	pr: 7,
	digest: hash('d'),
	packages: [{ package: 'web', summary: { changed: 1, added: 0, removed: 0 }, errors: [], items: [{ name: 'form', status: 'changed', hash: hash('a') }] }],
};
const reviewers = parseReviewers('# UX team\n@Ada\nbob # deputy\n\n');
const note = (username, data, updated_at = '2026-01-01T00:00:00Z') => ({
	author: { username },
	body: formatReviewComment(data, { pageUrl: 'https://gitlab.example', summary: '' }),
	system: false,
	updated_at,
});
const approval = { approvals: [{ item: 'web/form', hash: hash('a') }] };

test('reads the list of reviewers', () => {
	assert.deepEqual([...reviewers], ['ada', 'bob']);
});

test('is pending without a review and passes with the approval of a listed reviewer', () => {
	assert.deepEqual(evaluate(report, [], reviewers).pending, ['open: web/form']);
	assert.equal(evaluate(report, [note('ada', approval)], reviewers).state, 'success');
	assert.equal(evaluate(report, [note('ada', { approveAll: { digest: report.digest } })], reviewers).state, 'success');
});

test('ignores and names reviewers that are not listed', () => {
	const result = evaluate(report, [note('mallory', approval)], reviewers);
	assert.equal(result.state, 'pending');
	assert.deepEqual(result.ignored, ['mallory']);
});

test('an approval of another image does not count', () => {
	assert.equal(evaluate(report, [note('ada', { approvals: [{ item: 'web/form', hash: hash('b') }] })], reviewers).state, 'pending');
});

test('a rejection wins and the newest comment of a reviewer counts', () => {
	const rejection = { rejects: approval.approvals };
	assert.equal(evaluate(report, [note('ada', approval), note('bob', rejection)], reviewers).state, 'failure');
	assert.equal(evaluate(report, [note('bob', rejection), note('bob', approval, '2026-01-02T00:00:00Z')], reviewers).state, 'success');
});

test('failed tests cannot be approved', () => {
	const failed = { ...report, packages: [{ ...report.packages[0], errors: [{ test: 'form', route: 'form', message: 'Timeout' }] }] };
	assert.equal(evaluate(failed, [note('ada', approval)], reviewers).state, 'failure');
});
