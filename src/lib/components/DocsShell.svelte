<script lang="ts" module>
	export type TocLink = {
		// A path with an anchor, or an anchor on the current page.
		href: string;
		title: string;
		children?: TocLink[];
	};

	// A group with a title and href is a page of its own: its title links to
	// it, and its contents start collapsed unless it is the current page. A
	// group without them is the contents of the page being shown.
	export type TocGroup = {
		title?: string;
		href?: string;
		sections: TocLink[];
	};
</script>

<script lang="ts">
	import type { Snippet } from "svelte";
	import { page } from "$app/state";

	type Props = {
		title: string;
		groups: TocGroup[];
		children: Snippet;
	};

	let { title, groups, children }: Props = $props();
</script>

{#snippet sectionList(sections: TocLink[])}
	<ul class="toc">
		{#each sections as section (section.href)}
			<li>
				<a href={section.href}>{section.title}</a>
				{#if section.children && section.children.length > 0}
					<ul class="toc-sub">
						{#each section.children as child (child.href)}
							<li><a href={child.href}>{child.title}</a></li>
						{/each}
					</ul>
				{/if}
			</li>
		{/each}
	</ul>
{/snippet}

<div class="docs">
	<aside class="sidebar" aria-label="Contents">
		<p class="sidebar-title">{title}</p>
		<nav>
			{#each groups as group (group.href ?? "")}
				{#if group.title && group.href}
					{@const isCurrent = page.url.pathname === group.href}
					<details class="group" open={isCurrent}>
						<summary>
							<a href={group.href} aria-current={isCurrent ? "page" : undefined}>
								{group.title}
							</a>
						</summary>
						{@render sectionList(group.sections)}
					</details>
				{:else}
					{@render sectionList(group.sections)}
				{/if}
			{/each}
		</nav>
	</aside>

	<article class="content">
		{@render children()}
	</article>
</div>

<style>
	.docs {
		display: grid;
		grid-template-columns: 272px minmax(0, 1fr);
		gap: var(--space-lg);
		max-width: 1560px;
		margin: 0 auto;
		padding: var(--space-xl) var(--space-lg) calc(var(--space-xl) * 2);
		align-items: start;
	}

	.sidebar {
		position: sticky;
		/* Site header is sticky at top:0 (~57px tall); offset to clear it. */
		top: 80px;
		/* The list is longer than the window; it scrolls on its own. */
		max-height: calc(100vh - 96px);
		overflow-y: auto;
		font-size: var(--fs-sm);
		/* The same surface as the content's section cards. */
		padding: var(--space-sm);
		background: var(--bg);
		border: 1px solid var(--border);
		border-radius: var(--card-radius);
	}

	.group + .group {
		margin-top: 8px;
	}

	.group summary {
		padding: 6px 8px;
		cursor: pointer;
	}

	.group summary a {
		font-weight: 600;
		color: var(--fg);
		text-decoration: none;
	}

	.group summary a[aria-current="page"] {
		color: var(--accent);
	}

	.group .toc {
		margin: 4px 0 12px 8px;
	}

	.sidebar-title {
		font-family: var(--font-sans);
		font-size: var(--fs-xs);
		font-weight: 600;
		text-transform: uppercase;
		color: var(--fg-muted);
		margin-bottom: 12px;
	}

	.toc,
	.toc-sub {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.toc > li + li {
		margin-top: 4px;
	}

	.toc-sub {
		margin: 4px 0 8px 12px;
		border-left: 1px solid var(--border);
	}

	.toc-sub li + li {
		margin-top: 2px;
	}

	.toc a {
		display: block;
		padding: 4px 8px;
		color: var(--fg-muted);
		text-decoration: none;
		transition: color 120ms ease;
	}

	.toc-sub a {
		padding-left: 12px;
		font-size: var(--fs-xs);
	}

	.toc a:hover {
		color: var(--fg);
	}

	.content {
		min-width: 0;
	}

	.content :global(h1) {
		margin-bottom: var(--space-sm);
	}

	/* Each section is a card on a plain surface, so where one topic ends and
	 * the next begins is visible at a glance. */
	.content :global(section) {
		margin-top: var(--space-lg);
		/* Less at the bottom: the last block inside brings its own margin. */
		padding: var(--space-lg) var(--space-lg) var(--space-sm);
		background: var(--bg);
		border: 1px solid var(--border);
		border-radius: var(--card-radius);
	}

	.content :global(h2) {
		font-size: var(--fs-xl);
		padding-bottom: var(--space-sm);
		margin-bottom: var(--space-md);
		border-bottom: 1px solid var(--border);
		scroll-margin-top: 96px;
	}

	/* Entries within a section: a rule above and an accent dot before the
	 * title set each one apart without another level of boxes. */
	.content :global(h3) {
		display: flex;
		align-items: center;
		gap: 10px;
		font-size: var(--fs-md);
		font-weight: 600;
		margin-top: var(--space-lg);
		padding-top: var(--space-md);
		margin-bottom: var(--space-sm);
		border-top: 1px solid var(--border);
		scroll-margin-top: 72px;
	}

	.content :global(h3::before) {
		content: "";
		flex: none;
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--accent);
	}

	/* An entry that opens its section sits under the section's own rule. */
	.content :global(h2 + h3) {
		margin-top: 0;
		padding-top: 0;
		border-top: 0;
	}

	/* What a document says about itself as a whole, above every page of it. */
	.content :global(.doc-note) {
		margin-bottom: var(--space-md);
		padding: var(--space-sm) var(--space-sm) 0;
		background: var(--bg-elevated);
		border: 1px solid var(--border);
		border-left: 3px solid var(--accent);
		border-radius: var(--ui-border-radius);
		font-size: var(--fs-sm);
		overflow: hidden;
	}

	.content :global(p) {
		margin-bottom: var(--space-sm);
		color: var(--fg);
		max-width: 70ch;
	}

	.content :global(p + p) {
		margin-top: 0;
	}

	.content :global(a) {
		color: var(--accent);
		text-decoration: underline;
		text-underline-offset: 2px;
		text-decoration-thickness: 1px;
	}

	.content :global(code) {
		font-family: var(--font-mono);
		padding: 1px 5px;
		background: var(--bg-elevated);
		border: 1px solid var(--border);
		border-radius: var(--ui-border-radius);
	}

	.content :global(pre) {
		background: var(--bg-elevated);
		border: 1px solid var(--border);
		border-radius: var(--ui-border-radius);
		padding: var(--space-sm);
		overflow: auto;
		margin: var(--space-sm) 0;
	}

	/* Matches codeBlock.svelte, so grammar rules look like Ruka code. */
	.content :global(pre code) {
		background: transparent;
		border: 0;
		padding: 0;
		font-size: var(--fs-base);
		font-weight: 550;
		line-height: 1.4;
	}

	.content :global(h4) {
		font-size: var(--fs-sm);
		font-weight: 600;
		margin-top: var(--space-md);
		margin-bottom: var(--space-xs);
	}

	.content :global(ul) {
		margin: 0 0 var(--space-sm) var(--space-md);
		color: var(--fg);
		max-width: 70ch;
	}

	.content :global(li + li) {
		margin-top: 4px;
	}

	.content :global(table) {
		border-collapse: collapse;
		width: 100%;
		margin: var(--space-sm) 0;
		font-size: var(--fs-sm);
	}

	.content :global(th),
	.content :global(td) {
		text-align: left;
		padding: 8px 12px;
		border-bottom: 1px solid var(--border);
		vertical-align: top;
	}

	.content :global(th) {
		font-weight: 600;
		color: var(--fg-muted);
		font-size: var(--fs-xs);
		text-transform: uppercase;
	}

	.content :global(tbody tr:last-child td) {
		border-bottom: 0;
	}

	.content :global(.pager) {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		margin-top: var(--space-xl);
		padding-top: var(--space-md);
		border-top: 1px solid var(--border);
	}

	.content :global(.pager a) {
		display: flex;
		flex-direction: column;
		gap: 2px;
		text-decoration: none;
	}

	.content :global(.pager a.next) {
		text-align: right;
	}

	.content :global(.pager a span) {
		font-size: var(--fs-xs);
		color: var(--fg-muted);
	}

	@media (max-width: 880px) {
		.docs {
			grid-template-columns: 1fr;
			padding: 32px 16px 64px;
			gap: 24px;
		}

		.sidebar {
			position: static;
			max-height: none;
		}

		.content :global(section) {
			padding: 20px 16px 8px;
		}
	}
</style>
