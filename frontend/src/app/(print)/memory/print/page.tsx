import 'katex/dist/katex.min.css';
import { requireUser } from '@/lib/auth';
import { getCurrentSubject } from '@/lib/current-subject';
import { prisma } from '@/lib/prisma';
import { groupMemoryCards, groupMemorySections } from '@/lib/memory-chapters';
import { cleanMemoryMarkdown } from '@/lib/memory-markdown';
import { MemoryPrintDocument } from '@/components/mistake-atlas/memory-print-document';
import Link from 'next/link';

export default async function MemoryPrintPage({ searchParams }: { searchParams: Promise<{ chapter?: string; subject?: string }> }) {
  await requireUser();
  const [subject, params] = await Promise.all([getCurrentSubject(), searchParams]);
  if (params.subject && params.subject !== subject.slug) return <div className="p-8">学科已切换，请返回当前手册重新导出。<Link href="/memory">返回手册</Link></div>;
  const cards = await prisma.memoryCard.findMany({ where: { subjectId: subject.id } });
  const chapters = groupMemoryCards(cards).filter((chapter) => !params.chapter || chapter.key === params.chapter);
  if (!chapters.length) return <div className="p-8">没有可导出的公式。<Link href="/memory">返回手册</Link></div>;
  return <MemoryPrintDocument title={chapters.length === 1 ? chapters[0].title : subject.handbook} chapters={chapters.map((chapter) => ({
    key: chapter.key, title: chapter.title,
    sections: groupMemorySections(chapter.cards).map((section) => ({ key: section.key, title: section.title, cards: section.cards.map((card) => ({ id: card.id, title: card.title, contentMarkdown: cleanMemoryMarkdown(card.contentMarkdown) })) })),
  }))} />;
}
