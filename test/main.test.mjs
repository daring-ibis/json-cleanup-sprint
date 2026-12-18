import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { before, describe, it } from 'node:test';

let solution;

function runSolution(input) {
  const result = spawnSync(process.execPath, ['-e', solution], {
    input: JSON.stringify(input),
    encoding: 'utf8',
  });

  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  assert.equal(result.stdout.endsWith('\n'), false);
  return JSON.parse(result.stdout);
}

before(() => {
  execFileSync(process.execPath, ['main.ts'], { encoding: 'utf8' });
  solution = readFileSync('/output/entry.txt', 'utf8');
});

describe('JSON cleanup program', () => {
  it('returns an empty array for empty input', () => {
    assert.deepEqual(runSolution([]), []);
  });

  it('keeps the first record for each duplicate id', () => {
    const input = [
      { id: 2, name: 'first-two', keep: true },
      { id: 1, name: 'first-one', keep: true },
      { id: 2, name: 'second-two', keep: false },
      { id: 1, name: 'second-one', keep: false },
      { id: 3, name: 'only-three' },
    ];

    assert.deepEqual(runSolution(input), [
      { id: 1, name: 'first-one', keep: true },
      { id: 2, name: 'first-two', keep: true },
      { id: 3, name: 'only-three' },
    ]);
  });

  it('sorts numerically including negative and large safe integers', () => {
    const input = [
      { id: 9007199254740991, label: 'max-safe' },
      { id: 10, label: 'ten' },
      { id: -1, label: 'minus-one' },
      { id: 2, label: 'two' },
      { id: -9007199254740991, label: 'min-safe' },
      { id: -100, label: 'minus-hundred' },
    ];

    assert.deepEqual(
      runSolution(input).map((record) => record.id),
      [
        -9007199254740991,
        -100,
        -1,
        2,
        10,
        9007199254740991,
      ],
    );
  });

  it('preserves all fields and falsy values', () => {
    const input = [
      {
        id: 7,
        zero: 0,
        no: false,
        empty: '',
        nothing: null,
        nestedEmpty: {},
        emptyList: [],
        extra: 'kept',
      },
    ];

    assert.deepEqual(runSolution(input), input);
  });

  it('preserves nested objects and arrays', () => {
    const input = [
      {
        id: 5,
        profile: {
          name: 'Ada',
          tags: ['a', 'b', { deep: true }],
          meta: { score: 0, active: false, note: null },
        },
        history: [{ event: 'created' }, { event: 'updated', count: 2 }],
      },
      {
        id: 3,
        profile: { name: 'Grace', tags: [] },
        history: [],
      },
    ];

    assert.deepEqual(runSolution(input), [
      {
        id: 3,
        profile: { name: 'Grace', tags: [] },
        history: [],
      },
      {
        id: 5,
        profile: {
          name: 'Ada',
          tags: ['a', 'b', { deep: true }],
          meta: { score: 0, active: false, note: null },
        },
        history: [{ event: 'created' }, { event: 'updated', count: 2 }],
      },
    ]);
  });

  it('handles single-record input', () => {
    const input = [{ id: -42, name: 'solo', data: { ok: true }, value: 0 }];

    assert.deepEqual(runSolution(input), input);
  });
});
