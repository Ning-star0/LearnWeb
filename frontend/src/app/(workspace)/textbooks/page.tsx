import { getCurrentSubject } from '@/lib/current-subject';
import type { Chapter } from '@prisma/client';
import Link from 'next/link';
import { BookOpen, ChevronRight, FileText, FileUp, FolderTree, Pencil, Plus, Settings2, Sigma } from 'lucide-react';
import { createChapterAction, createTextbookAction, mergeChapterAction, updateChapterAction, updateTextbookAction } from '@/app/actions/math-actions';
import { DangerSubmit } from '@/components/mistake-atlas/danger-submit';
import { PageHeader, SectionTitle, StatusPill } from '@/components/mistake-atlas/ui';
import { prisma } from '@/lib/prisma';

type ChapterRow = Chapter & { knowledgePoints: { id: string; name: string }[]; _count: { knowledgePoints: number; questions: number } };

const naturalCollator = new Intl.Collator('zh-CN', { numeric: true, sensitivity: 'base' });

function compareChapters(a: ChapterRow, b: ChapterRow) {
  return a.sortOrder - b.sortOrder || naturalCollator.compare(a.name, b.name) || a.createdAt.getTime() - b.createdAt.getTime();
}

function buildChapterTree(chapters: ChapterRow[]) {
  const chapterIds = new Set(chapters.map((chapter) => chapter.id));
  const childrenByParent = new Map<string, ChapterRow[]>();
  for (const chapter of chapters) {
    if (!chapter.parentId || !chapterIds.has(chapter.parentId)) continue;
    const children = childrenByParent.get(chapter.parentId) || [];
    children.push(chapter);
    childrenByParent.set(chapter.parentId, children);
  }
  for (const children of childrenByParent.values()) children.sort(compareChapters);
  const roots = chapters.filter((chapter) => !chapter.parentId || !chapterIds.has(chapter.parentId)).sort(compareChapters);
  return { roots, childrenByParent };
}

function descendantStats(chapter: ChapterRow, childrenByParent: Map<string, ChapterRow[]>, seen = new Set<string>()): { sections: number; points: number; questions: number } {
  if (seen.has(chapter.id)) return { sections: 0, points: 0, questions: 0 };
  seen.add(chapter.id);
  const children = childrenByParent.get(chapter.id) || [];
  return children.reduce((total, child) => {
    const nested = descendantStats(child, childrenByParent, seen);
    return {
      sections: total.sections + 1 + nested.sections,
      points: total.points + child._count.knowledgePoints + nested.points,
      questions: total.questions + child._count.questions + nested.questions,
    };
  }, { sections: 0, points: chapter._count.knowledgePoints, questions: chapter._count.questions });
}

function chapterPath(chapter: ChapterRow, chaptersById: Map<string, ChapterRow>) {
  const names = [chapter.name];
  const seen = new Set([chapter.id]);
  let parentId = chapter.parentId;
  while (parentId) {
    if (seen.has(parentId)) break;
    seen.add(parentId);
    const parent = chaptersById.get(parentId);
    if (!parent) break;
    names.unshift(parent.name);
    parentId = parent.parentId;
  }
  return names.join(' / ');
}

