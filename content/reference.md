# Reference

The reference describes the whole language. Not every feature in it is built yet. All of them are planned to be by version 1.0.0, though exactly what the language holds may still change somewhat before then. [Tools](./tools.md#what-is-not-here-yet) says what the current release leaves out.

## Getting started

### A first program

A program starts at `main`.

```ruka
const main = () {
    $println("Hello, world!")
}
```

`$println` prints a line. Names that start with `$` come from the *prelude*, which is available in every file.

Comments start with `//` and run to the end of the line. `/*` and `*/` enclose a comment that can span lines, or sit in the middle of one.

```ruka
// a comment
let x = 1   // a comment after code

let total = add(/* first */ 1, /* second */ 2)

/*
 * A longer comment,
 * continuing on a second line.
 */
```

### Values

`let` names a value. `var` names a value that can change.

```ruka
let name = "Ruka"
var count = 0

count = count + 1
```

`const` names a value that is known when the program is compiled. Functions and types are declared with `const`, at the top level of a file.

```ruka
const limit = 64
```

#### Numbers

Whole numbers are `int` and numbers with a decimal point are `float`. Underscores may be used to group digits.

```ruka
let population = 1_000_000
let price = 4.25
let total = price * 3.0
```

The arithmetic operators are `+`, `-`, `*`, `/`, and `%` (remainder). Comparisons are `==`, `!=`, `<`, `<=`, `>`, and `>=`.

#### Strings

A string is written in double quotes. Inside a string, `{…}` inserts the value of an expression.

```ruka
let name = "Ruka"
let greeting = "Hello, {name}!"
let length = greeting.len()
```

`+` joins two strings.

#### Booleans

`true` and `false` are the two `bool` values. They combine with `and`, `or`, and `not`.

```ruka
let ready = count > 0 and not paused
```

#### Types

Every value has a type, and Ruka works it out from the value. Write a type after the name when you want a different one.

```ruka
let small: u8 = 12
let ratio: f32 = 0.5
```

### Functions

A function is a list of parameters and a body. The value of the body's last line is the function's result.

```ruka
const add = (a: int, b: int) {
    a + b
}

const main = () {
    let total = add(2, 3)

    $println("{total}")
}
```

`return` leaves a function early.

```ruka
const describe = (age: int) {
    if (age < 0) {
        return "not born yet"
    }

    "{age} years old"
}
```

A parameter's type can be left out when the body makes it clear.

```ruka
const double = (n) {
    n * 2
}

const shout = (text) {
    text + "!"
}
```

Functions are values. They can be stored in variables and passed to other functions.

```ruka
let numbers = [1, 2, 3]
let doubled = numbers.map(double)
let squared = numbers.map((n) { n * n })
```

### Control flow

#### If

`if` runs a block when its condition is true. `else if` and `else` add more branches.

```ruka
if (count > 10) {
    $println("many")
} else if (count > 0) {
    $println("some")
} else {
    $println("none")
}
```

`if` also produces a value. For a short choice, each branch can be a single expression.

```ruka
let size = if (count > 10) "large" else "small"
```

#### Loops

`for` runs its body once for each item of an array or a range. `0..5` counts from 0 up to 4, and `0..=5` includes 5.

```ruka
for (name in names) {
    $println("Hello, {name}!")
}

for (i in 0..5) {
    $println("{i}")
}
```

`while` repeats as long as its condition is true.

```ruka
var remaining = 3

while (remaining > 0) {
    $println("{remaining}")
    remaining = remaining - 1
}
```

`break` leaves a loop, and `continue` skips to the next round.

#### Match

`match` compares a value against a list of cases and runs the first one that fits. Each case is a pattern, `=>`, and a result; cases are separated by commas. `else` covers everything not listed.

```ruka
let name = match (day) {
    1 => "Monday",
    2 => "Tuesday",
    3 => "Wednesday",
    else => "another day"
}
```

A case can list several values with `or`, or cover a range. Its result can be a block.

```ruka
match (score) {
    0 => $println("no points"),
    1 or 2 or 3 => $println("a few points"),
    4..=9 => $println("a good score"),
    else => {
        $println("a high score!")
        celebrate()
    }
}
```

The cases must cover every possible value, so most matches end with `else`.

### Arrays

An array is a list of values of the same type, written in brackets.

```ruka
let numbers = [1, 2, 3]
let first = numbers[0]
let count = numbers.len()
```

An array declared with `var` can grow and change.

```ruka
var names = ["ana", "bo"]

names.push("cy")
names[0] = "anna"
```

An empty array has no values to take its type from, so it needs one. `[]int` is the type of a growable array of `int`.

```ruka
var scores: []int = []
```

### Records

A record groups named values. Define a record type by listing its fields, then build values of it with the type's name in front of the braces.

```ruka
const point = record { x: float, y: float }

let origin = point { x = 0.0, y = 0.0 }

$println("{origin.x}")
```

The name can be left off when only one record in the file has those fields. A field can also take its value from a variable of the same name.

```ruka
let corner = { x = 1.0, y = 2.0 }

let x = 3.0
let y = 4.0
let p = { x, y }
```

Fields of a `var` record can be changed. Destructuring takes fields out into variables.

```ruka
var cursor = point { x = 0.0, y = 0.0 }
cursor.x = 10.0

let { x, y } = cursor
```

#### Methods

A method is a function attached to a type. It is declared with `(self)` after its name and is called with a dot.

```ruka
const length (self) = () {
    (self.x * self.x + self.y * self.y).sqrt()
}

let distance = p.length()
```

A method that changes the value it is called on takes `(var self)`.

```ruka
const scale (var self) = (factor: float) {
    self.x = self.x * factor
    self.y = self.y * factor
}

cursor.scale(2.0)
```

A function that belongs to the type itself, such as one that builds a value, names the type instead of `self`.

```ruka
const new (point) = (x: float, y: float) {
    point { x, y }
}

let start = point.new(1.0, 1.0)
```

### Variants

A variant is a value that is one of several named cases, called tags. A tag can carry a value.

```ruka
const shape = variant {
    circle: float,
    rect: record { w: float, h: float },
    empty
}

let a = shape.circle(2.0)
let b = shape.rect({ w = 2.0, h = 3.0 })
let c = shape.empty
```

`match` tells the tags apart and takes out the values they carry.

```ruka
const area = (s: shape) {
    match (s) {
        #circle(radius) => 3.14159 * radius * radius,
        #rect({ w, h }) => w * h,
        #empty => 0.0
    }
}
```

A tag written with a `#` stands without its type's name. It works anywhere the variant can be told, as here, where `shape` is the only one with a `circle`.

```ruka
let d = #circle(1.5)
```

### Missing values and errors

#### Options

A value that may be missing has an option type, written `?` before the type. It is either `#some(value)` or `#none`.

```ruka
const first_word = (text: string): ?string {
    let words = text.split(" ")

    if (words.len() == 0) {
        return #none
    }

    #some(words[0])
}
```

`if` can test for `#some` and take the value out in one step. `or` gives a value to use instead when there is none.

```ruka
if (#some(word) = first_word(line)) {
    $println("starts with {word}")
}

let word = first_word(line) or "nothing"
```

#### Errors

A function that can fail returns a result type, written `!` before the type. It is either `#ok(value)` or `#err(error)`.

```ruka
const parse_port = (text: string): !u16 {
    let n = text.parse_int()?

    if (n < 1 or n > 65535) {
        return #err("port out of range: {n}")
    }

    #ok($cast(n))
}
```

A `?` after a call passes an error on: if the call failed, the function returns that error straight away. `catch` handles the error instead, and can name it in parentheses.

```ruka
let port = parse_port(text) catch 8080

let port = parse_port(text) catch (e) {
    $println("bad port: {e}")
    8080
}
```

### Files and tests

Each file is a module. `$import` loads another file, and its declarations are reached through the name you give it. Destructuring brings chosen names in directly.

```ruka
private math = $import("math.ruka")
private { clamp, lerp } = $import("math.ruka")

let half = math.lerp(0.0, 10.0, 0.5)
```

The standard library is the package `std`.

```ruka
private std = $import("std")

const main = () {
    let text = std.files.read("notes.txt")?

    $println(text)
}
```

A `test` is a description and a block. Tests sit next to the code they check and run with `ruka test`. Each check ends in `?`, and a test fails at the first check that does not hold.

```ruka
const add = (a: int, b: int) {
    a + b
}

test "add combines two numbers" {
    std.check.equal(add(1, 2), 3)?
    std.check.equal(add(0, 0), 0)?
}
```

`ruka build notes.ruka` compiles a file into a program, and `ruka test notes.ruka` runs its tests. [Tools](./tools.md) covers installing Ruka and the rest of its commands.

## The language in detail

### Declarations

There are three ways to name a value.

| Keyword | Value is known | Can change |
| --- | --- | --- |
| `const` | when the program is compiled | no |
| `let` | when the program runs | no |
| `var` | when the program runs | yes |

Every declaration needs a value. There is no `x += 1`; write `x = x + 1`.

#### Shadowing

A name can be declared again, which is handy for working on a value in steps.

```ruka
let line = read_line()
let line = line.trim()
```

#### File scope

The top level of a file holds declarations and tests. Code that runs goes inside functions.

`private` in place of `const` keeps a declaration to its own file. Everything else can be used by files that import it.

```ruka
const limit = 64
private cache_size = 256

private helper = (x) {
    x * 2
}
```

#### File-scope variables

A `var` at the top level of a file is a variable that belongs to the whole program. There is one of it, it is there before `main` runs, and any function in its file can read and change it.

```ruka
var hits = 0
private var seen: []string = []

const visit = (name: string) {
    hits = hits + 1
    seen.push(name)
}
```

Its starting value has to be known when the program is compiled, as a `const`'s is. An empty array counts.

Another file can read the variable through an import, but cannot change it. To let other files change it, give them a function that does, like `visit` above. `private var` hides it from other files altogether.

```ruka
private counter = $import("counter.ruka")

let so_far = counter.hits

// error: hits belongs to counter.ruka, and cannot be changed from here
counter.hits = 0
```

Each test starts with every file-scope variable back at its starting value.

#### Unused names

A name that is never used gives a warning. Start it with `_` to say that is intended.

```ruka
for (_ in 0..3) {
    $println("tick")
}
```

### Numbers

#### Integer and float types

`int` and `float` are the everyday number types. Sized types are there when the size matters.

| Kind | Types |
| --- | --- |
| Signed integers | `int`, `i8`, `i16`, `i32`, `i64`, `i128` |
| Unsigned integers | `uint`, `u8`, `u16`, `u32`, `u64`, `u128` |
| Floats | `float` (the same as `f64`), `f32`, `f64` |

Any width works, such as `u3` or `i17`.

#### Writing numbers

```ruka
let decimal = 1_000_000
let hex = 0xff_80_00
let octal = 0o755
let binary = 0b1111_0000
let half = 0.5
let large = 6.022e23
```

A number takes the type that is expected where it is used, as long as its value fits.

```ruka
let ratio: float = 1
let small: u8 = 200

// error: 300 does not fit in a u8
let wrong: u8 = 300
```

A `const` number with no type written works the same way wherever its name is used. Writing its type settles it.

```ruka
const step = 2 * 3
const limit: int = 100

// step is 6 as a u8 here
let small: u8 = step

// and 6.0 here
let ratio: float = step
```

#### Converting

A number converts on its own only when nothing can be lost, such as `u8` to `int` or `int` to `float`. Any other conversion uses `$cast`, which takes the type to convert to from where its result goes.

```ruka
let big = 300
let small: u8 = $cast(big / 2)
let whole: int = $cast(2.7)
```

`$cast` keeps the value or stops the program; it never changes it quietly. Converting a float drops its fraction, so `whole` is 2. `truncate` cuts an integer down on purpose and keeps its low bits.

```ruka
let big = 300

// stops the program: 300 does not fit in a u8
let small: u8 = $cast(big)

// 44, the low 8 bits of 300
let low = big.truncate(u8)
```

A record converts to another record that has the same fields, with the same names and types, in any order.

```ruka
const point = record { x: float, y: float }
const position = record { y: float, x: float }

let here = point { x = 3.0, y = 4.0 }
let place: position = $cast(here)
```

A record with a private field converts to no other.

A character converts to and from an integer the same way. A number that is not a character stops the program.

```ruka
// 97
let code: u32 = $cast('a')

// 'a'
let letter: rune = $cast(code)
```

#### Overflow and division

Arithmetic that goes past the range of its type stops the program. `+%`, `-%`, and `*%` wrap around instead. `**` on integers stops the program in the same way, and also when the power is negative.

```ruka
let level: u8 = 250

// wraps around to 4
let wrapped = level +% 10
```

Dividing integers drops the fraction, and `%` gives the remainder. Dividing by zero stops the program.

### Text

#### Strings

A string is text in double quotes. `{…}` inside a string inserts a value; write `\{` and `\}` for literal braces.

```ruka
let name = "Ruka"
let greeting = "hello, {name}!"
let braces = "\{not inserted\}"
```

The escapes are `\n`, `\t`, `\r`, `\\`, `\"`, `\'`, `\0`, and `\u{…}` for a character by its code.

A string held by a `var` can grow: `append` adds text to its end, `push` adds a character, and `clear` empties it. `len()` counts bytes, and `runes()` gives the characters one at a time. `trim()` gives the string without the spaces, tabs, and line ends at its two ends. `bytes()` gives its bytes, as a `[&]u8`, and `to_text()` on an array of `u8` gives a string back, or `#none` when the bytes are not text.

```ruka
let word = "héllo"

// 6 bytes
let bytes = word.len()

// 5 characters
let letters = word.rune_count()

for (letter in word.runes()) {
    $println("{letter}")
}

var line = "total: "

line.append("12")
line.push('!')
```

A part of a string, such as `word[0..2]` or what `trim()` gives, is a `strand`: it reads the string's text without copying it. A string can be given wherever a strand is wanted, so a function that only reads text can take a `strand`. `to_string()` copies a strand into a string of its own.

```ruka
const shout = (text: strand) {
    $println(text + "!")
}

let start = "hello there"[0..5]

shout(start)

var kept = start.to_string()

kept.append(" again")
```

#### Multiline strings

A multiline string starts and ends with `|"` on its own line. Each line of text starts with `|`.

```ruka
let report =
    |"
    | hello {name}!
    | this is the second line
    |"
```

#### Characters

A single character is written in single quotes and has the type `rune`.

```ruka
let letter = 'a'
let newline = '\n'
let smile = '\u{1F600}'
```

### Operators

From the loosest to the tightest:

| Operators | Meaning |
| --- | --- |
| `\|>` | pipe |
| `or`, `catch` | logical or, fallbacks |
| `and` | logical and |
| `==` `!=` | equality |
| `<` `<=` `>` `>=` | comparison |
| `..` `..=` | ranges |
| `\|` | bitwise or |
| `^` | bitwise xor |
| `&` | bitwise and |
| `<<` `>>` | shifts |
| `+` `-` `+%` `-%` | addition, subtraction |
| `*` `/` `%` `*%` | multiplication, division, remainder |
| `**` | power |
| `not`, `-` | negation |

`and` and `or` stop as soon as the answer is known. `not` flips a `bool`, and flips every bit of an integer.

#### Pipe

`x |> f(y)` is another way to write `f(x, y)`. It lets a chain of calls read from left to right.

```ruka
let result = text
    |> trim()
    |> split(",")
    |> first()
```

#### Assignment

Assignment is a statement and has no value, so it cannot be used inside a condition. The name being assigned must be a `var`.

An assignment is always written inside a block. An `if`, a loop, or a match case that assigns needs its braces.

```ruka
for (number in numbers) {
    total = total + number
}

// error: an assignment needs a block
for (number in numbers) total = total + number
```

### Arrays in detail

There are three kinds of array.

| Type | Kind | Behaviour |
| --- | --- | --- |
| `[]int` | growable | Can `push` and `pop`. Assigning it copies. |
| `[3]int` | fixed | Always three items. Assigning it copies. |
| `[&]int` | view | A window onto part of another array, which only reads it. |

An array written without a type is growable. A type in front of the brackets picks another kind. `[_]` counts the items for you.

```ruka
// a []int
let numbers = [1, 2, 3]

// a []u8
let bytes = []u8 [1, 2]

// a [2]int
let pair = [_] [1, 2]
let rgb: [3]u8 = [255, 128, 0]
```

`len()` gives the number of items as an `int`. `pop()` takes the last item off a growable array and gives it as an option, which is `#none` when the array is empty.

```ruka
var stack = [1, 2]

let last = stack.pop() or 0
```

`clear()` empties a growable array. `push`, `pop`, and `clear` change the array, so it has to be a `var`.

#### Building an array from a loop

A value followed by the head of a `for` loop, inside brackets, builds an array with one item for each turn of the loop. An `if` after the head keeps only some of the items.

```ruka
let squares = [x * x for (x in 0..10)]
let evens = [x for (x in 0..100) if (x % 2 == 0)]
```

Like any array written without a type, it is growable. A type picks another kind. A fixed array needs a loop whose number of turns is known at compile time, and no `if`.

```ruka
let bytes = []u8 [0 for (0..4)]
let first: [4]int = [x + 1 for (x in 0..4)]
```

The pattern can be one that does not match every item, which leaves out the items it does not match.

```ruka
let results: []!int = [#ok(1), #err("no number"), #ok(3)]

// [1, 3]
let found = [n for (#ok(n) in results)]
```

#### Filling a fixed array

`$fill` gives every item of a fixed array the same value.

```ruka
let buffer: [4096]u8 = $fill(0)

var grid: [4][4]float = $fill($fill(0.0))
```

#### Slices

`numbers[1..3]` is a view of items 1 and 2. A view reads the array's items without copying them, and cannot change them. `to_array()` copies a view into a growable array of its own.

```ruka
let numbers = [10, 20, 30, 40]

// items 1 and 2: [20, 30]
let middle = numbers[1..3]

// from item 2 on: [30, 40]
let rest = numbers[2..]
```

A function that only reads items takes a view, and then accepts every kind of array.

```ruka
const sum = (values: [&]int) {
    var total = 0

    for (value in values) {
        total = total + value
    }

    total
}

let all = sum(numbers)
let some_of_them = sum(numbers[1..3])
```

A function changes the items of a view only through a `var` view parameter, and the call says `var`.

```ruka
const zero_first = (var values: [&]int) {
    values[0] = 0
}

var scores = [5, 6, 7, 8]

// scores is now [5, 0, 7, 8]
zero_first(var scores[1..3])
```

#### Out of range

`numbers[9]` stops the program when there is no item 9. `numbers.get(9)` gives an option instead.

```ruka
let tenth = numbers.get(9) or 0
```

#### Ranges

`a..b` stops before `b`, and `a..=b` includes it. A range is a value of its own, and its type is written `[..]T`: `0..=9` is a `[..]int`.

```ruka
let digits = 0..=9

for (digit in digits) {
    $println("{digit}")
}
```

#### Maps and sets

Maps and sets come from the standard library. Looking up a key gives an option. Like a growable array, a map is copied when it is assigned.

```ruka
private std = $import("std")

var ages = std.map(string, int).from({ ana = 31, bo = 27 })
let ana = ages.get("ana") or 0

ages.set("cy", 40)
ages.remove("bo")
```

A map can also be built from key and value pairs, which works for keys that are not strings.

```ruka
let names = std.map(int, string).from([
    { key = 1, value = "one" },
    { key = 2, value = "two" }
])
```

The [standard library page](/std/map) lists every method. For now a map is used only through its methods; `ages["ana"]` and looping over a map are planned.

### Records in detail

#### Defaults and private fields

A field can have a default value, and is then optional when building the record. A `private` field can only be used in the file that defines the record.

```ruka
const config = record {
    title: string,
    width: u32 = 800,
    height: u32 = 600,
    private retries: int = 3
}

let settings = config { title = "app" }
```

#### Inline records

A record type can be written wherever a type goes, without a name. This suits a function that returns several values.

```ruka
const divmod = (a: int, b: int): record { quot: int, rem: int } {
    let quot = a / b
    let rem = a % b

    { quot, rem }
}

let { quot, rem } = divmod(7, 2)
```

#### Records without a name in front

A record written without its type takes it from where it goes: an annotation, a parameter, or a function's result. When none of those says, it is the one record your file names that has exactly the fields written, and whose fields take the values.

```ruka
const point = record { x: float, y: float }
const size = record { w: float, h: float }

// a point
let p = { x = 1.0, y = 2.0 }

// error: no record this file names fits the fields x and h
let q = { x = 1.0, h = 2.0 }
```

When two records fit, it is an error that names both. Write the one you mean in front.

```ruka
const point = record { x: float, y: float }
const offset = record { x: float, y: float }

// error: this record could be point or offset
let p = { x = 1.0, y = 2.0 }

let q = offset { x = 1.0, y = 2.0 }
```

The records a file names are those it declares and those it takes [out of an import](#imports) by name. Every field has to be written for a record to be found this way, even one with a default, and a record with a `private` field is never found.

### Variants in detail

A tag is written after its type, `shape.circle(2.0)`, or with a `#` in place of the type. It has parentheses when it carries a value, and none when it does not.

```ruka
const shape = variant {
    circle: float,
    rect: record { w: float, h: float },
    empty
}

let a: shape = #circle(2.0)
let b = #rect({ w = 2.0, h = 3.0 })
let c = shape.empty
```

With a `#`, the variant is the one expected where the tag goes. When nothing says which, it is the one variant your file names that has the tag. When two have it, write the type.

```ruka
const shape = variant { circle: float, empty }
const jar = variant { full, empty }

// error: empty could be a tag of shape or jar
let a = #empty

let b = jar.empty
```

A value is compared with a tag using `==`, and the `#` form works there too.

```ruka
const is_blank = (s: shape) {
    s == #empty
}
```

A tag cannot have the name of a type from the prelude, such as `int` or `string`, or be called `some`, `none`, `ok`, or `err`.

#### Tag values

A variant whose tags carry nothing can give each tag a number. `$cast` converts between the two.

```ruka
const opcode = variant(u8) {
    load = 0x01,
    store = 0x02,
    halt = 0xFF
}

let byte: u8 = $cast(opcode.halt)
```

A tag with no number takes the one after the tag before it, and the first takes 0. Two tags cannot have the same number.

```ruka
const level = variant(u8) {
    low,
    middle,
    high = 10,
    highest
}

// 1
let middle: u8 = $cast(level.middle)

// 11
let highest: u8 = $cast(level.highest)
```

Converting a number that no tag has stops the program.

### Patterns

A pattern describes the shape of a value and names its parts. Patterns are used in `match`, in declarations, in loops, and in conditions.

| Pattern | Example | Matches |
| --- | --- | --- |
| Name | `x` | anything, and names it |
| Wildcard | `_` | anything |
| Literal | `0`, `"yes"`, `'a'` | that value |
| Range | `1..=9`, `..0`, `100..` | a value in the range |
| Tag | `#some(x)`, `#none`, `#rect({ w, h })` | that tag of a variant |
| Record | `{ x, y }` | a record, taking out the named fields |
| Array | `[first, second]` | an array, taking out items in order |
| Alternatives | `'a' or 'e'` | either pattern |

A name in a pattern is a new name for whatever is there. A tag always has its `#`, or its type in front, as `shape.empty`.

#### Destructuring

A pattern in a declaration takes a value apart.

```ruka
let { x, y } = position

// names the field x as left
let { x as left } = position

// the first two items
let [red, green] = rgb
```

Taking items out of a growable array gives options, since the array may be shorter.

```ruka
let [first, second] = numbers

let start = first or 0
```

#### Guards

A match case can add a condition after `if`.

```ruka
let label = match (temperature) {
    t if t < 0 => "freezing",
    0..=15 => "cold",
    16..=25 => "mild",
    else => "hot"
}
```

#### Covering every number

The cases of a `match` on a whole number need no `else` when their ranges and numbers leave nothing out.

```ruka
let sign = match (number) {
    ..0 => "negative",
    0 => "zero",
    1.. => "positive"
}
```

A case with a guard does not count towards this, since its condition may not hold.

#### Naming the whole value

`as` names the whole value as well as its parts.

```ruka
match (find_user(id)) {
    #some(user) as found => remember(found),
    #none => $println("no such user")
}
```

#### Patterns in conditions and loops

`if` and `while` can test a pattern with `=`. A `for` loop with a pattern skips the items that do not match.

```ruka
if (#some(user) = find_user(id)) {
    $println("hello, {user.name}")
}

while (#some(line) = input.next()) {
    process(line)
}

for (#ok(row) in rows) {
    handle(row)
}
```

### Control flow in detail

#### Branches

A branch of `if`, `while`, or `for` is a block or a single expression. The branches of one `if` do not have to be the same kind.

```ruka
let sign = if (n > 0) 1 else if (n < 0) -1 else 0

if (cache.is_empty()) refill() else {
    let entry = cache.pop()!

    process(entry)
}
```

An `if` without `else` has no value.

Where the value of an `if` or a `match` is used, its branches have to give the same type.

```ruka
// error: this branch gives a string, but the one before it gives a number
let label = if (is_done) 1 else "pending"
```

#### Loops with a value

`break` can carry a value out of a loop. The loop then gives an option: `#some` of the value, or `#none` when the loop ran to its end.

```ruka
let first_negative = for (number in numbers) {
    if (number < 0) break number
}
```

#### Labels

A label names a loop so that `break` and `continue` can reach it from an inner loop.

```ruka
outer: for (row in grid) {
    for (cell in row) {
        if (cell < 0) continue outer

        process(cell)
    }
}
```

#### Changing items in a loop

Loop variables cannot be changed unless the loop says `var`. Then the variable is the item itself, so changing it changes the array.

```ruka
var scores = [1, 2, 3]

// scores is now [2, 4, 6]
for (var score in scores) {
    score = score * 2
}
```

`var` in a pattern works the same way: `#some(var count)` in a `match` changes the option that was matched.

#### Defer

`defer` runs an expression or a block when the surrounding block ends, however it ends. Several defers run last to first. `errdefer` runs only when the function is returning an error.

```ruka
private std = $import("std")

const save = (path: string, data: string): !void {
    let file = std.files.create(path)?

    defer file.close()
    errdefer std.files.remove(path)

    file.write(data)?
}
```

```ruka
defer {
    cache.flush()
    cache.close()
}
```

Deferred code runs while its block is already ending, so it cannot leave it another way: `return`, `?`, and a `break` or `continue` of a loop outside the deferred code are errors there. Handle a failure in cleanup where it happens.

```ruka
defer {
    file.close() catch (problem) {
        $println("could not close: {problem}")
    }
}
```

### Functions in detail

#### Parameter and result types

A parameter's type is worked out from the function's body, never from the calls to it.

```ruka
const point = record { x: float, y: float }

const double = (n) {
    // n is an int
    n * 2
}

const half = (x) {
    // x is a float
    x * 0.5
}

const across = (p) {
    // p is a point, the one type here with an x
    p.x
}

const sum = (numbers) {
    // numbers is a [&]int, a view that takes any array of int
    var total = 0

    for (number in numbers) {
        total = total + number
    }

    total
}
```

| What the body does | What the parameter is |
| --- | --- |
| passes it where a type is known | that type |
| uses its fields and methods | the one type your file names that has them all |
| matches it, or compares it with tags | the one variant that has them all |
| loops over it, or indexes it | a view, or a growable array for a `var` or `move` parameter |
| uses it with a number | `int`, or `float` beside a number with a fraction |
| uses it as an index | `int` |
| adds it to text, or compares it with text | `strand`, or `string` for a `var` or `move` parameter |

When the body does not settle it, it is an error, and you write the type.

```ruka
// error: the type of w cannot be told from how it is used
const area = (w, h) {
    w * h
}

const volume = (w: float, h: float, d: float) {
    w * h * d
}
```

The result type is worked out from the body as well. It goes after the parameters when you want to state it.

```ruka
const ratio = (a: int, b: int): float {
    $cast(a) / $cast(b)
}
```

A function with no stated result type can end in an `if` or a `match` whose branches give different types. The function then gives nothing, and what the branches give is dropped.

```ruka
// close gives nothing
const close = (is_done: bool) {
    if (is_done) {
        $println("done")
    } else {
        pending.pop()
    }
}
```

#### Options as a record

Arguments are passed in order. There are no named arguments and no default values for parameters. A function whose values are best given by name, or may be left out, takes a record: its fields are written in any order, and a field with a default can be left out.

```ruka
const label_options = record {
    name: string,
    title: ?string = #none,
    width: int = 80
}

const label = (options: label_options) {
    if (#some(title) = options.title) "{title} {options.name}" else options.name
}

let plain = label({ name = "Ruka" })
let formal = label({ title = "Dr.", name = "Ruka" })
```

#### Trailing functions

When the last argument is a function, it can go after the call's parentheses. It is always for the last parameter.

```ruka
let doubled = numbers.map() (n) { n * 2 }

numbers.each() (n) {
    $println("{n}")
}

timed() () {
    heavy_work()
}
```

#### Function types

The type of a function lists its parameter types and its result after `->`.

```ruka
const apply = (f: (int) -> int, x: int) {
    f(x)
}

let nine = apply((n) { n * n }, 3)
```

#### Functions that never return

`never` is the result type of a function that does not come back to its caller: one that always panics, ends the program, or loops for ever.

```ruka
const fail = (message: string): never {
    $panic("failed: {message}")
}
```

A call to one can stand where any value is expected, since no value ever arrives.

```ruka
let port = settings.find("port") or fail("no port is set")
```

For the same reason, a function that never returns can be given where a function with the same parameters and any result is wanted.

```ruka
const run = (work: () -> void) {
    work()
}

// the function given is a () -> never
run(() {
    $panic("stop")
})
```

#### Closures

A function can use variables from the code around it, and can change them when they are `var`.

```ruka
const make_counter = () {
    var count = 0

    () {
        count = count + 1
        count
    }
}

let next = make_counter()
let one = next()
let two = next()
```

### Methods in detail

#### Kinds of method

What goes in the parentheses after a method's name decides how it uses the value.

| Written | Meaning |
| --- | --- |
| `(self)` | reads the value |
| `(var self)` | can change the value |
| `(move self)` | uses the value up; see [Ownership](#ownership) |
| `(point)` | belongs to the type `point` itself |

Methods are declared in the same file as their type. A plain `self` belongs to the one type the file declares. When it declares several, give `self` a type: `(self: point)`.

A constant can belong to a type in the same way as a function.

```ruka
const origin (point) = point { x = 0.0, y = 0.0 }

let start = point.origin
```

#### Methods as values

A method without its call is a function value. Taken from a value, it keeps a copy of that value as it was. Taken from the type, it is a function whose first parameter is the value, and can be called that way too.

```ruka
// a function of type () -> float
let measure = p.length
let lengths = points.map(point.length)

// the same as p.length()
let distance = point.length(p)
```

The type of a method is written with the type it belongs to in parentheses first: `point.length` is a `(point) () -> float`, and a method that takes `(var self)` and a `float` is a `(var point) (float) -> void`.

#### Adding methods to other types

To add methods to a type from elsewhere, give it a new name in your file and attach the methods to that name. The new name becomes a type of its own, a copy, that keeps everything the original had.

```ruka
const meters = float

const to_feet (self: meters) = () {
    $cast(float, self) * 3.28084
}

let height: meters = 1.8
let feet = (height + 0.5).to_feet()
```

A number written in the code can be used as a `meters`. A value that is already a `float` cannot: `$cast` converts between a copy and its original, and costs nothing when the program runs.

```ruka
let measured: float = 2.5

// error: expected a meters, found an f64
let wrong: meters = measured
let right: meters = $cast(measured)
```

`override` in place of `const` replaces a method the original already had, with one of the same type.

```ruka
const point = record { x: int, y: int }

const size (self: point) = () {
    self.x * self.x + self.y * self.y
}

const place = point

override size (self: place) = () {
    self.x + self.y
}
```

#### A file as a type

A file often defines one main type, named `t`, together with its methods. From another file the type is `vector.t`, and what belongs to the type is reached through it.

```ruka
// vector.ruka
const t = record { x: float, y: float }

const new (t) = (x: float, y: float) {
    t { x, y }
}

const length (self) = () {
    (self.x * self.x + self.y * self.y).sqrt()
}
```

```ruka
// main.ruka
private vector = $import("vector.ruka")

const main = () {
    let v = vector.t.new(3.0, 4.0)

    $println("{v.length()}")
}
```

### Interfaces

An interface is a list of what a type can do. Any type that has everything in the list fits the interface; nothing needs to be declared.

```ruka
const shape = interface {
    area: (self) () -> float,
    grow: (var self) (float) -> void,
    new: (float) -> self
}
```

Each member has a name and a type. `self` stands for the type that fits.

| Written | Asks for |
| --- | --- |
| `area: (self) () -> float` | a method that takes `(self)` |
| `grow: (var self) (float) -> void` | a method that takes `(var self)` |
| `new: (float) -> self` | a function that belongs to the type |

This `circle` fits `shape`.

```ruka
const circle = record {
    radius: float
}

const area (self: circle) = () {
    3.14159 * self.radius * self.radius
}

const grow (var self: circle) = (by: float) {
    self.radius = self.radius + by
}

const new (circle) = (radius: float) {
    circle { radius }
}
```

#### Functions over an interface

A function that works for every type that fits an interface names the interface as the type of a `const` parameter. See [Generic functions](#generic-functions) for more on these.

```ruka
const total_area = (const t: shape, items: [&]t) {
    var total = 0.0

    for (item in items) {
        total = total + item.area()
    }

    total
}

let circles = [circle.new(1.0), circle.new(2.0)]
let area = total_area(circles)
```

Inside the function only what the interface lists can be used, along with what works on every type: printing, `==`, and assigning. A function that belongs to the type is called on `t`.

```ruka
const grown = (const t: shape, size: float): t {
    var made = t.new(size)

    made.grow(1.0)

    // error: t has no field or method named radius
    $println(made.radius)

    made
}
```

Calling it with a type that does not fit is an error that says what is missing.

```ruka
// error: int does not satisfy shape: it has no area
let wrong = total_area([]int [1, 2])
```

#### Joining interfaces

An interface can include another by naming it, and `and` asks for two at once.

```ruka
const named = interface {
    name: (self) () -> string
}

const labelled_shape = interface {
    shape,
    label: (self) () -> string
}

const describe = (const t: shape and named, item: t) {
    $println("{item.name()} covers {item.area()}")
}
```

#### Asking whether a type fits

`$satisfies` gives `true` when a type fits an interface. It is worked out at compile time, so a `const if` can choose by it.

```ruka
const show = (const t: type, value: t) {
    const if ($satisfies(t, shape)) {
        $println("a shape of {value.area()}")
    } else {
        $println(value)
    }
}
```

#### Mixing types

An array of an interface type can hold values of different types.

```ruka
let shapes: []shape = [circle_a, square_b]

for (item in shapes) {
    $println("{item.area()}")
}
```

#### Interfaces the language uses

Giving a type one of these methods makes the matching feature work on it.

| Method | Makes this work |
| --- | --- |
| `format` | `"{value}"`, `$println` |
| `eq` | `==`, `!=` |
| `compare` | `<`, `<=`, `>`, `>=` |
| `iter` | `for` |
| `add`, `sub`, `mul`, `div`, `rem`, `pow`, `neg` | `+`, `-`, `*`, `/`, `%`, `**`, unary `-` |
| `index`, `set_index` | `value[i]`, `value[i] = x` |
| `cast` | `$cast` |

```ruka
const add (self) = (other: point) {
    point { x = self.x + other.x, y = self.y + other.y }
}

let sum = p + q
```

Every type gets `eq` and `format` without writing them: two values are equal when their fields are equal, and a value prints as it would be written: `point { x = 1.0, y = 2.0 }`, `[1, 2, 3]`, `#circle(2.0)`.

### Errors in detail

#### Error types

An error can be any type. A variant is a common choice, since `match` can then tell the cases apart.

```ruka
const parse_error = variant {
    empty,
    bad_digit: rune
}

const parse_digit = (text: string): int!parse_error {
    if (text.len() == 0) {
        return #err(#empty)
    }

    let letter = text.runes().first()

    if (letter < '0' or letter > '9') {
        return #err(#bad_digit(letter))
    }

    #ok($cast(int, letter) - $cast(int, '0'))
}
```

`!int` leaves the error type to be worked out from the body. `int!parse_error` states it.

A function that returns `!void` and reaches its end has succeeded, so it does not write `#ok`. To leave one early, write `return` or `return void`.

#### Leaving out `#some`, `#ok`, and `#err`

Where an option or a result is expected and its type is known, a plain value is wrapped for you: in `#some` for an option, and in `#ok` or `#err` for a result, by which side its type fits. This works wherever the type is known: a declaration with a type, an argument, a field, an assignment, and what a function returns.

```ruka
let count: ?int = 5

const half = (number: int): int!string {
    if (number % 2 != 0) return "{number} is odd"

    number / 2
}
```

Only one layer is added, and a value that already fits is left alone.

```ruka
// the outer #none
let missing: ??int = #none

// error: write #some(12), which becomes #some(#some(12))
let nested: ??int = 12
```

When a value could be either side of a result, write `#ok` or `#err` to say which. With `!T`, where the error type is worked out for you, a plain value is always the `#ok` side, and errors are written `#err(…)`.

```ruka
const name_of = (id: int): string!string {
    if (id < 0) return #err("no such id")

    // error: a string fits both sides here; write #ok("guest")
    "guest"
}
```

#### Passing errors on

`?` after a result gives the value, or returns the error from the current function. On an option it returns `#none`.

```ruka
private std = $import("std")

const first_line = (path: string): !string {
    let text = std.files.open(path)?.read_all()?

    #ok(text.lines().first())
}
```

A function that uses `?` does not have to write its result type. It gives a result, and its last value is wrapped in `#ok`. When the `?` is on an option, it gives an option, wrapped in `#some`.

```ruka
private std = $import("std")

// gives a !int
const size_of = (path: string) {
    let text = std.files.read(path)?

    text.len()
}
```

#### Results must be used

A result cannot be left unused, so a failure is never dropped by accident. Handle it, pass it on with `?`, or bind it to `_` to say you mean to ignore it.

```ruka
// error: this result is not used
std.files.remove(path)

let _ = std.files.remove(path)
```

#### Fallbacks

`or` gives a fallback for an option, and `catch` for a result. A fallback can also leave the function or the loop.

```ruka
let port = settings.find("port") or 8080
let count = parse_digit(text) catch 0

for (line in lines) {
    let value = parse_digit(line) catch continue

    total = total + value
}
```

#### Unwrapping

`!` after an option or result gives the value, and stops the program when there is none. Use it when a missing value would be a bug.

```ruka
let home = environment.get("HOME")!
```

#### Panics

A panic stops the program with a message and a stack trace. Overflow, an index out of range, a failed `!`, and a function that calls itself without end all panic, and `$panic("message")` does so directly. A panic cannot be caught, so use results for failures you expect.

### Values and sharing

#### Copies

Assigning a value copies it, whatever its type: numbers, strings, records, variants, arrays, and maps. Changing the copy does not change the original.

```ruka
var a = point { x = 1.0, y = 2.0 }
var b = a

// changes only b: a.x is still 1.0
b.x = 9.0

var first = [1, 2]
var second = first

// changes only second: first still has 2 items
second.push(3)
```

Copies are cheap: an array or a string is only really copied when one of the two is changed. Sharing is always written out: a `var` parameter, a [reference](#references), or a closure using a `var`.

#### What `let` protects

Nothing reached through a `let` can be changed, including the items of an array. To get a version you can change, assign it to a `var`.

```ruka
let fixed = [1, 2, 3]

// error: fixed cannot be changed
fixed.push(4)

var copy = fixed
copy.push(4)
```

#### Parameters that change their argument

A function cannot change its parameters. A `var` parameter is the exception: it changes the caller's variable, and the call says `var` too.

```ruka
const reset = (var p: point) {
    p.x = 0.0
    p.y = 0.0
}

var cursor = point { x = 3.0, y = 4.0 }

reset(var cursor)
```

#### References

`$ref(value)` makes a value that is shared wherever it is assigned or passed. Its type is written with `&`: a shared `point` is a `&point`. Fields and methods are used through it directly. Changing the value needs the name to be a `var`, as changing anything does. Two references are `==` when they share the same value.

```ruka
var shared = $ref(point { x = 0.0, y = 0.0 })
var other = shared

// shared.x becomes 5.0 as well
other.x = 5.0
```

### Braces and lines

Braces write both blocks and records. Which one you get depends on where the `{` is.

- After a function's parameters, after `if (…)`, `while (…)`, `for (…)`, `else`, `catch`, `defer`, and `errdefer`, it is a block.
- After the `=>` of a match case, it is a record if it has a comma in it, and a block otherwise.
- Anywhere else, it is a record.

```ruka
const corner = (flipped: bool) {
    match (flipped) {
        true => point { x = 1.0, y = 0.0 },
        false => {
            $println("not flipped")

            point { x = 0.0, y = 1.0 }
        }
    }
}
```

Items in an array, fields, parameters, arguments, fields in a type, and match cases are separated by commas. A comma after the last one is allowed.

Statements are separated by new lines. A line that starts with `.` or an operator carries on from the line above. A line that starts with `(`, `[`, or `{` begins a new statement.

```ruka
let length = text
    .trim()
    .len()
```

What follows `return`, `break`, or `continue` belongs to it only on the same line. On the next line it is a new statement.

```ruka
const first_big = (numbers: [&]int) {
    for (number in numbers) {
        if (number > 100) return #some(number)
    }

    #none
}
```

A `-` at the start of a line is the one operator that can go either way. With a space after it, it subtracts from the line above. Attached to what follows, it starts a new statement.

```ruka
let rest = total
    - 1

const negated_double = (number: int) {
    let doubled = number * 2
    -doubled
}
```

### Files and packages

#### Imports

`$import` gives the public declarations of another file, found relative to the file doing the importing.

```ruka
private math = $import("math.ruka")
private { clamp, lerp } = $import("math.ruka")
```

A [file-scope variable](#file-scope-variables) is reached through the import's name. It cannot be taken out by destructuring, since the new name would be a copy that no longer follows the variable.

#### Packages

A package is a folder with a `package.ruka` file that describes it, and its code in a folder named `src`. `ruka new shapes` makes one. The file is a list of `const`s, each a plain value.

```ruka
const package = {
    name = "shapes",
    version = "0.1.0",
    ruka = #min("0.6.0")
}

const build = {
    program = "src/main.ruka",
    library = "src/shapes.ruka"
}

const dependencies = [
    #git({ name = "geometry", url = "https://example.com/geometry", version = "1.2.0" }),
    #path({ name = "units", folder = "../units" })
]
```

`program` is the file a program starts in, and `library` is the file other packages see. A package has either or both. A dependency is a git repository at an exact version, or a folder on your machine. [Tools](./tools.md#packages) lists everything a package file can say.

Other packages are imported by name.

```ruka
private std = $import("std")
private geometry = $import("geometry")
```

`main` returns nothing or a result. An error returned from `main` is printed and the program exits with code 1.

```ruka
private std = $import("std")

const main = (): !void {
    let text = std.files.read("notes.txt")?

    $println(text)
}
```

#### Files, the console, and the process

These parts of `std` reach outside the program. The [standard library](./std.md) pages describe each module in full.

| Written | Gives | Does |
| --- | --- | --- |
| `std.files.read(path)` | `string!std.files.error` | reads a file as text |
| `std.files.read_bytes(path)` | `[]u8!std.files.error` | reads a file as bytes |
| `std.files.write(path, text)` | `void!std.files.error` | makes a file hold the text, replacing what it held |
| `std.files.write_bytes(path, bytes)` | `void!std.files.error` | the same, from bytes |
| `std.console.out`, `std.console.error` | a stream | standard output and standard error |
| `stream.print(value)`, `stream.println(value)` | nothing | prints a value, as `$print` and `$println` do |
| `std.console.input` | a source | standard input |
| `source.read_line()` | `?string` | the next line, without its line end; `#none` when there is nothing more to read |
| `std.process.arguments()` | `[&]string` | what was written after the program's name |
| `std.process.path()` | `string` | where the running program's own file is |
| `std.process.exit(code)` | | ends the program now with an exit code |

A file error says what went wrong.

```ruka
const error = variant {
    not_found,
    permission_denied,
    is_directory,
    other: string
}
```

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

A program that reaches the end of `main` exits with code 0.

Reading lines until there are no more:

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

#### The `ruka` tool

`ruka check`, `ruka build`, `ruka run`, and `ruka test` report errors, compile, run a program, and run tests. [Tools](./tools.md#the-ruka-tool) describes them, along with installing Ruka and setting up an editor.

#### Doc comments

A comment that opens with `/**` describes the declaration after it. One that opens with `/*!` at the top of a file describes the file.

```ruka
/*!
 * Vector math for 2D points.
 */

/**
 * A point in 2D space.
 */
const point = record { x: float, y: float }
```

## Advanced

### Ownership

#### Stack storage

Ruka manages memory for you. `local` asks for a value to be kept on the stack, and makes it an error for the value to outlive its function. It works on numbers, records, variants, and fixed arrays, and on records that hold strings. It does not work on a growable array, a view, a string, or a reference.

```ruka
const checksum = (local data: [64]u8) {
    var total: u32 = 0

    for (byte in data) {
        total = total +% byte
    }

    total
}

local var scratch: [64]u8 = read_block()

let sum = checksum(scratch)
```

#### Moving

A `move` parameter takes its argument over: the caller cannot use the variable afterwards. The call says `move`. A method takes its value over with `(move self)`.

```ruka
private std = $import("std")

const close (move self) = () {
    release(self.handle)
}

const send = (move buffer: []u8) {
    socket.write(buffer)
}

let file = std.files.open(path)!

file.close()

// error: file was moved by close
file.read()

send(move data)
```

A `var` that has been moved can be used again once it is given a new value. Only a variable the function owns can be moved: not a field, a parameter that is not `move`, or a variable of the file.

`defer file.close()` is the usual way to make sure something is closed.

A closure written with `move` takes over the variables it uses: they are moved into it where it is written.

```ruka
let cleanup = move () { file.close() }
```

A function type says `move` for a parameter that is taken over, as in `(move []u8) -> void`. A `move` closure that moves out what it took over can be called only once. Its type is written with `move` in front, `move () -> void`, and it is passed to a `move` parameter.

```ruka
const run_once = (move action: move () -> void) {
    action()
}

run_once(move cleanup)
```

### Compile-time code

`const` values are worked out while the program compiles. Any function can be called to produce one, with ordinary code.

```ruka
const build_squares = () {
    var table = []

    for (i in 0..16) {
        table.push(i * i)
    }

    table
}

const squares = build_squares()
```

Compile-time code can read files in the package with `$read_file`, `$list_dir` and `$embed`. A path is from the file that reads it. It cannot write files, use the network, read the clock, or print.

Types only exist while the program compiles. A value of type `type` can be held in a `const` and passed to a `const` parameter, but never kept while the program runs.

A type is written the same way wherever it goes, so it can be given a name or passed to a function.

```ruka
const scores = []int
const parsed = int!string
const check = (int) -> bool

let bytes = $size_of(?u8)
```

#### Generic functions

Types are values that exist at compile time. A `const` parameter takes one, and the function then works for any type passed in.

```ruka
const swap = (const t: type, var a: t, var b: t) {
    let old = a

    a = b
    b = old
}

swap(int, var x, var y)
```

A function with a `const` parameter writes the types of all its parameters. A `const` argument can be left out when the other arguments settle it.

```ruka
const largest = (const t: type, a: t, b: t) {
    if (a > b) a else b
}

let n = largest(4, 9)
let x = largest(float, 4, 9)
```

Giving the parameter an [interface](#interfaces) as its type, in place of `type`, limits it to types that fit the interface.

#### Functions that build types

A function that returns a type is how generic types are made. It declares the type and its methods, then returns the type.

```ruka
const stack = (const t: type): type {
    const stack = record {
        items: []t
    }

    const empty (stack) = () {
        stack { items = [] }
    }

    const push (var self) = (item: t) {
        self.items.push(item)
    }

    const pop (var self) = () {
        self.items.pop()
    }

    stack
}

var numbers = stack(int).empty()

numbers.push(1)
```

`stack(int)` is the same type everywhere it is written. A type declared inside it is reached through it, as in `stack(int).item` if `stack` declared an `item`.

#### `const if` and `const for`

`const if` chooses a branch at compile time, and only that branch is compiled. `const for` repeats its body at compile time, once per item.

```ruka
const describe = (const t: type, value: t) {
    var out = ""

    const if (#record_info(info) = $type_info(t)) {
        const for (field in info.fields) {
            out = out + "{field.name} = {$field(value, field.name)} "
        }
    } else {
        out = "{value}"
    }

    out
}
```

#### Looking at types

| Function | Gives |
| --- | --- |
| `$type_of(value)` | the type of a value |
| `$type_info(t)` | a description of a type: `#record_info` with its fields, `#variant_info` with its tags, or `#interface_info` with its members |
| `$type(info)` | a type built from such a description |
| `$field(value, name)` | a field, by a name known at compile time; on a variant, the value of a tag as an option |
| `$error(message)` | a compile error with your message |

Every type is a record or a variant, the prelude's own types too. Some of them carry values to read: `i32.bits` is `32`, `u8.is_signed` is `false`, and `t.item` is the type of the items of an array type `t`.

`$error` is how a generic function refuses a type it cannot handle.

```ruka
const half = (const t: type, value: t) {
    const if (t == f32 or t == f64) {
        value / 2.0
    } else {
        $error("half takes a float, not a {t}")
    }
}
```

#### Where a function was called from

`$caller()` gives the file and line of the call to the function it is written in. A function that checks something can use it to point at the code that asked.

```ruka
const expect = (condition: bool) {
    let place = $caller()

    if (not condition) $panic("this should hold, at {place.file}:{place.line}")
}
```

It is only for functions that are called: in `main` or a `test` it is an error.

### Tasks

#### Starting and awaiting

`async` in front of a call starts it as a task and carries on without waiting. `.await` waits for a task and gives its result. Any function can be called either way.

```ruka
const total_size = (a: string, b: string) {
    let first = async fetch_page(a)
    let second = async fetch_page(b)

    $println("both requests are on their way")

    let first_page = first.await
    let second_page = second.await

    first_page.len() + second_page.len()
}
```

One task runs at a time. Another task gets to run while the current one is waiting: at an `.await`, in `std.time.sleep`, or while it waits for a connection, another program or a key. A new task starts the next time the task that started it waits.

Reading and writing files does not let other tasks run yet.

A task whose result can be an error must be used, like any result.

```ruka
// error: this task can fail, and is not used
async save(page)

let _ = async save(page)
```

#### Lifetime

A task belongs to the function that started it and cannot outlive it. A task that is still running when its function returns is cancelled: it stops where it was waiting, and its `defer`s run. The function returns once the task has stopped.

```ruka
const warm_cache = (urls: [&]string) {
    let first = async fetch_page(urls[0])
    let second = async fetch_page(urls[1])

    cache.put(first.await)

    // second is cancelled here if it has not finished
}
```

A task started in a loop keeps running after its turn of the loop.

#### Cancelling

`cancel()` stops a task before its function returns, and waits until it has stopped.

```ruka
let loading = async load(path)

if (changed_my_mind) loading.cancel()
```

A cancelled task has no result, so awaiting one is a panic. `outcome()` waits like `.await` and gives an option: `#none` when the task was cancelled.

```ruka
match (loading.outcome()) {
    #some(loaded) => show(loaded),
    #none => $println("cancelled")
}
```

A cancelled task runs its `defer`s but not its `errdefer`s, since it returns no error.

#### Waiting for several tasks

`$all` waits for every task and gives all the results.

```ruka
const fetch_all = (urls: [&]string) {
    let requests = [async fetch_page(url) for (url in urls)]

    $all(requests)
}
```

Tasks of different types go in a record, and the results come back in a record with the same names.

```ruka
let user_request = async fetch_user(id)
let posts_request = async fetch_posts(id)

let loaded = $all({ user = user_request, posts = posts_request })

$println("{loaded.user.name} has {loaded.posts.len()} posts")
```

`$first` waits for whichever task finishes first and gives its result.

```ruka
let primary = async fetch_page(url)
let mirror = async fetch_page(mirror_url)

if (#ok(page) = $first([primary, mirror])) {
    show(page)
}
```

With a record of tasks, `$first` gives a variant that says which one finished.

```ruka
let incoming = async connection.read()
let typed = async terminal.read_key()

match ($first({ message = incoming, key = typed })) {
    #message(bytes) => handle_message(bytes),
    #key(pressed) => handle_key(pressed)
}
```

`$timeout` waits for a task for a number of milliseconds, and gives `#none` if it takes longer.

```ruka
let request = async fetch_page(url)

match ($timeout(request, 5000)) {
    #some(page) => show(page),
    #none => $println("timed out after five seconds")
}
```

None of these cancels a task. One that was not first, or took too long, keeps running until it is cancelled or its function returns.

### The prelude

The prelude is what every file can use without importing anything. Its types are written plainly or with their own signs, and its functions and values start with `$`.

#### Types

| Type | Is |
| --- | --- |
| `int`, `uint`, `i8` … `i128`, `u8` … `u128` | integers |
| `float`, `f32`, `f64` | floats |
| `bool` | `true` or `false` |
| `string`, `rune` | text, and a single character |
| `strand` | a part of a string, which reads its text |
| `void` | no value; also written for the one value it has |
| `never` | the result of a function that never returns |
| `[]T`, `[N]T`, `[&]T` | growable array, fixed array, view |
| `?T` | option: `#some(value)` or `#none` |
| `!T`, `T!E` | result: `#ok(value)` or `#err(error)` |
| `&T` | a shared value |
| `[..]T` | a range such as `0..10` |
| `async T` | a running call |

#### Functions

| Function | Does |
| --- | --- |
| `$print(value)`, `$println(value)` | prints a value, without or with a new line |
| `$import(path)` | loads a file or a package |
| `$cast(value)`, `$cast(T, value)` | converts a value to another type |
| `$ref(value)` | a shared value, a `&T` |
| `$panic(message)` | stops the program |
| `$all(tasks)` | waits for every task |
| `$first(tasks)` | waits for the first task to finish |
| `$timeout(task, milliseconds)` | waits for a task for a limited time |
| `$satisfies(t, interface)` | whether a type fits an interface, known at compile time |
| `$type_of(value)`, `$type_info(t)`, `$type(info)`, `$field(value, name)` | look at types at compile time |
| `$error(message)` | reports a compile error |
| `$embed(path)`, `$read_file(path)`, `$list_dir(path)` | read files at compile time |
| `$uint(width)`, `$int(width)` | an integer type of a given width |
| `$size_of(t)`, `$align_of(t)` | the size and alignment of a type, in bytes |
| `$target()` | the system and processor being compiled for |
| `$location()` | the current file and line |
| `$caller()` | the file and line a function was called from |

### Extensions

An extension adds features to the language for one kind of work. A package turns one on in its `package.ruka`.

```ruka
const build = {
    program = "src/main.ruka",
    extensions = ["bloom"]
}
```

Two are planned:

- [Bloom](./bloom.md) is for web apps: components written in Ruka with HTML-like markup.
- [Root](./root.md) is for hardware: logic written in Ruka that runs on an FPGA.
