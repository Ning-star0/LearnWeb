'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  BarChart3, BookOpenCheck, BrainCircuit, CalendarCheck2, Cpu, FileUp, Languages,
  Landmark, LayoutDashboard, LibraryBig, ListChecks, LogOut, Menu,
  PanelLeftClose, PanelLeftOpen, Search, Settings2, Sigma, Tags, X,
} from 'lucide-react';
import { useState } from 'react';
import { logoutAction } from '@/app/actions/auth-actions';

type SubjectItem = { id: string; slug: string; name: string; shortName: string; enabled: boolean; color: string };

const mainNavigation = [
  { label: '概览', href: '/', icon: LayoutDashboard },
  { label: '错题库', href: '/questions', icon: ListChecks },
  { label: '今日复习', href: '/reviews', icon: CalendarCheck2, countKey: 'review' as const },
  { label: '公式手册', href: '/memory', icon: BookOpenCheck },
];
const manageNavigation = [
  { label: '资料导入', href: '/learning-import', icon: FileUp },
  { label: '教材目录', href: '/textbooks', icon: LibraryBig },
  { label: '分类管理', href: '/knowledge-points', icon: Tags, activePaths: ['/knowledge-points', '/error-types'] },
];
const systemNavigation = [
  { label: '学习报告', href: '/reports/weekly', icon: BarChart3, activePaths: ['/reports'] },
  { label: 'AI 助手', href: '/ai', icon: BrainCircuit },
];

const subjectIcons = { mathematics: Sigma, 'cs-408': Cpu, english: Languages, politics: Landmark };

function NavItem({ item, pathname, onNavigate, count, collapsed = false }: {
  item: { label: string; href: string; icon: typeof LayoutDashboard; activePaths?: string[] };
  pathname: string; onNavigate: () => void; count?: number; collapsed?: boolean;
}) {
  const active = item.href === '/'
    ? pathname === '/'
    : (item.activePaths || [item.href]).some((path) => pathname.startsWith(path));
  const Icon = item.icon;
  return (
    <Link href={item.href} onClick={onNavigate} title={collapsed ? item.label : undefined} className={`group flex h-10 items-center rounded-lg text-sm transition-colors ${collapsed ? 'justify-center px-0' : 'gap-3 px-3'} ${active ? 'bg-[var(--atlas-blue-soft)] font-semibold text-[var(--atlas-blue)]' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'}`}>
      <Icon className="size-[18px] shrink-0" strokeWidth={active ? 2.2 : 1.8} />
      {!collapsed ? <span className="flex-1">{item.label}</span> : null}
      {!collapsed && count ? <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${active ? 'bg-white text-[var(--atlas-blue)]' : 'bg-slate-100 text-slate-500'}`}>{count}</span> : null}
    </Link>
  );
}

function Sidebar({ pathname, onNavigate, site, user, subjects, counts, collapsed = false, onToggle }: {
  pathname: string; onNavigate: () => void;
  site: { name: string; subtitle: string };
  user: { username: string; displayName: string };
  subjects: SubjectItem[]; counts: { review: number };
  collapsed?: boolean; onToggle?: () => void;
}) {
  const [subjectsOpen, setSubjectsOpen] = useState(false);
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="relative h-20 overflow-hidden border-b border-slate-100">
        <div aria-hidden={collapsed} className={`flex h-full items-center gap-2.5 px-4 pr-14 transition-[opacity,transform] duration-150 ${collapsed ? 'pointer-events-none -translate-x-2 opacity-0' : 'translate-x-0 opacity-100'}`}><Image src="/api/site-icon" alt="" width={40} height={40} unoptimized className="size-10 shrink-0 rounded-xl object-cover shadow-sm" /><div className="min-w-0 flex-1 overflow-hidden"><div title={site.name} className="whitespace-nowrap font-serif text-base font-semibold tracking-tight text-slate-950">{site.name}</div><div title={site.subtitle} className="truncate text-[10px] font-medium uppercase tracking-[0.1em] text-slate-400">{site.subtitle}</div></div></div>
        {onToggle ? <button type="button" onClick={onToggle} title={collapsed ? '展开侧栏' : '收起侧栏'} aria-label={collapsed ? '展开侧栏' : '收起侧栏'} aria-expanded={!collapsed} className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900">{collapsed ? <PanelLeftOpen className="size-5" /> : <PanelLeftClose className="size-5" />}</button> : null}
      </div>

      <div className={`border-b border-slate-100 py-3 ${collapsed ? 'px-2' : 'px-4'}`}>
        <button type="button" title={collapsed ? '数学 · 当前学科' : undefined} onClick={() => setSubjectsOpen(!subjectsOpen)} className={`flex w-full items-center rounded-lg text-left transition-colors hover:bg-slate-50 ${collapsed ? 'h-10 justify-center' : 'gap-3 px-3 py-2'}`}>
          <Sigma className="size-4 shrink-0 text-[var(--atlas-blue)]" />{!collapsed ? <><div className="flex-1 text-xs"><strong className="font-semibold text-slate-800">数学</strong><span className="text-slate-400"> · 当前学科</span></div></> : null}
        </button>
        {subjectsOpen && !collapsed ? <div className="mt-2 space-y-1 rounded-xl border border-slate-100 p-2">
          {subjects.map((subject) => { const Icon = subjectIcons[subject.slug as keyof typeof subjectIcons] || LibraryBig; return <div key={subject.id} className="flex items-center gap-2 rounded-lg px-2 py-2 text-xs"><Icon className="size-4" style={{ color: subject.color }} /><span className="flex-1 text-slate-600">{subject.name}</span><span className={`rounded-full px-2 py-0.5 text-[10px] ${subject.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>{subject.enabled ? '已启用' : '框架预留'}</span></div>; })}
        </div> : null}
      </div>

      <nav className={`atlas-scroll flex-1 space-y-5 overflow-y-auto py-4 ${collapsed ? 'px-2' : 'px-4'}`}>
        <div>{!collapsed ? <div className="mb-1.5 px-3 text-[11px] font-medium text-slate-400">学习</div> : null}<div className="space-y-1">{mainNavigation.map((item) => <NavItem key={item.href} item={item} pathname={pathname} onNavigate={onNavigate} collapsed={collapsed} count={'countKey' in item ? counts[item.countKey!] : undefined} />)}</div></div>
        <div>{!collapsed ? <div className="mb-1.5 px-3 text-[11px] font-medium text-slate-400">资料</div> : null}<div className="space-y-1">{manageNavigation.map((item) => <NavItem key={item.href} item={item} pathname={pathname} onNavigate={onNavigate} collapsed={collapsed} />)}</div></div>
        <div>{!collapsed ? <div className="mb-1.5 px-3 text-[11px] font-medium text-slate-400">工具</div> : null}<div className="space-y-1">{systemNavigation.map((item) => <NavItem key={item.href} item={item} pathname={pathname} onNavigate={onNavigate} collapsed={collapsed} />)}</div></div>
      </nav>

      <div className={`border-t border-slate-100 ${collapsed ? 'p-2' : 'p-4'}`}>
        <NavItem item={{ label: '设置', href: '/settings', icon: Settings2 }} pathname={pathname} onNavigate={onNavigate} collapsed={collapsed} />
        <div className={`flex w-full items-center rounded-xl p-2 ${collapsed ? 'justify-center' : 'gap-3'}`}>
          <div className="grid size-9 place-items-center rounded-full bg-slate-900 text-xs font-bold text-white">{user.displayName.slice(0, 1)}</div>
          {!collapsed ? <><div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold text-slate-800">{user.username}</div><div className="text-xs text-slate-400">私人空间</div></div><form action={logoutAction}><button title="退出登录" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><LogOut className="size-4" /></button></form></> : null}
        </div>
        {!collapsed ? <a className="mt-1 block text-center text-[10px] text-slate-300 transition hover:text-slate-500" href="https://beian.miit.gov.cn/" target="_blank" rel="noreferrer">冀ICP备2026007268号-1</a> : null}
      </div>
    </div>
  );
}

