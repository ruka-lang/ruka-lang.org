import { describe, expect, it } from "vitest";
import { convertMarkdown, convertReference, slugify } from "./markdown";

describe("slugify", () => {
	it("follows GitHub's heading anchors", () => {
		expect(slugify("Methods and associated functions")).toBe(
			"methods-and-associated-functions"
		);
		expect(slugify("`const if` and `const for`")).toBe("const-if-and-const-for");
		expect(slugify("Files, imports, and packages")).toBe("files-imports-and-packages");
	});
});

describe("convertMarkdown", () => {
	it("takes the title from the h1", () => {
		const page = convertMarkdown("# Reference\n\nIntro.");

		expect(page.title).toBe("Reference");
		expect(page.body).toContain("<h1>Reference</h1>");
		expect(page.body).toContain("<p>Intro.</p>");
	});

	it("wraps each h2 in a section and builds a two-level table of contents", () => {
		const page = convertMarkdown(
			"# T\n\n## Comments\n\ntext\n\n### Doc comments\n\nmore\n\n## Names\n"
		);

		expect(page.sections).toEqual([
			{
				id: "comments",
				title: "Comments",
				children: [{ id: "doc-comments", title: "Doc comments" }]
			},
			{ id: "names", title: "Names" }
		]);
		expect(page.body).toContain('<section id="comments">');
		expect(page.body).toContain('<h3 id="doc-comments">Doc comments</h3>');
		expect(page.body.match(/<\/section>/g)?.length).toBe(2);
	});

	it("gives repeated headings unique ids", () => {
		const page = convertMarkdown(
			"# T\n\n## Literals\n\n### Strings\n\n## Types\n\n### Strings\n"
		);

		expect(page.body).toContain('<h3 id="strings">');
		expect(page.body).toContain('<h3 id="strings-1">');
	});

	it("renders ruka code blocks as html from the given highlighter", () => {
		const highlight = (code: string) => `<b>${code}</b>`;
		const page = convertMarkdown("# T\n\n```ruka\nlet s = `{x}` \\n ${y}\n```\n", {
			highlight
		});

		expect(page.body).toContain(
			"<CodeBlock html={`<b>let s = \\`{x}\\` \\\\n \\${y}</b>`} />"
		);
	});

	it("escapes html in ruka code blocks when no highlighter is given", () => {
		const page = convertMarkdown("# T\n\n```ruka\na < b\n```\n");

		expect(page.body).toContain("<CodeBlock html={`a &lt; b`} />");
	});

	it("renders ebnf blocks highlighted, in the same component as ruka code", () => {
		const page = convertMarkdown("# T\n\n```ebnf\nblock ::= stmt\n```\n");

		expect(page.body).toContain(
			'<CodeBlock html={`<span class="ruka-hl-function">block</span> <span class="ruka-hl-keyword">::=</span> stmt`} />'
		);
	});

	it("escapes braces and html in prose", () => {
		const page = convertMarkdown("# T\n\nA `{ … }` block & <b>.");

		expect(page.body).toContain(
			"<p>A <code>&#123; … &#125;</code> block &amp; &lt;b&gt;.</p>"
		);
	});

	it("converts emphasis and links, mapping doc files to routes", () => {
		const page = convertMarkdown(
			"# T\n\n**Bold** and *italic*, see [grammar](./grammar.md) and [errors](#errors)."
		);

		expect(page.body).toContain(
			'<strong>Bold</strong> and <em>italic</em>, see <a href="/grammar">grammar</a> and <a href="#errors">errors</a>.'
		);
	});

	it("maps the extension pages and their anchors to routes", () => {
		const page = convertMarkdown(
			"# T\n\nSee [Bloom](./bloom.md), [Root](./root.md), and [tasks](./reference.md#asynchronous-code)."
		);

		expect(page.body).toContain(
			'See <a href="/bloom">Bloom</a>, <a href="/root">Root</a>, and <a href="/reference#asynchronous-code">tasks</a>.'
		);
	});

	it("maps the tools page and its anchors to its route", () => {
		const page = convertMarkdown(
			"# T\n\nSee [Tools](./tools.md) and [installing](./tools.md#installing)."
		);

		expect(page.body).toContain(
			'See <a href="/tools">Tools</a> and <a href="/tools#installing">installing</a>.'
		);
	});

	it("does not treat operators inside inline code as emphasis", () => {
		const page = convertMarkdown("# T\n\nUse `a * b` and `**`.");

		expect(page.body).toContain("<code>a * b</code> and <code>**</code>");
	});

	it("renders bullet lists", () => {
		const page = convertMarkdown("# T\n\n- one\n- two\n  continued\n");

		expect(page.body).toContain("<ul>\n<li>one</li>\n<li>two continued</li>\n</ul>");
	});

	it("renders tables with escaped pipes", () => {
		const page = convertMarkdown(
			"# T\n\n| Op | Meaning |\n| --- | --- |\n| `\\|>` | pipe |\n"
		);

		expect(page.body).toContain("<thead><tr><th>Op</th><th>Meaning</th></tr></thead>");
		expect(page.body).toContain(
			"<tbody>\n<tr><td><code>|&gt;</code></td><td>pipe</td></tr>\n</tbody>"
		);
	});

	it("sends anchors to the page that holds them when given a map", () => {
		const page = convertMarkdown("# T\n\nSee [moving](#moving) and [here](#here).", {
			anchors: { moving: "/reference/ownership#moving" }
		});

		expect(page.body).toContain(
			'See <a href="/reference/ownership#moving">moving</a> and <a href="#here">here</a>.'
		);
	});
});

