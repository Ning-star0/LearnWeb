import { AttemptResult } from '@prisma/client';

export const DEFAULT_QUESTION_REVIEW_INTERVALS = [2, 5, 14, 30, 60];

export function questionReviewIntervals(intervals: number[]) {
  return intervals.length ? intervals : DEFAULT_QUESTION_REVIEW_INTERVALS;
}

export function nextQuestionReviewAt(from: Date, intervalDays: number) {
  return new Date(from.getTime() + intervalDays * 24 * 60 * 60 * 1000);
}

export function questionReviewIntervalDays(result: AttemptResult, correctStreak: number, intervals: number[]) {
  const schedule = questionReviewIntervals(intervals);
  if (result !== AttemptResult.INDEPENDENT_CORRECT) return 1;
  return schedule[Math.min(correctStreak, schedule.length - 1)];
}
