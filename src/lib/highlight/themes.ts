// Highlighter themes. Each theme maps the highlighter's token classes to a
// color (any valid CSS color). A code block applies a theme by setting one CSS
// custom property per token class on its root element, so swapping themes
// never touches the highlighted HTML. Add a new theme by exporting another `Theme` object below.

export type TokenClass =
	| "keyword"
	| "string"
	| "escape"
	| "number"
	| "comment"
	| "type"
	| "function"
	| "builtin"
	| "property"
	| "label"
	| "operator"
	| "punctuation";

export type Theme = {
	name: string;
	// Background for the editor/code-block surface. Falls back to the site's
	// --bg-elevated token when omitted.
	bg?: string;
	// Foreground used for plain identifiers and unclassified text. Inherited
	// from the surrounding element if omitted.
	text?: string;
	tokens: Record<TokenClass, string>;
};

// Default — Rosé Pine Moon, matching the existing docs site palette.
export const rosePineMoon: Theme = {
	name: "rose-pine-moon",
	bg: "#2a273f",
	text: "#e0def4",
	tokens: {
		keyword: "#eb6f92",
		string: "#9ccfd8",
		escape: "#c4a7e7",
		number: "#f6c177",
		comment: "#6e6a86",
		type: "#c4a7e7",
		function: "#ea9a97",
		builtin: "#ea9a97",
		property: "#e0def4",
		label: "#ea9a97",
		operator: "#908caa",
		punctuation: "#908caa"
	}
};

// Rosé Pine (main) — darker base variant.
export const rosePine: Theme = {
	name: "rose-pine",
	bg: "#1f1d2e",
	text: "#e0def4",
	tokens: {
		keyword: "#eb6f92",
		string: "#9ccfd8",
		escape: "#c4a7e7",
		number: "#f6c177",
		comment: "#6e6a86",
		type: "#c4a7e7",
		function: "#ebbcba",
		builtin: "#ebbcba",
		property: "#e0def4",
		label: "#ebbcba",
		operator: "#908caa",
		punctuation: "#908caa"
	}
};

// A lighter alternative for future light-mode support.
export const rosePineDawn: Theme = {
	name: "rose-pine-dawn",
	bg: "#fffaf3",
	text: "#575279",
	tokens: {
		keyword: "#b4637a",
		string: "#56949f",
		escape: "#907aa9",
		number: "#ea9d34",
		comment: "#9893a5",
		type: "#907aa9",
		function: "#d7827e",
		builtin: "#d7827e",
		property: "#575279",
		label: "#d7827e",
		operator: "#797593",
		punctuation: "#797593"
	}
};

// Convert a theme into the inline `style` string the editor sets on its root
// element. Each token class becomes `--ruka-hl-<class>: <color>`.
export function themeToCssVars(theme: Theme): string {
	const parts: string[] = [];
	if (theme.bg) parts.push(`--ruka-hl-bg: ${theme.bg}`);
	if (theme.text) parts.push(`--ruka-hl-text: ${theme.text}`);
	for (const cls in theme.tokens) {
		parts.push(`--ruka-hl-${cls}: ${theme.tokens[cls as TokenClass]}`);
	}
	return parts.join("; ");
}
