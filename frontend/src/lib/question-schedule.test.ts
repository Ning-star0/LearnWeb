import assert from 'node:assert/strict';
import test from 'node:test';
import { AttemptResult } from '@prisma/client';
import { nextQuestionReviewAt, questionReviewIntervalDays, questionReviewIntervals } from './question-schedule.ts';

test('新录入错题默认在约 48 小时后首次重做', () => {
  const createdAt = new Date('2026-08-10T12:30:00.000Z');
  assert.equal(nextQuestionReviewAt(createdAt, 2).toISOString(), '2026-08-12T12:30:00.000Z');
});

test('独立做对后使用递增间隔，做错后回到最短间隔', () => {
  const intervals = [2, 5, 14, 30, 60];
  assert.equal(questionReviewIntervalDays(AttemptResult.INDEPENDENT_CORRECT, 1, intervals), 5);
  assert.equal(questionReviewIntervalDays(AttemptResult.INDEPENDENT_CORRECT, 2, intervals), 14);
  assert.equal(questionReviewIntervalDays(AttemptResult.WRONG, 0, intervals), 1);
  assert.equal(questionReviewIntervalDays(AttemptResult.HINTED_CORRECT, 0, intervals), 1);
});

test('空设置会回退到系统默认间隔', () => {
  assert.deepEqual(questionReviewIntervals([]), [2, 5, 14, 30, 60]);
});
