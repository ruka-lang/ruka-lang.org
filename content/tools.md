# Tools

Ruka comes with three tools. `rukaup` installs Ruka and keeps it up to date. `ruka` checks, builds, and tests your code. The editor plugins colour your code and show its errors as you type.

This page describes version 0.5.0, which adds interfaces for functions that work on many types, types made by copying another, conversions between records, arrays built from a loop, and `ruka run`. It runs on macOS on Apple silicon, and on Linux on aarch64 and x86-64 with glibc 2.31 or newer, which is Debian 11, Ubuntu 20.04 and later.

## Installing

Run this in a terminal:

```sh
curl -fsSL https://raw.githubusercontent.com/ruka-lang/ruka/main/install.sh | sh
```

It fetches the `rukaup` for your machine, which then installs the newest version of Ruka. Everything goes in the folder `~/.ruka`. On Linux, `curl` and `tar` must be installed, as they are on most systems.

At the end it prints a line to add to your shell's start file, which is `~/.zshrc` on macOS and usually `~/.bashrc` on Linux:

```sh
export PATH="$HOME/.ruka/bin:$HOME/.ruka/current/bin:$PATH"
```

Open a new terminal and check that it worked:

```sh
ruka version
```

```
ruka 0.5.0
```

### Another folder

To keep Ruka somewhere other than `~/.ruka`, set `RUKA_HOME` to the folder before installing, and keep it set afterwards.

```sh
export RUKA_HOME="$HOME/tools/ruka"
```

### Removing Ruka

Delete the `~/.ruka` folder, and take the `PATH` line out of your shell's start file.

## rukaup

`rukaup` installs versions of Ruka, keeps several side by side, and decides which one `ruka` is.

| Command | Does |
| --- | --- |
| `rukaup install` | installs the newest version |
| `rukaup install 0.5.0` | installs that version |
| `rukaup update` | installs the newest version and starts using it |
| `rukaup default 0.5.0` | starts using a version that is installed |
| `rukaup list` | shows the versions that are installed |
| `rukaup remove 0.4.0` | removes a version |
| `rukaup version` | prints the version of `rukaup` |
| `rukaup help` | prints the commands |

### Versions

A version is three numbers, such as `0.5.0`. The first one you install is the one in use. Installing another does not change that; `rukaup default` does.

```sh
rukaup list
```

```
0.4.0
0.5.0 (in use)
```

`rukaup update` is the short way to move to the newest version: it installs it if needed and starts using it.

Removing the version in use leaves none in use. Choose another with `rukaup default`.

### Where things are kept

```
~/.ruka/
    bin/rukaup
    toolchains/
        0.4.0/
        0.5.0/
    current
```

Each version has its own folder under `toolchains`, holding `ruka` and the standard library. `current` points at the version in use, which is how `ruka` on your `PATH` is always that one.

### Updating rukaup

Run the install command again. It fetches the newest `rukaup` and leaves your installed versions as they are.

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
| `ruka check hello.ruka` | reports the errors in a file and the files it imports, and writes nothing |
| `ruka run hello.ruka` | compiles a program and runs it |
| `ruka build hello.ruka` | compiles a program into `.ruka/build` |
| `ruka build --target x86_64-linux hello.ruka` | compiles a program for another machine |
| `ruka test hello.ruka` | runs the tests in a file |
| `ruka test` | runs the tests in every file under `src` and `tests` |
| `ruka version` | prints the version |
| `ruka lsp` | runs the language server, for an editor to talk to |

While a command works, a line in the terminal shows what it is doing, such as `checking 12 of 48 files`, and goes away when it is done.

A command ends with code 0 when it did what was asked, 1 when the code has errors or a test failed, and 2 when the command itself was wrong. `ruka run` ends with the code of the program it ran.

### Other machines

`ruka build` compiles for the machine it runs on. `--target` names another, and the program goes in a folder of that name, so it never takes the place of one for this machine.

```sh
ruka build --target x86_64-linux hello.ruka
```

