'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { MarkdownContent } from './markdown-content';
import { createMemoryDocx } from '@/lib/memory-docx';

export type PrintChapter = { key: string; title: string; sections: { key: string; title: string; cards: { id: string; title: string; contentMarkdown: string }[] }[] };

const PRINT_SETTINGS_KEY = 'memory-print-settings';
const DEFAULT_FONT_SIZE = 100;
const DEFAULT_SPACING = 70;

function boundedSetting(value: unknown, min: number, max: number, fallback: number) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value / 5) * 5)) : fallback;
}

export function MemoryPrintDocument({ chapters, title }: { chapters: PrintChapter[]; title: string }) {
  const source = useRef<HTMLDivElement>(null);
  const output = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState('');
  const [fontSize, setFontSize] = useState(DEFAULT_FONT_SIZE);
  const [spacing, setSpacing] = useState(DEFAULT_SPACING);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const printStyle = {
    '--memory-print-font-scale': fontSize / 100,
    '--memory-print-spacing-scale': spacing / 100,
  } as CSSProperties;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(PRINT_SETTINGS_KEY) || '{}') as { fontSize?: number; spacing?: number };
        setFontSize(boundedSetting(saved.fontSize, 80, 130, DEFAULT_FONT_SIZE));
        setSpacing(boundedSetting(saved.spacing, 50, 110, DEFAULT_SPACING));
      } catch { /* Ignore unavailable or invalid browser storage. */ }
      setSettingsLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!settingsLoaded) return;
    try { localStorage.setItem(PRINT_SETTINGS_KEY, JSON.stringify({ fontSize, spacing })); } catch { /* Printing remains available. */ }
  }, [fontSize, spacing, settingsLoaded]);

  useEffect(() => {
    let cancelled = false;
    if (!settingsLoaded) return;
    async function paginate() {
      await document.fonts.ready;
      if (!source.current || !output.current || cancelled) return;
      await Promise.all(Array.from(source.current.querySelectorAll('img')).map((img) => img.decode()));
      if (cancelled) return;
      const root = output.current;
      root.replaceChildren();
      let sheet: HTMLDivElement;
      let body: HTMLDivElement;
      let pageCount = 0;
      const newPage = () => {
        sheet = document.createElement('div');
        sheet.className = 'memory-print-sheet';
        body = document.createElement('div');
        body.className = 'memory-print-body atlas-memory-study atlas-memory-document';
        sheet.append(body);
        const footer = document.createElement('div');
        footer.className = 'memory-print-footer';
        footer.textContent = String(++pageCount);
        sheet.append(footer);
        root.append(sheet);
      };
      for (const chapter of source.current.children) {
        newPage();
        const blocks = Array.from(chapter.querySelectorAll<HTMLElement>('[data-print-block]')).map((block) => block.cloneNode(true) as HTMLElement);
        for (let i = 0; i < blocks.length; i++) {
          const block = blocks[i];
          if (block.classList.contains('memory-print-entry')) {
            const probe = document.createElement('div');
            probe.style.display = 'flow-root';
            for (let j = i; j < blocks.length; j++) {
              if (j > i && /memory-print-(entry|section|chapter)/.test(blocks[j].className)) break;
              probe.append(blocks[j].cloneNode(true));
            }
            const hadContent = Array.from(body!.children).some((child) => !(child as HTMLElement).dataset.keepNext);
            body!.append(probe);
            const fitsPage = probe.offsetHeight <= body!.clientHeight;
            const needsPage = body!.scrollHeight > body!.clientHeight + 1;
            probe.remove();
            if (hadContent && fitsPage && needsPage) {
              const headings: Element[] = [];
              while ((body!.lastElementChild as HTMLElement | null)?.dataset.keepNext) {
                const heading = body!.lastElementChild!;
                headings.unshift(heading); heading.remove();
              }
              newPage(); body!.append(...headings);
            }
          }
          body!.append(block);
          // Scale wide display equations as a whole; never crop their right side.
          for (const math of block.querySelectorAll<HTMLElement>('.katex-display > .katex')) {
            const width = math.parentElement!.clientWidth;
            if (math.scrollWidth > width) math.style.fontSize = `${parseFloat(getComputedStyle(math).fontSize) * width / math.scrollWidth}px`;
          }
          const next = blocks[i + 1];
          let probe: HTMLElement | undefined;
          if (block.dataset.keepNext && next) { probe = next.cloneNode(true) as HTMLElement; body!.append(probe); }
          const overflows = body!.scrollHeight > body!.clientHeight + 1;
          probe?.remove();
          if (overflows && body!.children.length > 1) {
            block.remove();
            // Carry consecutive headings together with the first paragraph.
            const headings: Element[] = [];
            while ((body!.lastElementChild as HTMLElement | null)?.dataset.keepNext) {
              const heading = body!.lastElementChild!;
              headings.unshift(heading); heading.remove();
            }
            newPage();
            body!.append(...headings, block);
          }
          if (body!.scrollHeight > body!.clientHeight + 1 || block.scrollWidth > body!.clientWidth + 2) {
            throw new Error('有一段内容超过 A4 可打印范围，请在章节编辑中拆成较短段落后重试。');
          }
        }
      }
      if (!cancelled) setReady(true);
    }
    void paginate().catch((reason) => { if (!cancelled) setError(reason instanceof Error ? reason.message : '排版失败，请重试。'); });
    return () => { cancelled = true; };
  }, [chapters, fontSize, spacing, settingsLoaded]);

  async function exportWord() {
    setError('');
    setProgress('正在准备公式字体…');
    try {
      const { toPng, getFontEmbedCSS } = await import('html-to-image');
      const sheets = Array.from(output.current!.querySelectorAll<HTMLElement>('.memory-print-sheet'));
      const fontEmbedCSS = await getFontEmbedCSS(output.current!, { preferredFontFormat: 'woff2' });
      const pages: Uint8Array[] = [];
      for (let i = 0; i < sheets.length; i++) {
        setProgress(`正在导出 ${i + 1} / ${sheets.length} 页…`);
        const url = await toPng(sheets[i], { pixelRatio: 3, backgroundColor: '#ffffff', fontEmbedCSS, skipAutoScale: true });
        const data = await (await fetch(url)).arrayBuffer();
        pages.push(new Uint8Array(data));
      }
      const blob = new Blob([new Uint8Array(createMemoryDocx(pages))], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = `${title.replace(/[\\/:*?"<>|]/g, '-')}.docx`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (reason) { setError(reason instanceof Error ? reason.message : '导出失败，请重试。'); }
    finally { setProgress(''); }
  }

  return <div className="memory-print-view" style={printStyle}>
    <header className="memory-print-toolbar">
      <div><h1>{title}</h1><p>A4 打印预览 · Word 保留本预览的排版，正文和公式以高清整页图片保存。</p><p>包含所选章节的全部内容，不受搜索、筛选和滚动加载影响。打印请选择 A4、100% 比例，并关闭浏览器页眉页脚。</p></div>
      <div className="flex flex-wrap gap-2">
        <Link href="/memory" className="atlas-button-secondary">返回手册</Link>
        <button disabled={!ready || !!progress} onClick={() => window.print()} className="atlas-button-secondary">打印 / 保存 PDF</button>
        <button disabled={!ready || !!progress} onClick={exportWord} className="atlas-button-primary">{progress || '导出 Word'}</button>
      </div>
      <div className="memory-print-controls">
        <label>整体字号 <strong>{fontSize}%</strong><input aria-label="整体字号" type="range" min="80" max="130" step="5" value={fontSize} disabled={!!progress} onChange={(event) => { setReady(false); setError(''); setFontSize(Number(event.target.value)); }} /></label>
        <label>内容间距 <strong>{spacing}%</strong><input aria-label="内容间距" type="range" min="50" max="110" step="5" value={spacing} disabled={!!progress} onChange={(event) => { setReady(false); setError(''); setSpacing(Number(event.target.value)); }} /></label>
        <button type="button" className="atlas-button-secondary h-8" disabled={!!progress || (fontSize === DEFAULT_FONT_SIZE && spacing === DEFAULT_SPACING)} onClick={() => { setReady(false); setError(''); setFontSize(DEFAULT_FONT_SIZE); setSpacing(DEFAULT_SPACING); }}>恢复默认</button>
      </div>
      {!ready && !error ? <p role="status">正在加载字体并分页…</p> : null}
      {error ? <p role="alert" className="text-red-700">{error}</p> : null}
    </header>
    <div className="memory-print-scroll"><div ref={output} className="memory-print-pages" /></div>
    <div ref={source} className="memory-print-source atlas-memory-study atlas-memory-document" aria-hidden="true">
      {chapters.map((chapter) => <section key={chapter.key}>
        <header data-print-block data-keep-next="true" className="memory-print-chapter"><h2>{chapter.title}</h2></header>
        {chapter.sections.map((section, i) => <section key={section.key}>
          <h3 data-print-block data-keep-next="true" className="memory-print-section">{String(i + 1).padStart(2, '0')}　{section.title}</h3>
          {section.cards.map((card) => <section key={card.id}>
            <h4 data-print-block data-keep-next="true" className="memory-print-entry">{card.title}</h4>
            <PrintMarkdown content={card.contentMarkdown} />
          </section>)}
        </section>)}
      </section>)}
    </div>
  </div>;
}

function PrintMarkdown({ content }: { content: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const markdown = ref.current?.querySelector('.atlas-markdown');
    for (const element of Array.from(markdown?.children || [])) {
      if (element.hasAttribute('data-print-block')) continue;
      const wrapper = document.createElement('div');
      wrapper.setAttribute('data-print-block', '');
      wrapper.className = 'atlas-markdown atlas-math-print memory-print-markdown-block';
      if (/^H[1-6]$/.test(element.tagName) || /[：:]\s*$/.test(element.textContent || '')) wrapper.dataset.keepNext = 'true';
      element.replaceWith(wrapper);
      wrapper.append(element);
    }
  }, [content]);
  return <div ref={ref}><MarkdownContent>{content}</MarkdownContent></div>;
}
