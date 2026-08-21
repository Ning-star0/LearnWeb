ALTER TABLE "MemoryCard"
ADD COLUMN "chapter" TEXT,
ADD COLUMN "chapterOrder" INTEGER NOT NULL DEFAULT 0;

CREATE INDEX "MemoryCard_subjectId_chapterOrder_sortOrder_idx"
ON "MemoryCard"("subjectId", "chapterOrder", "sortOrder");
