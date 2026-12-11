# Bloom

Bloom is a planned extension for building web apps in Ruka. This page is a first look at what it may be like; the details are not settled.

A package turns Bloom on in its `package.ruka`.

```ruka
{
    name = "todo-app",
    version = "0.1.0",
    extensions = {"bloom"}
}
```

## Components

A component is a function that returns markup. Its parameters are filled in from a tag's attributes, and `{…}` in markup inserts a value.

```ruka
const greeting = (name: string): view {
    <p>Hello, {name}!</p>
}

const header = (user: string): view {
    <header>
        <greeting name={user} />
    </header>
}
```

## State

A `var` in a component is its state. When it changes, the parts of the page that use it update.

```ruka
const counter = (): view {
    var count = 0

    <button onclick={() { count = count + 1 }}>
        clicked {count} times
    </button>
}
```

## Control flow

Markup uses Ruka's own `if`, `for`, and `match`.

```ruka
const todo_list = (todos: []todo): view {
    <ul>
        {for (todo in todos) <li>{todo.text}</li>}
    </ul>

    {if (todos.len() == 0) <p>Nothing left to do.</p>}
}
```

## Styling

A component's CSS goes in a `<style>` tag and applies only to that component.

```ruka
const progress = (percent: u8): view {
    <div class="track">
        <div class="bar" />
    </div>

    <style>
        .track { background: #eee; }
        .bar { width: {percent}%; height: 8px; }
    </style>
}
```

## Server code

Code in a `*.server.ruka` file runs only on the server. A page calls its functions like any others, and the call becomes a request.

```ruka
const todos = $import("todos.server.ruka")

const todo_page = (): view {
    let loading = async todos.list_todos()

    {await (loading) {
        pending => <p>Loading…</p>,
        ok(items) => <todo_list todos={items} />,
        err(e) => <p>Could not load: {e}</p>
    }}
}
```

Pages are files in `src/routes/`, and the folder names are the URLs.
