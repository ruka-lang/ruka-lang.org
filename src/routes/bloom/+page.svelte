<!-- Generated from docs/web.md by scripts/generate-docs.ts. Do not edit by hand. -->
<script lang="ts">
	import DocsShell, { type TocSection } from "$lib/components/DocsShell.svelte";
	import CodeBlock from "$lib/components/ui/codeBlock.svelte";

	const sections: TocSection[] = [
		{
			"id": "enabling-bloom",
			"title": "Enabling Bloom"
		},
		{
			"id": "components",
			"title": "Components"
		},
		{
			"id": "state-and-reactivity",
			"title": "State and reactivity",
			"children": [
				{
					"id": "shared-state",
					"title": "Shared state"
				}
			]
		},
		{
			"id": "props-events-and-binding",
			"title": "Props, events, and binding"
		},
		{
			"id": "children",
			"title": "Children"
		},
		{
			"id": "control-flow-in-markup",
			"title": "Control flow in markup"
		},
		{
			"id": "styling",
			"title": "Styling"
		},
		{
			"id": "asynchronous-work",
			"title": "Asynchronous work"
		},
		{
			"id": "application-structure",
			"title": "Application structure",
			"children": [
				{
					"id": "routing",
					"title": "Routing"
				},
				{
					"id": "server-code",
					"title": "Server code"
				},
				{
					"id": "loading-data",
					"title": "Loading data"
				}
			]
		},
		{
			"id": "compilation-and-runtime",
			"title": "Compilation and runtime"
		},
		{
			"id": "builtins",
			"title": "Builtins"
		}
	];
</script>

<svelte:head><title>Bloom 💐 Ruka Programming Language</title></svelte:head>

