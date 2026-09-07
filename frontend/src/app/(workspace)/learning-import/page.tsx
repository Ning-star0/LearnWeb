import { getCurrentSubject } from '@/lib/current-subject';
import Link from 'next/link';
import { ArrowRight, BookOpen, FileText, Lightbulb, Sigma } from 'lucide-react';
import { ImportTypeNav } from '@/components/mistake-atlas/import-type-nav';
import { StructuredImportPanel } from '@/components/mistake-atlas/structured-import-panel';
import { PageHeader } from '@/components/mistake-atlas/ui';

const destinations = [
  { label: '教材', note: '建立或更新书名', href: '/textbooks', icon: BookOpen },
  { label: '章节', note: '按 chapter_path 建立多级目录', href: '/textbooks', icon: FileText },
  { label: '知识点', note: '挂到对应教材章节', href: '/knowledge-points', icon: Sigma },
  { label: '公式手册', note: '归入对应章节文档', href: '/memory', icon: Lightbulb },
];

export default async function LearningImportPage() {
  const subject = await getCurrentSubject();
  return <div className="mx-auto max-w-[1380px]">
    <PageHeader
      eyebrow={subject.label}
      title="资料导入"
      description="把教材照片交给 AI 生成结构化 Markdown；上传一次，教材、章节、知识点和公式内容会自动归入对应位置。"
      action={<Link href="/questions/import" className="atlas-button-secondary">需要导入错题<ArrowRight className="size-4" /></Link>}
    />
    <ImportTypeNav active="learning" />
    <div className="grid items-start gap-4 xl:grid-cols-[292px_minmax(0,1fr)]">
      <aside className="atlas-card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4"><h2 className="text-base font-semibold tracking-tight text-slate-900">三步完成导入</h2><p className="mt-1.5 text-xs leading-5 text-slate-500">只整理一次，系统负责拆分和归档。</p></div>
        <ol className="px-5 py-2">
          {[
            ['1', '复制总提示词', '提示词只在这个页面维护'],
            ['2', '发送照片与出处', '告诉 AI 书名和已知章节'],
            ['3', '上传生成的 .md', '自动分析并写入对应板块'],
          ].map(([number, title, note]) => <li key={number} className="flex gap-3 border-b border-slate-100 py-3.5 last:border-0">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700">{number}</span>
            <div className="pt-0.5"><div className="text-sm font-medium text-slate-800">{title}</div><div className="mt-1 text-xs leading-5 text-slate-500">{note}</div></div>
          </li>)}
        </ol>
        <div className="border-t border-slate-100 bg-slate-50/60 p-4">
          <div className="mb-3 flex items-center justify-between gap-3"><span className="text-xs font-semibold text-slate-700">自动归档到</span><span className="text-[11px] text-slate-400">同名内容自动复用</span></div>
          <div className="grid grid-cols-2 gap-2">{destinations.map((item) => { const Icon = item.icon; return <Link key={item.label} href={item.href} title={item.note} className="group flex items-center gap-2 rounded-lg border border-slate-200/80 bg-white px-2.5 py-2.5 text-xs font-medium text-slate-600 transition hover:border-blue-200 hover:text-blue-700"><Icon className="size-4 text-blue-500" />{item.href === '/memory' ? subject.handbook : item.label}</Link>; })}</div>
          <p className="mt-3 text-[11px] leading-5 text-slate-500">不用预建目录，系统会按书名和完整章节路径自动创建。</p>
        </div>
      </aside>
      <div className="min-w-0"><StructuredImportPanel key={subject.slug} compact subjectSlug={subject.slug} /></div>
    </div>
  </div>;
}
