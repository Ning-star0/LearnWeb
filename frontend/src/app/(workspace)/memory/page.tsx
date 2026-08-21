import { MemoryCardKind } from '@prisma/client';
import { ArrowDown, ArrowUp, ChevronDown, FileUp, Search, Sparkles, Wrench } from 'lucide-react';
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
import { getAiProviderConfig } from '@/lib/ai-provider';
import { groupMemoryCards, inferMemoryChapter } from '@/lib/memory-chapters';
import { prisma } from '@/lib/prisma';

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
      <label className="text-xs font-semibold text-slate-600">内部标题<input name="title" required defaultValue={card?.title || ''} placeholder="只用于搜索和编辑，可不在正文中显示" className="atlas-input mt-1.5" /></label>
      <label className="text-xs font-semibold text-slate-600">所属章节<input name="chapter" required defaultValue={card ? card.chapter || inferMemoryChapter(card.category).title : ''} placeholder="例如：第1章 函数与极限" className="atlas-input mt-1.5" /></label>
      <label className="text-xs font-semibold text-slate-600 sm:col-span-2">出处 / 分类路径<input name="category" required defaultValue={card?.category || ''} placeholder="例如：高等数学 / 第1章 函数与极限 / 无穷小" className="atlas-input mt-1.5" /></label>
      <label className="text-xs font-semibold text-slate-600">内容类型<select name="kind" defaultValue={card?.kind || MemoryCardKind.FORMULA} className="atlas-input mt-1.5"><option value="FORMULA">公式</option><option value="TECHNIQUE">解题技巧</option><option value="MEMORY">需要记忆</option></select></label>
      <label className="text-xs font-semibold text-slate-600">章内顺序<input name="sortOrder" type="number" defaultValue={card?.sortOrder || 0} className="atlas-input mt-1.5" /></label>
      <input name="chapterOrder" type="hidden" defaultValue={card?.chapterOrder || 0} />
    </div>
    <label className="block text-xs font-semibold text-slate-600">小字提示（可选）<input name="summary" defaultValue={card?.summary || ''} placeholder="仅在需要说明条件或易错点时填写" className="atlas-input mt-1.5" /></label>
    <label className="block text-xs font-semibold text-slate-600">正文（支持 Markdown 与 LaTeX）
      <textarea name="contentMarkdown" required defaultValue={card?.contentMarkdown || ''} placeholder={'像写 Word 一样直接写正文；行内公式用 $...$，独立公式用 $$...$$。'} className="mt-1.5 min-h-52 w-full rounded-xl border border-slate-200 bg-white p-4 font-mono text-sm leading-7 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100" />
    </label>
    <label className="block text-xs font-semibold text-slate-600">标签<input name="tags" defaultValue={card?.tags.join('，') || ''} placeholder="极限，展开，常用" className="atlas-input mt-1.5" /></label>
    <div className="flex flex-wrap gap-5 text-xs text-slate-600">
      <label className="flex items-center gap-2"><input name="pinned" type="checkbox" defaultChecked={card?.pinned} />置顶</label>
      <label className="flex items-center gap-2"><input name="showOnHome" type="checkbox" defaultChecked={card ? card.showOnHome : true} />在首页展示</label>
    </div>
    <button className="atlas-button-primary w-full"><Sparkles className="size-4" />{card ? '保存修改' : '添加到对应章节'}</button>
  </form>;
}

