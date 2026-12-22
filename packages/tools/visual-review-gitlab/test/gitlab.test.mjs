import * as assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';

import { createGitLab } from '../src/gitlab.mjs';

const requests = [];
let server;
let gitlab;

before(async () => {
	server = createServer((request, response) => {
		requests.push({ url: request.url, token: request.headers['job-token'] });
		const json = (data) => response.end(JSON.stringify(data));
		if (request.url.includes('/missing/')) response.writeHead(404).end();
		else if (request.url.includes('/denied/')) response.writeHead(403).end('denied');
		else if (request.url.includes('/generic/')) response.writeHead(302, { location: '/storage' }).end();
		else if (request.url === '/storage') response.end('archive');
		else if (request.url.endsWith('&page=1')) json(Array.from({ length: 100 }, (_, id) => ({ id, name: 'visual-baseline' })));
		else json([{ id: 100, name: 'visual-baseline-other' }]);
	});
	await new Promise((resolve) => {
		server.listen(0, '127.0.0.1', resolve);
	});
	gitlab = createGitLab({ apiUrl: `http://127.0.0.1:${server.address().port}/api/v4`, token: 'secret', projectId: 5 });
});
after(() => server.close());

test('a download follows the redirect to the object storage without the job token', async () => {
	assert.equal(String(await gitlab.downloadBaseline('abc')), 'archive');
	assert.deepEqual(requests.slice(-2), [
		{ url: '/api/v4/projects/5/packages/generic/visual-baseline/abc/baseline.tar.gz', token: 'secret' },
		{ url: '/storage', token: undefined },
	]);
});

test('a missing baseline is null, any other failure throws', async () => {
	assert.equal(await gitlab.downloadBaseline('missing'), null);
	await assert.rejects(gitlab.downloadBaseline('denied'), /403/);
});

test('lists are read to the last page', async () => {
	assert.equal((await gitlab.listNotes(7)).length, 101);
	assert.equal((await gitlab.listBaselines()).length, 100);
});
