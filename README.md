# JSON Duplicate Cleaner

[![make.fun](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)

[![rank](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/daring-ibis/json-cleanup-sprint/rank.svg)](https://make.fun/leaderboard/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)

[![reward](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/daring-ibis/json-cleanup-sprint/reward.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)

A Node.js 22 solution for cleaning JSON records. It keeps the first record for each ID, sorts the surviving records by ascending numeric ID, and preserves all original fields.

## Features

- Keeps the first occurrence of each ID.
- Removes later duplicate records.
- Sorts IDs numerically, including negative and large safe integers.
- Preserves every field in each surviving record.
- Uses only the Node.js standard library.

## Run tests

```sh
npm test
```

## Competition

Built for the [Make.fun JSON Cleanup Sprint](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88).
