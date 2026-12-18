# Standard library

The standard library is the package `std`, which comes with Ruka. These pages list what the current release holds, module by module. More is planned, such as maths.

## std

### Importing

`std` is imported by name, and its modules are reached through it.

```ruka
private std = $import("std")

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
| [`std.http`](/std/http) | asking web servers, and being one |
| [`std.json`](/std/json) | reading and writing JSON |
| [`std.map`](/std/map) | maps from keys to values |
| [`std.memory`](/std/memory) | the memory the program uses |
| [`std.network`](/std/network) | connections to other programs and machines |
| [`std.process`](/std/process) | the running program, and the programs it runs |
| [`std.set`](/std/set) | sets of items, each held once |
| [`std.terminal`](/std/terminal) | keys as they are typed, and drawing on the screen |
| [`std.time`](/std/time) | measuring how long something takes, and waiting |

## std.check

Checks, for `test` blocks. A check gives a result, so it is followed by `?`, and a test stops at the first check that fails.

### Functions

#### `equal`

`std.check.equal(actual, expected)`

Succeeds when the two values are equal. The two have the same type, which can be any type `==` works on. Otherwise it fails with an error that shows both and the line of the check, which the test report prints.

```ruka
private std = $import("std")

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
private std = $import("std")

const main = () {
    std.console.out.println("done")
    std.console.error.println("warning: nothing was changed")
}
```

#### `read_line`

`source.read_line(): ?string`

The next line, without the line end that closes it. It is `#none` when there is nothing more to read.

```ruka
private std = $import("std")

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
private std = $import("std")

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
private std = $import("std")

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

## std.http

Asking web servers for pages, and answering as one. It speaks HTTP/1.1. Addresses begin with `http://`: there is no `https` yet.

```ruka
private std = $import("std")

const main = (): !void {
    let found = std.http.get("http://example.com/") catch (why) {
        return #err("could not ask: {why}")
    }

    $println("{found.status}, {found.body.len()} bytes")
}
```

### Types

#### `request`

What is asked of a server. Only `url` has to be written.

```ruka
const request = record {
    method: string = "GET",
    url: string,
    headers: headers = headers {},
    body: []u8 = []
}
```

`request.path()` gives the address without what follows a `?`.

#### `response`

What a server answers.

```ruka
const response = record {
    status: int,
    headers: headers = headers {},
    body: []u8 = []
}
```

`response.text()` gives the body as text, or `#none` when it is not text.

#### `headers`

The headers of a request or a response.

```ruka
var answer = std.http.respond(200, "<p>hello</p>".bytes())

answer.headers.set("Content-Type", "text/html")

let kind = answer.headers.get("content-type") or "unknown"
```

`get(name)` finds a header whatever the case of its name. `set(name, value)` gives a header one value, `add(name, value)` one more, and `all()` gives every header as a `name` and a `value`.

#### `limits`

What a server takes from a client before it refuses it. Leave a field out to keep what is written here; 0 is no limit.

```ruka
const limits = record {
    most_body: int = 1048576,
    most_head: int = 65536,
    silent_milliseconds: int = 60000
}
```

A body longer than `most_body` bytes is answered 413, and a first line and headers longer than `most_head` 431. A connection that sends nothing for `silent_milliseconds` while the server waits for it is closed.

#### `error`

Why a request could not be made, or a server could not start.

```ruka
const error = variant {
    invalid_url,
    no_tls,
    too_many_redirects,
    invalid_response,
    network: std.network.error
}
```

### Functions

#### `get`

`std.http.get(url: string): response!error`

Asks for an address. A response that points to another address is followed, ten times at most.

#### `post`

`std.http.post(url: string, body: [&]u8): response!error`

Sends bytes to an address.

```ruka
let made = std.http.post("http://127.0.0.1:8080/notes", "buy milk".bytes())
```

#### `send`

`std.http.send(asked: request): response!error`

Sends a request of any method, with any headers.

```ruka
var asked = std.http.request { method = "DELETE", url = "http://127.0.0.1:8080/notes/4" }

asked.headers.set("Authorization", "Bearer {token}")

let answered = std.http.send(asked)
```

To give up on a server that takes too long, start the request as a task and wait for it with `$timeout`.

