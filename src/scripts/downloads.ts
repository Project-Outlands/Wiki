import { downloadCopy, type DownloadCopy, type Locale } from '../i18n/site';

type ArtifactKey = 'installer' | 'mmc' | 'universal';
type ReleaseChannel = 'stable' | 'prerelease';

interface Artifact {
	url: string;
	size: number;
	sha256: string;
}

interface Release {
	schema?: number;
	version: string;
	tag?: string;
	channel: ReleaseChannel;
	releasedAt: string;
	minecraft?: string;
	branch?: string;
	commit?: string;
	changelog?: string;
	artifacts: Partial<Record<ArtifactKey, Artifact>>;
	githubRelease?: string;
}

interface ReleaseIndex {
	schema?: number;
	releases: Release[];
}

interface Channel {
	schema?: number;
	version: string;
	tag?: string;
	updatedAt?: string;
}

const METADATA_BASE = import.meta.env.DEV ? '/__metadata' : 'https://updates.arcseekers.com';
const GITHUB_RELEASES = 'https://github.com/Project-Outlands/Outlands/releases';
const MDK_RELEASES = 'https://github.com/Project-Outlands/MDK-Unimined/releases';

function element<K extends keyof HTMLElementTagNameMap>(
	tag: K,
	className = '',
	text?: string,
): HTMLElementTagNameMap[K] {
	const node = document.createElement(tag);
	if (className) node.className = className;
	if (text !== undefined) node.textContent = text;
	return node;
}

function required<T extends Element>(root: ParentNode, selector: string): T {
	const node = root.querySelector<T>(selector);
	if (!node) throw new Error(`Missing required element: ${selector}`);
	return node;
}

function safeHttpsUrl(value: unknown): string | null {
	if (typeof value !== 'string') return null;
	try {
		const url = new URL(value);
		return url.protocol === 'https:' ? url.href : null;
	} catch {
		return null;
	}
}

function isRelease(value: unknown): value is Release {
	if (!value || typeof value !== 'object') return false;
	const candidate = value as Partial<Release>;
	return (
		typeof candidate.version === 'string' &&
		/^\d+\.\d+\.\d+(?:-(?:alpha|beta|rc)\.\d+)?$/.test(candidate.version) &&
		(candidate.channel === 'stable' || candidate.channel === 'prerelease') &&
		typeof candidate.releasedAt === 'string' &&
		!!candidate.artifacts &&
		typeof candidate.artifacts === 'object'
	);
}

function compareVersions(left: string, right: string): number {
	const pattern = /^(\d+)\.(\d+)\.(\d+)(?:-(alpha|beta|rc)\.(\d+))?$/;
	const a = pattern.exec(left);
	const b = pattern.exec(right);
	if (!a || !b) return left.localeCompare(right);

	for (let index = 1; index <= 3; index += 1) {
		const difference = Number(a[index]) - Number(b[index]);
		if (difference !== 0) return difference;
	}

	if (!a[4] && !b[4]) return 0;
	if (!a[4]) return 1;
	if (!b[4]) return -1;

	const rank: Record<string, number> = { alpha: 0, beta: 1, rc: 2 };
	const stageDifference = rank[a[4]] - rank[b[4]];
	if (stageDifference !== 0) return stageDifference;
	return Number(a[5]) - Number(b[5]);
}

function sortReleases(releases: Release[]): Release[] {
	return [...releases].sort((a, b) => compareVersions(b.version, a.version));
}

