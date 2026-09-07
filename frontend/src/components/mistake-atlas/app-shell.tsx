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
import { switchSubjectAction } from '@/app/actions/subject-actions';
import { isStudySubject, studySubjects, type StudySubjectSlug } from '@/lib/study-subjects';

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

const subjectIcons = { mathematics: Sigma, 'cs-408': Cpu, 'cs-408-data-structures': Cpu, english: Languages, politics: Landmark };

function SubjectChoice({ subject, currentSubject, onNavigate }: { subject: SubjectItem; currentSubject: StudySubjectSlug; onNavigate: () => void }) {
  const Icon = subjectIcons[subject.slug as keyof typeof subjectIcons] || LibraryBig;
  const selected = subject.slug === currentSubject;
  const enabled = subject.enabled && isStudySubject(subject.slug);
  return <form action={switchSubjectAction} onSubmit={onNavigate}>
    <input type="hidden" name="subject" value={subject.slug} />
    <button disabled={!enabled || selected} aria-current={selected ? 'true' : undefined} className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-xs ${selected ? 'bg-violet-50 text-violet-700' : enabled ? 'text-slate-600 hover:bg-slate-50' : 'text-slate-400'} disabled:cursor-default`}>
      <Icon className="size-4 shrink-0" style={{ color: subject.color }} /><span className="min-w-0 flex-1">{subject.name}</span>
      <span className="shrink-0 text-[10px]">{selected ? '当前' : enabled ? '进入' : '待启用'}</span>
    </button>
  </form>;
}

function NavItem({ item, pathname, onNavigate, count, collapsed = false }: {
  item: { label: string; href: string; icon: typeof LayoutDashboard; activePaths?: string[] };
  pathname: string; onNavigate: () => void; count?: number; collapsed?: boolean;
}) {
  const active = item.href === '/'
    ? pathname === '/'
    : (item.activePaths || [item.href]).some((path) => pathname.startsWith(path));
  const Icon = item.icon;
  return (
    <Link href={item.href} onClick={onNavigate} title={collapsed ? item.label : undefined} aria-label={collapsed ? item.label : undefined} className={`group flex h-10 items-center gap-3 overflow-hidden rounded-lg px-3 text-sm transition-colors ${active ? 'bg-[var(--atlas-blue-soft)] font-semibold text-[var(--atlas-blue)]' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'}`}>
      <Icon className="size-[18px] shrink-0" strokeWidth={active ? 2.2 : 1.8} />
      <span aria-hidden={collapsed} className={`min-w-0 flex-1 whitespace-nowrap transition-[opacity,transform] duration-200 ${collapsed ? 'pointer-events-none translate-x-1 opacity-0' : 'translate-x-0 opacity-100'}`}>{item.label}</span>
      {count ? <span aria-hidden={collapsed} className={`rounded-full px-2 py-0.5 text-[11px] font-semibold transition-opacity duration-150 ${collapsed ? 'pointer-events-none opacity-0' : 'opacity-100'} ${active ? 'bg-white text-[var(--atlas-blue)]' : 'bg-slate-100 text-slate-500'}`}>{count}</span> : null}
    </Link>
  );
}

function SidebarSectionLabel({ children, collapsed }: { children: React.ReactNode; collapsed: boolean }) {
  return <div aria-hidden={collapsed} className={`mb-1.5 h-4 whitespace-nowrap px-3 text-[11px] font-medium text-slate-400 transition-[opacity,transform] duration-200 ${collapsed ? 'translate-x-1 opacity-0' : 'translate-x-0 opacity-100'}`}>{children}</div>;
}

