// Runs tree-sitter-ruka's highlight queries over Ruka source, using the
// tree-sitter CLI and the grammar in ../tree-sitter-ruka. Build-time only.

import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderHighlight, type Capture } from "../src/lib/highlight/render";

const grammarRoot = fileURLToPath(new URL("../../tree-sitter-ruka/", import.meta.url));

const captureLine =
	/capture: \d+ - ([\w.]+), start: \((\d+), (\d+)\), end: \((\d+), (\d+)\)/;

// The CLI reports columns in bytes; the renderer wants string offsets.
function offsetOf(
	lines: string[],
	lineStarts: number[],
	row: number,
	byteColumn: number
): number {
	const line = lines[row] ?? "";
	const prefix = Buffer.from(line, "utf8").subarray(0, byteColumn).toString("utf8");

	return (lineStarts[row] ?? 0) + prefix.length;
}

function runCli(source: string, cliArguments: (file: string) => string[]): string {
	const directory = mkdtempSync(join(tmpdir(), "ruka-highlight-"));
	const file = join(directory, "example.ruka");
	writeFileSync(file, source);

	try {
		return execFileSync("tree-sitter", cliArguments(file), {
			cwd: grammarRoot,
			encoding: "utf8",
			stdio: ["ignore", "pipe", "ignore"]
		});
	} catch (error) {
		// `parse` exits non-zero for a file with syntax errors but still
		// prints what it found.
		return String((error as { stdout?: string }).stdout ?? "");
	} finally {
		rmSync(directory, { recursive: true });
	}
}

function parsesCleanly(source: string): boolean {
	const report = runCli(source, (file) => ["parse", "--quiet", file]);

	return !report.includes("ERROR") && !report.includes("MISSING");
}

function queryCaptures(source: string): Capture[] {
	const output = runCli(source, (file) => [
		"query",
		"queries/highlights.scm",
		file,
		"--captures"
	]);

	const lines = source.split("\n");
	const lineStarts: number[] = [];
	let offset = 0;

	for (const line of lines) {
		lineStarts.push(offset);
		offset += line.length + 1;
	}

	const captures: Capture[] = [];

	for (const outputLine of output.split("\n")) {
		const match = outputLine.match(captureLine);
		if (match === null) continue;

		captures.push({
			name: match[1]!,
			start: offsetOf(lines, lineStarts, Number(match[2]), Number(match[3])),
			end: offsetOf(lines, lineStarts, Number(match[4]), Number(match[5]))
		});
	}

	return captures;
}

// A file holds only declarations, so an example made of statements is parsed
// inside a function body and its captures moved back.
const wrapperStart = "const example = () {\n";
const wrapperEnd = "\n}\n";

function capturesFor(source: string): Capture[] {
	if (parsesCleanly(source)) return queryCaptures(source);

	const wrapped = wrapperStart + source + wrapperEnd;
	if (!parsesCleanly(wrapped)) return queryCaptures(source);

	return queryCaptures(wrapped)
		.map((capture) => ({
			name: capture.name,
			start: capture.start - wrapperStart.length,
			end: capture.end - wrapperStart.length
		}))
		.filter((capture) => capture.start >= 0 && capture.end <= source.length);
}

export function highlightRuka(source: string): string {
	return renderHighlight(source, capturesFor(source));
}
