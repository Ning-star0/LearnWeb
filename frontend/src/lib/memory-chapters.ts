const chapterPattern = /第\s*([0-9〇零一二三四五六七八九十百两]+)\s*(章|讲|单元|篇)/i;

export type MemoryChapterCard = {
  id: string;
  code: string;
  category: string;
  chapter: string | null;
  chapterOrder: number;
  sortOrder: number;
  sourcePage?: number | null;
  pageOrder?: number;
};

export type MemorySectionCard = MemoryChapterCard & {
  title: string;
};

function splitCategory(category: string) {
  return category.split(/\s*\/\s*/).map((item) => item.trim()).filter(Boolean);
}

function chineseNumber(raw: string): number {
  if (/^\d+$/.test(raw)) return Number(raw);
  const digits: Record<string, number> = { 〇: 0, 零: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
  if (raw === '十') return 10;
  if (raw.includes('百')) {
    const [hundreds, remainder = ''] = raw.split('百');
    return (digits[hundreds] || 1) * 100 + (remainder ? chineseNumber(remainder) : 0);
  }
  if (raw.includes('十')) {
    const [tens, ones = ''] = raw.split('十');
    return (tens ? digits[tens] : 1) * 10 + (ones ? digits[ones] : 0);
  }
  return raw.split('').reduce((value, character) => value * 10 + (digits[character] ?? 0), 0);
}

export function inferMemoryChapter(category: string) {
  const parts = splitCategory(category);
  const matchedIndex = parts.findIndex((part) => chapterPattern.test(part));
  const chapterIndex = matchedIndex >= 0 ? matchedIndex : Math.min(1, Math.max(0, parts.length - 1));
  const title = parts[chapterIndex] || '未分章内容';
  return {
    title,
    source: chapterIndex > 0 ? parts.slice(0, chapterIndex).join(' / ') : '',
  };
}

export function memoryChapterFor(card: Pick<MemoryChapterCard, 'category' | 'chapter'>) {
  const inferred = inferMemoryChapter(card.category);
  const rawTitle = card.chapter?.trim() || inferred.title;
  const match = rawTitle.match(chapterPattern);
  const chapterNumber = match ? chineseNumber(match[1]) : null;
  const suffix = match ? rawTitle.slice((match.index || 0) + match[0].length).trim().replace(/^[·、：:\-—\s]+/, '') : '';
  const title = chapterNumber === null ? rawTitle : `第${chapterNumber}章${suffix ? ` ${suffix}` : ''}`;
  return {
    title,
    source: inferred.source,
    key: chapterNumber === null ? `title:${title.toLocaleLowerCase()}` : `chapter:${chapterNumber}`,
  };
}

function detectedChapterOrder(title: string) {
  const match = title.match(chapterPattern);
  return match ? chineseNumber(match[1]) * 10 : Number.MAX_SAFE_INTEGER;
}

const naturalOrder = new Intl.Collator('zh-CN', { numeric: true });

export function compareMemoryCards<T extends Pick<MemoryChapterCard, 'sortOrder' | 'code' | 'sourcePage' | 'pageOrder'> & { title?: string }>(left: T, right: T) {
  return (left.sourcePage ?? Infinity) - (right.sourcePage ?? Infinity)
    || (left.pageOrder || 0) - (right.pageOrder || 0)
    || left.sortOrder - right.sortOrder
    || basicIntegralOrder(left.title || '') - basicIntegralOrder(right.title || '')
    || naturalOrder.compare(left.title || '', right.title || '')
    || naturalOrder.compare(left.code, right.code);
}

// Only recognize explicit integral titles; unrelated subjects keep their own order.
function basicIntegralOrder(title: string) {
  const patterns = [/幂函数.*积分/, /对数.*积分/, /指数.*积分/, /正弦.*基本积分|余弦.*基本积分|三角函数.*基本积分/, /反三角.*积分/];
  const index = patterns.findIndex((pattern) => pattern.test(title));
  return index < 0 ? 100 : index;
}

export function groupMemoryCards<T extends MemoryChapterCard>(cards: T[]) {
  const byChapter = new Map<string, {
    key: string;
    title: string;
    source: string;
    chapterOrder: number;
    cards: T[];
  }>();
  for (const card of cards) {
    const chapter = memoryChapterFor(card);
    const existing = byChapter.get(chapter.key);
    if (existing) {
      existing.cards.push(card);
      if (chapter.title.length > existing.title.length) existing.title = chapter.title;
      if (card.chapterOrder) existing.chapterOrder = existing.chapterOrder ? Math.min(existing.chapterOrder, card.chapterOrder) : card.chapterOrder;
    } else {
      byChapter.set(chapter.key, { ...chapter, chapterOrder: card.chapterOrder, cards: [card] });
    }
  }
  return [...byChapter.values()]
    .map((chapter) => ({ ...chapter, cards: chapter.cards.sort(compareMemoryCards) }))
    .sort((left, right) => {
      const leftOrder = left.chapterOrder || detectedChapterOrder(left.title);
      const rightOrder = right.chapterOrder || detectedChapterOrder(right.title);
      return leftOrder - rightOrder || left.title.localeCompare(right.title, 'zh-CN');
    });
}

export function memorySectionTitle(card: MemorySectionCard) {
  const parts = splitCategory(card.category);
  const chapterIndex = parts.findIndex((part) => chapterPattern.test(part));
  const categoryTitle = chapterIndex >= 0 ? parts.at(-1) || '' : '';
  const hasSectionAfterChapter = chapterIndex >= 0 && chapterIndex < parts.length - 1;

  if (categoryTitle.includes('基本积分')) return '基本积分公式';
  if (categoryTitle.includes('凑微分')) return '凑微分与换元';
  if (categoryTitle.includes('奇偶性')) return '函数奇偶性与积分性质';
  if (categoryTitle.includes('周期函数') || categoryTitle.includes('周期性')) return '周期函数与积分性质';
  if (hasSectionAfterChapter) return categoryTitle;
  if (/基本积分/.test(card.title)) return '基本积分公式';
  if (/华里士/.test(card.title)) return '华里士公式';
  if (/不定积分/.test(card.title)) return '不定积分方法';
  if (/定积分/.test(card.title)) return '定积分常用结论';
  return '本章公式与结论';
}

export function groupMemorySections<T extends MemorySectionCard>(cards: T[]) {
  const sections: Array<{ key: string; title: string; cards: T[] }> = [];
  for (const card of cards) {
    const title = memorySectionTitle(card);
    const key = title.toLocaleLowerCase();
    const existing = sections.find((section) => section.key === key);
    if (existing) existing.cards.push(card);
    else sections.push({ key, title, cards: [card] });
  }
  const ranks = ['基本积分公式', '不定积分方法', '凑微分与换元', '分部积分', '定积分常用结论', '华里士公式', '函数奇偶性与积分性质', '周期函数与积分性质'];
  const rank = (title: string) => { const index = ranks.indexOf(title); return index < 0 ? 100 : index; };
  return sections.map((section) => ({ ...section, cards: section.cards.sort(compareMemoryCards) })).sort((left, right) => {
    const firstLeft = left.cards[0];
    const firstRight = right.cards[0];
    return (firstLeft.sourcePage ?? Infinity) - (firstRight.sourcePage ?? Infinity)
      || rank(left.title) - rank(right.title)
      || naturalOrder.compare(left.title, right.title);
  });
}
