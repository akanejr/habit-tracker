import { useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { 
  addXP, 
  checkAndAwardAchievements,
  type AchievementUnlock 
} from "./client";
import type { ToastData } from "@/components/gamification/toast";
import type { CelebrationData } from "@/components/gamification/celebration-modal";
import type { SessionRow } from "@/lib/sessions/client";
import type { Habit } from "@/lib/habits/progress";

type UseGamificationReturn = {
  awardCompletionXP: (
    userId: string,
    habit: Habit,
    sessions: SessionRow[],
    allHabits: Habit[]
  ) => Promise<void>;
  toasts: ToastData[];
  celebration: CelebrationData | null;
  dismissToast: (id: string) => void;
  dismissCelebration: () => void;
};

export function useGamification(): UseGamificationReturn {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const [celebration, setCelebration] = useState<CelebrationData | null>(null);

  const addToast = useCallback((toast: Omit<ToastData, "id">) => {
    const id = Math.random().toString(36).slice(2);
    setToasts(prev => [...prev, { ...toast, id }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const dismissCelebration = useCallback(() => {
    setCelebration(null);
  }, []);

  const awardCompletionXP = useCallback(async (
    userId: string,
    habit: Habit,
    sessions: SessionRow[],
    allHabits: Habit[]
  ) => {
    try {
      const client = createClient();
      
      // Fetch fresh data from database
      const { data: freshSessions } = await client
        .from("habit_sessions")
        .select("*")
        .eq("user_id", userId)
        .eq("status", "completed");
      
      const { data: freshHabits } = await client
        .from("habits")
        .select("*")
        .eq("user_id", userId)
        .eq("is_active", true);
      
      const sessionsToUse = (freshSessions || []) as SessionRow[];
      const habitsToUse = (freshHabits || []) as Habit[];
      
      // Calculate base XP (10 per completion)
      let xp = 10;
      
      // Calculate streak bonus
      const habitSessions = sessionsToUse
        .filter(s => s.habit_id === habit.id && s.completed_on)
        .map(s => s.completed_on!)
        .sort((a, b) => b.localeCompare(a));
      
      let streak = 0;
      if (habitSessions.length > 0) {
        const today = new Date();
        for (let i = 0; i < habitSessions.length; i++) {
          const sessionDate = new Date(habitSessions[i]);
          const daysDiff = Math.floor((today.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24));
          
          if (i === 0) {
            if (daysDiff === 0 || daysDiff === 1) streak = 1;
            else break;
          } else {
            const prevDate = new Date(habitSessions[i - 1]);
            const diff = Math.floor((prevDate.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24));
            if (diff === 1) streak++;
            else break;
          }
        }
      }
      
      // Add streak bonus (+5 per streak day, max +50)
      const streakBonus = Math.min(streak * 5, 50);
      xp += streakBonus;
      
      // Check if all habits completed today
      const today = new Date().toISOString().split("T")[0];
      const completedToday = habitsToUse.filter(h => 
        sessionsToUse.some(s => s.habit_id === h.id && s.completed_on === today)
      ).length;
      
      let dailyBonus = 0;
      if (completedToday === habitsToUse.length && habitsToUse.length > 0) {
        dailyBonus = 25;
        xp += dailyBonus;
      }
      
      // Award XP
      const xpGain = await addXP(client, userId, xp);
      
      // Show toast
      addToast({
        type: "xp",
        title: `+${xp} XP`,
        message: `${habit.name} completed${streakBonus > 0 ? ` (${streak}-day streak!)` : ""}`,
        xpAmount: xp,
      });
      
      // Show daily bonus toast if applicable
      if (dailyBonus > 0) {
        setTimeout(() => {
          addToast({
            type: "xp",
            title: "Perfect Day!",
            message: "All habits completed today",
            icon: "⭐",
            xpAmount: dailyBonus,
          });
        }, 500);
      }
      
      // Show level up celebration if applicable
      if (xpGain.leveledUp) {
        setTimeout(() => {
          setCelebration({
            id: `level-up-${xpGain.newLevel}`,
            type: "level_up",
            title: "Level Up!",
            subtitle: `You've reached Level ${xpGain.newLevel}`,
            icon: "🎉",
            newLevel: xpGain.newLevel,
          });
        }, 1000);
      }
      
      // Check for achievements
      const stats = {
        totalCompletions: sessionsToUse.length,
        maxStreak: streak,
        perfectDaysStreak: 0, // TODO: calculate this
        activeHabits: habitsToUse.length,
        currentLevel: xpGain.newLevel,
      };
      
      const unlocked = await checkAndAwardAchievements(client, userId, stats);
      
      // Show achievement unlocks
      unlocked.forEach((unlock, index) => {
        setTimeout(() => {
          // Small achievements get toasts
          if (unlock.xpAwarded < 100) {
            addToast({
              type: "achievement",
              title: "Achievement Unlocked!",
              message: unlock.achievement.name,
              icon: unlock.achievement.icon,
              xpAmount: unlock.xpAwarded,
            });
          } else {
            // Big achievements get celebration modal
            setCelebration({
              id: `achievement-${unlock.achievement.id}`,
              type: "achievement",
              title: unlock.achievement.name,
              subtitle: unlock.achievement.description,
              icon: unlock.achievement.icon,
              xpAmount: unlock.xpAwarded,
            });
          }
        }, 1500 + (index * 500));
      });
      
    } catch (error) {
      console.error("Failed to award XP:", error);
    }
  }, [addToast]);

  return {
    awardCompletionXP,
    toasts,
    celebration,
    dismissToast,
    dismissCelebration,
  };
}
