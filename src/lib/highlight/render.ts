// Turns tree-sitter highlight captures into the HTML a code block shows.
// The captures come from tree-sitter-ruka's highlight queries at build time
// (scripts/tree-sitter.ts), so the site colours code the way editors do.

import type { TokenClass } from "./themes";

export type Capture = {
	// A highlight query capture name, such as `keyword.repeat`.
	name: string;
	// Offsets into the source string.
	start: number;
	end: number;
};

// Capture names are matched by their longest listed prefix, so `keyword.repeat`
// is a keyword. Captures with no entry stay the plain text colour.
// A Map, since capture names such as `constructor` are also property names
// every object has.
const tokenClasses = new Map<string, TokenClass>([
	["keyword", "keyword"],
	["string", "string"],
	["string.escape", "escape"],
	["character", "string"],
	["number", "number"],
	["boolean", "number"],
	["comment", "comment"],
	["type", "type"],
	["module", "type"],
	["constructor", "type"],
	["function", "function"],
	["function.builtin", "builtin"],
	["variable.builtin", "builtin"],
	["variable.member", "property"],
	["label", "label"],
	["operator", "operator"],
	["punctuation", "punctuation"]
]);

function tokenClassOf(captureName: string): TokenClass | undefined {
	let name = captureName;

	while (name !== "") {
		const tokenClass = tokenClasses.get(name);
		if (tokenClass !== undefined) return tokenClass;

		name = name.includes(".") ? name.slice(0, name.lastIndexOf(".")) : "";
	}

	return undefined;
}

export function escapeHtml(text: string): string {
	return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// A line that is wrong on purpose has a comment starting `// error:` on the
// line above it.
const errorComment = /^\s*\/\/ error:/;

function renderLine(
	line: string,
	lineStart: number,
	classes: (TokenClass | undefined)[],
	isError: boolean
): string {
	const renderRange = (from: number, to: number): string => {
		let html = "";
		let runStart = from;

		for (let index = from; index <= to; index++) {
			const runEnded =
				index === to || classes[lineStart + index] !== classes[lineStart + runStart];
			if (!runEnded) continue;

			const text = escapeHtml(line.slice(runStart, index));
			const tokenClass = classes[lineStart + runStart];

			if (text !== "") {
				html +=
					tokenClass === undefined
						? text
						: `<span class="ruka-hl-${tokenClass}">${text}</span>`;
			}

			runStart = index;
		}

		return html;
	};

	if (!isError) return renderRange(0, line.length);

	// The underline starts at the code, not at its indentation.
	const indent = line.length - line.trimStart().length;
	const code = renderRange(indent, line.length);

	return line.slice(0, indent) + `<span class="ruka-hl-error">${code}</span>`;
}

export function renderHighlight(source: string, captures: Capture[]): string {
	// Later captures overwrite earlier ones, which is the precedence the
	// highlight queries are written for.
	const classes: (TokenClass | undefined)[] = new Array(source.length).fill(undefined);

	for (const { name, start, end } of captures) {
		const tokenClass = tokenClassOf(name);
		for (let index = start; index < end; index++) classes[index] = tokenClass;
	}

	const lines = source.split("\n");
	let lineStart = 0;

	return lines
		.map((line, index) => {
			const isError = index > 0 && errorComment.test(lines[index - 1]!);
			const html = renderLine(line, lineStart, classes, isError);
			lineStart += line.length + 1;

			return html;
		})
		.join("\n");
}
