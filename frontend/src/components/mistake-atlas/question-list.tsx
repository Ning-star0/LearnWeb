import Link from 'next/link';
import { ArrowRight, Inbox } from 'lucide-react';
import { questionReference } from '@/lib/question-reference';
import { StatusPill } from './ui';

type QuestionListItem = {
  id: string; code: string; title: string; materialType: string; status: string; correctStreak: number; attemptCount: number;
  wrongCount: number; nextReviewAt: Date | null; priority: number; sourcePage: string | null; sourceQuestionNumber: string | null;
  latestResultLabel?: string | null; latestAttemptAt?: Date | null;
  textbook: { name: string }; chapter: { name: string };
  knowledgePoints: { knowledgePoint: { name: string } }[];
  errorTypes: { errorType: { name: string } }[];
};

const statusLabel: Record<string, string> = { ACTIVE: '学习中', MASTERED: '已掌握', ARCHIVED: '已归档', DELETED: '已删除' };

export function QuestionList({
  questions,
  emptyText = '暂时没有符合条件的错题。',
  emptyDescription,
  emptyHref,
  emptyActionLabel = '返回错题库',
}: {
  questions: QuestionListItem[];
  emptyText?: string;
  emptyDescription?: string;
  emptyHref?: string;
  emptyActionLabel?: string;
}) {
  if (!questions.length) return <div className="atlas-card grid min-h-40 place-items-center border-dashed px-6 py-8 text-center"><div><div className="mx-auto grid size-10 place-items-center rounded-xl bg-slate-50"><Inbox className="size-5 text-slate-300" /></div><p className="mt-3 text-sm font-medium text-slate-600">{emptyText}</p>{emptyDescription ? <p className="mx-auto mt-1 max-w-lg text-xs leading-5 text-slate-400">{emptyDescription}</p> : null}{emptyHref ? <Link href={emptyHref} className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800">{emptyActionLabel}<ArrowRight className="size-3.5" /></Link> : null}</div></div>;
  return <div className="atlas-card overflow-hidden"><div className="divide-y divide-slate-100">{questions.map((question) => {
    const reference = questionReference(question);
    return <Link key={question.id} href={`/questions/${question.id}`} className="group grid gap-3 px-4 py-3.5 transition-colors hover:bg-blue-50/45 sm:grid-cols-[minmax(0,1fr)_210px_20px] sm:items-center sm:px-5">
    <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="font-serif text-[17px] font-semibold text-slate-950">{reference.primary}</h3><span className="rounded-md border border-blue-100 bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">{question.textbook.name}</span>{reference.page ? <span className="text-[11px] text-slate-400">{reference.page}</span> : null}<StatusPill tone={question.status === 'MASTERED' ? 'green' : question.wrongCount >= 3 ? 'red' : 'blue'}>{question.wrongCount >= 3 && question.status === 'ACTIVE' ? '反复错误' : statusLabel[question.status]}</StatusPill></div><p className="mt-1 truncate text-[13px] text-slate-600">{question.title}</p><div className="mt-1.5 flex flex-wrap items-center gap-1.5"><span className="mr-1 text-[10px] text-slate-400">{question.chapter.name}</span>{question.knowledgePoints.slice(0, 3).map(({ knowledgePoint }) => <span key={knowledgePoint.name} className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] text-slate-500">{knowledgePoint.name}</span>)}<span className="text-[10px] text-slate-300">{question.code}</span></div></div>
    <div className="text-[11px] leading-5 text-slate-500"><div className="flex items-center justify-between gap-3"><span>{question.attemptCount ? `${question.attemptCount} 次重做 · ${question.wrongCount} 次错误` : '尚未重做'}</span><strong className="shrink-0 text-slate-800">{question.correctStreak}/3</strong></div><div className="mt-0.5 flex items-center justify-between gap-3 text-slate-400"><span>{question.latestResultLabel ? `最近：${question.latestResultLabel}` : '连续独立正确'}</span><span className="shrink-0">{question.nextReviewAt ? `复习 ${question.nextReviewAt.toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}` : '未安排'}</span></div></div>
    <ArrowRight className="size-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-500" />
  </Link>;})}</div></div>;
}
