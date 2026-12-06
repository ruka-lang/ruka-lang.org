<script lang="ts">
	import { untrack } from "svelte";
	import { Select } from "$lib/components/ui";
	import CodeBlock from "$lib/components/ui/codeBlock.svelte";
	import type { Example } from "$lib/home.generated";

	type Props = {
		examples: Example[];
		// Shown on the same row as the example picker.
		description: string;
	};

	let { examples, description }: Props = $props();

	// Only the initial prop value matters here; later changes come from the select.
	let selectedId = $state(untrack(() => examples[0]?.id ?? ""));

	const options = $derived(
		examples.map((example) => ({ value: example.id, label: example.label }))
	);
	const selected = $derived(examples.find((example) => example.id === selectedId));
</script>

<div class="example-viewer">
	<header class="header">
		<p class="description">{description}</p>

		<Select
			ariaLabel="Select example"
			value={selectedId}
			{options}
			onChange={(id: string) => (selectedId = id)}
		/>
	</header>

	{#if selected}
		<div class="panel">
			<CodeBlock html={selected.html} />

			<div class="output" aria-label="Program output">
				<div class="output-title">Output</div>
				<pre>{selected.output}</pre>
			</div>
		</div>
	{/if}
</div>

<style>
	.example-viewer,
	.panel {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: var(--space-sm);
	}

	.description {
		color: var(--fg-muted);
	}

	/* The panel's gap spaces the two boxes; the code block's own margin would
	 * double it. */
	.panel :global(.ruka-code) {
		margin: 0;
	}

	/* The same box as a code block, so the output reads as its companion. */
	.output {
		padding: var(--space-sm);
		background: var(--bg-elevated);
		border: 1px solid var(--border);
		border-radius: var(--ui-border-radius);
		display: flex;
		flex-direction: column;
		gap: var(--space-xs);
	}

	.output-title {
		font-size: var(--fs-xs);
		font-weight: 600;
		text-transform: uppercase;
		color: var(--fg-muted);
	}

	.output pre {
		margin: 0;
		font-family: var(--font-mono);
		white-space: pre-wrap;
		color: var(--fg);
	}
</style>