function ChapterSettings({ chapter, chapters, chaptersById }: { chapter: ChapterRow; chapters: ChapterRow[]; chaptersById: Map<string, ChapterRow> }) {
  return <details className="group/edit mt-3 rounded-xl border border-slate-100 bg-slate-50/70">
    <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-[11px] font-semibold text-slate-500 hover:text-blue-600">
      <Settings2 className="size-3.5" />管理这个目录项<ChevronRight className="ml-auto size-3.5 transition group-open/edit:rotate-90" />
    </summary>
    <div className="grid gap-4 border-t border-slate-100 p-3 lg:grid-cols-2">
      <form action={updateChapterAction.bind(null, chapter.id)} className="grid gap-3">
        <input name="name" required defaultValue={chapter.name} className="atlas-input" />
        <input name="sortOrder" type="number" defaultValue={chapter.sortOrder} className="atlas-input" aria-label="排序值" />
        <select name="parentId" defaultValue={chapter.parentId || ''} className="atlas-input" aria-label="父目录">
          <option value="">顶级目录（讲 / 章）</option>
          {chapters.filter((item) => item.id !== chapter.id).map((item) => <option key={item.id} value={item.id}>{chapterPath(item, chaptersById)}</option>)}
        </select>
        <label className="flex items-center gap-2 text-xs text-slate-600"><input name="active" type="checkbox" defaultChecked={chapter.active} />允许后续选择</label>
        <button className="atlas-button-secondary">保存目录项</button>
      </form>
      <form action={mergeChapterAction.bind(null, chapter.id)} className="space-y-3">
        <select name="targetId" required defaultValue="" className="atlas-input">
          <option value="">合并到同教材的目录项</option>
          {chapters.filter((item) => item.id !== chapter.id && item.active).map((item) => <option key={item.id} value={item.id}>{chapterPath(item, chaptersById)}</option>)}
        </select>
        <p className="text-[11px] leading-5 text-slate-400">题目、下级目录和知识点会迁移；同名知识点会自动合并，当前目录项随后停用。</p>
        <DangerSubmit label="确认合并目录项" confirmText={`确定将“${chapter.name}”合并到所选目标吗？`} />
      </form>
    </div>
  </details>;
}

function SectionTree({ chapters, chaptersById, childrenByParent, parentId, prefix, depth = 0 }: {
  chapters: ChapterRow[];
  chaptersById: Map<string, ChapterRow>;
  childrenByParent: Map<string, ChapterRow[]>;
  parentId: string;
  prefix: string;
  depth?: number;
}) {
  const children = childrenByParent.get(parentId) || [];
  if (!children.length) return null;
  return <ol className={`${depth ? 'ml-5 border-l border-slate-100 pl-3' : ''} space-y-1.5`}>
    {children.map((chapter, index) => {
      const number = `${prefix}.${index + 1}`;
      const nested = childrenByParent.get(chapter.id) || [];
      return <li key={chapter.id} className="rounded-xl border border-slate-100 bg-white px-3 py-2.5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 min-w-8 rounded-md bg-slate-50 px-1.5 py-1 text-center font-mono text-[10px] font-semibold text-slate-400">{number}</span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-slate-700">{chapter.name}</span>
              <span className="rounded-full bg-slate-50 px-2 py-0.5 text-[10px] text-slate-400">{nested.length ? '分节' : '小节'}</span>
              {!chapter.active ? <StatusPill tone="slate">已停用</StatusPill> : null}
            </div>
            <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-400">
              {nested.length ? <span>{nested.length} 个下级小节</span> : null}
              {chapter._count.knowledgePoints ? <span>{chapter._count.knowledgePoints} 个知识点</span> : null}
              {chapter._count.questions ? <span>{chapter._count.questions} 道错题</span> : null}
            </div>
          </div>
        </div>
        {chapter.knowledgePoints.length ? <div className="ml-11 mt-2 flex flex-wrap gap-1.5">{chapter.knowledgePoints.map((point) => <Link key={point.id} href={`/knowledge-points?chapter=${chapter.id}`} className="rounded-md bg-violet-50/60 px-2 py-1 text-[11px] text-slate-600 hover:bg-violet-100 hover:text-violet-700">{point.name}</Link>)}</div> : null}
        <SectionTree chapters={chapters} chaptersById={chaptersById} childrenByParent={childrenByParent} parentId={chapter.id} prefix={number} depth={depth + 1} />
        <ChapterSettings chapter={chapter} chapters={chapters} chaptersById={chaptersById} />
      </li>;
    })}
  </ol>;
}

