-- Gamification System
-- XP, levels, achievements, and celebrations

-- User XP tracking
CREATE TABLE IF NOT EXISTS public.user_xp (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  total_xp INTEGER NOT NULL DEFAULT 0,
  current_level INTEGER NOT NULL DEFAULT 1,
  last_updated TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Achievements catalog
CREATE TABLE IF NOT EXISTS public.achievements (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  category TEXT NOT NULL,
  condition_type TEXT NOT NULL,
  condition_value INTEGER NOT NULL,
  xp_reward INTEGER NOT NULL DEFAULT 50,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- User earned achievements
CREATE TABLE IF NOT EXISTS public.user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_id TEXT NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  xp_awarded INTEGER NOT NULL,
  UNIQUE(user_id, achievement_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_user_achievements_user ON public.user_achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_user_achievements_achievement ON public.user_achievements(achievement_id);

-- RLS Policies
ALTER TABLE public.user_xp ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own XP"
  ON public.user_xp FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can manage XP"
  ON public.user_xp FOR ALL
  USING (true);

ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view achievements"
  ON public.achievements FOR SELECT
  USING (true);

ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own achievements"
  ON public.user_achievements FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can manage achievements"
  ON public.user_achievements FOR ALL
  USING (true);

-- Function to calculate level from XP
CREATE OR REPLACE FUNCTION public.calculate_level(xp INTEGER)
RETURNS INTEGER AS $$
DECLARE
  level INTEGER := 1;
  required_xp INTEGER;
BEGIN
  LOOP
    required_xp := FLOOR(100 * POWER(level, 1.5));
    EXIT WHEN xp < required_xp;
    level := level + 1;
  END LOOP;
  RETURN level - 1;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to add XP and update level
CREATE OR REPLACE FUNCTION public.add_xp(p_user_id UUID, p_xp INTEGER)
RETURNS INTEGER AS $$
DECLARE
  v_current_xp INTEGER;
  v_current_level INTEGER;
  v_new_level INTEGER;
  v_leveled_up BOOLEAN := false;
BEGIN
  -- Get current XP or initialize
  SELECT total_xp, current_level INTO v_current_xp, v_current_level
  FROM public.user_xp
  WHERE user_id = p_user_id;
  
  IF NOT FOUND THEN
    INSERT INTO public.user_xp (user_id, total_xp, current_level)
    VALUES (p_user_id, p_xp, public.calculate_level(p_xp))
    RETURNING current_level INTO v_new_level;
  ELSE
    v_current_xp := v_current_xp + p_xp;
    v_new_level := public.calculate_level(v_current_xp);
    v_leveled_up := v_new_level > v_current_level;
    
    UPDATE public.user_xp
    SET total_xp = v_current_xp,
        current_level = v_new_level,
        last_updated = now()
    WHERE user_id = p_user_id;
  END IF;
  
  -- Return new level (positive if leveled up, 0 otherwise)
  RETURN CASE WHEN v_leveled_up THEN v_new_level ELSE 0 END;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to award achievement
CREATE OR REPLACE FUNCTION public.award_achievement(
  p_user_id UUID,
  p_achievement_id TEXT
)
RETURNS BOOLEAN AS $$
DECLARE
  v_xp_reward INTEGER;
  v_already_earned BOOLEAN;
BEGIN
  -- Check if already earned
  SELECT EXISTS(
    SELECT 1 FROM public.user_achievements
    WHERE user_id = p_user_id AND achievement_id = p_achievement_id
  ) INTO v_already_earned;
  
  IF v_already_earned THEN
    RETURN false;
  END IF;
  
  -- Get XP reward
  SELECT xp_reward INTO v_xp_reward
  FROM public.achievements
  WHERE id = p_achievement_id;
  
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  
  -- Award achievement
  INSERT INTO public.user_achievements (user_id, achievement_id, xp_awarded)
  VALUES (p_user_id, p_achievement_id, v_xp_reward);
  
  -- Add XP
  PERFORM public.add_xp(p_user_id, v_xp_reward);
  
  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Insert default achievements
INSERT INTO public.achievements (id, name, description, icon, category, condition_type, condition_value, xp_reward) VALUES
  ('first_steps', 'First Steps', 'Complete your first habit', '🎯', 'milestone', 'total_completions', 1, 25),
  ('week_warrior', 'Week Warrior', 'Maintain a 7-day streak on any habit', '⚔️', 'streak', 'max_streak', 7, 50),
  ('month_master', 'Month Master', 'Maintain a 30-day streak on any habit', '👑', 'streak', 'max_streak', 30, 200),
  ('century_club', 'Century Club', 'Complete 100 habits total', '💯', 'milestone', 'total_completions', 100, 100),
  ('perfect_week', 'Perfect Week', 'Complete all habits for 7 consecutive days', '⭐', 'consistency', 'perfect_days_streak', 7, 150),
  ('multitasker', 'Multitasker', 'Track 5 or more habits', '🎪', 'habits', 'active_habits', 5, 50),
  ('dedicated', 'Dedicated', 'Track 10 or more habits', '🏆', 'habits', 'active_habits', 10, 100),
  ('level_5', 'Rising Star', 'Reach level 5', '🌟', 'level', 'level', 5, 100),
  ('level_10', 'Habit Hero', 'Reach level 10', '🦸', 'level', 'level', 10, 200),
  ('level_25', 'Habit Master', 'Reach level 25', '🎓', 'level', 'level', 25, 500),
  ('level_50', 'Habit Legend', 'Reach level 50', '🏅', 'level', 'level', 50, 1000)
ON CONFLICT (id) DO NOTHING;

-- Grant permissions
GRANT EXECUTE ON FUNCTION public.calculate_level(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.add_xp(UUID, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.award_achievement(UUID, TEXT) TO authenticated;
