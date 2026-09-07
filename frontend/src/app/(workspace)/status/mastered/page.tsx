import { getCurrentSubject } from '@/lib/current-subject';
import { PageHeader, StatusPill } from '@/components/mistake-atlas/ui';
import { QuestionList } from '@/components/mistake-atlas/question-list';
import { prisma } from '@/lib/prisma';

export default async function MasteredPage() {
  const subject = await getCurrentSubject();
  const questions = await prisma.question.findMany({ where: { subjectId: subject.id, status: 'MASTERED' }, include: { textbook: true, chapter: true, knowledgePoints: { include: { knowledgePoint: true } }, errorTypes: { include: { errorType: true } } }, orderBy: { masteredAt: 'desc' } });
  return <><PageHeader title="已掌握" description="连续独立做对达到标准的题目；再次做错会自动回到学习中。" action={<StatusPill tone="green">{questions.length} 道</StatusPill>} /><QuestionList questions={questions} emptyText="还没有已掌握题目" emptyDescription="继续完成今日复习，达到连续独立做对标准后会自动归入这里。" emptyHref="/reviews" emptyActionLabel="查看今日复习" /></>;
}
