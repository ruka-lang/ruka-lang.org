<script lang="ts">
	import {
		rosePine,
		rosePineDawn,
		themeToCssVars,
		type Theme
	} from "$lib/highlight/themes";

	type Props = {
		// Highlighted HTML, made at build time by scripts/generate-docs.ts.
		html: string;
		// Pin a specific palette; otherwise follow the site theme.
		theme?: Theme;
	};

	let { html, theme }: Props = $props();

	// Follow the html[data-theme] attribute. Server render
	// uses dark; the inline script in app.html sets data-theme before paint, so
	// the first observation in $effect catches the real value.
	let siteTheme = $state<"light" | "dark">("dark");

	$effect(() => {
		const html = document.documentElement;
		const read = () => {
			siteTheme = html.getAttribute("data-theme") === "light" ? "light" : "dark";
		};
		read();

		const observer = new MutationObserver(read);
		observer.observe(html, { attributes: true, attributeFilter: ["data-theme"] });
		return () => observer.disconnect();
	});

	const activeTheme = $derived(
		theme ?? (siteTheme === "light" ? rosePineDawn : rosePine)
	);
	const rootStyle = $derived(themeToCssVars(activeTheme));
</script>

<pre class="ruka-code" style={rootStyle}><code>{@html html}</code></pre>

<style>
	.ruka-code {
		/* Match DocsShell's <pre> shell so the block sits naturally next to
		 * unhighlighted prose snippets. */
		background: var(--bg-elevated);
		border: 1px solid var(--border);
		border-radius: var(--ui-border-radius);
		padding: var(--space-sm);
		overflow: auto;
		margin: var(--space-sm) 0;
	}
	.ruka-code code {
		display: block;
		font-family: var(--font-mono);
		font-size: var(--fs-base);
		font-weight: 550;
		line-height: 1.4;
		white-space: pre;
		tab-size: 4;
		-moz-tab-size: 4;
		color: var(--ruka-hl-text, inherit);
		background: transparent;
		border: 0;
		padding: 0;
	}
	.ruka-code :global(.ruka-hl-keyword) {
		color: var(--ruka-hl-keyword);
	}
	.ruka-code :global(.ruka-hl-string) {
		color: var(--ruka-hl-string);
	}
	.ruka-code :global(.ruka-hl-escape) {
		color: var(--ruka-hl-escape);
	}
	.ruka-code :global(.ruka-hl-number) {
		color: var(--ruka-hl-number);
	}
	.ruka-code :global(.ruka-hl-comment) {
		color: var(--ruka-hl-comment);
	}
	.ruka-code :global(.ruka-hl-type) {
		color: var(--ruka-hl-type);
	}
	.ruka-code :global(.ruka-hl-function) {
		color: var(--ruka-hl-function);
	}
	.ruka-code :global(.ruka-hl-builtin) {
		color: var(--ruka-hl-builtin);
	}
	.ruka-code :global(.ruka-hl-property) {
		color: var(--ruka-hl-property);
	}
	.ruka-code :global(.ruka-hl-label) {
		color: var(--ruka-hl-label);
	}
	.ruka-code :global(.ruka-hl-operator) {
		color: var(--ruka-hl-operator);
	}
	.ruka-code :global(.ruka-hl-punctuation) {
		color: var(--ruka-hl-punctuation);
	}
	/* Code that is wrong on purpose, marked in the source with `// error:`. */
	.ruka-code :global(.ruka-hl-error) {
		text-decoration: underline wavy var(--ruka-hl-keyword);
		text-decoration-skip-ink: none;
		text-underline-offset: 4px;
	}
</style>
