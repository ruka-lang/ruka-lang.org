# Standard library

The standard library is the package `std`, which comes with Ruka. These pages list what the current release holds, module by module. More is planned, such as maths.

## std

### Importing

`std` is imported by name, and its modules are reached through it.

```ruka
const std = $import("std")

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
| [`std.map`](/std/map) | maps from keys to values |
| [`std.memory`](/std/memory) | the memory the program uses |
| [`std.process`](/std/process) | the running program: its arguments, its environment, and how it ends |
| [`std.set`](/std/set) | sets of items, each held once |
| [`std.time`](/std/time) | measuring how long something takes |

## std.check

Checks, for `test` blocks. A check gives a result, so it is followed by `?`, and a test stops at the first check that fails.

### Functions

#### `equal`

`std.check.equal(actual, expected)`

Succeeds when the two values are equal. The two have the same type, which can be any type `==` works on. Otherwise it fails with an error that shows both and the line of the check, which the test report prints.

```ruka
const std = $import("std")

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

Standard output. `$print` and `$println` write here too.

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
const std = $import("std")

const main = () {
    std.console.out.println("done")
    std.console.error.println("warning: nothing was changed")
}
```

#### `read_line`

`source.read_line(): ?string`

The next line, without the line end that closes it. It is `#none` when there is nothing more to read.

```ruka
const std = $import("std")

const main = () {
    var count = 0

    while (#some(line) = std.console.input.read_line()) {
        count = count + 1
    }

    $println("{count} lines")
}
```

#### `read_bytes`

`source.read_bytes(count: int): []u8`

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
const std = $import("std")

const main = () {
    match (std.files.read("notes.txt")) {
        #ok(text) => $println(text),
        #err(#not_found) => $println("there are no notes yet"),
        #err(problem) => $println("could not read the notes: {problem}")
    }
}
```

#### `read_bytes`

`std.files.read_bytes(path: string): []u8!error`

The bytes of a file.

#### `write`

`std.files.write(path: string, text: string): void!error`

Makes a file hold the text, replacing what it held. The file is made when it is not there.

#### `write_bytes`

`std.files.write_bytes(path: string, bytes: [&]u8): void!error`

The same, from bytes.

#### `write_program`

`std.files.write_program(path: string, bytes: [&]u8): void!error`

Makes a file hold the bytes, as a file that may be run as a program.

#### `make_folder`

`std.files.make_folder(path: strand): void!error`

Makes a folder, and the folders above it that are missing. A folder that is already there is left as it is.

#### `list`

`std.files.list(path: string): []entry!error`

What a folder holds, in order of name. What the folders inside it hold is not listed.

```ruka
const std = $import("std")

const main = (): !void {
    for (entry in std.files.list(".")?) {
        if (entry.is_folder) continue

        $println(entry.name)
    }
}
```

#### `remove`

`std.files.remove(path: string): void!error`

Removes a file or a link, or a folder that holds nothing.

#### `remove_folder`

`std.files.remove_folder(path: string): void!error`

Removes a folder and everything in it. A link is removed itself, and what it stands for is left. A folder that is not there is left alone.

#### `link`

`std.files.link(target: string, path: string): void!error`

Makes a link at `path` that stands for what is at `target`. A target that is not a full path is found from the folder the link is in.

#### `real_path`

`std.files.real_path(path: strand): string!error`

The full path of a file or folder, with every link followed and every `.` and `..` taken out. The same file has the same real path however it is reached.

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
    list: []value,
    object: []member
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
const std = $import("std")

const name_of = (text: string): ?string {
    let found = std.json.decode(text) catch (problem) {
        return #none
    }

    match (found.get("name")?) {
        #text(name) => #some(name),
        else => #none
    }
}
```

#### `encode`

`std.json.encode(found: value): string`

A value as JSON text, with no blanks in it. A whole number is written with no fraction. A number JSON cannot say, an infinity or not a number, is written as `null`.

```ruka
const std = $import("std")

const main = () {
    let members: []std.json.member = [
        { name = "name", value = #text("Ruka") },
        { name = "age", value = #number(3.0) }
    ]

    // prints {"name":"Ruka","age":3}
    $println(std.json.encode(#object(members)))
}
```

#### `get`

`value.get(name: string): ?value`

The member of an object with that name. It is `#none` when the object has none, or when the value is not an object.

## std.map

Maps from keys to values. `std.map(K, V)` is the type of a map from keys of the type `K` to values of the type `V`.

A key is a string, a rune, a bool, an integer, or a record, a variant or a fixed array made of those. Any other key type is a compile error. The order of the keys is not fixed.

A map is copied when it is assigned, like a growable array: changing the copy does not change the original.

```ruka
const std = $import("std")

const main = () {
    var ages = std.map(string, int).empty()

    ages.set("ana", 31)
    ages.set("bo", 27)

    // #some(31)
    $println("{ages.get("ana")}")
}
```

### Functions

#### `empty`

`std.map(K, V).empty(): std.map(K, V)`

A map with no keys.

#### `from`

`std.map(K, V).from(values): std.map(K, V)`

