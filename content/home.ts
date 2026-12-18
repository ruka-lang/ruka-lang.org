// Hand-written Ruka code for the landing page. scripts/generate-docs.ts
// highlights it with the tree-sitter grammar and writes
// src/lib/home.generated.ts, which the page imports.
//
// There is no Ruka implementation in the browser, so each example carries the
// output its program would print.

export type ExampleSource = {
	id: string;
	label: string;
	source: string;
	output: string;
};

export const snippets = {
	inference: `\
let name = "Ruka"
let answer = 42
var scores = []

// scores becomes a []int
scores.push(answer)

// an annotation, for when you want a different type
let ratio: f32 = 0.5`,

	expressions: `\
let label = if (score >= 60) "pass" else "fail"

let grade = match (score) {
    90..=100 => "A",
    80..=89 => "B",
    else => "C"
}

let first_negative = for (number in numbers) {
    if (number < 0) break number
}`,

	control: `\
// changes the caller's array
const fill = (var buffer: []u8, byte: u8) {
    buffer.push(byte)
}

// uses its value up
const close (move self) = () {
    release(self.handle)
}

// kept on the stack
local var scratch: [64]u8 = read_block()

// worked out at compile time
const table = build_table()`,

	errors: `\
const read_port = (path: string): !int {
    let text = std.files.read(path)?

    text.trim().parse_int()
}

let port = read_port("port.txt") catch 8080`,

	patterns: `\
let { x, y } = point
let { quot, rem } = divmod(7, 2)

if (#some(name) = lookup(id)) {
    $println("hello, {name}")
}

// rows that failed are skipped
for (#ok(row) in rows) {
    handle(row)
}`,

	compileTime: `\
const stack = (const t: type): type {
    const stack = record {
        items: []t
    }

    const push (var self) = (item: t) {
        self.items.push(item)
    }

    const pop (var self) = () {
        self.items.pop()
    }

    stack
}

var numbers: stack(int) = { items = [] }

numbers.push(1)
numbers.push(2)`,

	testing: `\
private std = $import("std")

const add = (a: int, b: int) {
    a + b
}

test "add combines two numbers" {
    std.check.equal(add(1, 2), 3)?
    std.check.equal(add(0, 0), 0)?
}`
};

export const examples: ExampleSource[] = [
	{
		id: "word-count",
		label: "Word count",
		source: `\
private std = $import("std")

const text =
    |"
    | the quick fox jumps over the lazy dog
    | the fox barks at the dog
    | a fox naps
    |"

const main = () {
    var counts = std.map(string, int).empty()

    for (word in text.words()) {
        counts.set(word, (counts.get(word) or 0) + 1)
    }

    // most frequent first
    let ranked = counts.entries().sort_by() (entry) { -entry.value }

    for (entry in ranked[0..3]) {
        $println("{entry.key}: {entry.value}")
    }
}`,
		output: `\
the: 4
fox: 3
dog: 2`
	},
	{
		id: "calculator",
		label: "Calculator",
		source: `\
const expr = variant {
    number: float,
    add: record { left: expr, right: expr },
    multiply: record { left: expr, right: expr },
    negate: expr
}

const evaluate = (e: expr): float {
    match (e) {
        #number(value) => value,
        #add({ left, right }) => evaluate(left) + evaluate(right),
        #multiply({ left, right }) => evaluate(left) * evaluate(right),
        #negate(inner) => -evaluate(inner)
    }
}

const show = (e: expr): string {
    match (e) {
        #number(value) => "{value}",
        #add({ left, right }) => "({show(left)} + {show(right)})",
        #multiply({ left, right }) => "{show(left)} * {show(right)}",
        #negate(inner) => "-{show(inner)}"
    }
}

const main = () {
    let tree = #multiply({
        left = #add({ left = #number(1.0), right = #number(2.0) }),
        right = #negate(#number(4.0))
    })

    $println("{show(tree)} = {evaluate(tree)}")
}`,
		output: `(1.0 + 2.0) * -4.0 = -12.0`
	},
	{
		id: "settings",
		label: "Reading settings",
		source: `\
const setting = record { key: string, value: int }

const parse_setting = (line: string): setting!string {
    let parts = line.split("=")

    if (parts.len() != 2) {
        return #err("expected key = value, got '{line}'")
    }

    let key = parts[0].trim()
    let text = parts[1].trim()

    let value = text.parse_int() catch {
        return #err("'{text}' is not a number")
    }

    #ok({ key, value })
}

const main = () {
    let lines = ["width = 800", "height = tall", "fullscreen"]

    for (line in lines) {
        match (parse_setting(line)) {
            #ok(parsed) => $println("{parsed.key} is {parsed.value}"),
            #err(message) => $println("skipped: {message}")
        }
    }
}`,
		output: `\
width is 800
skipped: 'tall' is not a number
skipped: expected key = value, got 'fullscreen'`
	},
	{
		id: "downloads",
		label: "Downloads",
		source: `\
private std = $import("std")

const download = (name: string, milliseconds: int) {
    std.time.sleep(milliseconds)

    "{name} after {milliseconds} ms"
}

const main = () {
    // all three run at once
    let downloads = [
        async download("logo.png", 300),
        async download("index.html", 100),
        async download("app.wasm", 200)
    ]

    for (result in $all(downloads)) {
        $println("finished {result}")
    }

    let video = async download("video.mp4", 5000)

    match ($timeout(video, 1000)) {
        #some(result) => $println("finished {result}"),
        #none => $println("gave up on video.mp4 after a second")
    }
}`,
		output: `\
finished logo.png after 300 ms
finished index.html after 100 ms
finished app.wasm after 200 ms
gave up on video.mp4 after a second`
	}
];
