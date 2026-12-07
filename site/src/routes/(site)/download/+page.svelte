<!--
	The download page, for search results and links to /download. Its button, like every download
	button on the site, links straight to the disk image on the latest GitHub release. It says what
	the app is in the words people search with (Bible app, Mac, MacBook, iMac), and only what the
	repository shows of the release it links to. scripts/release-macos.sh builds one universal app for
	macOS 11 and later, README.md lists the built-in translations and most of the features, and
	reading plans are Study › Reading Plans (crates/app/src/pages/plans.rs).
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Actions from '#lib/Actions.svelte';
	import Doc from '#lib/Doc.svelte';
	import DownloadCount from '#lib/DownloadCount.svelte';
	import { ARCH, MIN_MACOS, NAME, REPO_URL, SITE_NAME, VERSION } from '#lib/config.js';
	import { translationPath } from '#lib/read/books.js';
	import { TRANSLATIONS } from '#lib/read/seo/browse.js';
	import Meta from '#lib/read/seo/Meta.svelte';
	import { MAC_APP } from '#lib/read/seo/website.js';

	const path = '/download';
	const title = `Bible App for Mac and MacBook – Free Download | ${SITE_NAME}`;
	const description = `Download ${NAME}, a free Bible app for MacBook, iMac and any Mac with macOS ${MIN_MACOS} or later. The KJV, WEB, BSB and more are built in and work offline.`;
	/** ", " between the translations' links, and " and " before the last. */
	const between = (i: number) => (i === 0 ? '' : i === TRANSLATIONS.length - 1 ? ' and ' : ', ');
	const crumbs = [
		{ name: 'Home', path: '/' },
		{ name: 'Download', path }
	];
</script>

<Meta {title} {description} {path} {crumbs} mainEntity={MAC_APP} type="website" />

<!--
	hooks.server.ts sets up the reader's pages on the server, so links to them need a full page load.
-->
<Doc heading="Download {NAME} for Mac" meta="Free · Version {VERSION}">
	<!-- The app's description in the JSON-LD, as the homepage's intro starts. -->
	<p class="lede">{MAC_APP.description}</p>

	<div class="get">
		<Actions />
		<p class="requires">For {ARCH} Macs with macOS {MIN_MACOS} or later<DownloadCount repo={REPO_URL} /></p>
	</div>

	<h2>A Bible app for your MacBook or iMac</h2>
	<p>
		{NAME} runs on {ARCH} Macs with macOS {MIN_MACOS} or later, whether that's a
		MacBook Air, MacBook Pro, iMac or Mac mini. It's one universal app, so the same download works
		on all of them.
	</p>
	<p>
		These translations come built in, so you can read them offline: the
		{#each TRANSLATIONS as t, i (t.id)}{between(i)}<a href={translationPath(t.id)} data-sveltekit-reload
				>{t.name} ({t.abbrev})</a
			>{/each}.
	</p>
	<p>
		Press ⌘K to jump to a passage, and search every verse as you type. You can highlight verses, write
		notes, follow a reading plan and read translations side by side. See its
		<a href="{resolve('/(site)')}#features">features</a> and
		<a href="{resolve('/(site)')}#shortcuts">keyboard shortcuts</a> on the homepage.
	</p>

	<h2>Install</h2>
	<ol>
		<li>Open the disk image once it has downloaded.</li>
		<li>Drag {NAME} into the Applications folder beside it.</li>
		<li>Open {NAME} from your Applications folder.</li>
	</ol>

	<h2>Updates</h2>
	<p>
		{NAME} looks for a new version once a day and asks before it updates. To look now, choose
		<strong>{NAME} › Check for Updates…</strong>. The <a href="{REPO_URL}/releases">release notes</a> on
		GitHub list the changes in each version.
	</p>

	<h2>Not on a Mac?</h2>
	<p>
		<a href={resolve('/read')} data-sveltekit-reload>Read on the web</a>. The reader runs in your
		browser, on phones and tablets too.
	</p>
</Doc>

<style>
	.get {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 14px;
		margin: 28px 0 8px;
	}

	.get :global(.actions) {
		justify-content: flex-start;
	}

	.get .requires {
		margin: 0;
		font-size: 13px;
		line-height: 20px;
	}
</style>
