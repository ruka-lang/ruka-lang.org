// Highlights the EBNF notation of the grammar page, using the same token
// classes as Ruka code so both kinds of block share one theme.

import { escapeHtml } from "./render";
import type { TokenClass } from "./themes";

function span(tokenClass: TokenClass, text: string): string {
	return `<span class="ruka-hl-${tokenClass}">${escapeHtml(text)}</span>`;
}

const ruleName = /^[A-Za-z][\w-]*/;
const definesRule = /^\s*::=/;

// The end of a terminal that opens at `start`, past its closing quote.
function terminalEnd(source: string, start: number): number {
	let index = start + 1;

	while (index < source.length && source[index] !== '"' && source[index] !== "\n") {
		index += source[index] === "\\" ? 2 : 1;
	}

	return Math.min(index + 1, source.length);
}

// The end of a bracketed run such as `<prose>` or `[a-z]`, or undefined when
// it does not close on its line.
function closingOnLine(source: string, start: number, close: string): number | undefined {
	const lineEnd = source.indexOf("\n", start);
	const end = source.indexOf(close, start + 1);

	if (end === -1 || (lineEnd !== -1 && end > lineEnd)) return undefined;

	return end + 1;
}

export function highlightEbnf(source: string): string {
	let html = "";
	let index = 0;

	while (index < source.length) {
		const rest = source.slice(index);
		const character = source[index]!;

		if (character === '"') {
			const end = terminalEnd(source, index);
			html += span("string", source.slice(index, end));
			index = end;
			continue;
		}

		if (rest.startsWith("--")) {
			const lineEnd = source.indexOf("\n", index);
			const end = lineEnd === -1 ? source.length : lineEnd;
			html += span("comment", source.slice(index, end));
			index = end;
			continue;
		}

		if (rest.startsWith("::=")) {
			html += span("keyword", "::=");
			index += 3;
			continue;
		}

		if (character === "<" || character === "[") {
			const end = closingOnLine(source, index, character === "<" ? ">" : "]");

			if (end !== undefined) {
				html += span(character === "<" ? "label" : "number", source.slice(index, end));
				index = end;
				continue;
			}
		}

		if ("|?*+()".includes(character)) {
			html += span("operator", character);
			index += 1;
			continue;
		}

		const name = rest.match(ruleName)?.[0];

		if (name !== undefined) {
			const isDefinition = definesRule.test(source.slice(index + name.length));
			html += isDefinition ? span("function", name) : escapeHtml(name);
			index += name.length;
			continue;
		}

		html += escapeHtml(character);
		index += 1;
	}

	return html;
}
