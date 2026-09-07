import assert from 'node:assert/strict';
import test from 'node:test';
import { dataStructureMaterialPrompt, dataStructureQuestionTemplate } from './data-structure-import';
import { parseMarkdownBatch } from './imports/markdown';
import { parseStructuredMarkdownBatch } from './imports/structured-markdown';
import { importSubjectIssue, isStudySubject, resolveStudySubject } from './study-subjects';

test('旧访问默认进入数学，仅开放数学和数据结构', () => {
  assert.equal(resolveStudySubject(undefined), 'mathematics');
  assert.equal(resolveStudySubject('cs-408-data-structures'), 'cs-408-data-structures');
  for (const value of ['cs-408', 'english', 'cs-408-operating-systems', '__proto__', 'unknown']) {
    assert.equal(isStudySubject(value), false);
    assert.equal(resolveStudySubject(value), 'mathematics');
  }
});

test('数据结构题目模板可导入，并保留原题代码与算法设计题分类', () => {
  const code = '```cpp\nwhile (p != nullptr) {\n  p = p->next;\n}\n```';
  const parsed = parseMarkdownBatch(dataStructureQuestionTemplate.replace('在此保留完整题干、条件、选项和题目给出的代码，不补写答案。', code));
  assert.deepEqual(parsed.errors, []);
  assert.equal(parsed.items[0].subjectSlug, 'cs-408-data-structures');
  assert.equal(parsed.items[0].questionType, 'COMPREHENSIVE');
  assert.equal(parsed.items[0].bodyMarkdown, code);
  assert.equal(importSubjectIssue(parsed.items[0].subjectSlug, 'cs-408-data-structures'), null);
  assert.match(importSubjectIssue(parsed.items[0].subjectSlug, 'mathematics')!, /数据结构/);
});

test('数据结构资料模板的教材、小节、知识点、手册均带独立学科', () => {
  const parsed = parseStructuredMarkdownBatch(dataStructureMaterialPrompt.slice(dataStructureMaterialPrompt.indexOf('\n---\n') + 1));
  assert.deepEqual(parsed.errors, []);
  assert.deepEqual(parsed.records.map((record) => record.recordType), ['textbook', 'chapter', 'knowledge_point', 'memory_card']);
  assert.ok(parsed.records.every((record) => record.subjectSlug === 'cs-408-data-structures'));
});

test('混合学科内容和旧预览不能被写入当前错误学科', () => {
  const math = dataStructureQuestionTemplate.replace('subject: "数据结构"', 'subject: "数学"');
  const parsed = parseMarkdownBatch(`${math}\n\n${dataStructureQuestionTemplate}`);
  assert.equal(parsed.items.length, 2);
  assert.equal(importSubjectIssue(parsed.items[0].subjectSlug, 'mathematics'), null);
  assert.match(importSubjectIssue(parsed.items[1].subjectSlug, 'mathematics')!, /切换/);
  assert.match(importSubjectIssue(undefined, 'cs-408-data-structures')!, /数学/);
  assert.equal(importSubjectIssue(undefined, 'mathematics'), null);
});

test('导入拒绝未启用的学科或含糊的 408 总科目', () => {
  for (const subject of ['408', '操作系统', 'english']) {
    const parsed = parseMarkdownBatch(dataStructureQuestionTemplate.replace('subject: "数据结构"', `subject: "${subject}"`));
    assert.equal(parsed.items.length, 0);
    assert.equal(parsed.errors.length, 1);
  }
});
