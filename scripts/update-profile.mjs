// Regenerates the package table in profile/README.md from the org's repositories.
//
// A repository is listed when it is public, not archived, not a fork, and has the topic `owvy-package`.
// Each npm package in it (the root package.json, or each workspace in a monorepo) gets a row with the
// repository description and a live npm version badge. Only the text between the markers is replaced.
//
// Usage: GITHUB_TOKEN=... node scripts/update-profile.mjs [--check]
//   --check  exit 1 if the README would change (no write)

import { readFile, writeFile } from 'node:fs/promises';

export const ORG = 'owvy';
export const TOPIC = 'owvy-package';
export const README = new URL('../profile/README.md', import.meta.url);
export const START = '<!-- packages:start -->';
export const END = '<!-- packages:end -->';

/**
 * @typedef {{ name: string, description: string | null, html_url: string, default_branch: string,
 *   archived: boolean, fork: boolean, private: boolean, topics?: string[] }} Repo
 * @typedef {{ name: string, private?: boolean, workspaces?: string[] }} PackageJson
 * @typedef {{ repo: Repo, packages: { name: string, published: boolean }[] }} Entry
 */

/** Keep public, active, opted-in repositories, alphabetically. */
export function selectRepos(/** @type {Repo[]} */ repos) {
	return repos
		.filter((r) => !r.private && !r.archived && !r.fork && (r.topics ?? []).includes(TOPIC))
		.toSorted((a, b) => a.name.localeCompare(b.name));
}

const escape = (/** @type {string} */ text) => text.replaceAll('|', '\\|').replaceAll('\n', ' ').trim();

/** Render the markdown table for the selected repositories. */
export function renderTable(/** @type {Entry[]} */ entries) {
	if (entries.length === 0) return '_No packages yet._';
	const rows = entries.map(({ repo, packages }) => {
		const npm = packages
			.map(({ name, published }) =>
				published
					? `[![${name}](https://img.shields.io/npm/v/${name}?label=${encodeURIComponent(name)}&color=0b7)](https://www.npmjs.com/package/${name})`
					: `\`${name}\` _(unreleased)_`,
			)
			.join('<br>');
		return `| [**${repo.name}**](${repo.html_url}) | ${escape(repo.description ?? '')} | ${npm || '—'} |`;
	});
	return ['| Repository | What it does | npm |', '| --- | --- | --- |', ...rows].join('\n');
}

/** Replace the text between the markers; throws if the markers are missing. */
export function replaceBetweenMarkers(/** @type {string} */ readme, /** @type {string} */ content) {
	const start = readme.indexOf(START);
	const end = readme.indexOf(END);
	if (start === -1 || end === -1 || end < start) throw new Error(`profile README must contain ${START} and ${END}`);
	return `${readme.slice(0, start + START.length)}\n\n${content}\n\n${readme.slice(end)}`;
}

// ---------------------------------------------------------------------------------------------------
// Network

async function getJson(/** @type {string} */ url, /** @type {Record<string, string>} */ headers = {}) {
	const response = await fetch(url, { headers });
	if (response.status === 404) return undefined;
	if (!response.ok) throw new Error(`${url} → HTTP ${response.status}`);
	return response.json();
}

function githubHeaders() {
	const token = process.env.GITHUB_TOKEN;
	return {
		accept: 'application/vnd.github+json',
		'x-github-api-version': '2022-11-28',
		...(token ? { authorization: `Bearer ${token}` } : {}),
	};
}

/** @returns {Promise<Repo[]>} */
async function fetchRepos() {
	/** @type {Repo[]} */
	const all = [];
	for (let page = 1; ; page++) {
		const batch = await getJson(
			`https://api.github.com/orgs/${ORG}/repos?type=public&per_page=100&page=${page}`,
			githubHeaders(),
		);
		all.push(...batch);
		if (batch.length < 100) return all;
	}
}

const rawUrl = (/** @type {Repo} */ repo, /** @type {string} */ path) =>
	`https://raw.githubusercontent.com/${ORG}/${repo.name}/${repo.default_branch}/${path}`;

/** npm package names in a repo: the root package, or every `dir/*` workspace of a private root. */
export async function packagesOf(/** @type {Repo} */ repo) {
	/** @type {PackageJson | undefined} */
	const root = await getJson(rawUrl(repo, 'package.json'));
	if (!root) return [];
	if (!root.private) return [root.name];

	const names = [];
	for (const pattern of root.workspaces ?? []) {
		const dir = pattern.replace(/\/\*$/, '');
		/** @type {{ name: string, type: string }[] | undefined} */
		const listing = await getJson(
			`https://api.github.com/repos/${ORG}/${repo.name}/contents/${dir}?ref=${repo.default_branch}`,
			githubHeaders(),
		);
		for (const item of (listing ?? []).filter((i) => i.type === 'dir')) {
			/** @type {PackageJson | undefined} */
			const pkg = await getJson(rawUrl(repo, `${dir}/${item.name}/package.json`));
			if (pkg && !pkg.private) names.push(pkg.name);
		}
	}
	return names.toSorted();
}

export async function isPublished(/** @type {string} */ name) {
	const data = await getJson(`https://registry.npmjs.org/${name.replace('/', '%2f')}`);
	return Boolean(data?.['dist-tags']?.latest);
}

async function main() {
	const repos = selectRepos(await fetchRepos());
	/** @type {Entry[]} */
	const entries = [];
	for (const repo of repos) {
		const names = await packagesOf(repo);
		const packages = await Promise.all(names.map(async (name) => ({ name, published: await isPublished(name) })));
		entries.push({ repo, packages });
	}

	const current = await readFile(README, 'utf8');
	const next = replaceBetweenMarkers(current, renderTable(entries));
	if (next === current) {
		console.log('profile README is up to date');
		return;
	}
	if (process.argv.includes('--check')) {
		console.error('profile README is out of date; run: node scripts/update-profile.mjs');
		process.exitCode = 1;
		return;
	}
	await writeFile(README, next);
	console.log(`profile README updated: ${entries.map((e) => e.repo.name).join(', ')}`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