export default async function TextbooksPage() {
  const subject = await getCurrentSubject();
  const textbooks = await prisma.textbook.findMany({
    where: { subjectId: subject.id },
    include: {
      chapters: { include: { knowledgePoints: { where: { active: true }, select: { id: true, name: true }, orderBy: { createdAt: 'asc' } }, _count: { select: { knowledgePoints: true, questions: true } } } },
      _count: { select: { questions: true } },
    },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });

  return <>
    <PageHeader eyebrow={subject.label} title={subject.slug === 'cs-408-data-structures' ? '数据结构教材目录' : '教材目录'} description="按教材原有的讲、章、节分层展示；知识点单独归档，不再与章节混在同一层。" action={<Link href="/learning-import" className="atlas-button-primary"><FileUp className="size-4" />学习资料导入</Link>} />
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-4">{textbooks.map((book) => {
        const chapters = [...book.chapters].sort(compareChapters);
        const chaptersById = new Map(chapters.map((chapter) => [chapter.id, chapter]));
        const { roots, childrenByParent } = buildChapterTree(chapters);
        const lectureCount = roots.filter((chapter) => /^第\s*\d+\s*讲/.test(chapter.name)).length;
        const appendixCount = roots.filter((chapter) => /^附录/.test(chapter.name)).length;
        return <section key={book.id} className="atlas-card overflow-hidden">
          <header className="border-b border-slate-100 p-5">
            <div className="flex items-start gap-3">
              <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700"><BookOpen className="size-5" /></div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold text-slate-900">{book.name}</h2><StatusPill tone={book.active ? 'green' : 'slate'}>{book.active ? '使用中' : '已停用'}</StatusPill></div>
                <p className="mt-1 text-xs text-slate-400">{book.description || '暂无说明'}</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
                  <span>{lectureCount || roots.length} {lectureCount ? '讲' : '章'}</span>{appendixCount ? <span>{appendixCount} 个附录</span> : null}<span>{book._count.questions} 道错题</span>
                </div>
              </div>
            </div>
            <details className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3">
              <summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-semibold text-slate-600"><Pencil className="size-3.5" />编辑教材信息</summary>
              <form action={updateTextbookAction.bind(null, book.id)} className="mt-4 grid gap-3 md:grid-cols-2"><input name="name" required defaultValue={book.name} className="atlas-input" /><input name="sortOrder" type="number" defaultValue={book.sortOrder} className="atlas-input" /><textarea name="description" defaultValue={book.description || ''} className="min-h-20 rounded-lg border border-slate-200 p-3 text-sm md:col-span-2" /><label className="flex items-center gap-2 text-xs text-slate-600"><input name="active" type="checkbox" defaultChecked={book.active} />允许后续选择</label><button className="atlas-button-secondary">保存教材</button></form>
            </details>
          </header>

          <div className="bg-slate-50/40 px-5 py-3 text-[11px] leading-5 text-slate-500">
            <span className="font-semibold text-slate-600">目录说明：</span>“讲 / 章”是一级目录，展开后显示教材小节；小节关联的具体知识点请到<Link href="/knowledge-points" className="mx-1 font-semibold text-blue-600 hover:text-blue-800">知识点</Link>页查看。
          </div>

          <div className="space-y-2 p-4 sm:p-5">{roots.map((chapter, index) => {
            const stats = descendantStats(chapter, childrenByParent);
            const hasChildren = (childrenByParent.get(chapter.id) || []).length > 0;
            return <details key={chapter.id} open={index === 0 && hasChildren} className="group/chapter overflow-hidden rounded-xl border border-slate-200 bg-white open:border-blue-100 open:shadow-sm">
              <summary className="flex cursor-pointer list-none items-center gap-3 px-3 py-3 sm:px-4">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-xs font-bold text-blue-600">{String(index + 1).padStart(2, '0')}</span>
                <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="font-semibold text-slate-800">{chapter.name}</span>{!chapter.active ? <StatusPill tone="slate">已停用</StatusPill> : null}</div><div className="mt-1 flex flex-wrap gap-x-3 text-[10px] text-slate-400">{stats.sections ? <span>{stats.sections} 个小节</span> : <span>暂无小节</span>}{stats.points ? <span>{stats.points} 个知识点</span> : null}{stats.questions ? <span>{stats.questions} 道错题</span> : null}</div></div>
                {hasChildren ? <ChevronRight className="size-4 shrink-0 text-slate-300 transition group-open/chapter:rotate-90" /> : <FileText className="size-4 shrink-0 text-slate-300" />}
              </summary>
              <div className="border-t border-slate-100 bg-slate-50/50 p-3 sm:p-4">
                {hasChildren ? <SectionTree chapters={chapters} chaptersById={chaptersById} childrenByParent={childrenByParent} parentId={chapter.id} prefix={String(index + 1)} /> : <div className="flex items-center gap-2 rounded-xl border border-dashed border-slate-200 bg-white px-4 py-5 text-xs text-slate-400"><FolderTree className="size-4" />这个章节还没有导入小节。</div>}
                <ChapterSettings chapter={chapter} chapters={chapters} chaptersById={chaptersById} />
              </div>
            </details>;
          })}{!roots.length ? <div className="rounded-xl border border-dashed border-slate-200 px-5 py-8 text-center text-sm text-slate-400">这本教材还没有目录。</div> : null}</div>
        </section>;
      })}{!textbooks.length ? <div className="atlas-card p-8 text-center text-sm text-slate-400">还没有教材。</div> : null}</div>

      <aside className="space-y-5">
        <div className="atlas-card p-5"><div className="flex gap-3"><Sigma className="mt-0.5 size-5 text-blue-500" /><div><h3 className="text-sm font-semibold text-slate-800">章节不等于知识点</h3><p className="mt-1 text-xs leading-5 text-slate-500">“讲 / 章 / 节”组成教材目录；具体概念、方法、算法和技巧归入知识点，错题可关联一个或多个知识点。</p></div></div></div>
        <form action={createTextbookAction} className="atlas-card p-5"><input type="hidden" name="subjectSlug" value={subject.slug} /><SectionTitle title={`添加${subject.name}教材`} /><div className="space-y-4"><label><span className="atlas-label">教材名称 *</span><input name="name" required className="atlas-input" placeholder={`例如：${subject.bookExample}`} /></label><label><span className="atlas-label">说明</span><textarea name="description" className="min-h-20 w-full rounded-lg border border-slate-200 p-3 text-sm" /></label><button className="atlas-button-primary w-full"><Plus className="size-4" />添加教材</button></div></form>
        <form action={createChapterAction} className="atlas-card p-5"><SectionTitle title="添加目录项" /><div className="space-y-4"><label><span className="atlas-label">所属教材 *</span><select name="textbookId" required className="atlas-input"><option value="">选择教材</option>{textbooks.filter((book) => book.active).map((book) => <option key={book.id} value={book.id}>{book.name}</option>)}</select></label><label><span className="atlas-label">上级目录（可选）</span><select name="parentId" className="atlas-input"><option value="">顶级目录（讲 / 章）</option>{textbooks.flatMap((book) => { const byId = new Map(book.chapters.map((chapter) => [chapter.id, chapter])); return book.chapters.filter((chapter) => chapter.active).sort(compareChapters).map((chapter) => <option key={chapter.id} value={chapter.id}>{book.name} / {chapterPath(chapter, byId)}</option>); })}</select></label><label><span className="atlas-label">目录名称 *</span><input name="name" required className="atlas-input" placeholder={subject.slug === 'mathematics' ? '例如：第一节 函数极限' : '例如：2.2 顺序表'} /></label><button className="atlas-button-primary w-full"><Plus className="size-4" />添加目录项</button></div></form>
      </aside>
    </div>
  </>;
}