<DocsShell title="Bloom" {sections}>
<h1>Bloom</h1>
<p>Bloom is Ruka's web framework: HTML-like components written in Ruka, in the style of Svelte. It is a compiler extension, not a library. A package that enables it gets markup syntax, scoped CSS, file-based routing, and server functions, and the compiler builds both the browser code and the server.</p>
<p>This page describes the design with examples. It is not a detailed specification; the base language is described in the <a href="/reference">reference</a>.</p>
<section id="enabling-bloom">
<h2 id="enabling-bloom">Enabling Bloom</h2>
<p>Extensions are opt-in per package, in the <code>package.ruka</code> manifest. Every file in the package can then use Bloom's syntax, builtins, and prelude. Nothing of Bloom lives in <code>std</code>.</p>
<CodeBlock code={`.{
    name = "todo-app"
    version = "0.1.0"
    extensions = .{"bloom"}
}`} />
</section>
<section id="components">
<h2 id="components">Components</h2>
<p>A component is a function that returns a <code>view</code>. Markup tags are Ruka expressions, and <code>&#123;…&#125;</code> holes inside them take any expression. A block whose result is a <code>view</code> collects each tag it contains, one per line, so a component may return several elements without a wrapper.</p>
<CodeBlock code={`const greeting = (name: string): view => <p>Hello, {name}!</p>`} />
<p>Parameters are the component's props. A tag fills them by name from its attributes; tags have no positional form. Quoted attribute values are strings with interpolation, and braces take any expression. <code>&lt;badge &#123;label&#125; /&gt;</code> is shorthand for <code>label=&#123;label&#125;</code>.</p>
<CodeBlock code={`const badge = (label: string, ~tone: ?string): view =>
    <span class="badge {tone or "plain"}">{label}</span>

const header = (user: string): view {
    let label = "admin"

    <header>
        <greeting name={user} />
        <badge {label} tone="warning" />
    </header>
}`} />
<p>As in ordinary calls, an optional <code>?T</code> parameter may be left out and is then <code>none</code>.</p>
</section>
<section id="state-and-reactivity">
<h2 id="state-and-reactivity">State and reactivity</h2>
<p>A component body runs once, to build its part of the page. Afterwards only the markup that depends on changed state updates; there is no virtual DOM and no re-running of the whole component.</p>
<p>Every <code>var</code> in a component body is state. Bloom tracks changes through the mutations Ruka already makes visible: assignments, <code>var self</code> method calls, and <code>var</code> arguments. State needs no wrapper type.</p>
<CodeBlock code={`const counter = (): view {
    var count = 0

    <button onclick={() => count = count + 1}>
        clicked {count} times
    </button>
}`} />
<p>A component-level <code>let</code> that reads state is derived: it recomputes when that state changes.</p>
<CodeBlock code={`const cart = (): view {
    var items: [..]item = .{}
    let total = sum(items.map() (i) => i.price)

    <p>{items.len()} items, total {total}</p>
}`} />
<p><code>@effect() &#123; … &#125;</code> runs side effects. It reruns whenever the state it reads changes; its dependencies are inferred. A function it returns runs as cleanup before the next run and when the component is removed.</p>
<CodeBlock code={`const inbox = (): view {
    var unread = 0
    var width = window.inner_width

    @effect() {
        document.title = "{unread} unread"
    }

    @effect() {
        let listener = window.add_event_listener("resize") () => width = window.inner_width
        () => listener.remove()
    }

    <p>{unread} unread, window is {width}px wide</p>
}`} />
<h3 id="shared-state">Shared state</h3>
<p>State shared between components is a <code>ref(T)</code>; Bloom tracks changes through it the same way. For deep trees, an ancestor offers a value with <code>@provide(value)</code> and a descendant receives it with <code>@context(T)</code>.</p>
<CodeBlock code={`const app = (): view {
    var current = ref(theme.light)
    @provide(current)

    <dashboard />
}

const theme_toggle = (): view {
    var current = @context(ref(theme))

    <button onclick={() => current.toggle()}>{current.name()}</button>
}`} />
</section>
<section id="props-events-and-binding">
<h2 id="props-events-and-binding">Props, events, and binding</h2>
<p>Events are ordinary function props. HTML elements take their HTML attribute names (<code>onclick</code>, <code>oninput</code>); components declare callback parameters and call them.</p>
<CodeBlock code={`const stepper = (value: int, ~on_change: ?(int) -> void): view {
    let change = (by: int) {
        if (some(notify) = on_change) {
            notify(value + by)
        }
    }

    <div>
        <button onclick={() => change(-1)}>-</button>
        {value}
        <button onclick={() => change(1)}>+</button>
    </div>
}`} />
<p>Two-way binding reuses Ruka's call-site <code>var</code> marker. On an element, <code>value=&#123;var name&#125;</code> keeps the element and the variable in sync. A component that takes a <code>var</code> parameter can update its caller's state directly.</p>
<CodeBlock code={`const slider = (var value: int, max: int): view =>
    <input type="range" {max} value={var value} />

const mixer = (): view {
    var name = ""
    var volume = 50

    <form>
        <input value={var name} />
        <slider value={var volume} max={100} />
        <p>{name} at {volume}%</p>
    </form>
}`} />
</section>
<section id="children">
<h2 id="children">Children</h2>
<p>Content between a component's tags is its <code>children: view</code> parameter, rendered with <code>&#123;children&#125;</code>. Content that needs data from the component is a function, and other named sections are view-typed props.</p>
<CodeBlock code={`const card = (title: string, children: view, ~footer: ?view): view {
    <section class="card">
        <h2>{title}</h2>
        {children}
        {footer}
    </section>
}

const item_list = (const t: type, items: []t, children: (t) -> view): view {
    <ul>
        {for (item in items) <li>{children(item)}</li>}
    </ul>
}

const page = (todos: []todo): view {
    <card title="Today" footer={<p>{todos.len()} left</p>}>
        <item_list items={todos}>
            {(todo) => <span>{todo.text}</span>}
        </item_list>
    </card>
}`} />
</section>
<section id="control-flow-in-markup">
<h2 id="control-flow-in-markup">Control flow in markup</h2>
<p>Holes take ordinary Ruka <code>if</code>, <code>for</code>, and <code>match</code> expressions. A keyed list names its key in the loop header with <code>by</code>, so Bloom can move existing elements instead of rebuilding them.</p>
<CodeBlock code={`const todo_list = (todos: []todo, filter: filter): view {
    <ul>
        {for (todo in todos by todo.id) <li>{todo.text}</li>}
    </ul>

    {match (filter) {
        all => <p>Showing everything</p>
        done => <p>Showing finished items</p>
        open => <p>Showing open items</p>
    }}
}`} />
<p>A hole renders nothing for <code>void</code> (an <code>if</code> without <code>else</code>) and for <code>none</code>, and renders the payload of <code>some(view)</code>, so an optional section is simply <code>&#123;footer&#125;</code>. There is no fragment syntax: inside markup, a <code>&#123; … &#125;</code> body collects each tag it contains as a child, one per line.</p>
<CodeBlock code={`{if (signed_in) {
    <avatar user={user} />
    <logout />
}}`} />
</section>
<section id="styling">
<h2 id="styling">Styling</h2>
<p>A component's CSS goes in a <code>&lt;style&gt;</code> element in its markup and is written as plain CSS. It is scoped to the component: the compiler adds a generated class to the component's elements and rewrites the selectors. <code>:global(…)</code> opts a selector out of scoping.</p>
<p>CSS property values may contain <code>&#123;expr&#125;</code> holes that read component state and update with it. They are compiled to CSS custom properties.</p>
<CodeBlock code={`const progress = (percent: u8): view {
    <div class="track">
        <div class="bar" />
    </div>

    <style>
        .track { background: #eee; border-radius: 4px; }
        .bar { width: {percent}%; height: 8px; background: rebeccapurple; }
        :global(body.dark) .track { background: #333; }
    </style>
}`} />
<p><code>class</code> takes a list of strings. Conditional entries use <code>if</code>, and entries that are <code>void</code> or <code>none</code> drop out.</p>
<CodeBlock code={`<li class={.{"item", if (todo.done) "done"}}>{todo.text}</li>`} />
<p>App-wide stylesheets (resets, fonts, theme variables) are plain <code>.css</code> files, included with <code>@stylesheet("app.css")</code>, usually in the root layout.</p>
</section>
<section id="asynchronous-work">
<h2 id="asynchronous-work">Asynchronous work</h2>
<p>Bloom uses the base language's tasks (see <a href="/reference#asynchronous-code">Asynchronous code</a>). <code>async f(x)</code> starts a call as a <code>task(T)</code>, and markup shows a task with an <code>&#123;await (task) &#123; … &#125;&#125;</code> hole, shaped like <code>match</code>. Its arms are <code>pending</code> and patterns on the task's result, and it re-renders when the task finishes.</p>
<CodeBlock code={`const todos = @import("todos.server.ruka")

const todo_page = (): view {
    let loading = async todos.list_todos()

    {await (loading) {
        pending => <spinner />
        ok(items) => <todo_list todos={items} filter={all} />
        err(e) => <p class="error">Could not load: {e}</p>
    }}
}`} />
<p>A task started in a component belongs to it: if the component is removed before the task finishes, the task is cancelled.</p>
</section>
<section id="application-structure">
<h2 id="application-structure">Application structure</h2>
<h3 id="routing">Routing</h3>
<p>Routes are files. The compiler reads <code>src/routes/</code> at compile time and generates the router:</p>
<pre class="plain"><code>{`src/routes/
    layout.ruka              wraps every page below it
    page.ruka                /
    blog/
        page.ruka            /blog
        blog.server.ruka     server-only code for the blog routes
        [slug]/
            page.ruka        /blog/:slug`}</code></pre>
