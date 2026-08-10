ALTER TABLE "LearningSettings"
ALTER COLUMN "reviewIntervals" SET DEFAULT ARRAY[2, 5, 14, 30, 60]::INTEGER[];