```ruka
let asking = async std.http.get(url)

match ($timeout(asking, 5000)) {
    #some(#ok(found)) => show(found),
    #some(#err(why)) => $println("failed: {why}"),
    #none => $println("no answer in five seconds")
}

asking.cancel()
```

#### `close_idle`

`std.http.close_idle()`

The client keeps a connection open after a request, for the next one to the same server. This closes those that are waiting.

#### `serve`

`std.http.serve(address: string, port: int, within: limits, handler: (request) -> response): void!error`

Listens at a port, and answers each request with what `handler` gives for it. `"127.0.0.1"` listens to this machine alone, and `"0.0.0.0"` to every machine that can reach it. `{}` is the usual limits. Each connection is answered in its own task, so a handler that waits holds up no other. It goes on until its task is cancelled.

```ruka
private std = $import("std")

const answer = (asked: std.http.request): std.http.response {
    match (asked.path()) {
        "/" => std.http.respond(200, "hello".bytes()),
        else => std.http.respond(404, "nothing here".bytes())
    }
}

const main = (): !void {
    std.http.serve("127.0.0.1", 8080, {}, answer) catch (why) {
        return #err("cannot serve: {why}")
    }
}
```

#### `serve_on`

`std.http.serve_on(listener: std.network.listener, within: limits, handler: (request) -> response): void!error`

Answers the requests that come to a listener the program made, until the listener is closed.

#### `respond`

`std.http.respond(status: int, body: [&]u8): response`

A response with a status and a body.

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
private std = $import("std")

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
private std = $import("std")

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
private std = $import("std")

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
private std = $import("std")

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

## std.network

