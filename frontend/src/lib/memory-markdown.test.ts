import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanMemoryMarkdown } from './memory-markdown.ts';

test('移除公式正文中会渲染成横线的 Markdown 分隔符', () => {
  assert.equal(cleanMemoryMarkdown('公式正文\n\n---\n'), '公式正文');
  assert.equal(cleanMemoryMarkdown('第一式\n\n***\n\n第二式'), '第一式\n\n第二式');
});

test('保留 LaTeX 减号和正常段落', () => {
  const markdown = '$$x=-1$$\n\n适用条件';
  assert.equal(cleanMemoryMarkdown(markdown), markdown);
});
