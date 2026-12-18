# Tools

Ruka is one tool, `ruka`. It checks, builds, and tests your code, manages packages, and installs new versions of itself. The editor plugins colour your code, show its errors as you type, and help you write it.

This page describes version 0.7.0, which adds tasks, with `async` and `await`, and with them network connections, an HTTP client and server, other programs read as they run, and the terminal. [Coming from an older version](#coming-from-an-older-version) lists what to change in code you already have. It runs on macOS on Apple silicon, and on Linux on aarch64 and x86-64 with glibc 2.35 or newer, which is Debian 12, Ubuntu 22.04 and later.

## Installing

Run this in a terminal:

```sh
curl -fsSL https://raw.githubusercontent.com/ruka-lang/ruka/main/install.sh | sh
```

It asks two things, and pressing Enter picks the usual answer to each:

- **Which version to install.** The latest, unless you type another.
- **Whether to put `ruka` on your `PATH`.** It adds a line to your shell's start file, such as `~/.zshrc`. When there is no start file, it offers to create one, and does so only when you answer `y`.

Everything else goes in the folder `~/.ruka`. On Linux, `curl` and `tar` must be installed, as they are on most systems.

If you would rather add the line yourself, answer `n` and it is printed for you:

```sh
export PATH="$HOME/.ruka/current/bin:$PATH"
```

Open a new terminal and check that it worked:

```sh
ruka version
```

```
ruka 0.7.0
```

### Another folder

To keep Ruka somewhere other than `~/.ruka`, set `RUKA_HOME` to the folder before installing, and keep it set afterwards.

```sh
export RUKA_HOME="$HOME/tools/ruka"
```

### Removing Ruka

Delete the `~/.ruka` folder, and take the `PATH` line out of your shell's start file.

## Versions of Ruka

`ruka self` installs versions of Ruka, keeps several side by side, and says which one is in use.

| Command | Does |
| --- | --- |
| `ruka self update` | installs the newest version and starts using it |
| `ruka self install` | lists the versions you can install |
| `ruka self install 0.7.0` | installs that version |
| `ruka self use 0.7.0` | starts using a version that is installed |
| `ruka self list` | shows the versions that are installed |
| `ruka self remove 0.6.0` | removes a version that is not in use |

Installing a version does not start using it, unless none is in use. `ruka self use` does. Versions before 0.6.0 cannot be installed this way.

### A version for each package

A package says in its [package file](#the-package-file) which versions of Ruka build it. When the version in use is not one of them, `ruka` uses the newest installed one that is, with nothing for you to do. When none is installed, it says which to install:

```
error: this package needs ruka 0.8.0 or newer, and this is 0.7.0
  --> package.ruka:4:12
   |
 4 |     ruka = #min("0.8.0")
   |            ^^^^^^^^^^^^^
   |
help: install it with `ruka self install 0.8.0`: ruka uses it for this package once it is there
```

### Where things are kept

```
~/.ruka/
    toolchains/
        0.6.0/
        0.7.0/
    current
    default
```

Each version has its own folder under `toolchains`, holding `ruka` and the standard library. `current` points at the version in use, which is how `ruka` on your `PATH` is always that one.

## The ruka tool

### A first build

Put a program in a file whose name ends in `.ruka`.

```ruka
const main = () {
    $println("Hello, world!")
}
```

`ruka run` compiles it and runs it.

```sh
ruka run hello.ruka
```

```
Hello, world!
```

What follows `--` is given to the program, as in `ruka run hello.ruka -- one two`, which reads it with `std.process.arguments()`.

`ruka build` only compiles. The program is written to a hidden `.ruka` folder beside you, under the file's name.

```sh
ruka build hello.ruka
.ruka/build/hello
```

### Commands

| Command | Does |
| --- | --- |
| `ruka new shapes` | makes a [package](#packages) in a new folder |
| `ruka check hello.ruka` | reports the errors in a file and the files it imports, and writes nothing |
| `ruka run hello.ruka` | compiles a program and runs it |
| `ruka build hello.ruka` | compiles a program into `.ruka/build` |
| `ruka build --target x86_64-linux hello.ruka` | compiles a program for another machine |
| `ruka build --release hello.ruka` | compiles a program for others to use |
| `ruka test hello.ruka` | runs the tests in a file |
| `ruka test` | runs the tests in every file under `src` and `tests` |
| `ruka add`, `ruka remove` | change what a package [depends on](#dependencies) |
| `ruka self` | installs and changes [versions of Ruka](#versions-of-ruka) |
| `ruka version` | prints the version |
| `ruka help` | prints the commands |
| `ruka lsp` | runs the language server, for an editor to talk to |

In the folder of a package, `check`, `run` and `build` need no file: they work on the whole package.

While a command works, a line in the terminal shows what it is doing, such as `checking 12 of 48 files`, and goes away when it is done.

A command ends with code 0 when it did what was asked, 1 when the code has errors or a test failed, and 2 when the command itself was wrong. `ruka run` ends with the code of the program it ran.

### Other machines

`ruka build` compiles for the machine it runs on. `--target` names another, and the program goes in a folder of that name, so it never takes the place of one for this machine.

```sh
ruka build --target x86_64-linux hello.ruka
```

The program is written to `.ruka/build/x86_64-linux/hello`, ready to copy to that machine. The machines are `aarch64-macos`, `aarch64-linux` and `x86_64-linux`.

### Debug builds and releases

`ruka build`, `ruka run` and `ruka test` make debug builds, for working on a program. `--release` makes one for the people who will use it, in a folder of its own.

```sh
ruka build --release hello.ruka
```

The program is written to `.ruka/build/release/hello`. Both kinds hold the names of your functions, so a debugger such as `lldb` or `gdb` can show them, and both stop at an overflow or an index out of range. Add `--strip` to leave the names out of a release, which makes it a little smaller. For now that is the only difference; faster code for releases is planned.

### Errors

An error shows the line it is about, marks the exact place, and says what is wrong.

```ruka
const main = () {
    // error: nothing here is named tru
    let ready = tru

    $println("{ready}")
}
```

```sh
ruka check hello.ruka
```

```
error: nothing here is named tru
  --> hello.ruka:3:17
   |
 3 |     let ready = tru
   |                 ^^^
```

`hello.ruka:3:17` is the file, the line, and the column. Every error in the program is reported, not only the first.

### Tests

A `test` sits in the same file as the code it checks.

```ruka
private std = $import("std")

const add = (a: int, b: int) {
    a + b
}

test "add combines two numbers" {
    std.check.equal(add(1, 2), 3)?
    std.check.equal(add(0, 0), 0)?
}
```

```sh
ruka test hello.ruka
```

```
ok    add combines two numbers                  0.0 ms

1 passed, 0 failed, 0.0 s
```

A test fails at the first check that does not hold, and shows what was expected, what was found, and where. Had the last check asked for 1:

```
FAIL  add combines two numbers                  0.0 ms
      expected 1, found 0
      hello.ruka:9

0 passed, 1 failed, 0.0 s
```

With no file, `ruka test` runs the tests of every file in the `src` and `tests` folders, grouped by file. A file in a folder is named with its folder.

```
hello
    ok    add combines two numbers                  0.0 ms

shapes/circle
    ok    a circle has no corners                   0.0 ms
    ok    a circle is as wide as twice its radius   0.0 ms
shapes/square
    ok    a square has four corners                 0.0 ms

4 passed, 0 failed, 0.0 s
```

In a terminal, `ok` is green and `FAIL` red, the test that is running is shown until it ends, and a name too long for the window is cut short. Set `NO_COLOR` to leave out the colours.

### Memory

A program frees the memory it no longer uses by itself. It does so each time it has taken as much new memory as it was using after the last time. The environment variable `RUKA_GC` changes how often, as a percentage of that: `RUKA_GC=200` lets the program take twice as much before it frees memory, which is faster and uses more, and `RUKA_GC=off` never frees it.

```sh
RUKA_GC=200 ./my_program
```

A function that calls itself without end runs out of stack, which stops the program:

```
panic: the program ran out of stack, most often since a function calls itself without end
```

A program has the stack your system gives, usually 8 MB. A package that needs more can ask for it with [`stack_megabytes`](#the-package-file).

## Packages

A package is a folder that holds a program, code for others to use, or both. Use one for anything larger than a file.

### A new package

```sh
ruka new shapes
cd shapes
ruka run
```

```
Hello from shapes
```

It holds a file that describes the package, and the code in `src`:

```
shapes/
    .gitignore
    package.ruka
    src/
        main.ruka
```

`ruka new --library units` makes a package for others to import in place of a program.

### The package file

`package.ruka` is a list of `const`s, each a plain value.

```ruka
const package = {
    name = "shapes",
    version = "0.1.0",
    ruka = #min("0.7.0")
}

const build = {
    program = "src/main.ruka"
}
```

`package` says what the package is. All three are needed.

| Setting | Holds |
| --- | --- |
| `name` | the name of the package, and of its program |
| `version` | three numbers, such as `"0.1.0"` |
| `ruka` | the versions of Ruka that build it: `#min("0.7.0")` for that one and any newer, or `#exact("0.7.0")` for only that one |

`build` says how it is built. Leave out what you do not need, but have a `program` or a `library`.

| Setting | Holds |
| --- | --- |
| `program` | the file a program starts in |
| `programs` | more than one program, as `[{ name = "draw", file = "src/draw.ruka" }]` |
| `library` | the file whose declarations other packages can use |
| `targets` | the machines `ruka build` builds for, as `["aarch64-macos", "x86_64-linux"]` |
| `strip` | `true` to leave the names of functions out of releases |
| `stack_megabytes` | how much stack its programs get, when the usual is not enough |
| `step_limit` | how many steps code that runs at compile time may take |

With `programs`, `ruka run draw` runs one by its name.

### Dependencies

A dependency is another package that yours uses. Add one from a git repository, or from a folder on your machine:

```sh
ruka add --git https://example.com/geometry
ruka add --path ../units
```

`ruka add --git` takes the newest version; `--version 1.2.0` picks one. Both write the dependency in `package.ruka`:

```ruka
const dependencies = [
    #git({ name = "geometry", url = "https://example.com/geometry", version = "1.2.0" }),
    #path({ name = "units", folder = "../units" })
]
```

Import it by its name to use what its library declares.

```ruka
private units = $import("units")

const main = () {
    $println("{units.add(2, 3)}")
}
```

`ruka remove geometry` takes one out again. To move to a newer version, run `ruka add` again or change the number.

Versions are exact, so a package never changes by itself. If two packages ask for different versions of a third, the newer is used when the two are compatible, which means the same first number, or before 1.0.0 the same first two. Otherwise it is an error.

### The lock file

When a package has git dependencies, `ruka` writes `lock.ruka` beside `package.ruka`. It records exactly which code was fetched, so everyone who builds your package gets the same. Commit it, and do not edit it.

What is fetched is kept in the package's `.ruka` folder, which can be deleted at any time. Fetching needs `git`.

### Sharing a package

Give it a `library`, push it to a git repository with `package.ruka` at the top, and tag each version, as `v0.1.0`. Anyone who can read the repository can then add it.

## What is not here yet

0.7.0 is an early release. The [reference](./reference.md) describes the whole language, and some of it is not built yet:

- **Arrays of an interface type,** and any other value whose type is an interface. An interface can be the type of a `const` parameter.
- **Methods the language uses.** Writing `format`, `eq`, `compare`, `iter`, `add` or `cast` for a type does not change how it prints, compares, loops, adds or converts in this version. `for` goes over arrays and ranges.
- **The methods of floats,** such as `sqrt`, and some of those of strings and arrays, such as `split` and `map`.
- **`|>`,** and `break` with a value.

Using one of these gives an error, such as:

```
error: the checker does not handle this yet
  --> pipe.ruka:6:14
   |
 6 |     $println(4 |> double)
   |              ^^^^^^^^^^^
```

## Coming from an older version

### To 0.7.0

Nothing changes in how code is written. Two mistakes that were let through are now errors, and `ruka check` finds each place:

- **A result that is dropped is an error wherever it is dropped,** also inside another value, as an array of results, and as the body of an `if` or a loop without braces. Handle it, or write `let _ =` to drop it on purpose.
- **`errdefer` in a function that cannot return an error** is an error, since it could never run. Use `defer`, or take it out.

### To 0.6.0

Two changes of syntax touch most files. `ruka check` finds each place, and its errors show what to write.

| Before | Now |
| --- | --- |
| `{1, 2, 3}` | `[1, 2, 3]` |
| `{x * x for (x in 0..5)}` | `[x * x for (x in 0..5)]` |
| `let {first, second} = numbers` | `let [first, second] = numbers` |
| `some(x)`, `none`, `ok(x)`, `err(e)` | `#some(x)`, `#none`, `#ok(x)`, `#err(e)` |
| `circle(2.0)`, for a tag without its type | `#circle(2.0)` |

```
error: an array is written in brackets
  --> old.ruka:3:13
   |
 3 |     let y = { 1, 2 }
   |             ^^^^^^^^
   |
help: write [1, 2]
```

A tag after its type, as `shape.circle(2.0)`, stays as it was, and so do the tags listed in a `variant`.

These change too:

- **`rukaup` is gone.** Run the [install command](#installing) again: it installs 0.6.0, removes `rukaup`, and puts the new folder on your `PATH`. Then take the old line, the one with `.ruka/bin`, out of your shell's start file. `ruka self` does what `rukaup` did.
- **Braces are always a record.** `{ quot, rem }` was an array where nothing said otherwise, and is now a record with those fields. Write `[quot, rem]` for the array.
- **Printed values look as they are written:** `[1, 2, 3]`, `point { x = 1, y = 2 }` and `#circle(2.0)`. Code that printed a tag to get its name now gets the `#` as well; use a `match` to write the name.
- **The type of a `const` parameter is always written:** `(const t: type, x: t)`, where `(const t, x: t)` was allowed.
- **A function that uses `?` and has no written result** wraps its last value in `#ok`. Where the error was a string, a string at the end was taken as the error. Write `#err(…)` for an error.
- **A parameter that is only compared with text, or added to it,** is now a `strand` and not a `string`. Write `string` where you need one.
- **An `if` without an `else`** can no longer be used as a value.
- **Some mistakes are found sooner:** a number used as an index and then as a float, or an operator used on a parameter that turns out to be a string.
- **A function that returns `!int` but never fails** can no longer be passed where `() -> int!string` is wanted. Write that type as its result.
- **On Linux, glibc 2.35 or newer is needed.** Debian 11 and Ubuntu 20.04 are older.

### To 0.5.0

A method attached to another name for a type belongs to that name alone.

- **The name becomes a type of its own.** After `const meters = f64`, a method declared with `(self: meters)` makes `meters` a copy of `f64`, where it used to add the method to `f64` itself. A value that is already an `f64` has to be converted with `$cast`, and the error is `expected an f64, found a meters` or the other way about.
- **A method cannot be added to a type from elsewhere by its own name,** as `(self: string)`. Give the type a name in your file, and attach the method to that.
- **`takes_self` is gone** from what `$type_info` gives for a method. The method's type says it: `(circle) () -> f64`.

### To 0.4.0

Assigning a value always copies it. A growable array, a map, or a set is no longer shared by the names it is assigned to; to share one, pass it as a `var` parameter, or make a [reference](./reference.md) with `$ref`.

- **`clone()` is gone.** Assigning copies, so `var copy = items` does what `items.clone()` did. A view is copied into an array with `to_array()`. A call of `clone()` is the error `[]int has no method named clone`.
- **A part of a string is a `strand`.** `text[0..5]` and `text.trim()` give one, and a strand is not a string. Where a string is wanted, write `.to_string()` to copy it into one; the error says so.
- **A view only reads.** Changing the items of an array through a view is done with a `var` view parameter.

### To 0.3.0

0.3.0 finished the change of spellings that 0.2.0 began. These are the spellings of 0.1.0, and what is written now.

| Before | Now | Is |
| --- | --- | --- |
| `@println(value)` | `$println(value)` | a name from the prelude |
| `ref(point)` | `&point` | a shared value |
| `[]int` | `[&]int` | a view |
| `[..]int` | `[]int` | a growable array |
| `range(int)` | `[..]int` | a range |

Two of them changed their meaning. `[]int` was a view and is now a growable array, and `[..]int` was a growable array and is now the type of a range. An array still written `[..]int` is an error that the array is not a range, as `expected [..]int, found []int`, and `range(int)` is `there is no type named range`.

## Editors

### The language server

`ruka lsp` is a language server: a program an editor starts to learn about your code. The plugins below start it for you when `ruka` is on your `PATH`. It gives an editor:

- **Errors as you type.** The same errors `ruka check` reports. In a package, they are shown for every file in it, so a change that breaks another file shows there at once.
- **Go to definition.** Jump from a name to where it is declared, in your files or in the standard library. A method used through an interface leads to where the interface lists it.
- **Find references.** List everywhere a name is used, in the whole package.
- **Rename.** Change a name everywhere it is used. A rename that would change what the code means is refused, with the reason. Names inside strings and comments are left alone.
- **Completion.** After a `.`, the fields and methods of a value, or what a type or a file has. After a `#`, the tags that fit. Inside a record, the fields not written yet.
- **Hover.** See a name's type, and its doc comment when it has one. A type shows how it is declared, a method used through an interface shows what the interface lists, and the functions, types and methods that come with the language say what they do.
- **Inlay hints.** Types shown after names the code does not give one, after parameters without a type, and after the names a pattern takes out, and the name of each parameter before the argument given for it.

Each kind of hint can be switched off in the editor's settings for the server, which are `inlayHints.types`, `inlayHints.parameterTypes`, `inlayHints.patterns` and `inlayHints.parameterNames`. Each is on unless it is set to `false`.

A package is checked with the version of Ruka its package file asks for. After changing that, restart the server.

Any editor that speaks the Language Server Protocol can use it by running `ruka lsp` for files that end in `.ruka`.

### Neovim

[ruka.nvim](https://github.com/ruka-lang/ruka.nvim) adds highlighting, indentation, and the language server. It needs Neovim 0.12 or later, `git` and a C compiler.

With [lazy.nvim](https://github.com/folke/lazy.nvim):

```lua
{
    "ruka-lang/ruka.nvim",
    ft = "ruka"
}
```

The first Ruka file you open is highlighted after a moment, once the plugin has built what it needs.

Opening a Ruka file starts the language server, through Neovim's built-in client, and shows inlay hints in the file. Completion comes from the server, so it works with a completion plugin such as [nvim-cmp](https://github.com/hrsh7th/nvim-cmp).

To use a `ruka` that is not on your `PATH`, or to start no server:

```lua
require("ruka").setup({ server = { "~/tools/ruka/bin/ruka", "lsp" } })
require("ruka").setup({ server = false })
```

To switch off a kind of hint, or not show hints at all:

```lua
require("ruka").setup({
    inlay_hints = {
        enabled = true,
        parameter_names = false
    }
})
```

### Zed

[zed-ruka](https://github.com/ruka-lang/zed-ruka) adds highlighting, bracket matching, indentation, the outline panel, and the language server. Zed builds it when it is installed, which needs Rust installed through [rustup](https://rustup.rs).

It is not in Zed's list of extensions yet, so for now it is installed from a copy of its repository:

```sh
git clone https://github.com/ruka-lang/zed-ruka
```

In Zed, run `zed: install dev extension` from the command palette and choose the `zed-ruka` folder.

To use a `ruka` that is not on your `PATH`, name it in Zed's settings:

```json
{
    "lsp": {
        "ruka": {
            "binary": { "path": "/Users/you/tools/ruka/bin/ruka" }
        }
    }
}
```

Zed shows inlay hints when they are switched on. To show them for Ruka, and to switch off a kind of hint:

```json
{
    "languages": {
        "Ruka": {
            "inlay_hints": { "enabled": true }
        }
    },
    "lsp": {
        "ruka": {
            "settings": {
                "inlayHints": { "parameterNames": false }
            }
        }
    }
}
```
