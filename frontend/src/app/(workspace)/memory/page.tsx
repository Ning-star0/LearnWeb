import { getCurrentSubject, getCurrentSubjectSlug } from '@/lib/current-subject';
import { MemoryCardKind } from '@prisma/client';
import { ChevronDown, FileUp, Pencil, Search, Sparkles, Wrench } from 'lucide-react';
import Link from 'next/link';
import { createMemoryCardAction } from '@/app/actions/memory-actions';
import { MarkdownContent } from '@/components/mistake-atlas/markdown-content';
import { MemoryAiOrganizer } from '@/components/mistake-atlas/memory-ai-organizer';
import { MemoryAutoLoader } from '@/components/mistake-atlas/memory-auto-loader';
import { MemoryChapterEditor } from '@/components/mistake-atlas/memory-chapter-editor';
import { QuestionFilterSelect } from '@/components/mistake-atlas/question-filter-select';
import { getAiProviderConfig } from '@/lib/ai-provider';
import { groupMemoryCards, groupMemorySections } from '@/lib/memory-chapters';
import { cleanMemoryMarkdown } from '@/lib/memory-markdown';
import { prisma } from '@/lib/prisma';

const MEMORY_BATCH_SIZE = 8;

function NewMemoryForm({ subject }: { subject: Awaited<ReturnType<typeof getCurrentSubject>> }) {
  return <form action={createMemoryCardAction} className="space-y-4">
    <input type="hidden" name="subjectSlug" value={subject.slug} />
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="text-xs font-semibold text-slate-600">内部标题<input name="title" required placeholder="用于搜索，也会作为正文中的小标题" className="atlas-input mt-1.5" /></label>
      <label className="text-xs font-semibold text-slate-600">所属章节<input name="chapter" required placeholder={subject.slug === 'mathematics' ? '例如：第1章 函数与极限' : '例如：第2章 线性表'} className="atlas-input mt-1.5" /></label>
      <label className="text-xs font-semibold text-slate-600 sm:col-span-2">出处 / 分类路径<input name="category" required placeholder={`例如：${subject.categoryExample}`} className="atlas-input mt-1.5" /></label>
      <label className="text-xs font-semibold text-slate-600">内容类型<select name="kind" defaultValue={subject.slug === 'mathematics' ? MemoryCardKind.FORMULA : MemoryCardKind.MEMORY} className="atlas-input mt-1.5"><option value="FORMULA">公式</option><option value="TECHNIQUE">解题技巧</option><option value="MEMORY">需要记忆</option></select></label>
      <label className="text-xs font-semibold text-slate-600">同类公式顺序<input name="sortOrder" type="number" defaultValue={0} className="atlas-input mt-1.5" /></label>
      <label className="text-xs font-semibold text-slate-600">书上页码（可选）<input name="sourcePage" type="number" min="1" max="99999" placeholder="例如：156" className="atlas-input mt-1.5" /></label>
      <label className="text-xs font-semibold text-slate-600">页内顺序<input name="pageOrder" type="number" min="0" max="9999" defaultValue={0} className="atlas-input mt-1.5" /></label>
      <input name="chapterOrder" type="hidden" defaultValue={0} />
    </div>
    <label className="block text-xs font-semibold text-slate-600">小字提示（可选）<input name="summary" placeholder="仅在需要说明条件或易错点时填写" className="atlas-input mt-1.5" /></label>
    <label className="block text-xs font-semibold text-slate-600">正文（支持 Markdown 与 LaTeX）
      <textarea name="contentMarkdown" required placeholder={'像写 Word 一样直接写正文；行内公式用 $...$，独立公式用 $$...$$。'} className="mt-1.5 min-h-52 w-full rounded-xl border border-slate-200 bg-white p-4 font-mono text-sm leading-7 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100" />
    </label>
    <label className="block text-xs font-semibold text-slate-600">标签<input name="tags" placeholder={subject.slug === 'mathematics' ? '极限，展开，常用' : '链表，算法，边界条件'} className="atlas-input mt-1.5" /></label>
    <label className="flex items-center gap-2 text-xs text-slate-600"><input name="pinned" type="checkbox" />置顶</label>
    <button className="atlas-button-primary w-full"><Sparkles className="size-4" />添加到对应章节</button>
  </form>;
}

type MemorySearchParams = {
  q?: string;
  kind?: string;
  chapter?: string;
  limit?: string;
  edit?: string;
  updated?: string;
};