describe("convertReference", () => {
	const reference = [
		"# Reference",
		"",
		"Intro.",
		"",
		"## Getting started",
		"",
		"### A first program",
		"",
		"Start at `main`.",
		"",
		"### Values",
		"",
		"See [moving](#moving).",
		"",
		"#### Numbers",
		"",
		"Whole numbers.",
		"",
		"## Advanced",
		"",
		"### Ownership",
		"",
		"#### Moving",
		"",
		"Back to [values](#values).",
		""
	].join("\n");

	it("makes one page per part, with its sections and their entries as contents", () => {
		const { title, parts } = convertReference(reference);

		expect(title).toBe("Reference");
		expect(parts.map((part) => part.slug)).toEqual(["getting-started", "advanced"]);
		expect(parts[0]!.title).toBe("Getting started");
		expect(parts[0]!.sections).toEqual([
			{ id: "a-first-program", title: "A first program" },
			{ id: "values", title: "Values", children: [{ id: "numbers", title: "Numbers" }] }
		]);
	});

	it("renders a part with its title, sections, and entries one heading level up", () => {
		const { parts } = convertReference(reference);
		const body = parts[0]!.body;

		expect(body).toContain("<h1>Getting started</h1>");
		expect(body).toContain('<h2 id="values">Values</h2>');
		expect(body).toContain('<h3 id="numbers">Numbers</h3>');
		expect(body).not.toContain("Moving");
	});

	it("gives the text under the title as a note for every page", () => {
		const { note } = convertReference(reference);

		expect(note).toBe("<p>Intro.</p>");
	});

	it("puts the pages under the route it is given", () => {
		const library = "# Library\n\n## std.files\n\n### Functions\n\nSee [here](#functions).\n";
		const { parts } = convertReference(library, {}, "/std");

		expect(parts[0]!.title).toBe("std.files");
		expect(parts[0]!.slug).toBe("files");
		expect(parts[0]!.body).toContain('<a href="/std/files#functions">here</a>');
	});

	it("links anchors to the part that holds them", () => {
		const { parts } = convertReference(reference);

		expect(parts[0]!.body).toContain('<a href="/reference/advanced#moving">moving</a>');
		expect(parts[1]!.body).toContain(
			'<a href="/reference/getting-started#values">values</a>'
		);
	});
});
