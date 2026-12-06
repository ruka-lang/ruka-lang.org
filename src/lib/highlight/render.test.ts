import { describe, expect, it } from "vitest";
import { renderHighlight, type Capture } from "./render";

function capture(source: string, text: string, name: string): Capture {
	const start = source.indexOf(text);

	return { name, start, end: start + text.length };
}

describe("renderHighlight", () => {
	it("wraps each captured range in a span named after the capture's token class", () => {
		const source = "let x = 12";
		const html = renderHighlight(source, [
			capture(source, "let", "keyword"),
			capture(source, "=", "operator"),
			capture(source, "12", "number")
		]);

		expect(html).toBe(
			'<span class="ruka-hl-keyword">let</span> x <span class="ruka-hl-operator">=</span> <span class="ruka-hl-number">12</span>'
		);
	});

	it("maps dotted capture names to their token class", () => {
		const source = "for @println";
		const html = renderHighlight(source, [
			capture(source, "for", "keyword.repeat"),
			capture(source, "@println", "function.builtin")
		]);

		expect(html).toContain('<span class="ruka-hl-keyword">for</span>');
		expect(html).toContain('<span class="ruka-hl-builtin">@println</span>');
	});

	it("lets a later capture win over an earlier one on the same text", () => {
		const source = '"a {b} c"';
		const html = renderHighlight(source, [
			{ name: "string", start: 0, end: source.length },
			capture(source, "{", "punctuation.special"),
			capture(source, "}", "punctuation.special")
		]);

		expect(html).toBe(
			'<span class="ruka-hl-string">"a </span><span class="ruka-hl-punctuation">{</span><span class="ruka-hl-string">b</span><span class="ruka-hl-punctuation">}</span><span class="ruka-hl-string"> c"</span>'
		);
	});

	it("keeps colouring after a character literal with an escape", () => {
		const source = "let smile = '\\u{1F600}'\nlet n = 1";
		const html = renderHighlight(source, [
			capture(source, "'\\u{1F600}'", "character"),
			{ name: "number", start: source.length - 1, end: source.length }
		]);

		expect(html).toContain("<span class=\"ruka-hl-string\">'\\u{1F600}'</span>");
		expect(html).toContain('\nlet n = <span class="ruka-hl-number">1</span>');
	});

	it("escapes html in the source", () => {
		expect(renderHighlight("a < b && c", [])).toBe("a &lt; b &amp;&amp; c");
	});

	it("leaves captures without a token class unstyled", () => {
		const source = "value";

		expect(
			renderHighlight(source, [capture(source, "value", "variable.parameter")])
		).toBe("value");
	});

	it("underlines the line under an error comment", () => {
		const source =
			"let a = 1\n    // error: does not fit\n    let b: u8 = 300\nlet c = 2";
		const html = renderHighlight(source, [
			capture(source, "// error: does not fit", "comment"),
			capture(source, "300", "number")
		]);

		expect(html).toContain(
			'    <span class="ruka-hl-comment">// error: does not fit</span>\n    <span class="ruka-hl-error">let b: u8 = <span class="ruka-hl-number">300</span></span>\nlet c = 2'
		);
		expect(html).toContain("let a = 1\n");
	});

	it("does not treat a comment after code as an error marker", () => {
		const source = "let b = 300 // error: not a marker\nlet c = 2";

		expect(renderHighlight(source, [])).not.toContain("ruka-hl-error");
	});
});
