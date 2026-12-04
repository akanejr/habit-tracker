import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export type UserXP = {
  user_id: string;
  total_xp: number;
  current_level: number;
  last_updated: string;
};

export type Achievement = {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  condition_type: string;
  condition_value: number;
  xp_reward: number;
  created_at: string;
};

export type UserAchievement = {
  id: string;
  user_id: string;
  achievement_id: string;
  earned_at: string;
  xp_awarded: number;
};

export type XPGain = {
  xp: number;
  leveledUp: boolean;
  newLevel: number;
};

export type AchievementUnlock = {
  achievement: Achievement;
  xpAwarded: number;
};

/**
 * Get user's XP and level
 */
export async function getUserXP(
  client: SupabaseClient<Database>,
  userId: string
): Promise<UserXP | null> {
  const { data, error } = await client
    .from("user_xp")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null; // No record found
    throw error;
  }
  return data;
}

/**
 * Add XP to user and return level-up info
 */
export async function addXP(
  client: SupabaseClient<Database>,
  userId: string,
  xp: number
): Promise<XPGain> {
  const { data, error } = await client.rpc("add_xp", {
    p_user_id: userId,
    p_xp: xp,
  });

  if (error) throw error;

  const newLevel = data;
  const leveledUp = newLevel > 0;

  // Get updated XP info
  const userXP = await getUserXP(client, userId);

  return {
    xp,
    leveledUp,
    newLevel: leveledUp ? newLevel : userXP?.current_level ?? 1,
  };
}

/**
 * Get all achievements
 */
export async function getAllAchievements(
  client: SupabaseClient<Database>
): Promise<Achievement[]> {
  const { data, error } = await client
    .from("achievements")
    .select("*")
    .order("category")
    .order("condition_value");

  if (error) throw error;
  return data || [];
}

/**
 * Get user's earned achievements
 */
export async function getUserAchievements(
  client: SupabaseClient<Database>,
  userId: string
): Promise<(UserAchievement & { achievement: Achievement })[]> {
  const { data, error } = await client
    .from("user_achievements")
    .select("*, achievement:achievements(*)")
    .eq("user_id", userId)
    .order("earned_at", { ascending: false });

  if (error) throw error;
  return (data || []) as any;
}

/**
 * Award an achievement to a user
 */
export async function awardAchievement(
  client: SupabaseClient<Database>,
  userId: string,
  achievementId: string
): Promise<{ success: boolean; achievement?: Achievement }> {
  const { data, error } = await client.rpc("award_achievement", {
    p_user_id: userId,
    p_achievement_id: achievementId,
  });

  if (error) throw error;

  if (!data) {
    return { success: false };
  }

  // Get the achievement details
  const { data: achievement } = await client
    .from("achievements")
    .select("*")
    .eq("id", achievementId)
    .single();

  return { success: true, achievement: achievement || undefined };
}

/**
 * Check and award achievements based on user stats
 */
export async function checkAndAwardAchievements(
  client: SupabaseClient<Database>,
  userId: string,
  stats: {
    totalCompletions: number;
    maxStreak: number;
    perfectDaysStreak: number;
    activeHabits: number;
    currentLevel: number;
  }
): Promise<AchievementUnlock[]> {
  const unlocked: AchievementUnlock[] = [];

  // Get all achievements
  const achievements = await getAllAchievements(client);

  // Get already earned achievements
  const earned = await getUserAchievements(client, userId);
  const earnedIds = new Set(earned.map(e => e.achievement_id));

  for (const achievement of achievements) {
    // Skip already earned
    if (earnedIds.has(achievement.id)) continue;

    let shouldAward = false;

    switch (achievement.condition_type) {
      case "total_completions":
        shouldAward = stats.totalCompletions >= achievement.condition_value;
        break;
      case "max_streak":
        shouldAward = stats.maxStreak >= achievement.condition_value;
        break;
      case "perfect_days_streak":
        shouldAward = stats.perfectDaysStreak >= achievement.condition_value;
        break;
      case "active_habits":
        shouldAward = stats.activeHabits >= achievement.condition_value;
        break;
      case "level":
        shouldAward = stats.currentLevel >= achievement.condition_value;
        break;
    }

    if (shouldAward) {
      const result = await awardAchievement(client, userId, achievement.id);
      if (result.success && result.achievement) {
        unlocked.push({
          achievement: result.achievement,
          xpAwarded: result.achievement.xp_reward,
        });
      }
    }
  }

  return unlocked;
}

/**
 * Calculate XP needed to advance from current level to next level
 * XP needed = 100 * level^1.5
 */
export function xpForNextLevel(currentLevel: number): number {
  return Math.floor(100 * Math.pow(currentLevel, 1.5));
}

/**
 * Calculate total XP needed to reach a given level
 */
export function xpToReachLevel(level: number): number {
  let total = 0;
  for (let i = 1; i < level; i++) {
    total += Math.floor(100 * Math.pow(i, 1.5));
  }
  return total;
}

/**
 * Calculate XP progress within current level
 */
export function levelProgress(totalXP: number, currentLevel: number): number {
  const currentLevelXP = xpToReachLevel(currentLevel);
  const nextLevelXP = xpForNextLevel(currentLevel);
  const progressXP = totalXP - currentLevelXP;
  const neededXP = nextLevelXP;
  if (neededXP <= 0) return 100;
  return Math.min(100, Math.max(0, Math.floor((progressXP / neededXP) * 100)));
}
