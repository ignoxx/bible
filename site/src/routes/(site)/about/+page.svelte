<!--
	Who makes the site and the app, what's here, where the translations come from and where the code
	is. Keep it to what the repository shows: LICENSE, LICENSES/README.md and TRANSLATIONS.md.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Doc from '#lib/Doc.svelte';
	import { ARCH, MIN_MACOS, NAME, REPO_URL, SITE_NAME } from '#lib/config.js';
	import { translationPath } from '#lib/read/books.js';
	import { TRANSLATIONS } from '#lib/read/seo/browse.js';
	import Meta from '#lib/read/seo/Meta.svelte';
	import { TOPICS_PATH } from '#lib/topics/index.js';

	const path = '/about';
	const title = `About | ${SITE_NAME}`;
	const description = `Who makes ${SITE_NAME} and the ${NAME} app for Mac, where its public-domain translations come from, and where to find its open-source code.`;
	const crumbs = [
		{ name: 'Home', path: '/' },
		{ name: 'About', path }
	];

	/** Each built-in translation's edition and standing, as LICENSES/README.md gives them. */
	const editions: Record<(typeof TRANSLATIONS)[number]['id'], string> = {
		kjv: "the 1769 Oxford standard text, under the Crown's letters patent in the United Kingdom.",
		web: 'the 2020 stable text, dedicated to the public domain by its translators. "World English Bible" is a trademark of eBible.org.',
		bsb: 'dedicated to the public domain on April 30, 2023.',
		asv: 'published in 1901.',
		ylt: "Robert Young's translation in its 1898 edition.",
		dby: "J. N. Darby's translation in its 1890 edition.",
		wbs: "Noah Webster's 1833 revision of the KJV.",
		rv1909: 'the Reina-Valera translation into Spanish, in its 1909 edition.',
		bes: 'a translation into Spanish by Irma Flores (AudioBiblia.org), in its 2026 edition.'
	};
</script>

<Meta {title} {description} {path} {crumbs} type="website" />

<!--
	hooks.server.ts sets up the reader's, the topics' and the Ark's pages on the server, so links to
	them need a full page load.
-->
<Doc heading="About {SITE_NAME}" meta="{NAME} for Mac, and a free Bible reader on the web">
	<p class="lede">
		{SITE_NAME} is the website of {NAME}, a native Bible reader for the Mac, written in Rust. Its web
		reader runs the app's reader in your browser, for free.
	</p>

	<h2>Who makes it</h2>
	<p>
		<a href="https://rasmic.xyz">Micky</a>, <a href="https://github.com/michaelshimeles">michaelshimeles</a>
		on GitHub, makes {NAME} and this site. Other people have contributed code to it
		<a href="{REPO_URL}/graphs/contributors">on GitHub</a>.
	</p>

	<h2>What's here</h2>
	<ul>
		<li>
			<a href={resolve('/(site)/download')}>{NAME} for Mac</a> is free, for {ARCH} Macs with macOS
			{MIN_MACOS} or later. Its translations are built in and work offline.
		</li>
		<li>
			<a href={resolve('/read')} data-sveltekit-reload>The web reader</a> is free and needs no account.
			It keeps your highlights, notes and bookmarks in your browser.
		</li>
		<li>
			Pages of <a href={TOPICS_PATH} data-sveltekit-reload>Bible verses by topic</a>, and a 3D model of the
			<a href={resolve('/ark-of-the-covenant')} data-sveltekit-reload>Ark of the Covenant</a>.
		</li>
	</ul>

	<h2>Translations</h2>
	<p>
		These translations are built in. All of them are in the public domain, except the KJV in the
		United Kingdom:
	</p>
	<ul>
		{#each TRANSLATIONS as t (t.id)}
			<li>
				<a href={translationPath(t.id)} data-sveltekit-reload>{t.name} ({t.abbrev})</a>, {editions[t.id]}
			</li>
		{/each}
	</ul>
	<p>
		Each comes from its edition on eBible.org. The build leaves out footnotes, cross-references,
		Strong's numbers and introductions, and keeps the verse text as it is. The
		<a href="{REPO_URL}/blob/main/LICENSES/README.md">licence notes</a> in the repository name each
		source.
	</p>
	<p>
		The web reader can also show the New Living Translation (NLT), which is under copyright and so
		isn't built in. When you choose it, the site asks Tyndale's NLT API for the chapter you're
		reading and shows Tyndale's credit line under it. The reader doesn't store it. The Mac app can
		add the NLT and the NET Bible free and the ESV with a free key, or import a translation file you
		own.
	</p>

	<h2>Open source</h2>
	<p>
		The code for {NAME} and this site is <a href={REPO_URL}>on GitHub</a> under the
		<a href="{REPO_URL}/blob/main/LICENSE">MIT licence</a>. The Ark of the Covenant's specs and 3D
		models are licensed <a href="{REPO_URL}/blob/main/objects/LICENSE">CC BY 4.0</a>.
	</p>

	<h2>Privacy and support</h2>
	<p>
		The <a href={resolve('/(site)/privacy')}>privacy policy</a> says what the apps and this site
		collect. For help, or to report a problem, see <a href={resolve('/(site)/support')}>support</a>.
	</p>
</Doc>
