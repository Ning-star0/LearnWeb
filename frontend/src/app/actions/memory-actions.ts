'use server';

import { MemoryCardKind } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { groupMemoryCards, inferMemoryChapter, memoryChapterFor } from '@/lib/memory-chapters';
import { cleanMemoryMarkdown } from '@/lib/memory-markdown';
import { memoryDateKey, nextMemoryReviewAt } from '@/lib/memory-schedule';
import { prisma } from '@/lib/prisma';

function text(formData: FormData, key: string) {
  return String(formData.get(key) || '').trim();
}

function parseTags(raw: string) {
  return [...new Set(raw.split(/[,，、\n]+/).map((item) => item.trim()).filter(Boolean))].slice(0, 20);
}

function parseKind(raw: string): MemoryCardKind {
  return Object.values(MemoryCardKind).includes(raw as MemoryCardKind)
    ? raw as MemoryCardKind
    : MemoryCardKind.FORMULA;
}

function parseData(formData: FormData) {
  const title = text(formData, 'title').slice(0, 160);
  const category = text(formData, 'category').slice(0, 80);
  const chapter = (text(formData, 'chapter').slice(0, 120) || inferMemoryChapter(category).title);
  const contentMarkdown = cleanMemoryMarkdown(text(formData, 'contentMarkdown')).slice(0, 100_000);
  const summary = text(formData, 'summary').slice(0, 300) || null;
  if (!title || !category || !contentMarkdown) {
    throw new Error('标题、分类和正文不能为空。');
  }
  return {
    title,
    category,
    chapter,
    chapterOrder: Math.min(9999, Math.max(-9999, Number.parseInt(text(formData, 'chapterOrder'), 10) || 0)),
    contentMarkdown,
    summary,
    kind: parseKind(text(formData, 'kind')),
    tags: parseTags(text(formData, 'tags')),
    pinned: formData.get('pinned') === 'on',
    showOnHome: formData.get('showOnHome') === 'on',
    sortOrder: Math.min(9999, Math.max(-9999, Number.parseInt(text(formData, 'sortOrder'), 10) || 0)),
  };
}

function revalidateMemory() {
  revalidatePath('/');
  revalidatePath('/memory');
  revalidatePath('/memory/[id]', 'page');
}

export async function createMemoryCardAction(formData: FormData) {
  await requireUser();
  const subject = await prisma.subject.findUniqueOrThrow({ where: { slug: 'mathematics' } });
  const card = await prisma.memoryCard.create({ data: { subjectId: subject.id, ...parseData(formData) } });
  await prisma.auditLog.create({ data: { action: 'MEMORY_CARD_CREATED', entity: 'MemoryCard', entityId: card.id } });
  revalidateMemory();
  redirect('/memory?created=1');
}

export async function updateMemoryCardAction(cardId: string, formData: FormData) {
  await requireUser();
  const card = await prisma.memoryCard.update({ where: { id: cardId }, data: parseData(formData) });
  await prisma.auditLog.create({ data: { action: 'MEMORY_CARD_UPDATED', entity: 'MemoryCard', entityId: card.id } });
  revalidateMemory();
  redirect('/memory?updated=1');
}

export async function deleteMemoryCardAction(cardId: string) {
  await requireUser();
  await prisma.$transaction([
    prisma.memoryCard.delete({ where: { id: cardId } }),
    prisma.auditLog.create({ data: { action: 'MEMORY_CARD_DELETED', entity: 'MemoryCard', entityId: cardId } }),
  ]);
  revalidateMemory();
  redirect('/memory?deleted=1');
}

export async function moveMemoryCardAction(cardId: string, direction: 'up' | 'down') {
  await requireUser();
  const card = await prisma.memoryCard.findUniqueOrThrow({ where: { id: cardId } });
  const cards = await prisma.memoryCard.findMany({ where: { subjectId: card.subjectId } });
  const chapterKey = memoryChapterFor(card).key;
  const chapter = groupMemoryCards(cards).find((item) => item.key === chapterKey);
  if (!chapter) return;
  const currentIndex = chapter.cards.findIndex((item) => item.id === cardId);
  const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
  if (currentIndex < 0 || targetIndex < 0 || targetIndex >= chapter.cards.length) return;
  const ordered = [...chapter.cards];
  [ordered[currentIndex], ordered[targetIndex]] = [ordered[targetIndex], ordered[currentIndex]];
  await prisma.$transaction([
    ...ordered.map((item, index) => prisma.memoryCard.update({ where: { id: item.id }, data: { sortOrder: (index + 1) * 10 } })),
    prisma.auditLog.create({ data: { action: 'MEMORY_CARD_MOVED', entity: 'MemoryCard', entityId: cardId, detail: { direction, chapter: chapter.title } } }),
  ]);
  revalidateMemory();
}

