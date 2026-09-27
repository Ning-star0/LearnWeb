import assert from 'node:assert/strict';
import test from 'node:test';
import { unzipSync, strFromU8 } from 'fflate';
import { createMemoryDocx } from './memory-docx.ts';
import { memoryPositionFromForm } from './memory-position.ts';

test('Word 打包保留每页原图，并使用 A4 尺寸和独立分页', () => {
  const pages = [new Uint8Array([1, 2, 3]), new Uint8Array([4, 5, 6])];
  const files = unzipSync(createMemoryDocx(pages));
  assert.deepEqual(files['word/media/page1.png'], pages[0]);
  assert.deepEqual(files['word/media/page2.png'], pages[1]);
  const document = strFromU8(files['word/document.xml']);
  assert.equal((document.match(/<wp:inline /g) || []).length, 2);
  assert.doesNotMatch(document, /<wp:anchor /);
  assert.equal((document.match(/<w:pageBreakBefore\/>/g) || []).length, 1);
  assert.match(document, /w:w="11906" w:h="16838"/);
  assert.match(document, /w:top="0" w:right="0" w:bottom="0" w:left="0"/);
  assert.throws(() => createMemoryDocx([]));
});

test('页码表单接受空值但拒绝负数、小数及无效数值', () => {
  const form = new FormData();
  assert.deepEqual(memoryPositionFromForm(form), { sourcePage: null, pageOrder: 0 });
  for (const value of ['-1', '1.5', 'NaN']) {
    form.set('sourcePage', value);
    assert.throws(() => memoryPositionFromForm(form));
  }
  form.set('sourcePage', '150'); form.set('pageOrder', '2');
  assert.deepEqual(memoryPositionFromForm(form), { sourcePage: 150, pageOrder: 2 });
});
