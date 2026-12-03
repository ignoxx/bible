<!--
	The homepage's links into the web reader: each built-in translation's page, a dozen books' pages
	and the topics. read/seo/browse.ts says which books and why. They're plain links in the page's
	HTML, so search engines follow them.
-->
<script lang="ts">
	import { reveal } from './motion.svelte.js';
	import { BOOKS, translationPath } from './read/books.js';
	import { BOOKS_IN, bookLinks, topicsLink, translationLinks } from './read/seo/browse.js';
</script>

<!-- hooks.server.ts sets up reader pages on the server, so links to them need a full page load. -->
<section id="read-online" class="section" aria-labelledby="read-online-title" data-sveltekit-reload>
	<div class="intro" {@attach reveal}>
		<h2 id="read-online-title">Read online</h2>
		<p>
			Read free in your browser. Pick a translation, start with a book, or find
			<a href={topicsLink.href}>{topicsLink.name}</a>.
		</p>
	</div>
	<div class="lists" {@attach reveal}>
		<div>
			<h3>Translations</h3>
			<ul>
				{#each translationLinks as link (link.href)}
					<li><a href={link.href}>{link.name}</a></li>
				{/each}
			</ul>
		</div>
		<div>
			<h3>Books in the {BOOKS_IN.abbrev}</h3>
			<ul class="books">
				{#each bookLinks as link (link.href)}
					<li><a href={link.href}>{link.name}</a></li>
				{/each}
				<li><a href={translationPath(BOOKS_IN.id)}>All {BOOKS.length} books</a></li>
			</ul>
		</div>
	</div>
</section>

<style>
	/* Matches the homepage's .section and its Shortcuts layout in routes/(site)/+page.svelte. */
	.section {
		display: grid;
		grid-template-columns: 300px minmax(0, 1fr);
		gap: 40px;
		max-width: 1080px;
		margin: 0 auto;
		padding: 56px 24px;
		border-top: 1px solid var(--line);
	}

	h2 {
		margin: 0 0 10px;
		font: 600 22px/28px var(--display);
		letter-spacing: -0.02em;
	}

	.intro p {
		max-width: 260px;
		margin: 0;
		color: var(--muted);
		font-size: 14px;
		line-height: 22px;
	}

	.intro a {
		color: var(--link);
	}

	.lists {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		gap: 32px;
	}

	h3 {
		margin: 4px 0 8px;
		font: 600 14px/20px var(--sans);
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.books {
		columns: 2;
		column-gap: 32px;
	}

	li {
		padding: 5px 0;
		font-size: 14px;
		line-height: 18px;
		break-inside: avoid;
	}

	li a {
		color: var(--muted);
		text-decoration: none;
		transition: color 0.15s;
	}

	li a:hover {
		color: var(--fg);
	}

	@media (max-width: 860px) {
		.section {
			grid-template-columns: minmax(0, 1fr);
			gap: 28px;
		}

		.intro p {
			max-width: none;
		}
	}

	@media (max-width: 640px) {
		.section {
			padding-inline: 16px;
		}

		.lists {
			grid-template-columns: minmax(0, 1fr);
			gap: 24px;
		}
	}
</style>
