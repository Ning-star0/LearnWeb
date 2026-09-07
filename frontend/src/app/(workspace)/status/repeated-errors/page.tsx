import { getCurrentSubject } from '@/lib/current-subject';
import { PageHeader, StatusPill } from '@/components/mistake-atlas/ui';
import { QuestionList } from '@/components/mistake-atlas/question-list';
import { prisma } from '@/lib/prisma';

export default async function RepeatedErrorsPage() {
  const [subject, settings] = await Promise.all([getCurrentSubject(), prisma.learningSettings.upsert({ where: { id: 'learning' }, update: {}, create: {} })]);
  const questions = await prisma.question.findMany({ where: { subjectId: subject.id, status: 'ACTIVE', wrongCount: { gte: settings.repeatedErrorThreshold } }, include: { textbook: true, chapter: true, knowledgePoints: { include: { knowledgePoint: true } }, errorTypes: { include: { errorType: true } } }, orderBy: [{ wrongCount: 'desc' }, { updatedAt: 'desc' }] });
  return <><PageHeader title="反复错误" description={`累计错误达到 ${settings.repeatedErrorThreshold} 次的题目，优先检查错因和方法。`} action={<StatusPill tone={questions.length ? 'red' : 'green'}>{questions.length} 道</StatusPill>} /><QuestionList questions={questions} emptyText="目前没有反复错误" emptyDescription="达到错误阈值的题目会自动进入这里，不需要手动整理。" emptyHref="/questions" emptyActionLabel="返回错题库" /></>;
}
