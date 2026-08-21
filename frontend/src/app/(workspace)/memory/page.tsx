import { MemoryCardKind } from '@prisma/client';
import { ArrowDown, ArrowRight, ArrowUp, BookOpenCheck, ChevronDown, FileUp, Lightbulb, Pin, Search, Sigma, Sparkles } from 'lucide-react';
import Link from 'next/link';
import {
  createMemoryCardAction,
  deleteMemoryCardAction,
  moveMemoryCardAction,
  moveMemoryChapterAction,
  updateMemoryCardAction,
  updateMemoryChapterAction,
} from '@/app/actions/memory-actions';
import { DangerSubmit } from '@/components/mistake-atlas/danger-submit';
import { MarkdownContent } from '@/components/mistake-atlas/markdown-content';
import { MemoryAiOrganizer } from '@/components/mistake-atlas/memory-ai-organizer';
import { QuestionFilterSelect } from '@/components/mistake-atlas/question-filter-select';
import { PageHeader, StatusPill } from '@/components/mistake-atlas/ui';
import { getAiProviderConfig } from '@/lib/ai-provider';
import { groupMemoryCards, inferMemoryChapter } from '@/lib/memory-chapters';
import { isViewedThisWeek, isViewedToday } from '@/lib/memory-schedule';
import { prisma } from '@/lib/prisma';

const kindMeta = {
  FORMULA: { label: '公式', icon: Sigma, tone: 'blue' as const },
  TECHNIQUE: { label: '技巧', icon: Lightbulb, tone: 'amber' as const },
  MEMORY: { label: '记忆', icon: BookOpenCheck, tone: 'green' as const },
};

type EditableMemoryCard = {
  id: string;
  title: string;
  category: string;
  chapter: string | null;
  chapterOrder: number;
  contentMarkdown: string;
  summary: string | null;
  kind: MemoryCardKind;
  tags: string[];
  pinned: boolean;
  showOnHome: boolean;
  sortOrder: number;
};

function MemoryForm({ card }: { card?: EditableMemoryCard }) {
  const action = card ? updateMemoryCardAction.bind(null, card.id) : createMemoryCardAction;
  return <form action={action} className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="text-xs font-semibold text-slate-600">标题<input name="title" required defaultValue={card?.title || ''} placeholder="例如：常用等价无穷小" className="atlas-input mt-1.5" /></label>
      <label className="text-xs font-semibold text-slate-600">所属章节<input name="chapter" required defaultValue={card ? card.chapter || inferMemoryChapter(card.category).title : ''} placeholder="例如：第一章 函数与极限" className="atlas-input mt-1.5" /></label>
      <label className="text-xs font-semibold text-slate-600 sm:col-span-2">出处 / 分类路径<input name="category" required defaultValue={card?.category || ''} placeholder="例如：高等数学 / 第一章 函数与极限 / 无穷小" className="atlas-input mt-1.5" /></label>
      <label className="text-xs font-semibold text-slate-600">内容类型<select name="kind" defaultValue={card?.kind || MemoryCardKind.FORMULA} className="atlas-input mt-1.5"><option value="FORMULA">公式</option><option value="TECHNIQUE">解题技巧</option><option value="MEMORY">需要记忆</option></select></label>
      <label className="text-xs font-semibold text-slate-600">章内顺序<input name="sortOrder" type="number" defaultValue={card?.sortOrder || 0} className="atlas-input mt-1.5" /></label>
      <input name="chapterOrder" type="hidden" defaultValue={card?.chapterOrder || 0} />
    </div>
    <label className="block text-xs font-semibold text-slate-600">一句话提示<input name="summary" defaultValue={card?.summary || ''} placeholder="帮助快速回忆使用条件或易错点" className="atlas-input mt-1.5" /></label>
    <label className="block text-xs font-semibold text-slate-600">公式或技巧正文（支持 Markdown 与 LaTeX）
      <textarea name="contentMarkdown" required defaultValue={card?.contentMarkdown || ''} placeholder={'行内公式用 $...$，独立公式用：\n\n$$\n\\frac{1}{1-x}=\\sum_{n=0}^{\\infty}x^n\n$$\n\n可以继续写适用条件、记忆口诀和易错点。'} className="mt-1.5 min-h-52 w-full rounded-xl border border-slate-200 bg-white p-4 font-mono text-sm leading-7 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100" />
    </label>
    <label className="block text-xs font-semibold text-slate-600">标签<input name="tags" defaultValue={card?.tags.join('，') || ''} placeholder="极限，展开，常用" className="atlas-input mt-1.5" /></label>
    <div className="flex flex-wrap gap-5 text-xs text-slate-600">
      <label className="flex items-center gap-2"><input name="pinned" type="checkbox" defaultChecked={card?.pinned} />置顶显示</label>
      <label className="flex items-center gap-2"><input name="showOnHome" type="checkbox" defaultChecked={card ? card.showOnHome : true} />在首页展示</label>
    </div>
    <button className="atlas-button-primary w-full"><Sparkles className="size-4" />{card ? '保存修改' : '添加到对应章节'}</button>
  </form>;
}

