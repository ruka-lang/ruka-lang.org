import { describe, expect, it } from "vitest";
import { highlightEbnf } from "./ebnf";

const span = (tokenClass: string, text: string) =>
	`<span class="ruka-hl-${tokenClass}">${text}</span>`;

describe("highlightEbnf", () => {
	it("marks the rule being defined, the operators, and terminals", () => {
		expect(highlightEbnf('block ::= "{" stmt* "}"')).toBe(
			`${span("function", "block")} ${span("keyword", "::=")} ${span("string", '"{"')} stmt${span("operator", "*")} ${span("string", '"}"')}`
		);
	});

	it("leaves references to other rules plain", () => {
		expect(highlightEbnf("a ::= b | c")).toBe(
			`${span("function", "a")} ${span("keyword", "::=")} b ${span("operator", "|")} c`
		);
	});

	it("marks a rule name whose ::= is on the next line", () => {
		const html = highlightEbnf("fn-type-params\n    ::= fn-type-param");

		expect(html).toContain(span("function", "fn-type-params"));
		expect(html).not.toContain(span("function", "fn-type-param"));
	});

	it("treats -- to the end of the line as a comment", () => {
		expect(highlightEbnf('a ::= b -- a "note"\nc')).toBe(
			`${span("function", "a")} ${span("keyword", "::=")} b ${span("comment", '-- a "note"')}\nc`
		);
	});

	it("does not start a comment inside a terminal", () => {
		expect(highlightEbnf('"--" x')).toBe(`${span("string", '"--"')} x`);
	});

	it("handles escaped quotes in terminals", () => {
		expect(highlightEbnf('"\\"" a')).toBe(`${span("string", '"\\""')} a`);
	});

	it("marks prose descriptions and character classes, escaping html", () => {
		expect(highlightEbnf("<any char> [a-z]")).toBe(
			`${span("label", "&lt;any char&gt;")} ${span("number", "[a-z]")}`
		);
	});

	it("marks grouping and repetition", () => {
		expect(highlightEbnf("( a )? b+")).toBe(
			`${span("operator", "(")} a ${span("operator", ")")}${span("operator", "?")} b${span("operator", "+")}`
		);
	});
});
