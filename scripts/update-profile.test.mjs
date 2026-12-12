import assert from 'node:assert/strict';
import { test } from 'node:test';

import { END, START, packagesOf, renderTable, replaceBetweenMarkers, selectRepos } from './update-profile.mjs';

const repo = (name, extra = {}) => ({
	name,
	description: `${name} description`,
	html_url: `https://github.com/owvy/${name}`,
	default_branch: 'main',
	archived: false,
	fork: false,
	private: false,
	topics: ['owvy-package'],
	...extra,
});

test('selectRepos keeps public, active, opted-in repos, sorted', () => {
	const repos = [
		repo('zuko'),
		repo('capsule'),
		repo('aka', { archived: true }),
		repo('relay', { fork: true }),
		repo('secret', { private: true }),
		repo('.github', { topics: [] }),
	];
	assert.deepEqual(
		selectRepos(repos).map((r) => r.name),
		['capsule', 'zuko'],
	);
});

test('renderTable: badges for published, label for unreleased, pipes escaped', () => {
	const table = renderTable([
		{ repo: repo('capsule', { description: 'a | b' }), packages: [{ name: '@owvy/capsule', published: false }] },
		{ repo: repo('zuko'), packages: [{ name: '@owvy/zuko', published: true }] },
	]);
	assert.match(
		table,
		/\| \[\*\*capsule\*\*\]\(https:\/\/github.com\/owvy\/capsule\) \| a \\\| b \| `@owvy\/capsule` _\(unreleased\)_ \|/,
	);
	assert.match(table, /img\.shields\.io\/npm\/v\/@owvy\/zuko/);
	assert.equal(renderTable([]), '_No packages yet._');
});

test('replaceBetweenMarkers replaces only the marked block and is idempotent', () => {
	const readme = `# owvy\n\nintro\n\n${START}\nold\n${END}\n\nfooter\n`;
	const once = replaceBetweenMarkers(readme, 'NEW');
	assert.equal(once, `# owvy\n\nintro\n\n${START}\n\nNEW\n\n${END}\n\nfooter\n`);
	assert.equal(replaceBetweenMarkers(once, 'NEW'), once);
	assert.throws(() => replaceBetweenMarkers('# no markers', 'x'), /must contain/);
});

test('packagesOf reads the real zuko package.json (network)', { skip: !process.env.NETWORK }, async () => {
	assert.deepEqual(await packagesOf(repo('zuko')), ['@owvy/zuko']);
});