Connections to other programs, on this machine or another, over TCP. Everything that waits lets other [tasks](/reference/advanced#tasks) run, so a server gives each connection a task of its own. There is no TLS yet.

```ruka
private std = $import("std")

const echo = (connection: std.network.connection) {
    defer connection.close()

    while (#some(bytes) = connection.read() catch #none) {
        connection.write(bytes) catch return
    }
}

const main = (): !void {
    let listener = std.network.listen("127.0.0.1", 9000) catch (why) {
        return #err("cannot listen: {why}")
    }

    while (#ok(connection) = listener.accept()) {
        let _ = async echo(connection)
    }
}
```

Text is sent as its bytes, `text.bytes()`, and bytes that were read become text with `bytes.to_text()`.

### Types

#### `listener`

What waits for others to connect to a port.

#### `connection`

One end of a connection. Its field `silent_milliseconds` is how long a read waits before it gives `#err(#timed_out)`. It is 0 at first, which waits for as long as it takes.

```ruka
var connection = std.network.connect("example.com", 80)?

connection.silent_milliseconds = 5000
```

#### `error`

```ruka
const error = variant {
    refused,
    in_use,
    not_found,
    permission_denied,
    timed_out,
    closed,
    other: string
}
```

`refused` is nothing listening at the port, `in_use` a port something else listens at, and `not_found` a name no machine has. `closed` is a connection or listener that was closed here, or whose other end is gone.

### Functions

#### `listen`

`std.network.listen(address: string, port: int): listener!error`

Listens for connections to a port. `"127.0.0.1"` is this machine alone, and `"0.0.0.0"` every address it has. For port 0 the system picks a free port, which `port()` gives.

#### `port`

`listener.port(): int`

The port a listener listens at.

#### `accept`

`listener.accept(): connection!error`

Waits for the next connection.

#### `connect`

`std.network.connect(address: string, port: int): connection!error`

Connects to a port of a machine, given by its name or its numbers.

#### `read`

`connection.read(): ?[]u8!error`

The bytes that have come since the last read, once there are any. `#none` means the other end will send no more.

#### `write`

`connection.write(bytes: [&]u8): void!error`

Sends bytes.

#### `has_more`

`connection.has_more(): bool`

Whether a read would give something at once.

#### `end_writing`

`connection.end_writing()`

Sends no more, which the other end reads as the end. The connection can still be read from.

#### `close`

`listener.close()`, `connection.close()`

Closes it. A task that was waiting for it is given `#err(#closed)`.

## std.process

The running program: what it was started with, how it ends, and the programs it runs.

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
private std = $import("std")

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
private std = $import("std")

const main = (): !void {
    let code = std.process.run("/bin/ls", ["-l", "."])?

    $println("ls ended with code {code}")
}
```

#### `output`

`std.process.output(path: string, arguments: [&]string): ending!error`

Runs a program as `run` does, and gives what it printed to standard output along with its exit code. What it prints to standard error goes where this program's does.

```ruka
private std = $import("std")

const main = (): !void {
    let found = std.process.output("/bin/date", [])?

    $println("it is {found.text.trim()}")
}
```

Other tasks run while `run` and `output` wait. Cancelling a task that is in one of them stops the program.

#### `start`

`std.process.start(path: string, arguments: [&]string): running!error`

Starts a program and carries on while it runs, to write to its input and read what it prints. It keeps running when the function that started it returns.

```ruka
private std = $import("std")

const main = (): !void {
    let sorting = std.process.start("/usr/bin/sort", [])?

    sorting.input.write("pear\napple\n")?
    sorting.input.close()

    while (#some(line) = sorting.output.read_line()) {
        $println(line)
    }

    $println("sort ended with code {sorting.exit_code()?}")
}
```

| Written | Gives |
| --- | --- |
| `running.input.write(text)` | writes to the program's standard input |
| `running.input.close()` | ends its input |
| `running.output.read_line()` | the next line it prints, or `#none` when it will print no more |
| `running.output.read()` | the bytes it has printed since the last read, or `#none` |
| `running.exit_code()` | waits for it to end, and gives its exit code |
| `running.stop()` | asks it to end, and makes it after five seconds |

## std.set

Sets of items, each held once. `std.set(T)` is the type of a set of items of the type `T`, which can be any type a [map](/std/map) key can be. Like a map, a set is copied when it is assigned.

```ruka
private std = $import("std")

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

## std.terminal

For programs that take each key as it is typed and draw on the whole screen. While a terminal is open nothing typed is shown, and Ctrl+C is a key like any other. The terminal is put back as it was when it is closed and when the program ends, also by a panic.

```ruka
private std = $import("std")

const main = (): !void {
    let terminal = std.terminal.open() catch (why) {
        return #err("no terminal: {why}")
    }

    defer terminal.close()

    terminal.enter_screen()
    terminal.clear()
    $println("press a key, or q to leave")

    while (#some(pressed) = terminal.read_key()) {
        match (pressed) {
            #character('q') or #control('c') => break,
            #resized => $println("now {terminal.size().columns} columns"),
            else => $println(pressed)
        }
    }
}
```

### Types

#### `key`

```ruka
const key = variant {
    character: rune,
    enter,
    tab,
    backspace,
    escape,
    up,
    down,
    left,
    right,
    home,
    end,
    page_up,
    page_down,
    insert,
    delete,
    function: int,
    control: rune,
    alt: rune,
    resized
}
```

`#character('a')` is what a key types, in any script. `#function(5)` is F5, `#control('c')` is Ctrl+C, and `#alt('x')` is Alt+X. `#resized` says the terminal has a new size.

#### `size`

```ruka
const size = record {
    columns: int,
    rows: int
}
```

#### `error`

```ruka
const error = variant {
    not_a_terminal,
    already_open,
    other: string
}
```

`not_a_terminal` is a program whose input is a file or another program.

### Functions

#### `open`

`std.terminal.open(): terminal!error`

Opens the terminal the program runs in. One is open at a time.

#### `read_key`

`terminal.read_key(): ?key`

Waits for the next key, while other tasks run. `#none` means the terminal was closed or is gone.

#### `size`

`terminal.size(): size`

How many columns and rows the terminal has.

#### `clear`

`terminal.clear()`

Empties the screen, and puts the cursor at its top left.

#### `move_to`

`terminal.move_to(column: int, row: int)`

Puts the cursor at a column and a row, each counted from 0 at the top left. What is printed next starts there.

#### `hide_cursor`

`terminal.hide_cursor()`, `terminal.show_cursor()`

Hides the cursor, and shows it again.

#### `enter_screen`

`terminal.enter_screen()`, `terminal.leave_screen()`

Goes to another, empty screen, and back to what was on the terminal before.

#### `close`

`terminal.close()`

Puts the terminal back as it was.

## std.time

A clock for measuring how long something takes, and waiting. It only goes forward, and its readings mean something only when two are compared. A clock of the date and time is planned.

```ruka
private std = $import("std")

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

#### `sleep`

`std.time.sleep(milliseconds: int)`

Waits that long, while other tasks run.
