# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

The Ruka website (Bun + SvelteKit 5 + TypeScript). It is written for people learning and using Ruka: simple, staged, and without design rationale. The language spec in `../ruka/docs/` is the source of truth for what the language does, but the site's text is its own and lives in `content/`:

- `content/reference.md` — the reference. Its three `##` headings are the sections, each shown as its own page; `###` and `####` headings are the entries listed in the sidebar.
- `content/std.md` — the standard library. Each `##` heading is a module, shown as its own page; its `###` headings (values, types, functions) and their `####` entries are listed in the sidebar. It lists what the released version ships.
- `content/tools.md` — the tools page: installing, the versions of Ruka, the `ruka` tool, packages, and the editor plugins. It describes the released version, so its commands and output are what that version does.
- `content/bloom.md`, `content/root.md` — short introductions to the extensions, linked from the end of the reference.
- `content/home.ts` — the landing page's snippets and examples, with each example's output written out.
- The grammar page is the one copy of the spec: it is generated from `../ruka/docs/grammar.md`.

`bun run docs` (`scripts/generate-docs.ts`) turns these into `src/routes/reference/`, `src/routes/std/`, `src/routes/grammar/`, `src/routes/tools/`, `src/routes/bloom/`, `src/routes/root/`, and `src/lib/home.generated.ts`. Never edit those by hand.

Every Ruka example must be valid: check with `python3 ../tree-sitter-ruka/scripts/check_examples.py content/reference.md`. A line that is wrong on purpose has a `// error: …` comment on the line above it, and is underlined in red on the site. Examples do not use trailing commas. Comments go on the line above the code they describe, not after it (the one trailing comment is in the reference's comments example, to show it is possible). A comment of several lines is written `/*`, then ` * text` lines with the stars aligned, then ` */`; a one-line `/* … */` is only for a comment in the middle of code. Annotate types in examples only where the language needs them or where they are the point.

Approach problems with test driven development: write tests first, then change code until they pass.

## Commands

Run from this folder:

- `bun install` — install deps (uses `bun.lock`).
- `bun run dev` — Vite dev server.
- `bun run build` / `bun run preview` — production build / preview.
- `bun run check` — `svelte-kit sync && svelte-check`. Run after any TS/Svelte change; the project should stay at 0 errors.
- `bun run lint` / `bun run format` — Prettier check / write.
- `bun run docs` — regenerate the documentation routes and the landing page's code (see above). Needs the `tree-sitter` CLI and `../tree-sitter-ruka`.

Code is highlighted at build time by `scripts/tree-sitter.ts`, which runs tree-sitter-ruka's highlight queries, so the site colours code the way editors do. `src/lib/highlight/render.ts` turns the captures into HTML, and `src/lib/components/ui/codeBlock.svelte` shows it.

## Style conventions

- **Indentation:** TS and Svelte use tabs.
- Add empty lines with fuctions to break apart different steps of a functions. Code is meant to be read, it doesn't need to be as compact as possible. Make code readable.
- Descriptive identifiers — fields, params, locals. Prefer clarity over brevity.
- Comments explain **why** (constraints, invariants, non-obvious choices). Don't restate what well-named code already says.
- Keep code simple and direct. Don't add abstractions, fallbacks, or compatibility shims that aren't required by an actual caller.
