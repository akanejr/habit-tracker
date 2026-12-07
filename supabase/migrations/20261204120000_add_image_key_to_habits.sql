-- Add missing image_key column to habits table
-- This column is used for matching habit photos (category key or specific habit key)

ALTER TABLE public.habits ADD COLUMN IF NOT EXISTS image_key text;

COMMENT ON COLUMN public.habits.image_key IS 'Key for matching habit photos (category key or specific habit key)';

CREATE INDEX IF NOT EXISTS idx_habits_image_key ON public.habits(image_key);
