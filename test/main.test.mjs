import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const entryPath = '/output/entry.txt';
let solution;
let solutionDir;
let solutionPath;

before(() => {
  const source = readFileSync(join(root, 'main.ts'), 'utf8');
  const generated = spawnSync(process.execPath, ['main.ts'], {
    cwd: root,
    encoding: 'utf8',
  });

  if (generated.status === 0) {
    assert.equal(generated.stdout, '');
    assert.equal(generated.stderr, '');
  } else {
    assert.match(generated.stderr, /ERR_NO_TYPESCRIPT|ERR_UNKNOWN_FILE_EXTENSION/);
    const fallback = spawnSync(
      process.execPath,
      ['--eval', source],
      { cwd: root, encoding: 'utf8' },
    );
    assert.equal(fallback.status, 0, fallback.stderr);
    assert.equal(fallback.stdout, '');
    assert.equal(fallback.stderr, '');
  }

  solution = readFileSync(entryPath, 'utf8');
  solutionDir = mkdtempSync(join(tmpdir(), 'json-cleanup-'));
  solutionPath = join(solutionDir, 'entry.cjs');
  writeFileSync(solutionPath, solution);
});

after(() => {
  if (solutionDir) {
    rmSync(solutionDir, { recursive: true, force: true });
  }
});

function run(input) {
  const result = spawnSync(process.execPath, [solutionPath], {
    input: JSON.stringify(input),
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  return result.stdout;
}

function assertClean(input, expected) {
  assert.equal(run(input), JSON.stringify(expected));
}

test('entry text satisfies the gate', () => {
  assert.ok(solution.length >= 1);
  assert.ok(solution.length <= 1000);
  assert.ok(solution.trim().length > 0);
  assert.match(solution, /readFileSync\(0/);
  assert.match(solution, /JSON\.parse/);
  assert.match(solution, /JSON\.stringify/);
});

test('empty array returns an empty array', () => {
  assertClean([], []);
});

test('keeps the first record for each id and preserves every field', () => {
  const input = [
    { id: 2, name: 'first two', tags: ['a'], nested: { ok: true } },
    { id: 1, name: 'one', value: null },
    { id: 2, name: 'duplicate two', extra: 'dropped' },
    { id: 1, name: 'duplicate one' },
  ];
  assertClean(input, [
    { id: 1, name: 'one', value: null },
    { id: 2, name: 'first two', tags: ['a'], nested: { ok: true } },
  ]);
});

test('sorts negative and mixed ids numerically', () => {
  const input = [
    { id: 10, label: 'ten' },
    { id: -2, label: 'minus two' },
    { id: 0, label: 'zero' },
    { id: -10, label: 'minus ten' },
    { id: 3, label: 'three' },
  ];
  assertClean(input, [
    { id: -10, label: 'minus ten' },
    { id: -2, label: 'minus two' },
    { id: 0, label: 'zero' },
    { id: 3, label: 'three' },
    { id: 10, label: 'ten' },
  ]);
});

test('sorts large safe-integer ids numerically, not as strings', () => {
  const input = [
    { id: 9007199254740991, label: 'max safe' },
    { id: 42, label: 'small' },
    { id: -9007199254740991, label: 'min safe' },
    { id: 100, label: 'hundred' },
    { id: 9007199254740990, label: 'max safe minus one' },
  ];
  assertClean(input, [
    { id: -9007199254740991, label: 'min safe' },
    { id: 42, label: 'small' },
    { id: 100, label: 'hundred' },
    { id: 9007199254740990, label: 'max safe minus one' },
    { id: 9007199254740991, label: 'max safe' },
  ]);
});

test('preserves falsy and complex field values', () => {
  const input = [
    {
      id: 1,
      empty: '',
      zero: 0,
      no: false,
      nothing: null,
      list: [],
      object: {},
    },
  ];
  assertClean(input, input);
});

test('single record is returned unchanged', () => {
  const input = [{ id: -7, a: 1, b: [2, 3], c: { d: 4 } }];
  assertClean(input, input);
});

test('duplicate ids with different data keep only the earliest record', () => {
  const input = [
    { id: 5, source: 'first' },
    { id: 5, source: 'second' },
    { id: 5, source: 'third' },
  ];
  assertClean(input, [{ id: 5, source: 'first' }]);
});
