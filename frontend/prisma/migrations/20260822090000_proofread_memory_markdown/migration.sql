-- Remove Markdown rules that were imported as visual separators between formula cards.
UPDATE "MemoryCard"
SET "contentMarkdown" = regexp_replace(
  "contentMarkdown",
  E'\n[[:space:]]*---[[:space:]]*$',
  '',
  'g'
)
WHERE "contentMarkdown" ~ E'\n[[:space:]]*---[[:space:]]*$';

-- Normalize the one remaining compact fraction command in a display formula.
UPDATE "MemoryCard"
SET "contentMarkdown" = replace("contentMarkdown", E'\\frac{1}{x}', E'\\dfrac{1}{x}')
WHERE "code" = 'FM-000017';

-- Correct the domain notation on the semicircle integral.
UPDATE "MemoryCard"
SET "contentMarkdown" = replace(
  "contentMarkdown",
  E'a>|x|\\ge 0',
  E'a>0,\\qquad |x|\\le a'
)
WHERE "code" = 'FM-000013';

-- The Wallis products also cover n = 1 (the empty product equals 1).
UPDATE "MemoryCard"
SET "contentMarkdown" = replace(
  "contentMarkdown",
  E'n\\text{ 为大于 }1\\text{ 的奇数}',
  E'n\\text{ 为正奇数}'
)
WHERE "code" IN ('FM-000022', 'FM-000023');
