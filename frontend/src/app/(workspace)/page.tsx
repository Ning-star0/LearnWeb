import { getCurrentSubjectSlug } from '@/lib/current-subject';
import { format, startOfDay, subDays } from 'date-fns';
import {
  ArrowRight, BookOpen, CalendarDays, CheckCircle2, CircleAlert,
  ListChecks, Plus, RotateCcw, Target, TrendingUp,
} from 'lucide-react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';

const resultMeta = {
  INDEPENDENT_CORRECT: { label: '独立做对', className: 'text-emerald-700' },
  HINTED_CORRECT: { label: '提示后做对', className: 'text-blue-700' },
  UNDERSTOOD_AFTER_REVIEW: { label: '看解析后理解', className: 'text-violet-700' },
  WRONG: { label: '做错', className: 'text-rose-700' },
  UNABLE: { label: '不会', className: 'text-amber-700' },
  SKIPPED: { label: '跳过', className: 'text-slate-500' },
} as const;

function PanelHeading({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return <div className="flex items-start justify-between gap-4">
    <div>
      <h2 className="font-serif text-lg font-semibold text-slate-950">{title}</h2>
      {description ? <p className="mt-1 text-xs leading-5 text-slate-400">{description}</p> : null}
    </div>
    {action}
  </div>;
}

function Metric({ label, value, note, icon: Icon, tone }: {
  label: string; value: string; note: string; icon: typeof Target; tone: 'blue' | 'amber' | 'green';
}) {
  const tones = { blue: 'text-blue-600', amber: 'text-amber-600', green: 'text-emerald-600' };
  return <div className="flex min-w-0 items-center gap-3 px-5 py-4 lg:px-6">
    <Icon className={`size-5 shrink-0 ${tones[tone]}`} strokeWidth={1.8} />
    <div className="min-w-0">
      <div className="text-[11px] font-medium text-slate-400">{label}</div>
      <div className="mt-0.5 flex items-baseline gap-2"><strong className="font-serif text-2xl font-semibold tabular-nums text-slate-950">{value}</strong><span className="truncate text-[11px] text-slate-400">{note}</span></div>
    </div>
  </div>;
}

export default async function DashboardPage() {
  const now = new Date();
  const weekStart = subDays(startOfDay(now), 6);
  const [settings, total, mastered, reviewDue, attemptsThisWeek, dueQuestions, errorStats, recentAttempts, recentActivity] = await Promise.all([
    prisma.learningSettings.upsert({ where: { id: 'learning' }, update: {}, create: {} }),
    prisma.question.count({ where: { subject: { slug: await getCurrentSubjectSlug() }, status: { not: 'DELETED' } } }),
    prisma.question.count({ where: { subject: { slug: await getCurrentSubjectSlug() }, status: 'MASTERED' } }),
    prisma.question.count({ where: { subject: { slug: await getCurrentSubjectSlug() }, status: 'ACTIVE', nextReviewAt: { lte: now } } }),
    prisma.attempt.count({ where: { question: { subject: { slug: await getCurrentSubjectSlug() } }, attemptedAt: { gte: weekStart } } }),
    prisma.question.findMany({
      where: { subject: { slug: await getCurrentSubjectSlug() }, status: 'ACTIVE', nextReviewAt: { lte: now } },
      include: { textbook: true, chapter: true },
      orderBy: [{ priority: 'desc' }, { nextReviewAt: 'asc' }],
      take: 3,
    }),
    prisma.errorType.findMany({
      where: { subject: { slug: await getCurrentSubjectSlug() } },
      include: { _count: { select: { questions: true } } },
      orderBy: { questions: { _count: 'desc' } },
      take: 5,
    }),
    prisma.attempt.findMany({
      where: { question: { subject: { slug: await getCurrentSubjectSlug() } }, attemptedAt: { gte: weekStart } },
      select: { result: true, attemptedAt: true },
    }),
    prisma.attempt.findMany({
      where: { question: { subject: { slug: await getCurrentSubjectSlug() } } },
      orderBy: { attemptedAt: 'desc' },
      take: 4,
      select: {
        id: true, result: true, attemptedAt: true,
        question: { select: { id: true, title: true, materialType: true, sourceQuestionNumber: true, textbook: { select: { name: true } } } },
      },
    }),
  ]);

  const active = total - mastered;
  const independent = recentAttempts.filter((item) => item.result === 'INDEPENDENT_CORRECT').length;
  const graded = recentAttempts.filter((item) => item.result !== 'SKIPPED').length;
  const accuracy = graded ? Math.round(independent / graded * 100) : 0;
  const masteryRate = total ? Math.round(mastered / total * 1000) / 10 : 0;
  const learningCount = Math.max(0, active - reviewDue);
  const learningRate = total ? learningCount / total * 100 : 0;
  const dueRate = total ? reviewDue / total * 100 : 0;
  const days = Array.from({ length: 7 }, (_, index) => subDays(startOfDay(now), 6 - index));
  const daily = days.map((day) => recentAttempts.filter((item) => item.attemptedAt >= day && item.attemptedAt < new Date(day.getTime() + 86400000)).length);
  const maxDaily = Math.max(1, ...daily);

  return <div className="space-y-5 pb-3">
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.15rem]">学习概览</h1>
        <p className="mt-2 text-sm text-slate-500">先处理到期复习，再继续今天的学习。</p>
      </div>
      <Link href="/questions/new" className="atlas-button-primary"><Plus className="size-4" />录入错题</Link>
    </header>

    <section className="atlas-card overflow-hidden border-blue-200">
      <div className="flex flex-col gap-5 bg-blue-50/45 px-5 py-5 sm:flex-row sm:items-center sm:justify-between lg:px-7">
        <div className="flex items-center gap-4">
          <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-white text-blue-600 ring-1 ring-blue-100"><CalendarDays className="size-5" strokeWidth={1.8} /></div>
          <div><div className="font-serif text-lg font-semibold text-slate-900">今日任务</div><div className="mt-1 text-xs text-slate-500">优先完成到期题目，复习结果会自动更新后续节奏。</div></div>
        </div>
        <div className="flex items-center justify-between gap-5 sm:justify-end">
          <div className="flex items-baseline gap-2"><strong className="font-serif text-4xl font-semibold tabular-nums text-slate-950">{reviewDue}</strong><span className="text-sm text-slate-500">道到期题目</span></div>
          <Link href="/reviews" className="atlas-button-primary h-10">{reviewDue ? '开始复习' : '查看复习'}<ArrowRight className="size-4" /></Link>
        </div>
      </div>
      <div className="grid divide-y divide-slate-100 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <Metric label="学习中" value={String(active)} note={`共 ${total} 道`} icon={ListChecks} tone="blue" />
        <Metric label="本周重做" value={String(attemptsThisWeek)} note={`正确率 ${accuracy}%`} icon={RotateCcw} tone="amber" />
        <Metric label="总体掌握" value={`${masteryRate}%`} note={`${mastered} 道`} icon={CheckCircle2} tone="green" />
      </div>
    </section>

    <section className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)]">
      <div className="atlas-card p-5 sm:p-6">
        <PanelHeading title="到期复习" description="按优先级列出今天最先处理的题目" action={<Link href="/reviews" className="atlas-text-link">查看全部<ArrowRight className="size-3.5" /></Link>} />
        {dueQuestions.length ? <div className="mt-4 divide-y divide-slate-100">{dueQuestions.map((question, index) => <Link key={question.id} href={`/questions/${question.id}`} className="group flex items-center gap-3 py-3.5">
          <span className="grid size-7 shrink-0 place-items-center rounded-md bg-blue-50 text-xs font-semibold text-blue-700">{index + 1}</span>
          <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold text-slate-800 group-hover:text-blue-700">{question.sourceQuestionNumber ? `${question.materialType === 'EXAMPLE' ? '例' : '练习'} ${question.sourceQuestionNumber}` : question.title}</div><div className="mt-1 truncate text-[11px] text-slate-400">{question.textbook.name} · {question.chapter.name}{question.sourceQuestionNumber ? ` · ${question.title}` : ''}</div></div>
          <ArrowRight className="size-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-500" />
        </Link>)}</div> : <div className="mt-4 grid min-h-28 place-items-center border-t border-slate-100 text-center"><div><CheckCircle2 className="mx-auto size-6 text-emerald-400" /><p className="mt-2 text-sm font-medium text-slate-600">今天没有到期题目</p><p className="mt-1 text-xs text-slate-400">可以在错题库中自由重做。</p></div></div>}
      </div>

      <Link href="/reports/weekly" className="atlas-card block p-5 transition hover:border-blue-200 sm:p-6">
        <PanelHeading title="学习进度" description={`连续独立做对 ${settings.masteryThreshold} 次后自动掌握`} action={<span className="atlas-text-link">查看详情<ArrowRight className="size-3.5" /></span>} />
        <div className="mt-6 flex h-2 overflow-hidden rounded-full bg-slate-100"><div className="bg-blue-600" style={{ width: `${masteryRate}%` }} /><div className="bg-blue-300" style={{ width: `${learningRate}%` }} /><div className="bg-slate-300" style={{ width: `${dueRate}%` }} /></div>
        <div className="mt-6 grid grid-cols-3 divide-x divide-slate-100 text-center">
          <div><div className="text-[11px] text-slate-400">已掌握</div><div className="mt-1 font-serif text-2xl font-semibold text-slate-950">{mastered}</div><div className="mt-1 text-[10px] text-blue-600">{masteryRate}%</div></div>
          <div><div className="text-[11px] text-slate-400">学习中</div><div className="mt-1 font-serif text-2xl font-semibold text-slate-950">{learningCount}</div><div className="mt-1 text-[10px] text-blue-400">{Math.round(learningRate)}%</div></div>
          <div><div className="text-[11px] text-slate-400">待复习</div><div className="mt-1 font-serif text-2xl font-semibold text-slate-950">{reviewDue}</div><div className="mt-1 text-[10px] text-slate-400">{Math.round(dueRate)}%</div></div>
        </div>
      </Link>
    </section>

    <section className="grid gap-5 2xl:grid-cols-[0.82fr_1.15fr_0.9fr]">
      <div className="atlas-card p-5 sm:p-6">
        <PanelHeading title="最近学习" action={<Link href="/questions?sort=LAST_ATTEMPT" className="atlas-text-link">查看全部</Link>} />
        {recentActivity.length ? <div className="mt-3 divide-y divide-slate-100">{recentActivity.map((attempt) => { const meta = resultMeta[attempt.result]; return <Link key={attempt.id} href={`/questions/${attempt.question.id}`} className="group flex items-center gap-3 py-3"><RotateCcw className="size-4 shrink-0 text-slate-300" /><div className="min-w-0 flex-1"><div className="truncate text-xs font-semibold text-slate-700 group-hover:text-blue-700">{attempt.question.sourceQuestionNumber ? `${attempt.question.materialType === 'EXAMPLE' ? '例' : '练习'} ${attempt.question.sourceQuestionNumber}` : attempt.question.title}</div><div className="mt-1 truncate text-[10px] text-slate-400">{attempt.question.textbook.name}</div></div><div className="shrink-0 text-right"><div className={`text-[10px] font-medium ${meta.className}`}>{meta.label}</div><time className="mt-1 block text-[10px] text-slate-400">{format(attempt.attemptedAt, 'MM-dd HH:mm')}</time></div></Link>; })}</div> : <p className="mt-5 text-xs text-slate-400">还没有重做记录。</p>}
      </div>

      <Link href="/questions?sort=LAST_ATTEMPT" className="atlas-card block p-5 transition hover:border-blue-200 sm:p-6">
        <PanelHeading title="最近 7 天重做节奏" description={`独立正确率 ${accuracy}%`} action={<TrendingUp className="size-4 text-emerald-500" />} />
        <div className="mt-5 flex h-36 items-end gap-3 border-b border-slate-100 px-1">{daily.map((count, index) => <div key={days[index].toISOString()} className="flex h-full flex-1 flex-col justify-end gap-2"><div className={`mx-auto w-full max-w-10 rounded-t-md ${count === maxDaily && count > 0 ? 'bg-blue-600' : 'bg-blue-200'}`} style={{ height: `${Math.max(count ? 14 : 3, count / maxDaily * 82)}%` }} title={`${count} 次`} /><div className="pb-2 text-center text-[10px] text-slate-400">{format(days[index], 'MM.dd')}</div></div>)}</div>
      </Link>

      <div className="atlas-card p-5 sm:p-6">
        <PanelHeading title="常见错误" action={<Link href="/error-types" className="atlas-text-link">管理分类</Link>} />
        <div className="mt-3 divide-y divide-slate-100">{errorStats.map((item, index) => <Link href={`/questions?errorTypeId=${item.id}`} key={item.id} className="group flex items-center gap-3 py-3"><span className="text-[10px] font-semibold text-slate-300">0{index + 1}</span><span className="min-w-0 flex-1 truncate text-xs font-medium text-slate-700 group-hover:text-blue-700">{item.name}</span><span className="text-[11px] tabular-nums text-slate-400">{item._count.questions} 题</span></Link>)}</div>
        {!errorStats.length ? <div className="mt-5 flex min-h-24 items-center justify-center text-center"><div><CircleAlert className="mx-auto size-5 text-slate-300" /><p className="mt-2 text-xs text-slate-400">还没有错误分类统计</p></div></div> : null}
      </div>
    </section>

    <Link href="/memory" className="atlas-card group flex flex-col gap-4 p-5 transition hover:border-blue-200 sm:flex-row sm:items-center sm:p-6">
      <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600"><BookOpen className="size-5" strokeWidth={1.8} /></div>
      <div className="min-w-0 flex-1"><h2 className="font-serif text-lg font-semibold text-slate-950">公式手册</h2><p className="mt-1 text-xs text-slate-500">按章节连续阅读与补充。</p></div>
      <span className="atlas-button-secondary">打开手册<ArrowRight className="size-4 transition group-hover:translate-x-0.5" /></span>
    </Link>
  </div>;
}