The program is written to `.ruka/build/x86_64-linux/hello`, ready to copy to that machine. The machines are `aarch64-macos`, `aarch64-linux` and `x86_64-linux`.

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
const std = $import("std")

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

### What is not here yet

0.5.0 is an early release. The [reference](./reference.md) describes the whole language, and some of it is not built yet:

- **Packages.** The commands for them, `ruka new`, `ruka add` and `ruka remove`, come with them. Until then a command is given the file to work on.
- **Tasks,** which are `async` and `await`.
- **Arrays of an interface type,** and any other value whose type is an interface. An interface can be the type of a `const` parameter.
- **Methods the language uses.** Writing `format`, `eq`, `compare`, `iter`, `add` or `cast` for a type does not change how it prints, compares, loops, adds or converts in this version. `for` goes over arrays and ranges.
- **The methods of floats,** such as `sqrt`.

Using one of these gives an error, such as:

```
error: async is not built yet
  --> fetch.ruka:1:15
   |
 1 | const fetch = async (): int {
   |               ^^^^^^^^^^^^^^^
```

### Coming from an older version

In 0.5.0, a method attached to another name for a type belongs to that name alone.

- **The name becomes a type of its own.** After `const meters = f64`, a method declared with `(self: meters)` makes `meters` a copy of `f64`, where it used to add the method to `f64` itself. A value that is already an `f64` has to be converted with `$cast`, and the error is `expected an f64, found a meters` or the other way about.
- **A method cannot be added to a type from elsewhere by its own name,** as `(self: string)`. Give the type a name in your file, and attach the method to that.
- **`takes_self` is gone** from what `$type_info` gives for a method. The method's type says it: `(circle) () -> f64`.

Since 0.4.0, assigning a value always copies it. A growable array, a map, or a set is no longer shared by the names it is assigned to; to share one, pass it as a `var` parameter, or make a [reference](./reference.md) with `$ref`.

- **`clone()` is gone.** Assigning copies, so `var copy = items` does what `items.clone()` did. A view is copied into an array with `to_array()`. A call of `clone()` is the error `[]int has no method named clone`.
- **A part of a string is a `strand`.** `text[0..5]` and `text.trim()` give one, and a strand is not a string. Where a string is wanted, write `.to_string()` to copy it into one; the error says so.
- **A view only reads.** Changing the items of an array through a view is done with a `var` view parameter.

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

`ruka lsp` is a language server: a program an editor starts to learn about your code. The plugins below start it for you when `ruka` is on your `PATH`. It gives an editor four things:

- **Errors as you type.** The same errors `ruka check` reports, in every file you have open.
- **Go to definition.** Jump from a name to where it is declared, in your files or in the standard library. A method used through an interface leads to where the interface lists it.
- **Hover.** See a name's type, and its doc comment when it has one. A type shows how it is declared, a method used through an interface shows what the interface lists, and the functions, types and methods that come with the language say what they do.
- **Inlay hints.** Types shown after names the code does not give one, after parameters without a type, and after the names a pattern takes out, and the name of each parameter before the argument given for it.

Each kind of hint can be switched off in the editor's settings for the server, which are `inlayHints.types`, `inlayHints.parameterTypes`, `inlayHints.patterns` and `inlayHints.parameterNames`. Each is on unless it is set to `false`.

Any editor that speaks the Language Server Protocol can use it by running `ruka lsp` for files that end in `.ruka`.

### Neovim

[ruka.nvim](https://github.com/ruka-lang/ruka.nvim) adds highlighting, indentation, and the language server. It needs Neovim 0.12 or later and a C compiler.

With [lazy.nvim](https://github.com/folke/lazy.nvim):

```lua
{
    "ruka-lang/ruka.nvim",
    ft = "ruka",
    build = function()
        require("ruka").build()
    end
}
```

Opening a Ruka file starts the language server. `gd` goes to where a name is declared, `K` shows its type and doc comment, and inlay hints are shown in the file.

`:RukaBuild` builds the highlighting again after an update to the plugin.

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
