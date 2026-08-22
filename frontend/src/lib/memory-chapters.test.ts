import assert from 'node:assert/strict';
import test from 'node:test';
import { groupMemoryCards, groupMemorySections, inferMemoryChapter } from './memory-chapters.ts';

test('从教材分类路径中识别章或讲', () => {
  assert.deepEqual(inferMemoryChapter('高等数学 / 第一章 函数与极限 / 等价无穷小'), {
    title: '第一章 函数与极限',
    source: '高等数学',
  });
  assert.equal(inferMemoryChapter('张宇基础30讲 / 第9讲 一元函数积分学 / 凑微分').title, '第9讲 一元函数积分学');
});

test('章节按自然章序排列且章内遵循手动顺序', () => {
  const chapters = groupMemoryCards([
    { id: '3', code: 'FM-000003', category: '高数 / 第十章 级数', chapter: null, chapterOrder: 0, sortOrder: 0 },
    { id: '2', code: 'FM-000002', category: '高数 / 第一章 函数与极限', chapter: null, chapterOrder: 0, sortOrder: 20 },
    { id: '1', code: 'FM-000001', category: '高数 / 第一章 函数与极限', chapter: null, chapterOrder: 0, sortOrder: 10 },
  ]);
  assert.deepEqual(chapters.map((chapter) => chapter.title), ['第1章 函数与极限', '第10章 级数']);
  assert.deepEqual(chapters[0].cards.map((card) => card.id), ['1', '2']);
});

test('显式章节名称与章节顺序可以覆盖旧分类', () => {
  const chapters = groupMemoryCards([
    { id: '1', code: 'FM-000001', category: '旧教材 / 第九章', chapter: '第二章 新标题', chapterOrder: 20, sortOrder: 0 },
    { id: '2', code: 'FM-000002', category: '旧教材 / 第一章', chapter: null, chapterOrder: 10, sortOrder: 0 },
  ]);
  assert.deepEqual(chapters.map((chapter) => chapter.title), ['第1章', '第2章 新标题']);
});

test('同一章的数字、中文数字、章和讲写法归为一组', () => {
  const chapters = groupMemoryCards([
    { id: '1', code: 'FM-000001', category: '张宇基础30讲 / 第9讲 一元函数积分学的计算', chapter: null, chapterOrder: 0, sortOrder: 0 },
    { id: '2', code: 'FM-000002', category: '张宇基础30讲·高数 / 第九章 一元函数积分学的计算', chapter: null, chapterOrder: 0, sortOrder: 10 },
    { id: '3', code: 'FM-000003', category: '另一资料 / 第9章 / 基本积分', chapter: '第9章 一元函数积分学的计算', chapterOrder: 0, sortOrder: 20 },
  ]);
  assert.equal(chapters.length, 1);
  assert.equal(chapters[0].title, '第9章 一元函数积分学的计算');
  assert.equal(chapters[0].cards.length, 3);
});

test('章内内容按知识关系归入连续文档小节', () => {
  const base = { chapter: null, chapterOrder: 0 };
  const sections = groupMemorySections([
    { ...base, id: '1', code: 'FM-000001', title: '幂函数基本积分', category: '高数 / 第9讲 一元函数积分学 / 基本积分公式', sortOrder: 10 },
    { ...base, id: '2', code: 'FM-000016', title: '凑微分法基本形式', category: '高数 / 第9讲 一元函数积分学 / 不定积分 / 凑微分法', sortOrder: 20 },
    { ...base, id: '3', code: 'FM-000022', title: '华里士公式：正弦积分', category: '高数 / 第9讲 一元函数积分学', sortOrder: 30 },
    { ...base, id: '4', code: 'FM-000030', title: '周期函数的导函数', category: '高数 / 第九章 一元函数积分学 / 周期函数与导函数的周期性', sortOrder: 40 },
  ]);

  assert.deepEqual(sections.map((section) => section.title), [
    '基本积分公式',
    '凑微分与换元',
    '华里士公式',
    '周期函数与积分性质',
  ]);
});
