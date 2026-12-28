import test from 'node:test';
import assert from 'node:assert/strict';
import { operatorBase, operatorOptions, operatorResults, operatorFromHash, operatorHash } from '../src/operatorFilters.js';

test('exports the expected defaults and options', () => {
  assert.deepEqual(operatorBase, { task: 'official-tasks', operator: '全部', hardware: '950DT', release: '最新', kind: '全部', search: '', sort: 'score', order: 'desc', page: 1 });
  assert.deepEqual(operatorOptions.hardware, ['全部', '950PR', '950DT', 'A3']);
  assert.deepEqual(operatorOptions.release, ['最新', '2.1', '2.0', '1.1', '全部']);
});

test('filters latest release and sorts by score descending', () => {
  const { rows } = operatorResults(operatorBase);
  assert.equal(rows.length, 12);
  assert.ok(rows.every((row) => row.release === '2.1' && row.hardware === '950DT' && row.task === 'official-tasks'));
  assert.ok(rows[0].score >= rows.at(-1).score);
});

test('search matches solution, user, and operator case-insensitively', () => {
  assert.ok(operatorResults({ ...operatorBase, search: '融合' }).rows.some((row) => row.operator === 'Add'));
  assert.ok(operatorResults({ ...operatorBase, hardware: '全部', search: 'TEAM-01' }).rows.length > 0);
  assert.ok(operatorResults({ ...operatorBase, search: 'matmul' }).rows.some((row) => row.operator === 'MatMul'));
});

test('summaries use all filtered rows and return null for empty results', () => {
  const result = operatorResults(operatorBase);
  assert.equal(result.high, Math.max(...result.rows.map((row) => row.score)));
  assert.equal(result.submitted, Math.max(...result.rows.map((row) => row.submitted)));
  assert.equal(result.pass, result.rows.reduce((sum, row) => sum + row.passRate, 0) / result.rows.length);
  assert.equal(result.median, 2.105);
  assert.deepEqual(operatorResults({ ...operatorBase, search: 'no-match' }), { rows: [], high: null, median: null, pass: null, submitted: null });
});

test('hash parsing validates values, clamps pages, and hash encoding round-trips safely', () => {
  assert.deepEqual(operatorFromHash('#other&task=x'), operatorBase);
  const safe = operatorFromHash('#leaderboard&hardware=%3Cscript%3E&sort=constructor&order=sideways&page=-5');
  assert.equal(safe.hardware, operatorBase.hardware);
  assert.equal(safe.sort, operatorBase.sort);
  assert.equal(safe.order, operatorBase.order);
  assert.equal(safe.page, 1);
  const state = { ...operatorBase, search: '<img onerror=alert(1)>', release: '2.0', page: 1 };
  const decoded = operatorFromHash(operatorHash(state));
  assert.equal(decoded.search, state.search);
  assert.equal(decoded.release, '2.0');
  assert.equal(decoded.page, 1);
  assert.equal(operatorFromHash(operatorHash({ ...operatorBase, release: '2.0', page: 3 })).page, 2);
  assert.equal(operatorHash(operatorBase), '#leaderboard');
});
