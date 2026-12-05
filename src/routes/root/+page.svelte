<!-- Generated from docs/hdl.md by scripts/generate-docs.ts. Do not edit by hand. -->
<script lang="ts">
	import DocsShell, { type TocSection } from "$lib/components/DocsShell.svelte";
	import CodeBlock from "$lib/components/ui/codeBlock.svelte";

	const sections: TocSection[] = [
		{
			"id": "enabling-root",
			"title": "Enabling Root"
		},
		{
			"id": "blocks",
			"title": "Blocks",
			"children": [
				{
					"id": "registers",
					"title": "Registers"
				},
				{
					"id": "state-machines",
					"title": "State machines"
				},
				{
					"id": "loops-and-temporaries",
					"title": "Loops and temporaries"
				}
			]
		},
		{
			"id": "types",
			"title": "Types",
			"children": [
				{
					"id": "overflow",
					"title": "Overflow"
				},
				{
					"id": "bits",
					"title": "Bits"
				},
				{
					"id": "generic-widths",
					"title": "Generic widths"
				}
			]
		},
		{
			"id": "composition",
			"title": "Composition"
		},
		{
			"id": "multi-cycle-sequences",
			"title": "Multi-cycle sequences"
		},
		{
			"id": "using-blocks-from-software",
			"title": "Using blocks from software",
			"children": [
				{
					"id": "pins",
					"title": "Pins"
				}
			]
		},
		{
			"id": "simulation-and-tests",
			"title": "Simulation and tests"
		},
		{
			"id": "toolchain",
			"title": "Toolchain"
		},
		{
			"id": "builtins-and-prelude",
			"title": "Builtins and prelude"
		}
	];
</script>

<svelte:head><title>Root 💐 Ruka Programming Language</title></svelte:head>

