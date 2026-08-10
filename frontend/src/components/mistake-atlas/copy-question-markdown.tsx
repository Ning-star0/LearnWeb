'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

async function writeClipboard(value: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand('copy');
  textarea.remove();
  if (!copied) throw new Error('copy failed');
}

export function CopyQuestionMarkdown({ markdown }: { markdown: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  async function copy() {
    try {
      await writeClipboard(markdown);
      setStatus('copied');
      window.setTimeout(() => setStatus('idle'), 1800);
    } catch {
      setStatus('error');
      window.setTimeout(() => setStatus('idle'), 2400);
    }
  }

  return <button
    type="button"
    onClick={copy}
    className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
    title="复制题目 Markdown"
    aria-label="复制题目 Markdown"
  >
    {status === 'copied' ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
    <span aria-live="polite">{status === 'copied' ? '已复制' : status === 'error' ? '复制失败' : '复制题目'}</span>
  </button>;
}
