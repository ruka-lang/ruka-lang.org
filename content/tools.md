# Tools

Ruka comes with three tools. `rukaup` installs Ruka and keeps it up to date. `ruka` checks, builds, and tests your code. The editor plugins colour your code and show its errors as you type.

This page describes version 0.2.1, which takes types wherever a value goes, adds `$caller()`, and no longer takes the spellings of 0.1.0. It runs on macOS on Apple silicon.

## Installing

Run this in a terminal:

```sh
curl -fsSL https://raw.githubusercontent.com/ruka-lang/ruka/main/install.sh | sh
```

It fetches `rukaup`, which then installs the newest version of Ruka. Everything goes in the folder `~/.ruka`.

At the end it prints a line to add to your shell's start file, which is `~/.zshrc` unless you have changed your shell:

```sh
export PATH="$HOME/.ruka/bin:$HOME/.ruka/current/bin:$PATH"
```

Open a new terminal and check that it worked:

```sh
ruka version
```

```
ruka 0.2.1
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
| `rukaup install 0.2.1` | installs that version |
| `rukaup update` | installs the newest version and starts using it |
| `rukaup default 0.2.1` | starts using a version that is installed |
| `rukaup list` | shows the versions that are installed |
| `rukaup remove 0.2.0` | removes a version |
| `rukaup version` | prints the version of `rukaup` |
| `rukaup help` | prints the commands |

### Versions

A version is three numbers, such as `0.2.1`. The first one you install is the one in use. Installing another does not change that; `rukaup default` does.

```sh
rukaup list
```

```
0.2.0
0.2.1 (in use)
```

`rukaup update` is the short way to move to the newest version: it installs it if needed and starts using it.

Removing the version in use leaves none in use. Choose another with `rukaup default`.

### Where things are kept

```
~/.ruka/
    bin/rukaup
    toolchains/
        0.2.0/
        0.2.1/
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

`ruka build` compiles it. The program is written to a hidden `.ruka` folder beside you, under the file's name.

```sh
ruka build hello.ruka
.ruka/build/hello
```

```
Hello, world!
```

### Commands

| Command | Does |
| --- | --- |
| `ruka check hello.ruka` | reports the errors in a file and the files it imports, and writes nothing |
| `ruka build hello.ruka` | compiles a program into `.ruka/build` |
| `ruka test hello.ruka` | runs the tests in a file |
| `ruka test` | runs the tests in every file under `src` and `tests` |
| `ruka version` | prints the version |
| `ruka lsp` | runs the language server, for an editor to talk to |

A command ends with code 0 when it did what was asked, 1 when the code has errors or a test failed, and 2 when the command itself was wrong.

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

With no file, `ruka test` runs the tests of every file in the `src` and `tests` folders, grouped by file.

```
hello
    ok    add combines two numbers                  0.0 ms

other
    ok    one is one                                0.0 ms

2 passed, 0 failed, 0.0 s
```

### What is not here yet

0.2.1 is an early release. The [reference](./reference.md) describes the whole language, and some of it is not built yet: packages, interfaces, tasks, and building an array from a loop among them. Using one of these gives an error that says so.

```
error: interfaces are not built yet
  --> shapes.ruka:1:15
   |
 1 | const shape = interface {
   |               ^^^^^^^^^
```

The commands for packages, `ruka new`, `ruka add`, `ruka remove`, and `ruka run`, come with packages. Until then a command is given the file to work on.

### Coming from an older version

0.2.0 took the spellings of 0.1.0 beside its own. 0.2.1 no longer takes the first two here, and the error for each says what to write.

| Before | Now | Is |
| --- | --- | --- |
| `@println(value)` | `$println(value)` | a name from the prelude |
| `ref(point)` | `&point` | a shared value |
| `[]int` | `[&]int` | a view |
| `[..]int` | `[]int` | a growable array |

`[]int` changed its meaning: it was a view, and is now a growable array. `[..]int` still works as a growable array in 0.2.1, and becomes the type of a range in 0.3.0.

## Editors

### The language server

`ruka lsp` is a language server: a program an editor starts to learn about your code. The plugins below start it for you when `ruka` is on your `PATH`. It gives an editor three things:

- **Errors as you type.** The same errors `ruka check` reports, in every file you have open.
- **Go to definition.** Jump from a name to where it is declared, in your files or in the standard library.
- **Hover.** See a name's type, and its doc comment when it has one.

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

Opening a Ruka file starts the language server. `gd` goes to where a name is declared, and `K` shows its type and doc comment.

`:RukaBuild` builds the highlighting again after an update to the plugin.

To use a `ruka` that is not on your `PATH`, or to start no server:

```lua
require("ruka").setup({ server = { "~/tools/ruka/bin/ruka", "lsp" } })
require("ruka").setup({ server = false })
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
