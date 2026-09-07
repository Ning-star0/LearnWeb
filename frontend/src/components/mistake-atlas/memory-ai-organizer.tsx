'use client';

import { ArrowRight, Bot, LoaderCircle, Send } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { studySubjects, type StudySubjectSlug } from '@/lib/study-subjects';

export function MemoryAiOrganizer({ enabled, compact = false, subjectSlug }: { enabled: boolean; compact?: boolean; subjectSlug: StudySubjectSlug }) {
  const [knowledge, setKnowledge] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function organize() {
    setPending(true);
    setAnswer('');
    setError('');
    try {
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectSlug,
          prompt: `请把下面补充内容整理成公式与技巧手册条目。先对照现有手册判断所属章节以及与哪条内容最相关，再生成待批准的新增提案；相关内容要紧跟在已有条目后面，不要统一追加到底部。\n\n${knowledge}`,
          context: { surface: studySubjects[subjectSlug].handbook, subject: studySubjects[subjectSlug].label, intent: '补充并智能归位知识点' },
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'DeepSeek 请求失败');
      setAnswer(data.answer || '已生成待批准提案。');
      setKnowledge('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'DeepSeek 请求失败');
    } finally {
      setPending(false);
    }
  }

  return <details className={`group overflow-hidden border border-violet-100 bg-white ${compact ? 'rounded-xl' : 'atlas-card mb-5'}`}>
    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-xs font-semibold text-slate-700 hover:bg-violet-50/40">
      <span className="flex items-center gap-2"><Bot className="size-4 text-violet-600" />用 DeepSeek 补充并智能归位</span>
      <span className="font-normal text-slate-400">会先对照现有章节和相关条目</span>
    </summary>
    <div className="border-t border-violet-100 bg-violet-50/20 p-4 sm:p-5">
      <textarea value={knowledge} onChange={(event) => setKnowledge(event.target.value)} placeholder={subjectSlug === 'mathematics' ? '粘贴这次新补充的公式、无穷小关系、使用条件或记忆要点……' : '粘贴概念、算法、复杂度、代码或易错边界……'} className="min-h-28 w-full rounded-xl border border-violet-100 bg-white p-4 text-sm leading-7 text-slate-700 outline-none focus:border-violet-300 focus:ring-2 focus:ring-violet-100" />
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] leading-5 text-slate-400">DeepSeek 会建议章节与章内插入位置；批准前不会写入手册。</p>
        <button type="button" onClick={organize} disabled={!enabled || pending || !knowledge.trim()} className="atlas-button-primary shrink-0 disabled:cursor-not-allowed disabled:opacity-50">{pending ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}{pending ? '正在对照手册…' : enabled ? '整理为待批准条目' : '请先配置 DeepSeek'}</button>
      </div>
      {error ? <div role="alert" className="mt-3 rounded-xl bg-rose-50 px-4 py-3 text-xs text-rose-700">{error}</div> : null}
      {answer ? <div role="status" className="mt-3 flex flex-col gap-3 rounded-xl bg-emerald-50 px-4 py-3 text-xs leading-6 text-emerald-800 sm:flex-row sm:items-center sm:justify-between"><span className="whitespace-pre-wrap">{answer}</span><Link href="/ai" className="inline-flex shrink-0 items-center gap-1 font-semibold text-blue-700">前往审核<ArrowRight className="size-3.5" /></Link></div> : null}
    </div>
  </details>;
}
