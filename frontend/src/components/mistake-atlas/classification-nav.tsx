import { Sigma, Tags } from 'lucide-react';
import Link from 'next/link';

const items = [
  { id: 'knowledge', label: '知识点', href: '/knowledge-points', icon: Sigma },
  { id: 'errors', label: '错误类型', href: '/error-types', icon: Tags },
] as const;

export function ClassificationNav({ active }: { active: 'knowledge' | 'errors' }) {
  return <nav aria-label="分类管理" className="mb-5 flex w-fit gap-1 rounded-lg border border-slate-200 bg-white p-1">
    {items.map((item) => {
      const Icon = item.icon;
      const selected = item.id === active;
      return <Link key={item.id} href={item.href} aria-current={selected ? 'page' : undefined} className={`inline-flex h-8 items-center gap-2 rounded-md px-3 text-xs font-semibold transition ${selected ? 'bg-blue-50 text-[var(--atlas-blue)]' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}><Icon className="size-3.5" />{item.label}</Link>;
    })}
  </nav>;
}