<p>A <code>page.ruka</code> declares <code>page</code>, a component. A <code>layout.ruka</code> declares <code>layout</code>, a component that receives the page as its children. Path parameters such as <code>[slug]</code> fill parameters of the same name on the page and on its <code>load</code> function.</p>
<CodeBlock code={`// src/routes/layout.ruka
const layout = (children: view): view {
    @stylesheet("app.css")

    <nav><a href="/">Home</a> <a href="/blog">Blog</a></nav>
    <main>{children}</main>
}`} />
<h3 id="server-code">Server code</h3>
<p>Everything in a <code>*.server.ruka</code> file is server-only and never ships to the browser. Browser code imports such a file as usual, and calls to its functions become typed network requests. Database access and secrets therefore live only in server files. Because a request can fail, a server function called from the browser returns a result (<code>!T</code>), and network failures arrive as its <code>err</code>.</p>
<CodeBlock code={`// src/routes/blog/blog.server.ruka
const db = @import("../../db.server.ruka")

const find_post = (slug: string): !post => db.posts.find(slug)
const add_comment = (slug: string, text: string): !void => db.comments.insert(slug, text)`} />
<h3 id="loading-data">Loading data</h3>
<p>A route may declare a <code>load</code> function. It runs before the page renders, and its result is passed to the page as its <code>data</code> parameter. Components may also call server functions directly wherever they need data.</p>
<CodeBlock code={`// src/routes/blog/[slug]/page.ruka
const blog = @import("../blog.server.ruka")

const load = (slug: string): !post => blog.find_post(slug)

const page = (data: post): view {
    var comment = ""
    var status = ""

    let send = () {
        blog.add_comment(data.slug, comment) catch e => status = "Could not send: {e}"
    }

    <article>
        <h1>{data.title}</h1>
        {data.body}

        <textarea value={var comment} />
        <button onclick={send}>Comment</button>
        <p>{status}</p>
    </article>
}`} />
</section>
<section id="compilation-and-runtime">
<h2 id="compilation-and-runtime">Compilation and runtime</h2>
<ul>
<li><strong>Browser:</strong> components compile to WebAssembly, using the browser's built-in garbage collector, plus a small JavaScript runtime for DOM access. A JavaScript target is also available.</li>
<li><strong>Server:</strong> server code compiles to a native Ruka server binary. Pages render to HTML on the server and then hydrate in the browser, so the first load is fast and works before the WebAssembly arrives. A route can opt out to render only in the browser.</li>
<li><strong>Browser APIs:</strong> Bloom's prelude has typed bindings generated from the browser's WebIDL descriptions, such as <code>window.inner_width</code> and <code>local_storage.set("theme", "dark")</code>. There is no raw JavaScript escape hatch; APIs that are missing are added to the bindings.</li>
</ul>
</section>
<section id="builtins">
<h2 id="builtins">Builtins</h2>
<table>
<thead><tr><th>Builtin</th><th>Purpose</th></tr></thead>
<tbody>
<tr><td><code>@effect() &#123; … &#125;</code></td><td>Run a side effect, again whenever the state it reads changes.</td></tr>
<tr><td><code>@provide(value)</code></td><td>Offer a value to every descendant component.</td></tr>
<tr><td><code>@context(T)</code></td><td>Receive the nearest provided value of type <code>T</code>.</td></tr>
<tr><td><code>@stylesheet(path)</code></td><td>Include a plain CSS file.</td></tr>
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