export default async function MemoryPage({ searchParams }: { searchParams: Promise<{ q?: string; kind?: string }> }) {
  const params = await searchParams;
  const subject = await prisma.subject.findUniqueOrThrow({ where: { slug: 'mathematics' } });
  const q = (params.q || '').trim();
  const kind = Object.values(MemoryCardKind).includes(params.kind as MemoryCardKind) ? params.kind as MemoryCardKind : undefined;
  const [cards, provider] = await Promise.all([
    prisma.memoryCard.findMany({
      where: {
        subjectId: subject.id,
        ...(kind ? { kind } : {}),
        ...(q ? { OR: [{ code: { contains: q, mode: 'insensitive' as const } }, { title: { contains: q, mode: 'insensitive' as const } }, { chapter: { contains: q, mode: 'insensitive' as const } }, { category: { contains: q, mode: 'insensitive' as const } }, { contentMarkdown: { contains: q, mode: 'insensitive' as const } }, { tags: { has: q } }] } : {}),
      },
      orderBy: [{ chapterOrder: 'asc' }, { sortOrder: 'asc' }, { code: 'asc' }],
    }),
    getAiProviderConfig(),
  ]);
  const chapters = groupMemoryCards(cards);
  const firstCard = chapters[0]?.cards[0];
  const now = new Date();

  return <>
    <PageHeader eyebrow="Mathematics · Memory handbook" title="公式与技巧手册" description="按章节集中整理公式、方法与记忆要点；每章连续阅读，新增内容会插入相关知识点附近。" action={<div className="flex flex-wrap gap-2"><Link href="/learning-import" className="atlas-button-secondary"><FileUp className="size-4" />导入内容</Link>{firstCard ? <Link href={`/memory/${firstCard.id}`} className="atlas-button-primary">从第一章开始<ArrowRight className="size-4" /></Link> : null}</div>} />

    <MemoryAiOrganizer enabled={provider.enabled && Boolean(provider.apiKey)} />

    <details id="new-memory" className="group atlas-card mb-5 scroll-mt-24 overflow-hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50">
        <span>手动添加（备用）</span>
        <span className="flex items-center gap-2 font-normal text-slate-400">可直接指定章节与章内顺序<ChevronDown className="size-3.5 transition group-open:rotate-180" /></span>
      </summary>
      <div className="border-t border-slate-100 p-5"><MemoryForm /></div>
    </details>

    <form className="atlas-card mb-5 flex flex-col gap-3 p-3 md:flex-row">
      <label className="relative min-w-0 flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input name="q" defaultValue={q} placeholder="搜索章节、编号、公式、技巧或标签" className="atlas-input pl-9" /></label>
      <div className="md:w-56"><QuestionFilterSelect name="kind" label="内容类型" value={kind || ''} icon="type" options={[{ value: '', label: '全部内容', description: '显示公式、技巧和记忆内容' }, { value: 'FORMULA', label: '公式', description: '常用定理与公式' }, { value: 'TECHNIQUE', label: '技巧', description: '解题方法与识别信号' }, { value: 'MEMORY', label: '记忆', description: '需要反复记住的结论' }]} /></div>
      <button className="atlas-button-secondary">筛选</button>
      {(q || kind) ? <Link href="/memory" className="atlas-button-secondary">清除</Link> : null}
    </form>

    <div className="mb-4 flex items-center justify-between text-xs text-slate-400"><span><strong className="text-slate-700">{chapters.length}</strong> 章 · 共 <strong className="text-slate-700">{cards.length}</strong> 条</span><span>每章集中成页，公式字号保持不变</span></div>

    {chapters.length ? <div className="grid items-start gap-5 xl:grid-cols-[230px_minmax(0,1fr)]">
      <aside className="atlas-card sticky top-5 hidden overflow-hidden xl:block">
        <div className="border-b border-slate-100 px-4 py-3 text-xs font-semibold text-slate-700">章节目录</div>
        <nav className="max-h-[calc(100vh-9rem)] overflow-y-auto p-2">{chapters.map((chapter, index) => <a key={chapter.key} href={`#memory-chapter-${index + 1}`} className="group flex items-start gap-2 rounded-lg px-2.5 py-2.5 text-xs text-slate-500 transition hover:bg-blue-50 hover:text-blue-700"><span className="mt-0.5 font-mono text-[10px] text-slate-300 group-hover:text-blue-400">{String(index + 1).padStart(2, '0')}</span><span className="min-w-0"><span className="block font-medium leading-5">{chapter.title}</span><span className="mt-0.5 block text-[10px] text-slate-400">{chapter.cards.length} 条</span></span></a>)}</nav>
      </aside>

      <div className="min-w-0 space-y-6">{chapters.map((chapter, chapterIndex) => {
        const chapterAnchor = `memory-chapter-${chapterIndex + 1}`;
        return <section id={chapterAnchor} key={chapter.key} className="atlas-card scroll-mt-5 overflow-hidden">
          <header className="border-b border-blue-100 bg-gradient-to-r from-blue-50/80 via-white to-violet-50/45 px-5 py-5 sm:px-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-600">Chapter {String(chapterIndex + 1).padStart(2, '0')} · {chapter.cards.length} 条</div>
                <h2 className="mt-1.5 font-serif text-2xl font-semibold tracking-tight text-slate-950">{chapter.title}</h2>
                {chapter.source ? <p className="mt-1 text-xs text-slate-400">{chapter.source}</p> : null}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <form action={moveMemoryChapterAction.bind(null, chapter.cards[0].id, 'up')}><button disabled={chapterIndex === 0} title="整章上移" className="grid size-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-400 transition hover:border-blue-200 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-30"><ArrowUp className="size-3.5" /></button></form>
                <form action={moveMemoryChapterAction.bind(null, chapter.cards[0].id, 'down')}><button disabled={chapterIndex === chapters.length - 1} title="整章下移" className="grid size-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-400 transition hover:border-blue-200 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-30"><ArrowDown className="size-3.5" /></button></form>
                <details className="group relative">
                  <summary className="ml-1 cursor-pointer list-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-600 hover:border-blue-200 hover:text-blue-700">调整本章</summary>
                  <form action={updateMemoryChapterAction.bind(null, chapter.cards.map((item) => item.id))} className="absolute right-0 z-20 mt-2 w-72 space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                    <label className="block text-[11px] font-semibold text-slate-600">章节名称<input name="chapter" required defaultValue={chapter.title} className="atlas-input mt-1" /></label>
                    <label className="block text-[11px] font-semibold text-slate-600">章节顺序<input name="chapterOrder" type="number" defaultValue={chapter.chapterOrder || (chapterIndex + 1) * 10} className="atlas-input mt-1" /></label>
                    <button className="atlas-button-primary w-full">保存章节</button>
                  </form>
                </details>
              </div>
            </div>
          </header>

          <div className="divide-y divide-slate-100">{chapter.cards.map((card, cardIndex) => {
            const meta = kindMeta[card.kind];
            const Icon = meta.icon;
            const viewedToday = isViewedToday(card.lastViewedAt, now);
            const memorizedToday = isViewedToday(card.lastMemorizedAt, now);
            const viewedThisWeek = isViewedThisWeek(card.lastViewedAt, now);
            const reviewDue = Boolean(card.nextReviewAt && card.nextReviewAt <= now && !viewedToday);
            return <article id={`memory-${card.id}`} key={card.id} className="scroll-mt-24 px-5 py-6 sm:px-7">
              <div className="flex items-start gap-3">
                <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700"><Icon className="size-4.5" /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-blue-50 px-2 py-1 text-[10px] font-bold tracking-[0.1em] text-blue-700">{card.code}</span><StatusPill tone={meta.tone}>{meta.label}</StatusPill>{memorizedToday ? <StatusPill tone="green">今天已背</StatusPill> : viewedToday ? <StatusPill tone="green">今天已读</StatusPill> : viewedThisWeek ? <StatusPill tone="blue">本周已读</StatusPill> : reviewDue ? <StatusPill tone="amber">待复习</StatusPill> : null}{card.pinned ? <Pin className="size-3.5 fill-blue-500 text-blue-500" /> : null}</div>
                  <h3 className="mt-2 text-lg font-semibold text-slate-950">{card.title}</h3>
                  <p className="mt-1 text-[11px] leading-5 text-slate-400">{card.category}{card.viewCount ? ` · 已读 ${card.viewCount} 次` : ''}{card.memorizedCount ? ` · 已背 ${card.memorizedCount} 次` : ''}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <form action={moveMemoryCardAction.bind(null, card.id, 'up')}><button disabled={cardIndex === 0} title="本章内上移" className="grid size-8 place-items-center rounded-lg text-slate-300 transition hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-25"><ArrowUp className="size-3.5" /></button></form>
                  <form action={moveMemoryCardAction.bind(null, card.id, 'down')}><button disabled={cardIndex === chapter.cards.length - 1} title="本章内下移" className="grid size-8 place-items-center rounded-lg text-slate-300 transition hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-25"><ArrowDown className="size-3.5" /></button></form>
                </div>
              </div>

              {card.summary ? <div className="mt-4 rounded-xl bg-amber-50/60 px-3 py-2.5 text-xs leading-6 text-amber-900"><span className="mr-2 font-semibold text-amber-600">记忆提示</span>{card.summary}</div> : null}
              <div className="atlas-memory-study mt-4 overflow-x-auto rounded-xl border border-blue-100 bg-blue-50/30 px-4 py-4 sm:px-5"><MarkdownContent>{card.contentMarkdown}</MarkdownContent></div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 flex-wrap gap-1.5">{card.tags.map((tag) => <span key={tag} className="rounded-full bg-slate-100 px-2 py-1 text-[9px] text-slate-500">{tag}</span>)}</div>
                <Link href={`/memory/${card.id}`} className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800">单独背诵<ArrowRight className="size-3.5" /></Link>
              </div>

              <details className="group mt-4 rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold text-slate-500 hover:text-slate-800"><span>编辑这条内容</span><ChevronDown className="size-3.5 transition group-open:rotate-180" /></summary>
                <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_150px]"><MemoryForm card={card} /><form action={deleteMemoryCardAction.bind(null, card.id)}><DangerSubmit label="删除内容" confirmText={`确定删除“${card.title}”吗？删除后无法恢复。`} /></form></div>
              </details>
            </article>;
          })}</div>
        </section>;
      })}</div>
    </div> : <div className="atlas-card grid min-h-48 place-items-center border-dashed p-8 text-center"><div><Sigma className="mx-auto size-9 text-blue-300" /><h2 className="mt-4 font-semibold text-slate-800">手册还是空的</h2><p className="mt-2 text-sm text-slate-400">补充一段知识点，让 DeepSeek 整理并放进对应章节。</p></div></div>}
  </>;
}