function Sidebar({ pathname, onNavigate, site, user, subjects, currentSubject, counts, collapsed = false, onToggle }: {
  pathname: string; onNavigate: () => void;
  site: { name: string; subtitle: string };
  user: { username: string; displayName: string };
  subjects: SubjectItem[]; counts: { review: number };
  currentSubject: StudySubjectSlug;
  collapsed?: boolean; onToggle?: () => void;
}) {
  const [subjectsOpen, setSubjectsOpen] = useState(false);
  const current = studySubjects[currentSubject];
  const CurrentIcon = subjectIcons[currentSubject];
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="relative h-20 overflow-hidden border-b border-slate-100">
        <div aria-hidden={collapsed} className={`flex h-full items-center gap-2.5 px-4 pr-14 transition-[opacity,transform] duration-200 ${collapsed ? 'pointer-events-none -translate-x-2 opacity-0' : 'translate-x-0 opacity-100'}`}><Image src="/api/site-icon" alt="" width={40} height={40} unoptimized className="size-10 shrink-0 rounded-xl object-cover shadow-sm" /><div className="min-w-0 flex-1 overflow-hidden"><div title={site.name} className="truncate font-serif text-base font-semibold tracking-tight text-slate-950">{site.name}</div><div title={site.subtitle} className="truncate text-[10px] font-medium uppercase tracking-[0.1em] text-slate-400">{site.subtitle}</div></div></div>
        {onToggle ? <button type="button" onClick={onToggle} title={collapsed ? '展开侧栏' : '收起侧栏'} aria-label={collapsed ? '展开侧栏' : '收起侧栏'} aria-expanded={!collapsed} className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900">{collapsed ? <PanelLeftOpen className="size-5" /> : <PanelLeftClose className="size-5" />}</button> : null}
      </div>

      <div className="border-b border-slate-100 px-4 py-3">
        <button type="button" aria-label={`切换学科，当前${current.label}`} title={collapsed ? current.label : undefined} aria-expanded={subjectsOpen && !collapsed} onClick={() => { if (collapsed) onToggle?.(); setSubjectsOpen(collapsed || !subjectsOpen); }} className="flex h-10 w-full items-center gap-3 overflow-hidden rounded-lg px-3 text-left transition-colors hover:bg-slate-50">
          <CurrentIcon className="size-4 shrink-0 text-[var(--atlas-blue)]" /><div aria-hidden={collapsed} className={`flex-1 whitespace-nowrap text-xs transition-[opacity,transform] duration-200 ${collapsed ? 'pointer-events-none translate-x-1 opacity-0' : 'translate-x-0 opacity-100'}`}><strong className="font-semibold text-slate-800">{current.label}</strong><span className="ml-1 text-[10px] text-slate-400">切换</span></div>
        </button>
        {subjectsOpen && !collapsed ? <div className="atlas-scroll mt-2 max-h-[45vh] space-y-1 overflow-y-auto rounded-xl border border-slate-100 p-2">
          {subjects.filter((subject) => !subject.slug.startsWith('cs-408-')).map((subject) => subject.slug === 'cs-408'
            ? <div key={subject.id}><div className="px-2 pb-1 pt-2 text-[11px] font-semibold text-slate-500">408 计算机专业基础</div><div className="ml-2 border-l border-violet-100 pl-1">{subjects.filter((item) => item.slug.startsWith('cs-408-')).map((item) => <SubjectChoice key={item.id} subject={item} currentSubject={currentSubject} onNavigate={onNavigate} />)}</div></div>
            : <SubjectChoice key={subject.id} subject={subject} currentSubject={currentSubject} onNavigate={onNavigate} />)}
        </div> : null}
      </div>

      <nav className="atlas-scroll flex-1 space-y-5 overflow-y-auto px-4 py-4">
        <div><SidebarSectionLabel collapsed={collapsed}>学习</SidebarSectionLabel><div className="space-y-1">{mainNavigation.map((item) => <NavItem key={item.href} item={item.href === '/memory' ? { ...item, label: current.handbook } : item} pathname={pathname} onNavigate={onNavigate} collapsed={collapsed} count={'countKey' in item ? counts[item.countKey!] : undefined} />)}</div></div>
        <div><SidebarSectionLabel collapsed={collapsed}>资料</SidebarSectionLabel><div className="space-y-1">{manageNavigation.map((item) => <NavItem key={item.href} item={item} pathname={pathname} onNavigate={onNavigate} collapsed={collapsed} />)}</div></div>
        <div><SidebarSectionLabel collapsed={collapsed}>工具</SidebarSectionLabel><div className="space-y-1">{systemNavigation.map((item) => <NavItem key={item.href} item={item} pathname={pathname} onNavigate={onNavigate} collapsed={collapsed} />)}</div></div>
      </nav>

      <div className="border-t border-slate-100 p-4">
        <NavItem item={{ label: '设置', href: '/settings', icon: Settings2 }} pathname={pathname} onNavigate={onNavigate} collapsed={collapsed} />
        <div className={`flex w-full items-center gap-3 rounded-xl p-2 transition-transform duration-300 ${collapsed ? '-translate-x-1.5' : 'translate-x-0'}`}>
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-900 text-xs font-bold text-white">{user.displayName.slice(0, 1)}</div>
          <div aria-hidden={collapsed} className={`min-w-0 flex-1 transition-[opacity,transform] duration-200 ${collapsed ? 'pointer-events-none translate-x-1 opacity-0' : 'translate-x-0 opacity-100'}`}><div className="truncate text-sm font-semibold text-slate-800">{user.username}</div><div className="text-xs text-slate-400">私人空间</div></div><form action={logoutAction} aria-hidden={collapsed} className={`transition-opacity duration-150 ${collapsed ? 'pointer-events-none opacity-0' : 'opacity-100'}`}><button title="退出登录" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><LogOut className="size-4" /></button></form>
        </div>
        <a aria-hidden={collapsed} className={`mt-1 block whitespace-nowrap text-center text-[10px] text-slate-300 transition-[opacity,color] hover:text-slate-500 ${collapsed ? 'pointer-events-none opacity-0' : 'opacity-100'}`} href="https://beian.miit.gov.cn/" target="_blank" rel="noreferrer">冀ICP备2026007268号-1</a>
      </div>
    </div>
  );
}