A map of what `values` holds: an array of records with the fields `key` and `value`, or, for a map whose keys are strings, a record whose field names are the keys.

```ruka
let names = std.map(int, string).from([
    { key = 1, value = "one" },
    { key = 2, value = "two" }
])

let scores = std.map(string, int).from({ dave = 35, george = 27 })
```

#### `get`

`map.get(key: K): ?V`

The value a key is set to, or `#none` when it is not set.

#### `set`

`map.set(key: K, value: V)`

Sets a key to a value, in place of any value it had. The map has to be a `var`.

#### `remove`

`map.remove(key: K): ?V`

Removes a key, and gives the value it had, or `#none` when it was not set. The map has to be a `var`.

#### `has`

`map.has(key: K): bool`

Whether a key is set.

#### `len`

`map.len(): int`

How many keys are set.

#### `is_empty`

`map.is_empty(): bool`

Whether no key is set.

#### `keys`

`map.keys(): []K`

The keys that are set.

#### `values`

`map.values(): []V`

The values, in the order `keys` gives the keys.

#### `entries`

`map.entries(): []record { key: K, value: V }`

Each key with its value, in the order `keys` gives the keys.

## std.memory

The memory the program uses. Ruka frees memory the program can no longer reach by itself; these functions are for watching it work, in programs and tests.

```ruka
const std = $import("std")

const main = () {
    std.memory.collect()

    $println("{std.memory.in_use()} bytes in use")
}
```

### Functions

#### `collect`

`std.memory.collect(): void`

Frees every block of memory the program can no longer reach, now.

#### `in_use`

`std.memory.in_use(): int`

How many bytes the program's memory takes, counting what it can no longer reach that has not been freed yet.

## std.process

The running program: what it was started with, and how it ends.

### Types

#### `error`

Why a program could not be run. It is the same type as `std.files.error`.

#### `ending`

How a program ended: its exit code, and what it printed to standard output.

```ruka
const ending = record {
    code: int,
    text: string
}
```

### Functions

#### `arguments`

`std.process.arguments(): [&]string`

What was written after the program's name when it was started.

```ruka
const std = $import("std")

const main = (): !void {
    let arguments = std.process.arguments()

    if (arguments.len() != 1) {
        std.console.error.println("usage: count <file>")
        std.process.exit(2)
    }

    let text = std.files.read(arguments[0])?

    $println("{text.len()} bytes")
}
```

#### `variable`

`std.process.variable(name: string): ?string`

What a variable of the program's environment holds, or `#none` when it is not set.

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

`std.process.run(path: string, arguments: [&]string): int!error`

Runs the program at `path` with the arguments, waits for it to end, and gives its exit code. What it prints goes where this program's own output goes. The path is the full path of the program: no folders are searched for it.

```ruka
const std = $import("std")

const main = (): !void {
    let code = std.process.run("/bin/ls", ["-l", "."])?

    $println("ls ended with code {code}")
}
```

#### `output`

`std.process.output(path: string, arguments: [&]string): ending!error`

Runs a program as `run` does, and gives what it printed to standard output along with its exit code. What it prints to standard error goes where this program's does.

```ruka
const std = $import("std")

const main = (): !void {
    let found = std.process.output("/bin/date", [])?

    $println("it is {found.text.trim()}")
}
```

## std.set

Sets of items, each held once. `std.set(T)` is the type of a set of items of the type `T`, which can be any type a [map](/std/map) key can be. Like a map, a set is copied when it is assigned.

```ruka
const std = $import("std")

const main = () {
    var seen = std.set(string).from(["a", "b", "a"])

    seen.add("c")

    // 3
    $println("{seen.len()}")
}
```

### Functions

#### `empty`

`std.set(T).empty(): std.set(T)`

A set with no items.

#### `from`

`std.set(T).from(items: []T): std.set(T)`

A set of the items of an array.

#### `add`

`set.add(item: T)`

Adds an item. The set holds it once, however often it is added. The set has to be a `var`.

#### `remove`

`set.remove(item: T): bool`

Removes an item, and gives whether the set held it. The set has to be a `var`.

#### `has`

`set.has(item: T): bool`

Whether the set holds an item.

#### `len`

`set.len(): int`

How many items the set holds.

#### `is_empty`

`set.is_empty(): bool`

Whether the set holds nothing.

#### `items`

`set.items(): []T`

The items the set holds, in no fixed order.

## std.time

A clock for measuring how long something takes. It only goes forward, and its readings mean something only when two are compared. A clock of the date and time is planned.

```ruka
const std = $import("std")

const main = () {
    let started = std.time.now()

    work()

    $println("took {started.elapsed().milliseconds()} ms")
}
```

### Types

#### `instant`

A reading of the clock.

#### `duration`

A length of time.

### Functions

#### `now`

`std.time.now(): instant`

The clock's reading now.

#### `since`

`instant.since(earlier: instant): duration`

How long it is from `earlier` to this instant.

#### `elapsed`

`instant.elapsed(): duration`

How long it is from this instant to now.

#### `nanoseconds`

`duration.nanoseconds(): int`

The duration in nanoseconds. `microseconds()`, `milliseconds()` and `seconds()` give it in those units, leaving out any part of one.
