-- Phase 3: Personal Photo Upload & AI Photography
-- Add image_url column and Supabase Storage for habit photos

BEGIN;

-- ============================================================================
-- 1. ADD image_url COLUMN TO HABITS TABLE
-- ============================================================================

ALTER TABLE public.habits
ADD COLUMN IF NOT EXISTS image_url TEXT;

COMMENT ON COLUMN public.habits.image_url IS
'User-uploaded photograph URL from Supabase Storage. Takes priority over default image_key.';

-- ============================================================================
-- 2. CREATE STORAGE BUCKET FOR HABIT PHOTOS
-- ============================================================================

-- Create a private bucket for user-uploaded habit photos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'habit-photos',
  'habit-photos',
  false,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 3. STORAGE RLS POLICIES
-- ============================================================================

-- Users can upload to their own folder: {user_id}/{habit_id}.jpg
CREATE POLICY "Users can upload own habit photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'habit-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Users can view their own photos
CREATE POLICY "Users can view own habit photos"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'habit-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Users can update their own photos
CREATE POLICY "Users can update own habit photos"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'habit-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Users can delete their own photos
CREATE POLICY "Users can delete own habit photos"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'habit-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

COMMIT;