export function AppShell({ children, site, user, subjects, currentSubject, counts }: {
  children: React.ReactNode;
  site: { name: string; subtitle: string; brandColor: string };
  user: { username: string; displayName: string; mustChangePassword: boolean };
  subjects: SubjectItem[]; counts: { review: number };
  currentSubject: StudySubjectSlug;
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
    <div className="min-h-screen overflow-x-clip bg-[var(--atlas-canvas)]" style={{ '--atlas-blue': site.brandColor } as React.CSSProperties}>
      <aside className={`fixed inset-y-0 left-0 z-40 hidden overflow-hidden border-r border-slate-200 bg-white transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:block ${collapsed ? 'w-[72px]' : 'w-[252px]'}`}><Sidebar key={currentSubject} pathname={pathname} onNavigate={() => setOpen(false)} site={site} user={user} subjects={subjects} currentSubject={currentSubject} counts={counts} collapsed={collapsed} onToggle={toggleCollapsed} /></aside>
      {open ? <div className="fixed inset-0 z-50 lg:hidden"><button aria-label="关闭导航" className="absolute inset-0 bg-slate-950/30" onClick={() => setOpen(false)} /><aside className="relative h-full w-[286px] shadow-2xl"><button aria-label="关闭导航" className="absolute right-3 top-3 z-10 rounded-lg p-2 text-slate-500 hover:bg-slate-100" onClick={() => setOpen(false)}><X className="size-5" /></button><Sidebar key={currentSubject} pathname={pathname} onNavigate={() => setOpen(false)} site={site} user={user} subjects={subjects} currentSubject={currentSubject} counts={counts} /></aside></div> : null}
      <div className={`min-w-0 transition-[margin-left] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${collapsed ? 'lg:ml-[72px]' : 'lg:ml-[252px]'}`}>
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