export async function moveMemoryChapterAction(cardId: string, direction: 'up' | 'down') {
  await requireUser();
  const card = await prisma.memoryCard.findUniqueOrThrow({ where: { id: cardId } });
  const cards = await prisma.memoryCard.findMany({ where: { subjectId: card.subjectId } });
  const chapters = groupMemoryCards(cards);
  const currentIndex = chapters.findIndex((chapter) => chapter.cards.some((item) => item.id === cardId));
  const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
  if (currentIndex < 0 || targetIndex < 0 || targetIndex >= chapters.length) return;
  [chapters[currentIndex], chapters[targetIndex]] = [chapters[targetIndex], chapters[currentIndex]];
  await prisma.$transaction([
    ...chapters.flatMap((chapter, chapterIndex) => chapter.cards.map((item) => prisma.memoryCard.update({
      where: { id: item.id },
      data: { chapter: chapter.title, chapterOrder: (chapterIndex + 1) * 10 },
    }))),
    prisma.auditLog.create({ data: { action: 'MEMORY_CHAPTER_MOVED', entity: 'MemoryCard', entityId: cardId, detail: { direction } } }),
  ]);
  revalidateMemory();
}

export async function updateMemoryChapterAction(cardIds: string[], formData: FormData) {
  await requireUser();
  const chapter = text(formData, 'chapter').slice(0, 120);
  const chapterOrder = Math.min(9999, Math.max(-9999, Number.parseInt(text(formData, 'chapterOrder'), 10) || 0));
  if (!chapter || !cardIds.length || cardIds.length > 500) throw new Error('章节名称不能为空。');
  const subject = await prisma.subject.findUniqueOrThrow({ where: { slug: 'mathematics' } });
  const result = await prisma.memoryCard.updateMany({
    where: { id: { in: cardIds }, subjectId: subject.id },
    data: { chapter, chapterOrder },
  });
  await prisma.auditLog.create({ data: { action: 'MEMORY_CHAPTER_UPDATED', entity: 'MemoryCard', detail: { chapter, chapterOrder, cards: result.count } } });
  revalidateMemory();
}

export async function markMemoryViewedAction(cardId: string) {
  await requireUser();
  const now = new Date();
  const dateKey = memoryDateKey(now);
  const [card, settings] = await Promise.all([
    prisma.memoryCard.findUniqueOrThrow({ where: { id: cardId } }),
    prisma.learningSettings.upsert({ where: { id: 'learning' }, update: {}, create: {} }),
  ]);
  const existing = await prisma.memoryReview.findUnique({
    where: { memoryCardId_dateKey: { memoryCardId: cardId, dateKey } },
  });
  if (!existing) {
    const intervals = settings.memoryReviewIntervals.length
      ? settings.memoryReviewIntervals
      : [2, 3, 7, 14, 30];
    await prisma.$transaction([
      prisma.memoryReview.create({ data: { memoryCardId: cardId, dateKey, viewedAt: now } }),
      prisma.memoryCard.update({
        where: { id: cardId },
        data: {
          viewCount: { increment: 1 },
          lastViewedAt: now,
          nextReviewAt: nextMemoryReviewAt(now, intervals[Math.min(card.viewCount, intervals.length - 1)]),
        },
      }),
      prisma.auditLog.create({
        data: { action: 'MEMORY_CARD_VIEWED', entity: 'MemoryCard', entityId: cardId, detail: { dateKey } },
      }),
    ]);
  }
  revalidateMemory();
  revalidatePath(`/memory/${cardId}`);
}

export async function markMemoryMemorizedAction(cardId: string) {
  await requireUser();
  const now = new Date();
  const dateKey = memoryDateKey(now);
  const [card, settings] = await Promise.all([
    prisma.memoryCard.findUniqueOrThrow({ where: { id: cardId } }),
    prisma.learningSettings.upsert({ where: { id: 'learning' }, update: {}, create: {} }),
  ]);
  const existing = await prisma.memoryReview.findUnique({
    where: { memoryCardId_dateKey: { memoryCardId: cardId, dateKey } },
  });
  if (!existing?.memorizedAt) {
    const intervals = settings.memoryReviewIntervals.length
      ? settings.memoryReviewIntervals
      : [2, 3, 7, 14, 30];
    await prisma.$transaction([
      existing
        ? prisma.memoryReview.update({ where: { id: existing.id }, data: { memorizedAt: now } })
        : prisma.memoryReview.create({ data: { memoryCardId: cardId, dateKey, viewedAt: now, memorizedAt: now } }),
      prisma.memoryCard.update({
        where: { id: cardId },
        data: {
          ...(!existing ? {
            viewCount: { increment: 1 },
            lastViewedAt: now,
            nextReviewAt: nextMemoryReviewAt(now, intervals[Math.min(card.viewCount, intervals.length - 1)]),
          } : {}),
          memorizedCount: { increment: 1 },
          lastMemorizedAt: now,
        },
      }),
      prisma.auditLog.create({
        data: { action: 'MEMORY_CARD_MEMORIZED', entity: 'MemoryCard', entityId: cardId, detail: { dateKey } },
      }),
    ]);
  }
  revalidateMemory();
  revalidatePath(`/memory/${cardId}`);
}
