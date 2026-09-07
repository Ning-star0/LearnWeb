import { getCurrentSubject } from '@/lib/current-subject';
import { subDays } from 'date-fns';
import { PageHeader, StatusPill } from '@/components/mistake-atlas/ui';
import { QuestionList } from '@/components/mistake-atlas/question-list';
import { prisma } from '@/lib/prisma';

export default async function ReviewsPage() {
  const subject = await getCurrentSubject();
  const questions = await prisma.question.findMany({ where: { subjectId: subject.id, status: 'ACTIVE', nextReviewAt: { lte: new Date() } }, include: { textbook: true, chapter: true, knowledgePoints: { include: { knowledgePoint: true } }, errorTypes: { include: { errorType: true } } }, orderBy: [{ priority: 'desc' }, { nextReviewAt: 'asc' }] });
  const overdueBefore = subDays(new Date(), 1);
  const overdue = questions.filter((item) => item.nextReviewAt && item.nextReviewAt < overdueBefore).length;
  return <><PageHeader title="今日复习" description="打开题目直接重做，完成后只需标记做对或做错。" action={<div className="flex gap-2"><StatusPill tone="blue">到期 {questions.length}</StatusPill>{overdue ? <StatusPill tone="red">逾期 {overdue}</StatusPill> : null}</div>} /><QuestionList questions={questions} emptyText="今天的复习已完成" emptyDescription="当前没有到期题目，可以回到错题库自由重做。" emptyHref="/questions" emptyActionLabel="浏览错题库" /></>;
}
