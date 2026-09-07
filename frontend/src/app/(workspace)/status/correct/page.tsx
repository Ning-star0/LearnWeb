import { getCurrentSubject } from '@/lib/current-subject';
import { PageHeader, StatusPill } from '@/components/mistake-atlas/ui';
import { QuestionList } from '@/components/mistake-atlas/question-list';
import { prisma } from '@/lib/prisma';

export default async function CorrectPage() {
  const subject = await getCurrentSubject();
  const questions = await prisma.question.findMany({ where: { subjectId: subject.id, status: { not: 'DELETED' }, attempts: { some: { result: { in: ['INDEPENDENT_CORRECT', 'HINTED_CORRECT'] } } } }, include: { textbook: true, chapter: true, knowledgePoints: { include: { knowledgePoint: true } }, errorTypes: { include: { errorType: true } } }, orderBy: { updatedAt: 'desc' } });
  return <><PageHeader title="最近做对" description="曾经做对、但还需要继续巩固的题目。" action={<StatusPill tone="blue">{questions.length} 道</StatusPill>} /><QuestionList questions={questions} emptyText="还没有做对记录" emptyDescription="完成一次错题重做后，做对的题目会出现在这里。" emptyHref="/questions" emptyActionLabel="去错题库重做" /></>;
}
