// Converts markdown into Svelte markup for the documentation routes: the
// site's own pages in content/ and the grammar in ../ruka/docs. It handles
// only the subset of markdown those files use:
// headings, paragraphs, bullet lists, tables, fenced code, inline code,
// emphasis, and links. Run through scripts/generate-docs.ts.

import { highlightEbnf } from "../highlight/ebnf";

export type TocSection = {
	id: string;
	title: string;
	children?: TocSection[];
};

export type ConvertedPage = {
	title: string;
	sections: TocSection[];
	body: string;
};

// GitHub-style anchor, so links written against the markdown keep working.
export function slugify(heading: string): string {
	return heading
		.toLowerCase()
		.replace(/[^\w\s-]/g, "")
		.trim()
		.replace(/\s/g, "-");
}

// Text placed in Svelte markup: HTML-escaped, and braces escaped so Svelte
// doesn't read them as expressions.
function escapeText(text: string): string {
	return text
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/{/g, "&#123;")
		.replace(/}/g, "&#125;");
}

function escapeHtml(text: string): string {
	return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Contents of a JS template literal.
function escapeTemplate(text: string): string {
	return text.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
}

export type ConvertOptions = {
	// Turns Ruka source into highlighted HTML. Without one, code is shown
	// uncoloured.
	highlight?: (code: string) => string;
	// Where an anchor lives when it is not on this page: heading id to href.
	anchors?: Record<string, string>;
};

// Markdown files that have a route on the site, so links between them keep
// working after conversion.
const docRoutes: Record<string, string> = {
	"./reference.md": "/reference",
	"./grammar.md": "/grammar",
	"./tools.md": "/tools",
	"./std.md": "/std",
	"./bloom.md": "/bloom",
	"./root.md": "/root"
};

function linkTarget(href: string, anchors: Record<string, string>): string {
	if (href.startsWith("#")) return anchors[href.slice(1)] ?? href;

	const [file, anchor] = href.split("#", 2);
	const route = docRoutes[file!];
	if (route === undefined) return href;

	return anchor === undefined ? route : `${route}#${anchor}`;
}

// Inline code is cut out first so operators like `*` inside it are never
// mistaken for emphasis; the pieces are restored after the other rules run.
function convertInlineText(text: string, anchors: Record<string, string>): string {
	const codeSpans: string[] = [];
	const withPlaceholders = text.replace(/`([^`]+)`/g, (_, code: string) => {
		codeSpans.push(`<code>${escapeText(code.replace(/\\\|/g, "|"))}</code>`);
		return `\u0000${codeSpans.length - 1}\u0000`;
	});

	const converted = escapeText(withPlaceholders)
		.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label: string, href: string) => {
			return `<a href="${linkTarget(href, anchors)}">${label}</a>`;
		})
		.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
		.replace(/\*([^*\s][^*]*)\*/g, "<em>$1</em>");

	return converted.replace(
		/\u0000(\d+)\u0000/g,
		(_, index: string) => codeSpans[Number(index)]!
	);
}

// Split a table row on unescaped pipes.
function tableCells(row: string): string[] {
	const trimmed = row.trim().replace(/^\|/, "").replace(/\|$/, "");
	return trimmed.split(/(?<!\\)\|/).map((cell) => cell.trim());
}

function renderTable(rows: string[], convertInline: (text: string) => string): string {
	const header = tableCells(rows[0]!);
	const bodyRows = rows.slice(2).map(tableCells);

	const headHtml = header.map((cell) => `<th>${convertInline(cell)}</th>`).join("");
	const bodyHtml = bodyRows
		.map(
			(cells) =>
				`<tr>${cells.map((cell) => `<td>${convertInline(cell)}</td>`).join("")}</tr>`
		)
		.join("\n");

	return `<table>\n<thead><tr>${headHtml}</tr></thead>\n<tbody>\n${bodyHtml}\n</tbody>\n</table>`;
}

function renderCode(
	language: string,
	code: string,
	highlight: (code: string) => string
): string {
	if (language === "ruka")
		return `<CodeBlock html={\`${escapeTemplate(highlight(code))}\`} />`;
	if (language === "ebnf")
		return `<CodeBlock html={\`${escapeTemplate(highlightEbnf(code))}\`} />`;

	return `<pre class="${language || "plain"}"><code>{\`${escapeTemplate(code)}\`}</code></pre>`;
}

export function convertMarkdown(
	markdown: string,
	options: ConvertOptions = {}
): ConvertedPage {
	const highlight = options.highlight ?? escapeHtml;
	const anchors = options.anchors ?? {};
	const convertInline = (text: string) => convertInlineText(text, anchors);

	const lines = markdown.replace(/\r\n/g, "\n").split("\n");
	const out: string[] = [];
	const sections: TocSection[] = [];
	const usedIds = new Map<string, number>();
	let title = "";
	let sectionOpen = false;

	const uniqueId = (heading: string): string => {
		const base = slugify(heading);
		const seen = usedIds.get(base) ?? 0;
		usedIds.set(base, seen + 1);
		return seen === 0 ? base : `${base}-${seen}`;
	};

	let i = 0;
	while (i < lines.length) {
		const line = lines[i]!;

		if (line.trim() === "") {
			i++;
			continue;
		}

		const fence = line.match(/^```(\w*)\s*$/);
		if (fence) {
			const codeLines: string[] = [];
			i++;
			while (i < lines.length && !lines[i]!.startsWith("```"))
				codeLines.push(lines[i++]!);
			i++;
			out.push(renderCode(fence[1]!, codeLines.join("\n"), highlight));
			continue;
		}

		const heading = line.match(/^(#{1,4})\s+(.*)$/);
		if (heading) {
			const level = heading[1]!.length;
			const text = heading[2]!.trim();
			const plainTitle = text.replace(/`/g, "");
			i++;

			if (level === 1) {
				title = plainTitle;
				out.push(`<h1>${convertInline(text)}</h1>`);
				continue;
			}

			const id = uniqueId(text);

			if (level === 2) {
				if (sectionOpen) out.push("</section>");
				out.push(`<section id="${id}">`);
				sectionOpen = true;
				sections.push({ id, title: plainTitle });
			}

			if (level === 3) {
				const parent = sections[sections.length - 1];
				if (parent)
					parent.children = [...(parent.children ?? []), { id, title: plainTitle }];
			}

			out.push(`<h${level} id="${id}">${convertInline(text)}</h${level}>`);
			continue;
		}

		if (line.startsWith("|")) {
			const rows: string[] = [];
			while (i < lines.length && lines[i]!.startsWith("|")) rows.push(lines[i++]!);
			out.push(renderTable(rows, convertInline));
			continue;
		}

		if (line.startsWith("- ")) {
			const items: string[] = [];
			while (i < lines.length && lines[i]!.trim() !== "") {
				const current = lines[i]!;
				if (current.startsWith("- ")) items.push(current.slice(2).trim());
				else items[items.length - 1] += " " + current.trim();
				i++;
			}
			out.push(
				`<ul>\n${items.map((item) => `<li>${convertInline(item)}</li>`).join("\n")}\n</ul>`
			);
			continue;
		}

		// Paragraph: consecutive lines until a blank line or another block.
		const paragraph: string[] = [];
		while (
			i < lines.length &&
			lines[i]!.trim() !== "" &&
			!/^(#{1,4}\s|```|\||- )/.test(lines[i]!)
		) {
			paragraph.push(lines[i++]!.trim());
		}
		out.push(`<p>${convertInline(paragraph.join(" "))}</p>`);
	}

	if (sectionOpen) out.push("</section>");

	return { title, sections, body: out.join("\n") };
}

export type ReferencePart = {
	slug: string;
	title: string;
	sections: TocSection[];
	body: string;
};

// A part's page is named after its heading. A heading that is a dotted name,
// as `std.files` is, gives the last word of it.
function partSlug(title: string): string {
	return slugify(title.slice(title.lastIndexOf(".") + 1));
}

// A document shown as one page per part, under `route`: the reference, and the
// standard library. Its `##` headings are the parts; everything under a part
// moves up one heading level to make that part's page. The text under the
// title is the document's note, which every page shows.
export function convertReference(
	markdown: string,
	options: ConvertOptions = {},
	route = "/reference"
): { title: string; note: string; parts: ReferencePart[] } {
	const lines = markdown.replace(/\r\n/g, "\n").split("\n");
	const rawParts: string[][] = [];
	const noteLines: string[] = [];
	let title = "";
	let inCode = false;

	for (const line of lines) {
		if (line.startsWith("```")) inCode = !inCode;

		const heading = inCode ? null : line.match(/^(#{1,4})(\s+.*)$/);

		if (heading === null) {
			(rawParts[rawParts.length - 1] ?? noteLines).push(line);
			continue;
		}

		const level = heading[1]!.length;

		if (level === 1) title = heading[2]!.trim().replace(/`/g, "");
		if (level === 2) rawParts.push([]);
		if (level >= 2)
			rawParts[rawParts.length - 1]?.push("#".repeat(level - 1) + heading[2]);
	}

	const sources = rawParts.map((partLines) => partLines.join("\n"));

	// Every heading's home, so a link to an anchor reaches the right page.
	const anchors: Record<string, string> = {};

	for (const source of sources) {
		const page = convertMarkdown(source);
		const slug = partSlug(page.title);

		for (const section of page.sections) {
			for (const { id } of [section, ...(section.children ?? [])]) {
				anchors[id] ??= `${route}/${slug}#${id}`;
			}
		}
	}

	const parts = sources.map((source) => {
		const page = convertMarkdown(source, { ...options, anchors });

		return {
			slug: partSlug(page.title),
			title: page.title,
			sections: page.sections,
			body: page.body
		};
	});

	const note = convertMarkdown(noteLines.join("\n"), { ...options, anchors }).body;

	return { title, note, parts };
}
