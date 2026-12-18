# JSON Cleanup Sprint

[![Make.fun competition badge](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![Make.fun rank badge](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/daring-ibis/json-cleanup-sprint/rank.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![Make.fun reward badge](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/daring-ibis/json-cleanup-sprint/reward.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)

## Purpose

JSON Cleanup Sprint is a small Make.fun competition entry. `main.ts` generates a
standalone Node.js program and writes it to `/output/entry.txt`. That program
reads a JSON array of objects from stdin, removes duplicate records by `id`,
sorts the remaining records by ascending numeric `id`, and writes the resulting
JSON array to stdout.

For each `id`, the first record encountered in the input is kept and any later
record with the same `id` is discarded, even when the later record contains
different fields or values. Sorting is numeric, so negative and large safe
integer ids are ordered numerically rather than lexicographically. Every field
of every surviving record is preserved, including falsy values such as `0`,
`false`, `""`, and `null`, as well as nested objects and arrays.

## Requirements

- Node.js 22
- Standard library only; no third-party dependencies are used or required.

## Usage

The entry generator writes the solution program to `/output/entry.txt`:

```sh
node main.ts
```

Run the generated program with JSON on stdin. Its stdout is exactly the cleaned
JSON array, with no extra logging:

```sh
printf '[{"id":2,"name":"b"},{"id":-1,"name":"a"},{"id":2,"name":"ignored"}]' \
  | node /output/entry.txt
```

Output:

```json
[{"id":-1,"name":"a"},{"id":2,"name":"b"}]
```

## Tests

Run the built-in Node.js test suite with:

```sh
npm test
```

The tests execute the actual generated solution and cover:

- Empty input arrays returning an empty array.
- Duplicate ids keeping the first record and dropping later conflicting copies.
- Ascending numeric sorting, including negative ids and large safe integers.
- Preservation of all fields and falsy values (`0`, `false`, `""`, `null`).
- Deep preservation of nested objects and arrays.
- Single-record input.
