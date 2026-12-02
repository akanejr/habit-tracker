-- Phase 6: Habit Images
-- Add image_key column to habits table for built-in SVG illustrations
--
-- SAFETY:
--   - Column is nullable to preserve existing records
--   - No data loss or schema changes to existing columns
--   - Does not affect RLS policies, timer mechanics, sessions, or streaks
--   - Image keys reference bundled SVG files in public/images/habits/
--
-- AVAILABLE IMAGE KEYS:
--   workout, running, walking, reading, studying, bible-study,
--   meditation, writing, nutrition, swimming, cycling, learning,
--   gardening, personal-dev, fallback

BEGIN;

-- ============================================================================
-- ADD IMAGE_KEY COLUMN TO HABITS TABLE
-- ============================================================================

ALTER TABLE public.habits
ADD COLUMN image_key TEXT;

-- Add index for faster lookups when filtering by image_key
CREATE INDEX IF NOT EXISTS idx_habits_image_key
ON public.habits (image_key)
WHERE image_key IS NOT NULL;

COMMENT ON COLUMN public.habits.image_key IS
'References a built-in SVG illustration key from the habit image library. Nullable for backward compatibility.';

COMMIT;
