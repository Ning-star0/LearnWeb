import assert from 'node:assert/strict';
import test from 'node:test';
import { dataStructuresCurriculum, seedDataStructures } from '../../prisma/data-structures.mjs';
import { dataStructureQuestionTemplate } from './data-structure-import';
import { parseMarkdownBatch } from './imports/markdown';

type Row = { id: string; [key: string]: unknown };

function seedStore() {
  function table() {
    const rows = new Map<string, Row>();
    return {
      rows,
      async upsert({ where, create }: { where: Record<string, unknown>; create: Record<string, unknown> }) {
        const match = [...rows.values()].find((row) => Object.entries(where).every(([key, value]) =>
          typeof value === 'object' && value ? Object.entries(value).every(([field, expected]) => row[field] === expected) : row[key] === value));
        if (match) return match;
        const row = { ...create, id: String(create.id || `row-${rows.size + 1}`) };
        rows.set(row.id, row);
        return row;
      },
    };
  }
  const tables = { subject: table(), textbook: table(), chapter: table(), knowledgePoint: table(), errorType: table() };
  return { ...tables, $transaction: async (work: (tx: typeof tables) => Promise<void>) => work(tables) };
}

test('数据结构目录可完整初始化，模板分类指向同一条章节路径', async () => {
  const db = seedStore();
  await seedDataStructures(db);
  const subject = [...db.subject.rows.values()].find((row) => row.slug === 'cs-408-data-structures')!;
  assert.equal(subject.enabled, true);
  assert.equal([...db.subject.rows.values()].filter((row) => row.enabled).length, 1);
  const book = db.textbook.rows.get('cs408-ds-foundation')!;
  assert.equal(book.subjectId, subject.id);
  const chapters = [...db.chapter.rows.values()];
  assert.equal(chapters.filter((row) => !row.parentId).length, 8);
  assert.ok(chapters.every((row) => row.textbookId === book.id && (!row.parentId || db.chapter.rows.has(String(row.parentId)))));
  assert.ok([...db.knowledgePoint.rows.values()].every((row) => db.chapter.rows.has(String(row.chapterId))));
  const example = parseMarkdownBatch(dataStructureQuestionTemplate).items[0];
  assert.equal(example.book, book.name);
  const root = chapters.find((row) => row.name === example.chapterPath[0])!;
  const section = chapters.find((row) => row.parentId === root.id && row.name === example.chapterPath[1])!;
  assert.ok([...db.knowledgePoint.rows.values()].some((row) => row.chapterId === section.id && row.name === example.knowledgePoints[0]));
});

test('重复初始化不复制目录，也不覆盖手动改名、停用或学习数据', async () => {
  const db = seedStore();
  await seedDataStructures(db);
  const counts = [db.subject.rows.size, db.textbook.rows.size, db.chapter.rows.size, db.knowledgePoint.rows.size, db.errorType.rows.size];
  db.textbook.rows.get('cs408-ds-foundation')!.name = '我的数据结构教材';
  db.chapter.rows.get('cs408-ds-ch-2')!.name = '第二章 自定义线性表';
  const point = [...db.knowledgePoint.rows.values()][0];
  point.active = false;
  point.name = '自己整理的概念';
  await seedDataStructures(db);
  assert.deepEqual([db.subject.rows.size, db.textbook.rows.size, db.chapter.rows.size, db.knowledgePoint.rows.size, db.errorType.rows.size], counts);
  assert.equal(db.textbook.rows.get('cs408-ds-foundation')!.name, '我的数据结构教材');
  assert.equal(db.chapter.rows.get('cs408-ds-ch-2')!.name, '第二章 自定义线性表');
  assert.equal(db.knowledgePoint.rows.get(point.id)!.active, false);
  assert.equal(db.knowledgePoint.rows.get(point.id)!.name, '自己整理的概念');
  assert.ok(dataStructuresCurriculum.every((chapter) => chapter.sections.length > 0 && chapter.sections.every((section) => section.points.length > 0)));
});
