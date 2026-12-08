/**
 * The links into the reader's pages from the homepage and /read, and the /about page, as the
 * server renders them: what a search engine reads before any script runs.
 */
import { createRawSnippet, type Component } from 'svelte';
import { render } from 'svelte/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { load } from '../../../routes/read/+layout.server';
import ReadLayout from '../../../routes/read/+layout.svelte';
import Home from '../../../routes/(site)/+page.svelte';
import Download from '../../../routes/(site)/download/+page.svelte';
import Privacy from '../../../routes/(site)/privacy/+page.svelte';
import Support from '../../../routes/(site)/support/+page.svelte';
import { REPO_URL, SITE_URL } from '../../config';
import Footer from '../../Footer.svelte';
import { translationPath } from '../books';
import { core } from '../core';
import Frame from './Frame.svelte';
import { sitemaps } from './sitemap';

const hrefs = (html: string) => new Set([...html.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)].map((m) => m[1]));
const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const nothing = createRawSnippet(() => ({ render: () => '<span></span>' }));

/** The KJV's pages for a dozen books. browse.ts says why these. */
const BOOK_PAGES = [
	'genesis',
	'psalms',
	'proverbs',
	'isaiah',
	'matthew',
	'john',
	'romans',
	'ephesians',
	'philippians',
	'hebrews',
	'james',
	'1-john'
].map((slug) => `/read/kjv/${slug}`);

let translationPages: string[];

beforeAll(async () => {
	translationPages = (await core()).bundled.map(translationPath);
	expect(translationPages).toHaveLength(9);
});

function expectBrowseLinks(links: Set<string>) {
	expect(links).toContain('/topics');
	for (const path of translationPages) expect(links).toContain(path);
	for (const path of BOOK_PAGES) expect(links).toContain(path);
}

describe('links into the reader', () => {
	it('the homepage links to the topics, every translation and a dozen books', () => {
		expectBrowseLinks(hrefs(render(Home).body));
	});

	it('/read links to them too', { timeout: 60_000 }, async () => {
		const data = await load({ params: {} } as unknown as Parameters<typeof load>[0]);
		expectBrowseLinks(hrefs(render(ReadLayout, { props: { data, children: nothing } as never }).body));
	});
});

describe('/about', () => {
	it('is linked from the site footer and the reader pages’ footer', () => {
		expect(hrefs(render(Footer).body)).toContain('/about');
		const frame = render(Frame, {
			props: { crumbs: [{ name: 'Home', path: '/' }], reader: { href: '/read', label: 'Read' }, children: nothing }
		});
		expect(hrefs(frame.body)).toContain('/about');
	});

	it('is in the sitemap of pages', { timeout: 60_000 }, async () => {
		const pages = (await sitemaps()).find((s) => s.file === 'pages.xml')!;
		expect(pages.paths).toContain('/about');
		expect(new Set(pages.paths).size).toBe(pages.paths.length);
	});

	it('says who makes the site, which translations it has and where the code is', async () => {
		const { default: About } = await import('../../../routes/(site)/about/+page.svelte');
		const page = render(About);
		const links = hrefs(page.body);
		const words = text(page.body);
		expect(page.body).toMatch(/<h1[^>]*>About Simply My Bible<\/h1>/);
		expect(page.head).toContain(`<link rel="canonical" href="${SITE_URL}/about"`);
		expect(words).toContain('Micky');
		const c = await core();
		for (const info of await Promise.all(c.bundled.map((id) => c.load(id)))) {
			expect(links).toContain(translationPath(info.id));
			expect(words).toContain(info.name);
		}
		expect(words).toContain('public domain');
		for (const path of [REPO_URL, '/support', '/privacy', '/read', '/download', '/topics']) expect(links).toContain(path);
	});

	it('has its own title, description and h1', async () => {
		const { default: About } = await import('../../../routes/(site)/about/+page.svelte');
		const pick = (html: string) => ({
			title: html.match(/<title>([^<]*)<\/title>/)?.[1],
			description: html.match(/<meta name="description" content="([^"]*)"/)?.[1],
			h1: html.match(/<h1[^>]*>([^<]*)<\/h1>/)?.[1]
		});
		const page = render(About);
		const about = pick(page.head + page.body);
		expect(about.title).toBe('About | Simply My Bible');
		expect(about.description!.length).toBeLessThanOrEqual(160);
		const others: Component[] = [Home, Privacy, Support, Download];
		for (const other of others.map((p) => pick(render(p).head + render(p).body))) {
			expect(other.title).not.toBe(about.title);
			expect(other.description).not.toBe(about.description);
			expect(other.h1).not.toBe(about.h1);
		}
	});
});