export default async function MemoryPage({ searchParams }: { searchParams: Promise<MemorySearchParams> }) {
  const subject = await getCurrentSubject();
  const params = await searchParams;
  const q = (params.q || '').trim();
  const kind = Object.values(MemoryCardKind).includes(params.kind as MemoryCardKind) ? params.kind as MemoryCardKind : undefined;
  const where = {
    subject: { slug: await getCurrentSubjectSlug() },
    ...(kind ? { kind } : {}),
    ...(q ? { OR: [{ code: { contains: q, mode: 'insensitive' as const } }, { title: { contains: q, mode: 'insensitive' as const } }, { chapter: { contains: q, mode: 'insensitive' as const } }, { category: { contains: q, mode: 'insensitive' as const } }, { contentMarkdown: { contains: q, mode: 'insensitive' as const } }, { tags: { has: q } }] } : {}),
  };
  const providerPromise = getAiProviderConfig();
  const cardMetadata = await prisma.memoryCard.findMany({
    where,
    select: { id: true, code: true, title: true, category: true, chapter: true, chapterOrder: true, sortOrder: true, sourcePage: true, pageOrder: true },
    orderBy: [{ chapterOrder: 'asc' }, { sortOrder: 'asc' }, { code: 'asc' }],
  });
  const chapters = groupMemoryCards(cardMetadata);
  const requestedChapter = Number.parseInt(params.chapter || '1', 10) || 1;
  const chapterIndex = Math.min(Math.max(requestedChapter - 1, 0), Math.max(chapters.length - 1, 0));
  const activeChapter = chapters[chapterIndex];
  const chapterSections = groupMemorySections(activeChapter?.cards || []);
  const orderedMetadata = chapterSections.flatMap((section) => section.cards);
  const visibleLimit = Math.min(Math.max(MEMORY_BATCH_SIZE, activeChapter?.cards.length || 0), Math.max(MEMORY_BATCH_SIZE, Number.parseInt(params.limit || '', 10) || MEMORY_BATCH_SIZE));
  const editing = params.edit === 'chapter';
  const visibleMetadata = orderedMetadata.slice(0, visibleLimit);
  const requestedMetadata = editing ? orderedMetadata : visibleMetadata;
  const cardsPromise = requestedMetadata.length
    ? prisma.memoryCard.findMany({ where: { id: { in: requestedMetadata.map((card) => card.id) }, subject: { slug: await getCurrentSubjectSlug() } } })
    : Promise.resolve([]);
  const [provider, fetchedCards] = await Promise.all([providerPromise, cardsPromise]);
  const cardById = new Map(fetchedCards.map((card) => [card.id, card]));
  const visibleIds = new Set(visibleMetadata.map((card) => card.id));
  const editorCards = editing ? orderedMetadata.map((card) => cardById.get(card.id)).filter((card): card is NonNullable<typeof card> => Boolean(card)) : [];

  function memoryUrl({ chapter = chapterIndex + 1, limit = visibleLimit, edit }: { chapter?: number; limit?: number; edit?: boolean } = {}) {
    const next = new URLSearchParams();
    if (q) next.set('q', q);
    if (kind) next.set('kind', kind);
    next.set('chapter', String(chapter));
    if (limit > MEMORY_BATCH_SIZE) next.set('limit', String(limit));
    if (edit) next.set('edit', 'chapter');
    return `/memory?${next.toString()}`;
  }

  const chapterAnchor = `memory-chapter-${chapterIndex + 1}`;
  const returnTo = `${memoryUrl()}#${chapterAnchor}`;

  return <div className="mx-auto -mt-1 w-full max-w-[1180px] pb-6">
    <header className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2"><h1 className="font-serif text-2xl font-semibold tracking-tight text-[var(--atlas-blue)]">{subject.handbook}</h1>{params.updated === '1' ? <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">章节已保存</span> : null}</div>
        <p className="mt-0.5 text-xs text-slate-400">{chapters.length} 章 · {cardMetadata.length} 条 · 按章节与知识点归类，页码确定教材位置</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {activeChapter ? <Link href={`/memory/print?chapter=${encodeURIComponent(activeChapter.key)}&subject=${subject.slug}`} className="atlas-button-secondary h-9">本章打印 / Word</Link> : null}
        {chapters.length ? <Link href={`/memory/print?subject=${subject.slug}`} className="atlas-button-secondary h-9">整本导出</Link> : null}
        <Link href="/learning-import" className="atlas-button-secondary h-9"><FileUp className="size-4" />导入内容</Link>
      </div>
    </header>

    <details className="group atlas-card mb-4 overflow-hidden">
      <summary className="flex h-10 cursor-pointer list-none items-center justify-between px-3.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">
        <span className="flex items-center gap-2"><Wrench className="size-3.5 text-blue-500" />搜索、AI 补充与添加工具</span>
        <ChevronDown className="size-3.5 text-slate-400 transition group-open:rotate-180" />
      </summary>
      <div className="space-y-3 border-t border-slate-100 bg-slate-50/45 p-3">
        <form className="flex flex-col gap-2 md:flex-row">
          <label className="relative min-w-0 flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input name="q" defaultValue={q} placeholder="搜索章节、公式、技巧或标签" className="atlas-input pl-9" /></label>
          <div className="md:w-52"><QuestionFilterSelect name="kind" label="内容类型" value={kind || ''} icon="type" options={[{ value: '', label: '全部内容', description: '显示全部正文' }, { value: 'FORMULA', label: '公式', description: '常用定理与公式' }, { value: 'TECHNIQUE', label: '技巧', description: '解题方法与识别信号' }, { value: 'MEMORY', label: '记忆', description: '需要反复记住的结论' }]} /></div>
          <button className="atlas-button-secondary">筛选</button>
          {(q || kind) ? <Link href="/memory" className="atlas-button-secondary">清除</Link> : null}
        </form>
        <MemoryAiOrganizer key={subject.slug} subjectSlug={subject.slug} compact enabled={provider.enabled && Boolean(provider.apiKey)} />
        <details id="new-memory" className="group/manual overflow-hidden rounded-xl border border-slate-200 bg-white">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"><span>手动添加</span><ChevronDown className="size-3.5 transition group-open/manual:rotate-180" /></summary>
          <div className="border-t border-slate-100 p-5"><NewMemoryForm subject={subject} /></div>
        </details>
      </div>
    </details>

    {chapters.length > 1 ? <nav aria-label="章节目录" className="atlas-scroll mb-3 flex gap-2 overflow-x-auto pb-1">
      {chapters.map((chapter, index) => <Link key={chapter.key} href={`${memoryUrl({ chapter: index + 1, limit: MEMORY_BATCH_SIZE })}#memory-chapter-${index + 1}`} className={`shrink-0 rounded-lg border px-3 py-2 text-xs transition ${index === chapterIndex ? 'border-blue-200 bg-blue-50 font-semibold text-blue-700' : 'border-slate-200 bg-white text-slate-500 hover:border-blue-200 hover:text-blue-700'}`}>{chapter.title}<span className="ml-1.5 text-[10px] text-slate-400">{chapter.cards.length}</span></Link>)}
    </nav> : null}

    {activeChapter ? <main className="min-w-0"><section id={chapterAnchor} className="atlas-memory-paper scroll-mt-20 border border-slate-200 bg-white shadow-sm">
      <header className="flex items-start justify-between gap-4 border-b-2 border-blue-600 px-6 py-5 sm:px-10">
        <div><div className="text-[10px] tracking-[0.12em] text-blue-500">CHAPTER {String(chapterIndex + 1).padStart(2, '0')} · {activeChapter.cards.length} 条内容</div><h2 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-[var(--atlas-blue)]">{activeChapter.title}</h2></div>
        {!editing ? <Link href={`${memoryUrl({ edit: true })}#${chapterAnchor}`} className="atlas-button-secondary h-9 shrink-0"><Pencil className="size-3.5" />编辑章节</Link> : null}
      </header>

      {editing ? <MemoryChapterEditor chapter={activeChapter.title} chapterOrder={activeChapter.chapterOrder} cards={editorCards.map((card) => ({ id: card.id, title: card.title, contentMarkdown: card.contentMarkdown, sourcePage: card.sourcePage, pageOrder: card.pageOrder }))} returnTo={returnTo} /> : null}

      <div className="px-6 py-6 sm:px-10 sm:py-8">{chapterSections.filter((section) => section.cards.some((card) => visibleIds.has(card.id))).map((section, sectionIndex) => <section key={section.key} className="atlas-memory-section">
        <h3 className="mb-5 flex items-baseline gap-2 font-serif text-xl font-semibold tracking-tight text-[var(--atlas-blue)]"><span className="font-sans text-xs font-semibold tabular-nums text-blue-500">{String(sectionIndex + 1).padStart(2, '0')}</span>{section.title}</h3>
        <div className="atlas-memory-flow">{section.cards.filter((card) => visibleIds.has(card.id)).map((metadata) => cardById.get(metadata.id)!).map((card) => <article id={`memory-${card.id}`} key={card.id} className="atlas-memory-entry scroll-mt-20">
          <h4 className="mb-2 font-serif text-base font-semibold text-blue-700">{card.title}</h4>
          <div className="atlas-memory-study atlas-memory-document overflow-x-auto"><MarkdownContent>{cleanMemoryMarkdown(card.contentMarkdown)}</MarkdownContent></div>
        </article>)}</div>
      </section>)}</div>

      {visibleMetadata.length < activeChapter.cards.length ? <MemoryAutoLoader nextHref={memoryUrl({ limit: visibleLimit + MEMORY_BATCH_SIZE })} /> : null}
    </section></main> : <div className="grid min-h-48 place-items-center rounded-sm border border-dashed border-slate-300 bg-white p-8 text-center"><div><h2 className="font-semibold text-slate-700">手册还是空的</h2><p className="mt-2 text-sm text-slate-400">打开上方工具，补充第一段正文。</p></div></div>}
  </div>;
}