function titleAlreadyInBody(title: string, markdown: string) {
  const normalize = (value: string) => value.replace(/[$#*_`\\\s：:，,。.!！?？、-]/g, '').toLocaleLowerCase();
  const normalizedTitle = normalize(title);
  return normalizedTitle.length > 1 && normalize(markdown.slice(0, 240)).includes(normalizedTitle);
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

  return <div className="-mt-1 pb-6">
    <header className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="font-serif text-2xl font-semibold tracking-tight text-slate-950">公式与技巧手册</h1>
        <p className="mt-0.5 text-xs text-slate-400">{chapters.length} 章 · {cards.length} 条 · 按文档顺序连续阅读</p>
      </div>
      <Link href="/learning-import" className="atlas-button-secondary h-9"><FileUp className="size-4" />导入内容</Link>
    </header>

    <details className="group atlas-card mb-4 overflow-hidden">
      <summary className="flex h-10 cursor-pointer list-none items-center justify-between px-3.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">
        <span className="flex items-center gap-2"><Wrench className="size-3.5 text-blue-500" />搜索、AI 补充与编辑工具</span>
        <ChevronDown className="size-3.5 text-slate-400 transition group-open:rotate-180" />
      </summary>
      <div className="space-y-3 border-t border-slate-100 bg-slate-50/45 p-3">
        <form className="flex flex-col gap-2 md:flex-row">
          <label className="relative min-w-0 flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input name="q" defaultValue={q} placeholder="搜索章节、公式、技巧或标签" className="atlas-input pl-9" /></label>
          <div className="md:w-52"><QuestionFilterSelect name="kind" label="内容类型" value={kind || ''} icon="type" options={[{ value: '', label: '全部内容', description: '显示全部正文' }, { value: 'FORMULA', label: '公式', description: '常用定理与公式' }, { value: 'TECHNIQUE', label: '技巧', description: '解题方法与识别信号' }, { value: 'MEMORY', label: '记忆', description: '需要反复记住的结论' }]} /></div>
          <button className="atlas-button-secondary">筛选</button>
          {(q || kind) ? <Link href="/memory" className="atlas-button-secondary">清除</Link> : null}
        </form>
        <MemoryAiOrganizer compact enabled={provider.enabled && Boolean(provider.apiKey)} />
        <details id="new-memory" className="group/manual overflow-hidden rounded-xl border border-slate-200 bg-white">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"><span>手动添加</span><ChevronDown className="size-3.5 transition group-open/manual:rotate-180" /></summary>
          <div className="border-t border-slate-100 p-5"><MemoryForm /></div>
        </details>
      </div>
    </details>

    {chapters.length ? <div className="grid items-start gap-5 xl:grid-cols-[190px_minmax(0,1fr)]">
      <aside className="sticky top-4 hidden border-r border-slate-200 pr-4 xl:block">
        <div className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">目录</div>
        <nav className="max-h-[calc(100vh-6rem)] overflow-y-auto">{chapters.map((chapter, index) => <a key={chapter.key} href={`#memory-chapter-${index + 1}`} className="block border-l-2 border-transparent px-2 py-2 text-xs leading-5 text-slate-500 transition hover:border-blue-400 hover:bg-blue-50/50 hover:text-blue-700"><span className="block font-medium">{chapter.title}</span><span className="text-[10px] text-slate-400">{chapter.cards.length} 条</span></a>)}</nav>
      </aside>

      <main className="min-w-0 space-y-7">{chapters.map((chapter, chapterIndex) => <section id={`memory-chapter-${chapterIndex + 1}`} key={chapter.key} className="scroll-mt-4 rounded-sm border border-slate-200 bg-white shadow-sm">
        <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5 sm:px-10">
          <div><div className="text-[10px] tracking-[0.12em] text-slate-400">{chapter.cards.length} 条内容</div><h2 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-slate-950">{chapter.title}</h2></div>
          <div className="flex shrink-0 items-center gap-1 text-slate-300">
            <form action={moveMemoryChapterAction.bind(null, chapter.cards[0].id, 'up')}><button disabled={chapterIndex === 0} title="整章上移" className="grid size-7 place-items-center hover:text-blue-600 disabled:opacity-20"><ArrowUp className="size-3.5" /></button></form>
            <form action={moveMemoryChapterAction.bind(null, chapter.cards[0].id, 'down')}><button disabled={chapterIndex === chapters.length - 1} title="整章下移" className="grid size-7 place-items-center hover:text-blue-600 disabled:opacity-20"><ArrowDown className="size-3.5" /></button></form>
            <details className="group/chapter relative">
              <summary className="cursor-pointer list-none px-1.5 py-1 text-[10px] text-slate-400 hover:text-blue-600">编辑章</summary>
              <form action={updateMemoryChapterAction.bind(null, chapter.cards.map((item) => item.id))} className="absolute right-0 z-20 mt-2 w-72 space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                <label className="block text-[11px] font-semibold text-slate-600">章节名称<input name="chapter" required defaultValue={chapter.title} className="atlas-input mt-1" /></label>
                <label className="block text-[11px] font-semibold text-slate-600">章节顺序<input name="chapterOrder" type="number" defaultValue={chapter.chapterOrder || (chapterIndex + 1) * 10} className="atlas-input mt-1" /></label>
                <button className="atlas-button-primary w-full">保存章节</button>
              </form>
            </details>
          </div>
        </header>

        <div className="px-6 py-5 sm:px-10 sm:py-7">{chapter.cards.map((card, cardIndex) => <article id={`memory-${card.id}`} key={card.id} className="group/entry scroll-mt-20 border-t border-slate-100 py-5 first:border-0 first:pt-0 last:pb-0">
          {!titleAlreadyInBody(card.title, card.contentMarkdown) ? <div className="mb-1 text-[11px] text-slate-400">{card.title}</div> : null}
          {card.summary ? <p className="mb-1 border-l-2 border-amber-200 pl-2 text-[11px] leading-5 text-slate-500">{card.summary}</p> : null}
          <div className="atlas-memory-study atlas-memory-document overflow-x-auto"><MarkdownContent>{card.contentMarkdown}</MarkdownContent></div>

          <div className="mt-1 flex min-h-6 items-center justify-end gap-1 text-[10px] text-slate-300 opacity-30 transition group-hover/entry:opacity-100 focus-within:opacity-100">
            <form action={moveMemoryCardAction.bind(null, card.id, 'up')}><button disabled={cardIndex === 0} title="上移" className="grid size-6 place-items-center hover:text-blue-600 disabled:opacity-20"><ArrowUp className="size-3" /></button></form>
            <form action={moveMemoryCardAction.bind(null, card.id, 'down')}><button disabled={cardIndex === chapter.cards.length - 1} title="下移" className="grid size-6 place-items-center hover:text-blue-600 disabled:opacity-20"><ArrowDown className="size-3" /></button></form>
            <details className="group/edit relative">
              <summary className="cursor-pointer list-none px-1.5 py-1 hover:text-blue-600">编辑</summary>
              <div className="absolute right-0 z-20 mt-2 grid w-[min(900px,calc(100vw-3rem))] gap-4 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-xl xl:grid-cols-[minmax(0,1fr)_150px]"><MemoryForm card={card} /><form action={deleteMemoryCardAction.bind(null, card.id)}><DangerSubmit label="删除内容" confirmText={`确定删除“${card.title}”吗？删除后无法恢复。`} /></form></div>
            </details>
          </div>
        </article>)}</div>
      </section>)}</main>
    </div> : <div className="grid min-h-48 place-items-center rounded-sm border border-dashed border-slate-300 bg-white p-8 text-center"><div><h2 className="font-semibold text-slate-700">手册还是空的</h2><p className="mt-2 text-sm text-slate-400">打开上方工具，补充第一段正文。</p></div></div>}
  </div>;
}
