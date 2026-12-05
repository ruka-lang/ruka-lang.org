# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

The Ruka website (Bun + SvelteKit 5 + TypeScript). The language spec lives in `../ruka/docs/` (`reference.md`, `grammar.md`) and is the source of truth for anything the site says about the language. The reference and grammar routes (`src/routes/reference/+page.svelte`, `src/routes/grammar/+page.svelte`) are generated from it: update the spec first, then run `bun run docs`.

Approach problems with test driven development: write tests first, then change code until they pass.

## Commands

Run from this folder:

- `bun install` — install deps (uses `bun.lock`).
- `bun run dev` — Vite dev server.
- `bun run build` / `bun run preview` — production build / preview.
- `bun run check` — `svelte-kit sync && svelte-check`. Run after any TS/Svelte change; the project should stay at 0 errors.
- `bun run lint` / `bun run format` — Prettier check / write.
- `bun run docs` — regenerate the reference and grammar routes from `../ruka/docs/` (`scripts/generate-docs.ts`). Never edit those routes by hand.

Code blocks on the site are highlighted by `src/lib/highlight/` (a lenient scanner, not a real tokenizer) through `src/lib/components/ui/codeBlock.svelte`.

## Style conventions

- **Indentation:** TS and Svelte use tabs.
- Add empty lines with fuctions to break apart different steps of a functions. Code is meant to be read, it doesn't need to be as compact as possible. Make code readable.
- Descriptive identifiers — fields, params, locals. Prefer clarity over brevity.
- Comments explain **why** (constraints, invariants, non-obvious choices). Don't restate what well-named code already says.
- Keep code simple and direct. Don't add abstractions, fallbacks, or compatibility shims that aren't required by an actual caller.
