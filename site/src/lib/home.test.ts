// @vitest-environment happy-dom
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Home from '../routes/(site)/+page.svelte';
import { DOWNLOAD_URL, MIN_MACOS, NAME, REPO_URL, SITE_NAME, SITE_URL, VERSION } from './config.js';
import { jsonLd } from './read/seo/meta.js';
import { WEBSITE } from './read/seo/website.js';

let shown: ReturnType<typeof mount> | undefined;

beforeEach(() => {
	// DownloadCount asks GitHub for the count; the test has no network.
	vi.stubGlobal('fetch', vi.fn(async () => new Response('[]', { status: 503 })));
	shown = mount(Home, { target: document.body });
	flushSync();
});

afterEach(() => {
	if (shown) unmount(shown);
	shown = undefined;
	document.head.innerHTML = '';
	document.body.innerHTML = '';
	vi.unstubAllGlobals();
});

const norm = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();
const meta = (key: string) =>
	document.head.querySelector(`meta[name="${key}"], meta[property="${key}"]`)?.getAttribute('content');
/** The text a person reads: the page's body without the JSON-LD and other scripts. */
function visibleText() {
	const body = document.body.cloneNode(true) as HTMLElement;
	body.querySelectorAll('script, style').forEach((e) => e.remove());
	return norm(body.textContent);
}
function graph(): Record<string, unknown>[] {
	const scripts = document.head.querySelectorAll('script[type="application/ld+json"]');
	expect(scripts).toHaveLength(1);
	return JSON.parse(scripts[0].textContent ?? '')['@graph'];
}
const node = (type: string) => graph().find((n) => n['@type'] === type) as Record<string, any>;

describe('the homepage', () => {
	it("names the site at the start of its title and its h1, and says it's a Bible app for the Mac", () => {
		const title = document.title;
		expect(title.startsWith(`${SITE_NAME} – `)).toBe(true);
		expect(title).toContain('Bible App for Mac');
		const h1 = document.querySelectorAll('h1');
		expect(h1).toHaveLength(1);
		expect(norm(h1[0].textContent).startsWith(`${SITE_NAME}. `)).toBe(true);
		expect(norm(h1[0].textContent)).toContain('Mac');
		expect(meta('og:title')).toBe(title);
		expect(meta('twitter:title')).toBe(title);
	});

	it('shows its description word for word as the intro under the h1', () => {
		const description = meta('description');
		expect(description).toContain('Bible app for the Mac');
		expect(norm(document.querySelector('.hero .lede')?.textContent)).toBe(description);
		expect(meta('og:description')).toBe(description);
		expect(meta('twitter:description')).toBe(description);
		expect(description!.length).toBeLessThanOrEqual(155);
	});

	it('is its own canonical page', () => {
		expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`${SITE_URL}/`);
		expect(meta('og:url')).toBe(`${SITE_URL}/`);
	});

	it("puts the reader pages' WebSite in its JSON-LD, and the page and the app in it", () => {
		expect(graph()[0]).toEqual(WEBSITE);
		expect(WEBSITE.name).toBe(SITE_NAME);
		const page = node('WebPage');
		expect(page).toMatchObject({
			'@id': `${SITE_URL}/`,
			url: `${SITE_URL}/`,
			name: document.title,
			description: meta('description'),
			isPartOf: { '@id': WEBSITE['@id'] },
			mainEntity: { '@id': node('SoftwareApplication')['@id'] }
		});
	});

	it("says only what the page shows about the Mac app, and nothing it can't back up", () => {
		const app = node('SoftwareApplication');
		const text = visibleText();
		// The app's name is the nav's and the footer's.
		const brands = [...document.querySelectorAll('.brand')].map((b) => norm(b.textContent));
		expect(brands).toContain(app.name);
		expect(app.name).toBe(NAME);
		expect(text).toContain(app.description);
		expect(app.operatingSystem).toBe(`macOS ${MIN_MACOS} or later`);
		expect(text).toContain(app.operatingSystem);
		expect(app.softwareVersion).toBe(VERSION);
		expect(text).toContain(`Version ${app.softwareVersion}`);
		expect(app.offers).toEqual({ '@type': 'Offer', price: '0', priceCurrency: 'USD' });
		expect(text).toMatch(/\bFree\b/);
		const links = [...document.querySelectorAll('a')].map((a) => a.getAttribute('href'));
		expect(app.downloadUrl).toBe(DOWNLOAD_URL);
		expect(links).toContain(app.downloadUrl);
		expect(app.sameAs).toBe(REPO_URL);
		expect(links).toContain(app.sameAs);
		expect(app).not.toHaveProperty('aggregateRating');
		expect(app).not.toHaveProperty('review');
	});
});

describe("a reader page's JSON-LD", () => {
	it('names the same WebSite as the homepage', () => {
		const html = jsonLd({ title: 't', description: 'd', path: '/read', crumbs: [{ name: 'Home', path: '/' }] });
		const data = JSON.parse(html.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, ''));
		expect(data['@graph'][0]).toEqual({
			'@type': 'WebSite',
			'@id': `${SITE_URL}/#website`,
			url: `${SITE_URL}/`,
			name: SITE_NAME,
			inLanguage: 'en'
		});
		expect(data['@graph'][1].isPartOf).toEqual({ '@id': `${SITE_URL}/#website` });
	});
});
