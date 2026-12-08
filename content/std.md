# Standard library

The standard library is the package `std`, which comes with Ruka. These pages list what the current release holds, module by module. More is planned, such as maps, sets, and maths.

## std

### Importing

`std` is imported by name, and its modules are reached through it.

```ruka
const std = @import("std")

const main = (): !void {
    let text = std.files.read("notes.txt")?

    std.console.out.println("{text.len()} bytes")
}
```

### Modules

| Module | Holds |
| --- | --- |
| [`std.check`](/std/check) | checks, for tests |
| [`std.console`](/std/console) | printing, and reading what the program is given |
| [`std.files`](/std/files) | files and folders |
| [`std.json`](/std/json) | reading and writing JSON |
| [`std.process`](/std/process) | the running program: its arguments, its environment, and how it ends |

## std.check

Checks, for `test` blocks. A check gives a result, so it is followed by `?`, and a test stops at the first check that fails.

### Functions

#### `equal`

`std.check.equal(actual, expected)`

Succeeds when the two values are equal. Otherwise it fails with an error that shows both, which the test report prints.

```ruka
const std = @import("std")

test "numbers add" {
    std.check.equal(1 + 2, 3)?
    std.check.equal("a" + "b", "ab")?
}
```

## std.console

The streams a program prints to, and the one it reads from.

### Values

#### `out`

`std.console.out`, a `stream`

Standard output. `@print` and `@println` write here too.

#### `error`

`std.console.error`, a `stream`

Standard error, for messages that are not the program's result.

#### `input`

`std.console.input`, a `source`

Standard input: what the program is given to read.

### Types

#### `stream`

Somewhere text can be printed to.

#### `source`

Somewhere text can be read from.

### Functions

#### `print`

`stream.print(value)`

Prints a value to the stream.

#### `println`

`stream.println(value)`

Prints a value to the stream, and ends the line.

```ruka
const std = @import("std")

const main = () {
    std.console.out.println("done")
    std.console.error.println("warning: nothing was changed")
}
```

#### `read_line`

`source.read_line(): ?string`

The next line, without the line end that closes it. It is `none` when there is nothing more to read.

```ruka
const std = @import("std")

const main = () {
    var count = 0

    while (some(line) = std.console.input.read_line()) {
        count = count + 1
    }

    @println("{count} lines")
}
```

#### `read_bytes`

`source.read_bytes(count: int): [..]u8`

The next `count` bytes. Fewer are given only when there are no more to read.

## std.files

Reading and writing whole files, and working with folders.

### Types

#### `error`

Why a file operation failed. `other` holds what the system said.

```ruka
const error = variant {
    not_found,
    permission_denied,
    is_directory,
    other: string
}
```

#### `entry`

One thing a folder holds: its name, and whether it is itself a folder.

```ruka
const entry = record {
    name: string,
    is_folder: bool
}
```

### Functions

#### `read`

`std.files.read(path: string): string!error`

The text of a file, which must be UTF-8.

```ruka
const std = @import("std")

const main = () {
    match (std.files.read("notes.txt")) {
        ok(text) => @println(text),
        err(not_found) => @println("there are no notes yet"),
        err(problem) => @println("could not read the notes: {problem}")
    }
}
```

#### `read_bytes`

`std.files.read_bytes(path: string): [..]u8!error`

The bytes of a file.

#### `write`

`std.files.write(path: string, text: string): void!error`

Makes a file hold the text, replacing what it held. The file is made when it is not there.

#### `write_bytes`

`std.files.write_bytes(path: string, bytes: []u8): void!error`

The same, from bytes.

#### `write_program`

`std.files.write_program(path: string, bytes: []u8): void!error`

Makes a file hold the bytes, as a file that may be run as a program.

#### `make_folder`

`std.files.make_folder(path: string): void!error`

Makes a folder, and the folders above it that are missing. A folder that is already there is left as it is.

#### `list`

`std.files.list(path: string): [..]entry!error`

What a folder holds, in order of name. What the folders inside it hold is not listed.

```ruka
const std = @import("std")

const main = (): !void {
    for (entry in std.files.list(".")?) {
        if (entry.is_folder) continue

        @println(entry.name)
    }
}
```

#### `remove`

`std.files.remove(path: string): void!error`

Removes a file or a link, or a folder that holds nothing.

#### `link`

`std.files.link(target: string, path: string): void!error`

Makes a link at `path` that stands for what is at `target`. A target that is not a full path is found from the folder the link is in.

## std.json

JSON text into a value, and a value into JSON text.

### Types

#### `value`

Anything JSON can say. An object keeps its members in the order they are written. A number is a `float`, which holds every whole number up to 2^53 exactly.

```ruka
const value = variant {
    null,
    boolean: bool,
    number: float,
    text: string,
    list: [..]value,
    object: [..]member
}
```

#### `member`

One member of an object: its name, and what it holds.

```ruka
const member = record {
    name: string,
    value: value
}
```

#### `error`

Why a text is not JSON, and the byte of the text where that was found.

```ruka
const error = record {
    message: string,
    place: int
}
```

### Functions

#### `decode`

`std.json.decode(text: string): value!error`

The value a JSON text says. Nothing but blanks may follow the value, and lists and objects may be up to 256 deep inside one another.

```ruka
const std = @import("std")

const name_of = (text: string): ?string {
    let found = std.json.decode(text) catch (problem) {
        return none
    }

    match (found.get("name")?) {
        text(name) => some(name),
        else => none
    }
}
```

#### `encode`

`std.json.encode(found: value): string`

A value as JSON text, with no blanks in it. A whole number is written with no fraction. A number JSON cannot say, an infinity or not a number, is written as `null`.

```ruka
const std = @import("std")

const main = () {
    let members: [..]std.json.member = {
        {name = "name", value = text("Ruka")},
        {name = "age", value = number(3.0)}
    }

    // prints {"name":"Ruka","age":3}
    @println(std.json.encode(object(members)))
}
```

#### `get`

`value.get(name: string): ?value`

The member of an object with that name. It is `none` when the object has none, or when the value is not an object.

## std.process

The running program: what it was started with, and how it ends.

### Types

#### `error`

Why a program could not be run. It is the same type as `std.files.error`.

### Functions

#### `arguments`

`std.process.arguments(): []string`

What was written after the program's name when it was started.

```ruka
const std = @import("std")

const main = (): !void {
    let arguments = std.process.arguments()

    if (arguments.len() != 1) {
        std.console.error.println("usage: count <file>")
        std.process.exit(2)
    }

    let text = std.files.read(arguments[0])?

    @println("{text.len()} bytes")
}
```

#### `variable`

`std.process.variable(name: string): ?string`

What a variable of the program's environment holds, or `none` when it is not set.

```ruka
let home = std.process.variable("HOME") or "/"
```

#### `path`

`std.process.path(): string`

The full path of the file the running program was started from.

#### `exit`

`std.process.exit(code: u8)`

Ends the program now with an exit code, which is 0 for success. Nothing deferred runs.

#### `run`

`std.process.run(path: string, arguments: []string): int!error`

Runs the program at `path` with the arguments, waits for it to end, and gives its exit code. What it prints goes where this program's own output goes. The path is the full path of the program: no folders are searched for it.

```ruka
const std = @import("std")

const main = (): !void {
    let code = std.process.run("/bin/ls", {"-l", "."})?

    @println("ls ended with code {code}")
}
```
