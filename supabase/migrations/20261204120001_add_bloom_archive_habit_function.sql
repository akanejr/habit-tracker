-- Add missing bloom_archive_habit function
-- Used by the client to archive (soft-delete) habits

CREATE OR REPLACE FUNCTION public.bloom_archive_habit(
  p_request_id text,
  p_habit_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_habit record;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  UPDATE public.habits
  SET is_active = false, updated_at = now()
  WHERE id = p_habit_id AND user_id = v_user_id AND is_active = true
  RETURNING * INTO v_habit;

  IF v_habit IS NULL THEN
    RAISE EXCEPTION 'Habit not found or already archived';
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'habit_id', v_habit.id,
    'archived_at', v_habit.updated_at
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.bloom_archive_habit(text, uuid) TO authenticated;