<DocsShell title="Root" {sections}>
<h1>Root</h1>
<p>Root is Ruka's hardware description extension. Logic blocks are written in Ruka and composed the way <a href="/bloom">Bloom</a> composes components. Software then loads them onto an FPGA and uses their inputs and outputs like a record's fields. The compiler and synthesis tools handle placement, memory-mapped registers, DMA, and interrupts. The first targets are boards that pair a CPU with an FPGA, such as the Xilinx Zynq.</p>
<p>This page describes the design with examples. It is not a detailed specification; the base language is described in the <a href="/reference">reference</a>.</p>
<section id="enabling-root">
<h2 id="enabling-root">Enabling Root</h2>
<p>Root is a compiler extension, enabled per package in the <code>package.ruka</code> manifest. The manifest also names the board, whose definition provides its pins and resources.</p>
<CodeBlock code={`.{
    name = "blinky"
    version = "0.1.0"
    extensions = .{"root"}
    root = .{board = "zybo-z7-20"}
}`} />
</section>
<section id="blocks">
<h2 id="blocks">Blocks</h2>
<p>A block is a function that returns <code>block(T)</code>. Its parameters are input ports, and <code>T</code> is its output (a record for several outputs). The body describes what happens in one clock cycle.</p>
<CodeBlock code={`const add = (a: u8, b: u8): block(u9) {
    let wide: u9 = a
    wide + b
}`} />
<p>Clock and reset are implicit: each block has one clock domain and one reset. A block that needs several clocks declares them as named <code>~clock</code> parameters.</p>
<h3 id="registers">Registers</h3>
<p><code>reg</code> declares state that survives from one cycle to the next. A register starts at its initial value and returns to it on reset. Assigning to a register sets its value for the <em>next</em> cycle; everything else in the body is combinational wiring.</p>
<CodeBlock code={`const counter = (enable: bool): block(u8) {
    reg count: u8 = 0

    let current = count
    if (enable) count = count +% 1

    current
}`} />
<p>Three rules keep the timing visible in the code:</p>
<ul>
<li>A register cannot be read after it has been assigned on the same path, so outputs are computed before registers are updated.</li>
<li>A register is assigned at most once per path in a cycle. Defaults are written as <code>else</code> branches.</li>
<li>A register that is not assigned on a path keeps its value.</li>
</ul>
<h3 id="state-machines">State machines</h3>
<p>A state machine is a register holding a variant, and a <code>match</code> on it.</p>
<CodeBlock code={`const phase = variant { idle, busy, done }

const controller = (start: bool, finished: bool): block(record { busy: bool, count: u8 }) {
    reg state: phase = idle
    reg count: u8 = 0

    let outputs = .{busy = state == busy, count}

    match (state) {
        idle {
            if (start) state = busy
        }
        busy {
            count = count +% 1
            if (finished) state = done
        }
        done => state = idle
    }

    outputs
}`} />
<h3 id="loops-and-temporaries">Loops and temporaries</h3>
<p>A <code>for</code> loop in a block needs compile-time bounds. It is unrolled into parallel hardware, and <code>var</code> locals are temporaries within one cycle.</p>
<CodeBlock code={`const sum8 = (inputs: [8]u8): block(u11) {
    var sum: u11 = 0

    // eight adders, all in one cycle
    for (i in 0..8) {
        sum = sum + inputs[i]
    }

    sum
}`} />
</section>
<section id="types">
<h2 id="types">Types</h2>
<p>Blocks use fixed-size types: <code>bool</code>, integers of any width (<code>u3</code>, <code>i17</code>), fixed arrays (buses and memories; large ones become block RAM), records (bundles of signals), and variants (states, optionally with tag values). Dynamic arrays, strings, and <code>ref</code> are not available in hardware.</p>
<p>For numbers, Root adds a fixed-point type, such as <code>fixed(8, 8)</code> with eight integer and eight fractional bits. <code>f32</code> and <code>f64</code> also work, mapped to the vendor's floating-point cores, which are much larger and take several cycles.</p>
<h3 id="overflow">Overflow</h3>
<p>Hardware cannot panic, so overflow works differently in blocks than in software. Plain <code>+</code>, <code>-</code>, and <code>*</code> are allowed only where the compiler can prove they never overflow. Everywhere else, wrapping is written explicitly with <code>+%</code>, <code>-%</code>, and <code>*%</code>. In <code>sum8</code> above, eight <code>u8</code> values always fit in a <code>u11</code>, so plain <code>+</code> is accepted. In <code>counter</code>, <code>count + 1</code> could overflow, so it must be <code>count +% 1</code>.</p>
<h3 id="bits">Bits</h3>
<p>Integers index like arrays of bits: <code>value[15]</code> is a <code>u1</code>, and <code>instruction[26..32]</code> is a <code>u6</code>. <code>@concat(high, low)</code> joins integers into a wider one.</p>
<CodeBlock code={`const decode = (instruction: u32): block(record { opcode: u6, rs: u5, imm: u16 }) => .{
    opcode = instruction[26..32]
    rs = instruction[21..26]
    imm = instruction[0..16]
}

const swap_bytes = (word: u16): block(u16) => @concat(word[0..8], word[8..16])`} />
<h3 id="generic-widths">Generic widths</h3>
<p>Blocks can be generic over widths using compile-time parameters and the builtins <code>@uint(width)</code> and <code>@int(width)</code>.</p>
<CodeBlock code={`const adder = (const width: uint, a: @uint(width), b: @uint(width)): block(@uint(width + 1)) {
    let wide: @uint(width + 1) = a
    wide + b
}`} />
</section>
<section id="composition">
<h2 id="composition">Composition</h2>
<p>Blocks compose with tags, the same syntax Bloom uses for components. A tag creates an instance and evaluates to its outputs.</p>
<CodeBlock code={`const multiply_accumulate = (a: u16, b: u16, clear: bool): block(u40) {
    reg total: u40 = 0

    let product = <multiply {a} {b} />
    let current = total

    if (clear) {
        total = 0
    } else {
        total = total +% product
    }

    current
}`} />
<p>An unrolled <code>for</code> creates one instance per iteration:</p>
<CodeBlock code={`const filter_bank = (samples: [4]i16): block([4]i16) {
    var smoothed: [4]i16 = .{0, 0, 0, 0}

    for (i in 0..4) {
        smoothed[i] = <smoother sample={samples[i]} />
    }

    smoothed
}`} />
<p>A block body is a set of connections rather than a sequence of steps, so a name may be used before its <code>let</code>. This is how instances feed each other:</p>
<CodeBlock code={`const ring = (start: bool): block(u8) {
    let first = <stage input={second.out} {start} />
    let second = <stage input={first.out} start={false} />
    first.out
}`} />
</section>
<section id="multi-cycle-sequences">
<h2 id="multi-cycle-sequences">Multi-cycle sequences</h2>
<p>Some hardware is easier to describe as steps over time than cycle by cycle. A block may use <code>.await</code> from the base language's <a href="/reference#asynchronous-code">asynchronous code</a> to wait across cycles, and the compiler turns the body into a state machine. Root's prelude provides the waits: <code>until(condition)</code> waits until a condition holds, and <code>cycles(n)</code> waits <code>n</code> cycles.</p>
<p>A sequential block names its output record in its signature and sets its fields over time. Each output keeps its last value until it is set again, and <code>var</code> locals that live across waits become registers. When the body reaches its end, the block signals that it is done and starts again from the top.</p>
<CodeBlock code={`const uart_send = (data: u8, start: bool, const divider: uint): block(line: record { tx: u1, busy: bool }) {
    line.tx = 1
    line.busy = false
    until(start).await

    line.busy = true
    line.tx = 0                         // start bit
    cycles(divider).await

    for (i in 0..8) {
        line.tx = data[i]
        cycles(divider).await
    }

    line.tx = 1                         // stop bit
    cycles(divider).await
}`} />
</section>
<section id="using-blocks-from-software">
<h2 id="using-blocks-from-software">Using blocks from software</h2>
<p>Software running on the board's CPU loads a block onto the FPGA with <code>@load</code>, which returns a handle or an error. A block's compile-time parameters are passed as a record. Blocks are loaded and unloaded at runtime using partial reconfiguration, so a program uses FPGA space only for what it currently needs.</p>
<p>Every instance exposes its ports as fields. Writing an input writes a memory-mapped register; reading an output reads one.</p>
<CodeBlock code={`const pwm = (duty: u8): block(record { high: bool }) {
    reg phase: u8 = 0

    let outputs = .{high = phase < duty}
    phase = phase +% 1

    outputs
}

const main = (): !void {
    var led = @load(pwm, ~pins = .{high = board.leds[0]})?
    led.duty = 64                       // a quarter brightness
    ...
}`} />
<p>A sequential block can also be called as a task. <code>run</code> writes its inputs (arrays by DMA), starts it, and waits for its done interrupt, so the CPU is free for other tasks in the meantime.</p>
<CodeBlock code={`const dot = (a: [256]i16, b: [256]i16): block(out: record { sum: i40 }) {
    var total: i40 = 0

    for (i in 0..256) {
        let x: i40 = a[i]
        total = total +% x * b[i]
        cycles(1).await
    }

    out.sum = total
}

const similarity = (xs: [256]i16, ys: [256]i16): !i40 {
    let unit = @load(dot)?
    let result = unit.run(.{a = xs, b = ys}).await
    ok(result.sum)
}`} />
<p>A loaded block is unloaded when the code block that loaded it exits, like a task. To keep it longer, return or move the handle.</p>
<h3 id="pins">Pins</h3>
<p><code>board</code> in Root's prelude describes the manifest's board, with typed pins. Ports are bound to pins when a block is loaded, with <code>~pins</code>. The mapping is dynamic: the toolchain builds a pin switch into the static part of the design, so different blocks can use the same pins at different times, and <code>@load</code> fails if a pin is already in use.</p>
<p>For a fixed mapping, a constraints file is loaded into a <code>const</code> at compile time and passed as <code>~pins</code>, and the compiler checks it completely.</p>
<CodeBlock code={`const blink = (const period: uint): block(record { led: bool }) { ... }

const fixed_pins = constraints(@embed("blink.pins"))

const main = (): !void {
    let blinker = @load(blink, .{period = 50_000_000}, ~pins = fixed_pins)?
    ...
}`} />
</section>
<section id="simulation-and-tests">
<h2 id="simulation-and-tests">Simulation and tests</h2>
<p>In test builds, <code>@load</code> returns a simulated instance with the same fields and <code>run</code>, so code under test is the same code that runs on the board. Test builds add <code>step(n)</code> to advance the clock.</p>
<CodeBlock code={`test "counter counts while enabled" {
    var c = @load(controller)!
    c.start = true
    c.step(1)
    c.start = false
    c.step(3)
    std.testing.expect_eq(c.count, 3)
}`} />
</section>
<section id="toolchain">
<h2 id="toolchain">Toolchain</h2>
<p><code>ruka build</code> generates a hardware description for each block and synthesizes it with the open-source Yosys and nextpnr flow, producing a static design (bus interfaces, DMA, the pin switch) plus a partial bitstream per block. A synthesis tool written in Ruka is a long-term goal.</p>
</section>
<section id="builtins-and-prelude">
<h2 id="builtins-and-prelude">Builtins and prelude</h2>
<table>
<thead><tr><th>Name</th><th>Purpose</th></tr></thead>
<tbody>
<tr><td><code>@load(block, params, ~pins)</code></td><td>Load a block onto the FPGA (simulated in test builds) and return a handle.</td></tr>
<tr><td><code>@concat(high, low)</code></td><td>Join integers into a wider one.</td></tr>
<tr><td><code>until(condition)</code></td><td>In a sequential block, wait until the condition holds.</td></tr>
<tr><td><code>cycles(n)</code></td><td>In a sequential block, wait <code>n</code> clock cycles.</td></tr>
<tr><td><code>fixed(integer_bits, fraction_bits)</code></td><td>A fixed-point number type.</td></tr>
<tr><td><code>board</code></td><td>The manifest's board: its pins and resources.</td></tr>
<tr><td><code>constraints(text)</code></td><td>Parse a constraints file at compile time into a fixed pin mapping.</td></tr>
</tbody>
</table>
</section>
</DocsShell>

<style>
	table {
		border-collapse: collapse;
		width: 100%;
		margin: 16px 0;
		font-size: var(--fs-sm);
	}

	th,
	td {
		text-align: left;
		padding: 8px 12px;
		border-bottom: 1px solid var(--border);
		vertical-align: top;
	}

	th {
		font-weight: 600;
		color: var(--fg-muted);
		font-size: var(--fs-xs);
		text-transform: uppercase;
	}

	tbody tr:last-child td {
		border-bottom: 0;
	}

	ul {
		margin: 0 0 16px 24px;
		color: var(--fg);
		max-width: 70ch;
	}

	li + li {
		margin-top: 4px;
	}
</style>