function formatBytes(bytes: number): string {
	if (!Number.isFinite(bytes) || bytes < 0) return '';
	const units = ['B', 'KiB', 'MiB', 'GiB'];
	let value = bytes;
	let unit = 0;
	while (value >= 1024 && unit < units.length - 1) {
		value /= 1024;
		unit += 1;
	}
	return `${value.toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
}

function formatDate(value: string, locale: Locale): string {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	return new Intl.DateTimeFormat(locale, {
		dateStyle: 'medium',
		timeZone: 'UTC',
	}).format(date);
}

function interpolate(template: string, values: Record<string, string | number>): string {
	return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));
}

async function fetchJson<T>(path: string, allowNotFound = false): Promise<T | null> {
	const response = await fetch(`${METADATA_BASE}${path}`, {
		headers: { Accept: 'application/json' },
		cache: 'no-cache',
	});
	if (allowNotFound && response.status === 404) return null;
	if (!response.ok) throw new Error(`Metadata request failed: ${response.status} ${path}`);
	return (await response.json()) as T;
}

async function resolveChannel(
	channel: Channel | null,
	releases: Release[],
): Promise<Release | null> {
	if (!channel?.version) return null;
	const indexed = releases.find((release) => release.version === channel.version);
	if (indexed) return indexed;

	// The documented per-version object is a fallback for older/simpler indexes.
	try {
		const manifest = await fetchJson<Release>(
			`/versions/${encodeURIComponent(channel.version)}.json`,
			true,
		);
		return isRelease(manifest) ? manifest : null;
	} catch {
		return null;
	}
}

function artifactLabel(key: ArtifactKey, copy: DownloadCopy): { title: string; hint: string } {
	switch (key) {
		case 'installer':
			return { title: copy.installer, hint: copy.installerHint };
		case 'mmc':
			return { title: copy.mmc, hint: copy.mmcHint };
		case 'universal':
			return { title: copy.universal, hint: copy.universalHint };
	}
}

function mdkReleaseUrl(version: string): string {
	return `${MDK_RELEASES}/tag/mdk/${encodeURIComponent(version)}`;
}

function renderArtifact(release: Release, key: ArtifactKey, copy: DownloadCopy): HTMLAnchorElement | null {
	const artifact = release.artifacts[key];
	if (!artifact) return null;
	const href = safeHttpsUrl(artifact.url);
	if (!href) return null;

	const labels = artifactLabel(key, copy);
	const link = element('a', 'artifact');
	link.href = href;
	link.setAttribute('download', '');
	link.append(
		element('strong', '', labels.title),
		element('span', '', `${labels.hint} · ${formatBytes(artifact.size)}`),
		element('span', '', `${copy.download} ↓`),
	);
	return link;
}

function renderHashes(release: Release, copy: DownloadCopy): HTMLElement | null {
	const entries = (Object.keys(release.artifacts) as ArtifactKey[])
		.map((key) => [key, release.artifacts[key]] as const)
		.filter((entry): entry is readonly [ArtifactKey, Artifact] => !!entry[1]?.sha256);
	if (entries.length === 0) return null;

	const details = element('details', 'hash');
	details.append(element('summary', '', copy.sha256));

	for (const [key, artifact] of entries) {
		const row = element('div', 'hash-code');
		const label = artifactLabel(key, copy).title;
		const code = element('code', '', artifact.sha256);
		const button = element('button', 'copy-button', copy.copy);
		button.type = 'button';
		button.dataset.copy = artifact.sha256;
		button.setAttribute('aria-label', `${copy.copy} ${label} SHA-256`);
		row.append(element('span', '', label), code, button);
		details.append(row);
	}

	return details;
}

function renderRelease(
	release: Release,
	badge: string,
	copy: DownloadCopy,
	locale: Locale,
): HTMLElement {
	const article = element('article', 'release');
	const head = element('div', 'release-head');
	const heading = element('div');
	heading.append(
		element('h2', '', `Outlands ${release.version}`),
		element(
			'p',
			'',
			`${copy.minecraft} ${release.minecraft ?? '1.12.2'} · ${copy.released} ${formatDate(release.releasedAt, locale)}`,
		),
	);
	const badgeNode = element('span', `badge${badge === copy.recommended ? ' recommended' : ''}`, badge);
	head.append(heading, badgeNode);

	const artifacts = element('div', 'artifact-grid');
	for (const key of ['installer', 'mmc', 'universal'] as const) {
		const artifact = renderArtifact(release, key, copy);
		if (artifact) artifacts.append(artifact);
	}

	const links = element('div', 'release-links');
	const mdk = element('a', '', `${copy.mdkFor} ${release.version} →`);
	mdk.href = mdkReleaseUrl(release.version);
	mdk.target = '_blank';
	mdk.rel = 'noreferrer';
	links.append(mdk);
	const changelog = safeHttpsUrl(release.changelog);
	if (changelog) {
		const link = element('a', '', `${copy.changelog} →`);
		link.href = changelog;
		link.target = '_blank';
		link.rel = 'noreferrer';
		links.append(link);
	}
	const github = safeHttpsUrl(release.githubRelease) ?? GITHUB_RELEASES;
	const githubLink = element('a', '', `${copy.githubRelease} →`);
	githubLink.href = github;
	githubLink.target = '_blank';
	githubLink.rel = 'noreferrer';
	links.append(githubLink);

	article.append(head, artifacts, links);
	const hashes = renderHashes(release, copy);
	if (hashes) article.append(hashes);
	return article;
}

function renderDownloadView(
	root: HTMLElement,
	recommended: Release | null,
	latest: Release | null,
	prerelease: Release | null,
	copy: DownloadCopy,
	locale: Locale,
): void {
	const stack = element('div', 'release-stack');
	const primary = recommended ?? latest;

	if (primary) {
		stack.append(renderRelease(primary, copy.recommended, copy, locale));
		if (latest && latest.version !== primary.version) {
			stack.append(renderRelease(latest, copy.latest, copy, locale));
		} else if (latest) {
			stack.append(element('p', 'section-note', copy.sameLatest));
		}
	}

	if (prerelease && prerelease.version !== primary?.version) {
		stack.append(renderRelease(prerelease, copy.prerelease, copy, locale));
	}

	if (stack.childElementCount === 0) {
		stack.append(element('p', 'status', copy.noReleases));
	}

	const allVersions = element('div', 'actions');
	const link = element('a', 'button', `${copy.allVersions} →`);
	link.href = locale === 'en' ? '/en/download/versions/' : '/download/versions/';
	allVersions.append(link);
	stack.append(allVersions);
	root.replaceChildren(stack);
}

function renderVersionRows(
	root: HTMLElement,
	releases: Release[],
	copy: DownloadCopy,
	locale: Locale,
	channelFilter: string,
	search: string,
	status: HTMLElement,
): void {
	const query = search.trim().toLowerCase();
	const filtered = releases.filter((release) => {
		const channelMatches = channelFilter === 'all' || release.channel === channelFilter;
		const searchMatches =
			!query ||
			`${release.version} ${release.tag ?? ''} ${release.channel}`
				.toLowerCase()
				.includes(query);
		return channelMatches && searchMatches;
	});

	const list = element('ul', 'version-list');
	for (const release of filtered) {
		const row = element('li', 'version-row');
		const title = element('h2', '', release.version);
		const badge = element(
			'span',
			`badge${release.channel === 'prerelease' ? ' recommended' : ''}`,
			release.channel === 'stable' ? copy.stable : copy.pre,
		);
		const heading = element('div');
		heading.append(title, badge);

		const meta = element(
			'p',
			'version-meta',
			`${copy.minecraft} ${release.minecraft ?? '1.12.2'} · ${copy.released} ${formatDate(release.releasedAt, locale)}`,
		);
		const actions = element('div', 'row-actions');

		for (const key of ['installer', 'mmc'] as const) {
			const artifact = release.artifacts[key];
			const href = safeHttpsUrl(artifact?.url);
			if (!href) continue;
			const link = element('a', '', `${artifactLabel(key, copy).title} ↓`);
			link.href = href;
			actions.append(link);
		}

		const mdk = element('a', '', `${copy.mdkShort} →`);
		mdk.href = mdkReleaseUrl(release.version);
		mdk.target = '_blank';
		mdk.rel = 'noreferrer';
		actions.append(mdk);

		const changelog = safeHttpsUrl(release.changelog);
		if (changelog) {
			const link = element('a', '', `${copy.changelog} →`);
			link.href = changelog;
			link.target = '_blank';
			link.rel = 'noreferrer';
			actions.append(link);
		}

		const github = safeHttpsUrl(release.githubRelease);
		if (github) {
			const link = element('a', '', 'GitHub →');
			link.href = github;
			link.target = '_blank';
			link.rel = 'noreferrer';
			actions.append(link);
		}

		row.append(heading, meta, actions);
		list.append(row);
	}

	if (filtered.length === 0) list.append(element('li', 'status', copy.noMatches));

	const footer = element('div', 'actions');
	const back = element('a', 'button', `← ${copy.backToDownload}`);
	back.href = locale === 'en' ? '/en/download/' : '/download/';
	footer.append(back);

	root.replaceChildren(list, footer);
	status.textContent = interpolate(copy.showing, {
		shown: filtered.length,
		total: releases.length,
	});
	status.hidden = false;
}

function renderVersionsView(
	app: HTMLElement,
	root: HTMLElement,
	releases: Release[],
	copy: DownloadCopy,
	locale: Locale,
	status: HTMLElement,
): void {
	const panel = required<HTMLElement>(app, '[data-filter-panel]');
	const channelFilter = required<HTMLSelectElement>(app, '[data-channel-filter]');
	const searchInput = required<HTMLInputElement>(app, '[data-version-filter]');
	panel.hidden = false;

	const update = () => {
		renderVersionRows(
			root,
			releases,
			copy,
			locale,
			channelFilter.value,
			searchInput.value,
			status,
		);
	};
	channelFilter.addEventListener('change', update);
	searchInput.addEventListener('input', update);
	update();
}

async function copyText(text: string): Promise<boolean> {
	if (navigator.clipboard?.writeText) {
		try {
			await navigator.clipboard.writeText(text);
			return true;
		} catch {
			// Fall through to the selection-based fallback.
		}
	}

	const textarea = element('textarea');
	textarea.value = text;
	textarea.style.position = 'fixed';
	textarea.style.opacity = '0';
	document.body.append(textarea);
	textarea.select();
	const legacyDocument = document as unknown as { execCommand(command: string): boolean };
	const copied = legacyDocument.execCommand('copy');
	textarea.remove();
	return copied;
}

const app = document.querySelector<HTMLElement>('[data-download-app]');
if (app) {
	const locale: Locale = app.dataset.locale === 'en' ? 'en' : 'zh-CN';
	const copy = downloadCopy[locale];
	const mode = app.dataset.mode === 'versions' ? 'versions' : 'download';
	const root = required<HTMLElement>(app, '[data-release-root]');
	const status = required<HTMLElement>(app, '[data-status]');
	const retry = required<HTMLButtonElement>(app, '[data-retry]');
	let loading = false;

	const load = async () => {
		if (loading) return;
		loading = true;
		retry.hidden = true;
		status.hidden = false;
		status.dataset.state = 'loading';
		status.textContent = copy.loading;
		root.replaceChildren();

		try {
			const [indexResult, latestResult, recommendedResult] = await Promise.allSettled([
				fetchJson<ReleaseIndex>('/release-index.json'),
				fetchJson<Channel>('/channels/latest.json', true),
				fetchJson<Channel>('/channels/recommended.json', true),
			]);

			if (indexResult.status === 'rejected') throw indexResult.reason;
			const releases = sortReleases(
				(indexResult.value?.releases ?? []).filter(isRelease),
			);
			if (releases.length === 0) throw new Error('Release index is empty');
			const hasPrerelease = releases.some((release) => release.channel === 'prerelease');
			const [prereleaseResult] = await Promise.allSettled([
				hasPrerelease
					? fetchJson<Channel>('/channels/prerelease.json', true)
					: Promise.resolve(null),
			]);

			const [latest, recommended, prerelease] = await Promise.all([
				resolveChannel(
					latestResult.status === 'fulfilled' ? latestResult.value : null,
					releases,
				),
				resolveChannel(
					recommendedResult.status === 'fulfilled' ? recommendedResult.value : null,
					releases,
				),
				hasPrerelease
					? resolveChannel(
							prereleaseResult.status === 'fulfilled' ? prereleaseResult.value : null,
							releases,
						)
					: Promise.resolve(null),
			]);

			status.dataset.state = 'ready';
			status.hidden = true;
			if (mode === 'versions') {
				renderVersionsView(app, root, releases, copy, locale, status);
			} else {
				renderDownloadView(root, recommended, latest, prerelease, copy, locale);
			}
		} catch (error) {
			console.error(error);
			status.dataset.state = 'error';
			status.textContent = copy.loadError;
			retry.hidden = false;
		} finally {
			loading = false;
		}
	};

	retry.addEventListener('click', load);
	await load();
}

document.addEventListener('click', async (event) => {
	const target = event.target;
	if (!(target instanceof HTMLElement)) return;
	const button = target.closest<HTMLButtonElement>('[data-copy]');
	if (!button) return;
	const locale: Locale = document.documentElement.lang === 'en' ? 'en' : 'zh-CN';
	const copy = downloadCopy[locale];
	const text = button.dataset.copy;
	if (!text) return;
	const copied = await copyText(text);
	button.textContent = copied ? copy.copied : copy.copyFailed;
	window.setTimeout(() => {
		button.textContent = copy.copy;
	}, 1600);
});
