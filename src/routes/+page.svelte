<script lang="ts">
	import ExampleViewer from "$lib/components/ExampleViewer.svelte";
	import CodeBlock from "$lib/components/ui/codeBlock.svelte";
	import { Button } from "$lib/components/ui";
	import { examples, snippets } from "$lib/home.generated";
</script>

<svelte:head><title>Home 💐 Ruka Programming Langauge</title></svelte:head>

<section class="landing">
	<header class="hero">
		<h1 class="hero-title">
			A small language; fun by <em>default</em>.
		</h1>
		<p class="hero-lede">
			Ruka is an opinionated language focused on simplicity and useability, opt in to fine
			control when needed. Write what you mean; let the compiler fill in the rest.
		</p>
		<div class="hero-actions">
			<Button variant="primary" href="/tools#installing">Install Ruka</Button>
			<Button variant="ghost" href="/reference">Read the reference</Button>
			<Button variant="ghost" href="/grammar">Browse the grammar</Button>
		</div>
	</header>

	<section class="examples" aria-labelledby="examples-heading">
		<h2 id="examples-heading" class="section-title">Examples</h2>
		<ExampleViewer
			{examples}
			description="Pick an example to see the program and what it prints."
		/>
	</section>

	<section class="overview" aria-labelledby="overview-heading">
		<h2 id="overview-heading" class="section-title">At a glance</h2>

		<div class="features">
			<div class="feature">
				<div class="feature-meta">
					<h3 class="feature-title">Type inference</h3>
					<p class="feature-desc">
						Every value has a type, and Ruka finds it from how the value is used. Write a
						type only when you want a different one.
					</p>
				</div>
				<CodeBlock html={snippets.inference} />
			</div>

			<div class="feature">
				<div class="feature-meta">
					<h3 class="feature-title">Expression based</h3>
					<p class="feature-desc">
						<code>if</code>, <code>match</code>, and loops can go anywhere a value is
						needed, so there is less to name and reassign.
					</p>
				</div>
				<CodeBlock html={snippets.expressions} />
			</div>

			<div class="feature">
				<div class="feature-meta">
					<h3 class="feature-title">Pattern matching</h3>
					<p class="feature-desc">
						Pull the fields out of a record, or test a value and unpack it in one step, in
						a declaration, an <code>if</code>, or a loop.
					</p>
				</div>
				<CodeBlock html={snippets.patterns} />
			</div>

			<div class="feature">
				<div class="feature-meta">
					<h3 class="feature-title">Error handling</h3>
					<p class="feature-desc">
						A function that can fail says so in what it returns. Pass the error on with <code
							>?</code
						>, or give a fallback with <code>catch</code>.
					</p>
				</div>
				<CodeBlock html={snippets.errors} />
			</div>

			<div class="feature">
				<div class="feature-meta">
					<h3 class="feature-title">Opt-in control</h3>
					<p class="feature-desc">
						Nothing changes unless it is a <code>var</code>. <code>move</code> hands a
						value over for good, <code>local</code> keeps one on the stack, and
						<code>const</code> is worked out before the program runs.
					</p>
				</div>
				<CodeBlock html={snippets.control} />
			</div>

			<div class="feature">
				<div class="feature-meta">
					<h3 class="feature-title">Compile-time metaprogramming</h3>
					<p class="feature-desc">
						Types are values while the program compiles. A function that takes a type and
						returns one makes a data structure that works for any type.
					</p>
				</div>
				<CodeBlock html={snippets.compileTime} />
			</div>

			<div class="feature">
				<div class="feature-meta">
					<h3 class="feature-title">Built-in testing</h3>
					<p class="feature-desc">
						A <code>test</code> lives in the same file as the code it checks.
						<code>ruka test</code> runs them all.
					</p>
				</div>
				<CodeBlock html={snippets.testing} />
			</div>
		</div>

		<div class="overview-footer">
			<Button variant="ghost" href="/reference">Read the full reference →</Button>
		</div>
	</section>
</section>

<style>
	/* The same frame as the documentation pages: page edges, cards, and the
	 * spacing scale in tokens.css. */
	.landing {
		max-width: 1560px;
		margin: 0 auto;
		padding: var(--space-xl) var(--space-lg) calc(var(--space-xl) * 2);
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
	}

	.hero {
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
		max-width: 720px;
		padding: var(--space-xl) 0;
	}

	.hero-title {
		font-size: clamp(40px, 6vw, var(--fs-2xl));
	}

	.hero-title em {
		font-style: italic;
		color: var(--accent);
	}

	.hero-lede {
		font-size: var(--fs-md);
		color: var(--fg-muted);
		max-width: 56ch;
		line-height: 1.55;
	}

	.hero-actions {
		display: flex;
		gap: var(--space-xs);
	}

	.examples,
	.overview {
		padding: var(--space-lg);
		background: var(--bg);
		border: 1px solid var(--border);
		border-radius: var(--card-radius);
	}

	.section-title {
		font-size: var(--fs-xl);
		padding-bottom: var(--space-sm);
		margin-bottom: var(--space-md);
		border-bottom: 1px solid var(--border);
	}

	/* One feature to a row: what it is on the left, the code that shows it on
	 * the right, with a rule between rows. */
	.feature {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		gap: var(--space-lg);
		align-items: start;
	}

	.feature + .feature {
		margin-top: var(--space-lg);
		padding-top: var(--space-lg);
		border-top: 1px solid var(--border);
	}

	.feature-meta {
		display: flex;
		flex-direction: column;
		gap: var(--space-xs);
	}

	.feature :global(.ruka-code) {
		margin: 0;
	}

	.feature-title {
		display: flex;
		align-items: center;
		gap: 10px;
		font-size: var(--fs-md);
		font-weight: 600;
	}

	.feature-title::before {
		content: "";
		flex: none;
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--accent);
	}

	.feature-desc {
		color: var(--fg-muted);
	}

	.feature-desc code {
		font-family: var(--font-mono);
		padding: 1px 5px;
		color: var(--fg);
		background: var(--bg-elevated);
		border: 1px solid var(--border);
		border-radius: var(--ui-border-radius);
	}

	.overview-footer {
		margin-top: var(--space-lg);
		padding-top: var(--space-md);
		border-top: 1px solid var(--border);
		display: flex;
		justify-content: flex-end;
	}

	@media (max-width: 880px) {
		.landing {
			padding: var(--space-lg) var(--space-sm) var(--space-xl);
		}

		.examples,
		.overview {
			padding: var(--space-sm);
		}

		.feature {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-sm);
		}
	}
</style>
