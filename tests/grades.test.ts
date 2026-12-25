import assert from 'node:assert/strict';
import test from 'node:test';
import { getGradeClass, getGradeLetter, getLevelClass, letterSortRank } from '../src/lib/grades';

test('course badges use the same letter and colour at each grade boundary', () => {
  const grades = [null, 49.9, 50, 53, 57, 60, 63, 67, 70, 73, 77, 80, 85, 90, 100];
  assert.deepEqual(grades.map(getGradeLetter), [
    '—', 'F', 'D-', 'D', 'D+', 'C-', 'C', 'C+', 'B-', 'B', 'B+', 'A-', 'A', 'A+', 'A+',
  ]);
  assert.deepEqual([null, 59.9, 60, 70, 80].map(getGradeClass), [
    'grade-na', 'grade-d', 'grade-c', 'grade-b', 'grade-a',
  ]);
  assert.deepEqual([1, 2, 3, 4, 5].map(getLevelClass), [
    'level-1', 'level-2', 'level-3', 'level-4', 'level-4',
  ]);
});

test('letter sorting preserves the existing page-specific A+ ties', () => {
  assert.equal(letterSortRank(90, 'home'), letterSortRank(49, 'home'));
  assert.equal(letterSortRank(90, 'subject'), letterSortRank(null, 'subject'));
  assert.ok(letterSortRank(49, 'subject') < letterSortRank(90, 'subject'));
});
