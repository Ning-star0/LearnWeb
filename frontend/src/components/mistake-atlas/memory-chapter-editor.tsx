'use client';

import { ChevronLeft, ChevronRight, Eye, FileCode2, Save, X } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { updateMemoryChapterDocumentAction } from '@/app/actions/memory-actions';
import { MarkdownContent } from '@/components/mistake-atlas/markdown-content';

type ChapterEntry = {
  id: string;
  title: string;
  contentMarkdown: string;
  sourcePage?: number | null;
  pageOrder?: number;
};

function toChapterMarkdown(entries: ChapterEntry[]) {
  return entries.map((entry) => `<!-- memory-entry:${entry.id} -->\n## ${entry.title}\n\n${entry.contentMarkdown.trim()}`).join('\n\n');
}

function fromChapterMarkdown(markdown: string) {
  const marker = /<!--\s*memory-entry:([a-z0-9_-]+)\s*-->/gi;
  const matches = [...markdown.matchAll(marker)];
  if (!matches.length) return null;
  const entries = matches.map((match, index) => {
    const start = (match.index || 0) + match[0].length;
    const end = matches[index + 1]?.index ?? markdown.length;
    const lines = markdown.slice(start, end).trim().split('\n');
    const headingIndex = lines.findIndex((line) => line.trim().length > 0);
    const heading = headingIndex >= 0 ? lines[headingIndex].match(/^##\s+(.+)$/) : null;
    if (!heading) return null;
    const contentMarkdown = lines.slice(headingIndex + 1).join('\n').trim();
    if (!contentMarkdown) return null;
    return { id: match[1], title: heading[1].trim(), contentMarkdown };
  });
  return entries.every(Boolean) ? entries as ChapterEntry[] : null;
}

function SaveChapterButton() {
  const { pending } = useFormStatus();
  return <button disabled={pending} className="atlas-button-primary min-w-28 disabled:cursor-wait disabled:opacity-60"><Save className="size-4" />{pending ? '正在保存…' : '保存章节'}</button>;
}

export function MemoryChapterEditor({ chapter, chapterOrder, cards, returnTo }: {
  chapter: string;
  chapterOrder: number;
  cards: ChapterEntry[];
  returnTo: string;
}) {
  const [mode, setMode] = useState<'visual' | 'markdown'>('visual');
  const [entries, setEntries] = useState(cards);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [chapterMarkdown, setChapterMarkdown] = useState(() => toChapterMarkdown(cards));
  const [conversionError, setConversionError] = useState('');
  const selected = entries[selectedIndex] || entries[0];
  const cardIds = useMemo(() => cards.map((card) => card.id).join(','), [cards]);

  function openMarkdownMode() {
    setChapterMarkdown(toChapterMarkdown(entries));
    setConversionError('');
    setMode('markdown');
  }

  function openVisualMode() {
    const parsed = fromChapterMarkdown(chapterMarkdown);
    const sameIds = parsed && parsed.length === cards.length && parsed.every((entry) => cards.some((card) => card.id === entry.id));
    if (!parsed || !sameIds) {
      setConversionError('Markdown 分段结构有变化，暂时无法切回公式编辑；可保留当前内容并直接保存 Markdown。');
      return;
    }
    setEntries(parsed.map((entry) => ({ ...entries.find((current) => current.id === entry.id), ...entry })));
    setSelectedIndex((index) => Math.min(index, parsed.length - 1));
    setConversionError('');
    setMode('visual');
  }

  function updateSelected(patch: Partial<ChapterEntry>) {
    setEntries((current) => current.map((entry, index) => index === selectedIndex ? { ...entry, ...patch } : entry));
  }

  return <section className="border-b border-blue-100 bg-blue-50/35 px-5 py-5 sm:px-10">
    <form action={updateMemoryChapterDocumentAction} className="space-y-5">
      <input type="hidden" name="mode" value={mode} />
      <input type="hidden" name="cardIds" value={cardIds} />
      <input type="hidden" name="returnTo" value={returnTo} />
      {entries.map((entry) => <span key={entry.id} className="hidden">
        <input name={`sourcePage-${entry.id}`} value={entry.sourcePage ?? ''} readOnly />
        <input name={`pageOrder-${entry.id}`} value={entry.pageOrder ?? 0} readOnly />
      </span>)}
      {mode === 'visual' ? entries.map((entry) => <span key={entry.id} className="hidden">
        <input name={`title-${entry.id}`} value={entry.title} readOnly />
        <textarea name={`content-${entry.id}`} value={entry.contentMarkdown} readOnly />
      </span>) : null}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid flex-1 gap-3 sm:grid-cols-[minmax(0,1fr)_140px]">
          <label className="text-xs font-semibold text-slate-600">章节名称<input name="chapter" required defaultValue={chapter} className="atlas-input mt-1.5 bg-white" /></label>
          <label className="text-xs font-semibold text-slate-600">章节顺序<input name="chapterOrder" type="number" defaultValue={chapterOrder} className="atlas-input mt-1.5 bg-white" /></label>
        </div>
        <div className="flex rounded-lg border border-blue-200 bg-white p-1 text-xs font-semibold">
          <button type="button" onClick={openVisualMode} className={`flex items-center gap-1.5 rounded-md px-3 py-2 transition ${mode === 'visual' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-blue-700'}`}><Eye className="size-3.5" />公式编辑</button>
          <button type="button" onClick={openMarkdownMode} className={`flex items-center gap-1.5 rounded-md px-3 py-2 transition ${mode === 'markdown' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-blue-700'}`}><FileCode2 className="size-3.5" />Markdown 源码</button>
        </div>
      </div>

      {mode === 'visual' && selected ? <div className="grid gap-4 xl:grid-cols-[230px_minmax(0,1fr)]">
        <aside className="rounded-xl border border-slate-200 bg-white p-2">
          <div className="px-2 pb-2 pt-1 text-[11px] font-semibold text-slate-400">本章内容 · {entries.length} 段</div>
          <div className="atlas-scroll max-h-[430px] space-y-1 overflow-y-auto">
            {entries.map((entry, index) => <button key={entry.id} type="button" onClick={() => setSelectedIndex(index)} className={`flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${index === selectedIndex ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}><span className="mt-px shrink-0 tabular-nums text-slate-300">{String(index + 1).padStart(2, '0')}</span><span className="line-clamp-2">{entry.title}</span></button>)}
          </div>
        </aside>
        <div className="min-w-0 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold text-slate-600">书上页码（可选）<input type="number" min="1" max="99999" value={selected.sourcePage ?? ''} onChange={(event) => updateSelected({ sourcePage: event.target.value ? Number(event.target.value) : null })} className="atlas-input mt-1.5" /></label>
            <label className="text-xs font-semibold text-slate-600">页内顺序<input type="number" min="0" max="9999" value={selected.pageOrder ?? 0} onChange={(event) => updateSelected({ pageOrder: Number(event.target.value) })} className="atlas-input mt-1.5" /></label>
          </div>
          <label className="block text-xs font-semibold text-slate-600">段落标题<input value={selected.title} onChange={(event) => updateSelected({ title: event.target.value })} className="atlas-input mt-1.5 bg-white" /></label>
          <label className="block text-xs font-semibold text-slate-600">公式与正文<textarea value={selected.contentMarkdown} onChange={(event) => updateSelected({ contentMarkdown: event.target.value })} className="mt-1.5 min-h-56 w-full rounded-xl border border-slate-200 bg-white p-4 font-mono text-sm leading-7 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100" /></label>
          <div className="rounded-xl border border-blue-100 bg-white p-4">
            <div className="mb-2 text-[11px] font-semibold text-blue-500">实时预览</div>
            <div className="atlas-memory-study atlas-memory-document overflow-x-auto"><MarkdownContent>{selected.contentMarkdown}</MarkdownContent></div>
          </div>
          <div className="flex justify-between">
            <button type="button" disabled={selectedIndex === 0} onClick={() => setSelectedIndex((index) => Math.max(0, index - 1))} className="atlas-button-secondary h-9 disabled:opacity-40"><ChevronLeft className="size-4" />上一段</button>
            <button type="button" disabled={selectedIndex === entries.length - 1} onClick={() => setSelectedIndex((index) => Math.min(entries.length - 1, index + 1))} className="atlas-button-secondary h-9 disabled:opacity-40">下一段<ChevronRight className="size-4" /></button>
          </div>
        </div>
      </div> : <div className="space-y-2">
        <textarea name="chapterMarkdown" value={chapterMarkdown} onChange={(event) => setChapterMarkdown(event.target.value)} className="min-h-[520px] w-full rounded-xl border border-slate-200 bg-slate-950 p-5 font-mono text-sm leading-7 text-slate-100 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100" spellCheck={false} />
        <p className="text-xs leading-5 text-slate-500">可以直接编辑整章 Markdown；请保留每段开头的 <code className="rounded bg-white px-1.5 py-0.5 text-blue-700">memory-entry</code> 标记，系统会据此把内容保存回对应公式。</p>
      </div>}

      {conversionError ? <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">{conversionError}</p> : null}
      <div className="flex items-center justify-end gap-2 border-t border-blue-100 pt-4">
        <Link href={returnTo} className="atlas-button-secondary"><X className="size-4" />取消并返回</Link>
        <SaveChapterButton />
      </div>
    </form>
  </section>;
}
