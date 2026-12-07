# Root

Root is a planned extension for describing hardware in Ruka and running it on an FPGA. This page is a first look at what it may be like; the details are not settled.

A package turns Root on in its `package.ruka`, and names the board it is for.

```ruka
{
    name = "blinky",
    version = "0.1.0",
    extensions = {"root"},
    root = {board = "zybo-z7-20"}
}
```

## Blocks

A block is a function that describes a piece of logic. Its parameters are its inputs and its result is its output. The body says what happens in one clock cycle.

```ruka
const add = (a: u8, b: u8): block(u9) {
    let wide: u9 = a

    wide + b
}
```

## Registers

`reg` declares a value that is kept from one cycle to the next. Assigning to it sets its value for the next cycle.

```ruka
const counter = (enable: bool): block(u8) {
    reg count: u8 = 0

    let current = count

    if (enable) {
        count = count +% 1
    }

    current
}
```

## State machines

A state machine is a register that holds a variant, and a `match` on it.

```ruka
const phase = variant { idle, busy, done }

const controller = (start: bool, finished: bool): block(bool) {
    reg state: phase = idle

    let is_busy = state == busy

    match (state) {
        idle => {
            if (start) {
                state = busy
            }
        },
        busy => {
            if (finished) {
                state = done
            }
        },
        done => {
            state = idle
        }
    }

    is_busy
}
```

## Putting blocks together

A tag places one block inside another and gives its output.

```ruka
const multiply_accumulate = (a: u16, b: u16): block(u40) {
    reg total: u40 = 0

    let product = <multiply {a} {b} />
    let current = total

    total = total +% product

    current
}
```

## Using a block from software

A program on the board's processor loads a block onto the FPGA with `@load`. The block's inputs and outputs are then used like the fields of a record.

```ruka
const pwm = (duty: u8): block(record { high: bool }) {
    reg phase: u8 = 0

    let outputs = {high = phase < duty}

    phase = phase +% 1

    outputs
}

const main = (): !void {
    var led = @load(pwm, pins = {high = @board.leds[0]})?

    // a quarter brightness
    led.duty = 64
}
```
