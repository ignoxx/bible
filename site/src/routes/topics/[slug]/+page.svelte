<!--
	A topic's page (+page.ts): a summary of its list, Marketing's introduction, then the verses by
	testament in the Bible's order, each in the KJV and the BSB and linked to its own page and its
	chapter, and the related topics.
-->
<script lang="ts">
	import Capsules from '#lib/read/seo/Capsules.svelte';
	import Frame from '#lib/read/seo/Frame.svelte';
	import Meta from '#lib/read/seo/Meta.svelte';
	import Runs from '#lib/read/seo/Runs.svelte';
	import { TOPICS_PATH } from '#lib/topics/index.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Meta {...data.meta} />

<Frame crumbs={data.meta.crumbs} reader={{ href: '/read', label: 'Open the reader' }} notice={data.notice}>
	<header class="head">
		<h1>{data.heading}</h1>
		<p class="meta">{data.summary}</p>
	</header>
	<p class="intro">{data.intro}</p>

	{#each data.sections as s (s.id)}
		<section class="testament" aria-labelledby={s.id}>
			<h2 id={s.id}>{s.name} <span class="count">{s.count} {s.count === 1 ? 'verse' : 'verses'}</span></h2>
			<ol class="verses">
				{#each s.passages as p (p.ref)}
					<li>
						<h3><a href={p.href}>{p.ref}</a></h3>
						<dl>
							{#each p.texts as t (t.id)}
								<div>
									<dt><a href={t.href} aria-label={t.label}>{t.abbrev}</a></dt>
									<dd>
										{#each t.verses as v, i (v.number)}{#if t.verses.length > 1}{#if i}{' '}{/if}<sup class="n"
													><a href={v.href} aria-label={v.label}>{v.number}</a></sup
												>{/if}<Runs runs={v.runs} />{/each}
									</dd>
								</div>
							{/each}
						</dl>
					</li>
				{/each}
			</ol>
		</section>
	{/each}

	<section class="related" aria-labelledby="related">
		<h2 id="related">Related topics</h2>
		<Capsules links={data.related} />
		<a class="all" href={TOPICS_PATH}>All topics</a>
	</section>
</Frame>

<style>
	.head {
		margin-bottom: 24px;
	}

	h1 {
		font: var(--type-display);
		letter-spacing: var(--type-display-tracking);
		font-variation-settings: 'opsz' 48;
	}

	.meta {
		margin-top: 12px;
		color: var(--ink-2);
		font: var(--type-ui);
	}

	.intro {
		margin-bottom: 32px;
		font-family: var(--font-reading);
		font-size: 19px;
		line-height: 1.6;
		font-variation-settings: 'opsz' 18;
	}

	.testament + .testament {
		margin-top: 24px;
	}

	.testament h2 {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		padding-bottom: 12px;
		font: var(--type-heading);
		letter-spacing: var(--type-heading-tracking);
	}

	.testament .count {
		color: var(--ink-3);
		font: var(--type-small);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.verses > li {
		padding: 20px 0;
		border-top: 1px solid var(--separator);
	}

	.verses h3 {
		margin-bottom: 8px;
		font: var(--type-ui-strong);
	}

	.verses h3 a {
		color: var(--accent);
	}

	dl > div {
		display: grid;
		grid-template-columns: 3.5em 1fr;
		gap: 12px;
		align-items: baseline;
	}

	dl > div + div {
		margin-top: 8px;
	}

	dt a {
		color: var(--ink-3);
		font: var(--type-small);
		font-weight: 600;
	}

	dt a:hover {
		color: var(--accent);
	}

	dd {
		margin: 0;
		font: var(--type-snippet);
		font-size: 18px;
		line-height: 30px;
	}

	/* A passage's verse numbers, as a verse's page sets them. */
	.n {
		margin-right: 3px;
		font: 600 0.5em/1 var(--font-ui);
		vertical-align: super;
	}

	.n a {
		color: var(--verse);
	}

	.n a:hover {
		color: var(--accent);
	}

	.related {
		margin-top: 16px;
		padding-top: 32px;
		border-top: 1px solid var(--separator);
	}

	.related h2 {
		margin-bottom: 16px;
		color: var(--ink-3);
		font: var(--type-label);
		letter-spacing: var(--type-label-tracking);
		text-transform: uppercase;
	}

	.all {
		display: inline-block;
		margin-top: 20px;
		color: var(--accent);
		font: var(--type-ui-strong);
	}

	@media (max-width: 700px) {
		h1 {
			font-size: 36px;
			line-height: 44px;
		}

		.intro {
			font-size: 17px;
		}

		dd {
			font-size: 17px;
			line-height: 28px;
		}
	}
</style>
