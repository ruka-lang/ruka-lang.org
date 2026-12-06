<script lang="ts" module>
	export type SelectOption = {
		value: string;
		label: string;
	};

	export type SelectGroup = {
		label: string;
		options: SelectOption[];
	};
</script>

<script lang="ts">
	type Props = {
		value: string;
		// Either flat options or grouped options (rendered as <optgroup>s).
		// Pass one or the other; if both are set, `groups` wins.
		options?: SelectOption[];
		groups?: SelectGroup[];
		ariaLabel?: string;
		disabled?: boolean;
		onChange?: (value: string) => void;
	};

	let {
		value = $bindable(""),
		options,
		groups,
		ariaLabel,
		disabled = false,
		onChange
	}: Props = $props();

	// A select is as wide as the browser thinks its text is, and browsers
	// disagree, so the width is set here from the longest label.
	const longestLabel = $derived(
		Math.max(
			0,
			...(groups?.flatMap((group) => group.options) ?? options ?? []).map(
				(option) => option.label.length
			)
		)
	);

	function handleChange(event: Event) {
		const next = (event.target as HTMLSelectElement).value;
		value = next;
		onChange?.(next);
	}
</script>

<select
	class="select"
	aria-label={ariaLabel}
	{value}
	{disabled}
	onchange={handleChange}
	style:--label-length={longestLabel}
>
	{#if groups}
		{#each groups as group (group.label)}
			<optgroup label={group.label}>
				{#each group.options as option (option.value)}
					<option value={option.value}>{option.label}</option>
				{/each}
			</optgroup>
		{/each}
	{:else if options}
		{#each options as option (option.value)}
			<option value={option.value}>{option.label}</option>
		{/each}
	{/if}
</select>

<style>
	.select {
		font: inherit;
		font-size: var(--fs-sm);
		/* One `ch` per character is more than proportional text needs, which
		 * leaves room for the letter spacing; the rest is the padding. */
		box-sizing: border-box;
		width: calc(var(--label-length) * 1ch + 50px);
		/* Room on the right for the arrow @tailwindcss/forms draws there, so
		 * the label never runs under it. */
		padding: 7px 36px 7px 14px;
		border: 1px solid var(--ui-border);
		/* Colour only: the shorthand would remove the arrow image. */
		background-color: var(--ui-select-bg);
		color: var(--ui-select-fg);
		border-radius: var(--ui-border-radius);
		cursor: pointer;
	}

	.select:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	/* @tailwindcss/forms applies a default focus ring on form controls; replace
	 * it with one tinted to the site accent so it matches the rest of the UI. */
	.select:focus {
		outline: none;
		box-shadow: 0 0 0 2px var(--selection);
		border-color: var(--accent);
	}
</style>