export function AppShell({ children, site, user, subjects, counts }: {
  children: React.ReactNode;
  site: { name: string; subtitle: string; brandColor: string };
  user: { username: string; displayName: string; mustChangePassword: boolean };
  subjects: SubjectItem[]; counts: { review: number };
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const toggleCollapsed = () => setCollapsed((value) => !value);
  const practiceMode = /^\/questions\/[^/]+$/.test(pathname) && pathname !== '/questions/new' && pathname !== '/questions/import';
  const memoryMode = pathname.startsWith('/memory');
  const searchAction = memoryMode ? '/memory' : '/questions';
  const searchPlaceholder = memoryMode ? '搜索章节、公式、技巧或标签' : '搜索题号、标题、知识点或错因';
  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--atlas-canvas)]" style={{ '--atlas-blue': site.brandColor, '--sidebar-width': collapsed ? '72px' : '252px' } as React.CSSProperties}>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[var(--sidebar-width)] overflow-hidden border-r border-slate-200 bg-white transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:block"><Sidebar pathname={pathname} onNavigate={() => setOpen(false)} site={site} user={user} subjects={subjects} counts={counts} collapsed={collapsed} onToggle={toggleCollapsed} /></aside>
      {open ? <div className="fixed inset-0 z-50 lg:hidden"><button aria-label="关闭导航" className="absolute inset-0 bg-slate-950/30" onClick={() => setOpen(false)} /><aside className="relative h-full w-[286px] shadow-2xl"><button aria-label="关闭导航" className="absolute right-3 top-3 z-10 rounded-lg p-2 text-slate-500 hover:bg-slate-100" onClick={() => setOpen(false)}><X className="size-5" /></button><Sidebar pathname={pathname} onNavigate={() => setOpen(false)} site={site} user={user} subjects={subjects} counts={counts} /></aside></div> : null}
      <div className="min-w-0 transition-[margin-left] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:ml-[var(--sidebar-width)]">
        <header className={practiceMode ? 'sticky top-0 z-30 flex h-12 items-center border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur lg:hidden' : 'sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur lg:px-7'}>
          <button aria-label="打开导航" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)}><Menu className="size-5" /></button>
          {!practiceMode ? <form action={searchAction} className="relative hidden w-full max-w-xl md:block"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input name="q" aria-label={searchPlaceholder} className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[var(--atlas-blue)] focus:ring-2 focus:ring-blue-100" placeholder={searchPlaceholder} /></form> : <span className="ml-2 text-xs font-medium text-slate-500">专注做题</span>}
        </header>
        {user.mustChangePassword ? <div className="border-b border-amber-200 bg-amber-50 px-6 py-2 text-center text-xs font-medium text-amber-800">首次登录必须先修改初始密码，修改后所有设备会重新验证。</div> : null}
        <main className={`mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-7 ${practiceMode ? 'py-2 lg:py-3' : 'py-6 lg:py-7'}`}>{children}</main>
      </div>
    </div>
  );
}
