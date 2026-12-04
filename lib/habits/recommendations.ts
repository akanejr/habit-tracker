/**
 * Smart Recommendations Engine
 * Analyzes user patterns and suggests habits from the catalog
 */

import {
  CATALOG_HABITS,
  CATALOG_CATEGORIES,
  type CatalogHabit,
  type CatalogCategory,
} from "./catalog";
import type { SessionRow } from "@/lib/sessions/client";
import type { Habit } from "@/lib/habits/progress";

export type Recommendation = {
  id: string;
  type: "complementary" | "time_based" | "category_diversity" | "trending" | "easier_alternative";
  habit: CatalogHabit;
  reason: string;
  priority: number; // 1-10, higher = more relevant
};

type UserStats = {
  totalSessions: number;
  habitCompletions: Map<string, number>;
  categoryCounts: Map<string, number>;
  timeSlotCounts: Map<string, number>; // "morning", "afternoon", "evening", "night"
  completionRateByHabit: Map<string, number>;
  activeDays: Set<string>;
};

/**
 * Analyze user's habit patterns
 */
function analyzeUserPatterns(
  userHabits: Habit[],
  sessions: SessionRow[]
): UserStats {
  const habitCompletions = new Map<string, number>();
  const categoryCounts = new Map<string, number>();
  const timeSlotCounts = new Map<string, number>([
    ["morning", 0],
    ["afternoon", 0],
    ["evening", 0],
    ["night", 0],
  ]);
  const completionRateByHabit = new Map<string, number>();
  const activeDays = new Set<string>();

  const completedSessions = sessions.filter(
    (s) => s.status === "completed" && s.completed_on
  );

  // Count completions per habit
  for (const session of completedSessions) {
    const count = habitCompletions.get(session.habit_id) || 0;
    habitCompletions.set(session.habit_id, count + 1);

    // Track active days
    if (session.completed_on) {
      activeDays.add(session.completed_on);
    }

    // Track time slots based on completed_at or started_at
    const timestamp = session.completed_at || session.started_at;
    if (timestamp) {
      const hour = new Date(timestamp).getHours();
      if (hour >= 5 && hour < 12) {
        timeSlotCounts.set("morning", (timeSlotCounts.get("morning") || 0) + 1);
      } else if (hour >= 12 && hour < 17) {
        timeSlotCounts.set("afternoon", (timeSlotCounts.get("afternoon") || 0) + 1);
      } else if (hour >= 17 && hour < 21) {
        timeSlotCounts.set("evening", (timeSlotCounts.get("evening") || 0) + 1);
      } else {
        timeSlotCounts.set("night", (timeSlotCounts.get("night") || 0) + 1);
      }
    }
  }

  // Count categories
  for (const habit of userHabits) {
    if (habit.category) {
      const count = categoryCounts.get(habit.category) || 0;
      categoryCounts.set(habit.category, count + 1);
    }
  }

  // Calculate completion rate per habit (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentSessions = completedSessions.filter(
    (s) => new Date(s.completed_on!) >= thirtyDaysAgo
  );

  for (const habit of userHabits) {
    const habitSessions = recentSessions.filter(
      (s) => s.habit_id === habit.id
    ).length;
    // Rough estimate: daily habit should have ~30 completions in 30 days
    const rate = Math.min(100, Math.round((habitSessions / 30) * 100));
    completionRateByHabit.set(habit.id, rate);
  }

  return {
    totalSessions: completedSessions.length,
    habitCompletions,
    categoryCounts,
    timeSlotCounts,
    completionRateByHabit,
    activeDays,
  };
}

/**
 * Get time slot label for display
 */
function getTimeSlotLabel(slot: string): string {
  switch (slot) {
    case "morning": return "morning (5-12 AM)";
    case "afternoon": return "afternoon (12-5 PM)";
    case "evening": return "evening (5-9 PM)";
    case "night": return "night (9 PM-5 AM)";
    default: return slot;
  }
}

/**
 * Get preferred time for a time slot
 */
function getTimeForSlot(slot: string): string {
  switch (slot) {
    case "morning": return "07:00";
    case "afternoon": return "14:00";
    case "evening": return "18:00";
    case "night": return "21:00";
    default: return "09:00";
  }
}

/**
 * Generate smart recommendations based on user patterns
 */
export function generateRecommendations(
  userHabits: Habit[],
  sessions: SessionRow[],
  limit: number = 5
): Recommendation[] {
  const stats = analyzeUserPatterns(userHabits, sessions);
  const recommendations: Recommendation[] = [];
  const userHabitNames = new Set(userHabits.map((h) => h.name.toLowerCase()));
  const userHabitIds = new Set(userHabits.map((h) => h.id));

  // Get user's existing categories
  const userCategories = new Set<string>();
  for (const habit of userHabits) {
    if (habit.category) userCategories.add(habit.category);
  }

  // 1. Complementary habits — suggest habits from same categories as user's top habits
  const topHabits = Array.from(stats.habitCompletions.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  for (const [habitId] of topHabits) {
    const userHabit = userHabits.find((h) => h.id === habitId);
    if (!userHabit) continue;

    // Find catalog habits in the same category
    const relatedHabits = CATALOG_HABITS.filter(
      (ch) =>
        ch.category_id === userHabit.category &&
        !userHabitNames.has(ch.name.toLowerCase())
    );

    for (const related of relatedHabits.slice(0, 2)) {
      const category = CATALOG_CATEGORIES.find((c) => c.id === related.category_id);
      recommendations.push({
        id: `complementary-${related.id}`,
        type: "complementary",
        habit: related,
        reason: `Complements "${userHabit.name}" — both in ${category?.name || "same category"}`,
        priority: 8,
      });
    }
  }

  // 2. Time-based — suggest habits for underutilized time slots
  const timeSlots = Array.from(stats.timeSlotCounts.entries()).sort(
    (a, b) => a[1] - b[1]
  );
  const leastUsedSlot = timeSlots[0];
  
  if (leastUsedSlot && leastUsedSlot[1] < 10) {
    const timeHabits = CATALOG_HABITS.filter(
      (ch) =>
        !userHabitNames.has(ch.name.toLowerCase()) &&
        (ch.time_required === "quick" || ch.time_required === "medium")
    );

    for (const habit of timeHabits.slice(0, 2)) {
      recommendations.push({
        id: `time-${habit.id}`,
        type: "time_based",
        habit,
        reason: `Perfect for your ${getTimeSlotLabel(leastUsedSlot[0])} — you rarely track habits then`,
        priority: 6,
      });
    }
  }

  // 3. Category diversity — suggest habits from unexplored categories
  const unexploredCategories = CATALOG_CATEGORIES.filter(
    (c) => !userCategories.has(c.id)
  );

  for (const category of unexploredCategories.slice(0, 3)) {
    const categoryHabits = CATALOG_HABITS.filter(
      (ch) =>
        ch.category_id === category.id &&
        !userHabitNames.has(ch.name.toLowerCase())
    );

    if (categoryHabits.length > 0) {
      // Pick the easiest/most accessible habit from the category
      const bestHabit = categoryHabits.sort((a, b) => {
        const aDiff = a.difficulty === "easy" ? 0 : a.difficulty === "moderate" ? 1 : 2;
        const bDiff = b.difficulty === "easy" ? 0 : b.difficulty === "moderate" ? 1 : 2;
        return aDiff - bDiff;
      })[0];

      recommendations.push({
        id: `diversity-${bestHabit.id}`,
        type: "category_diversity",
        habit: bestHabit,
        reason: `Explore ${category.name} — you haven't tried habits in this area yet`,
        priority: 5,
      });
    }
  }

  // 4. Easier alternatives — for struggling habits
  for (const [habitId, rate] of stats.completionRateByHabit) {
    if (rate < 30) {
      const userHabit = userHabits.find((h) => h.id === habitId);
      if (!userHabit || !userHabit.category) continue;

      // Find easier alternatives in the same category
      const alternatives = CATALOG_HABITS.filter(
        (ch) =>
          ch.category_id === userHabit.category &&
          !userHabitNames.has(ch.name.toLowerCase()) &&
          ch.difficulty === "easy"
      );

      for (const alt of alternatives.slice(0, 1)) {
        recommendations.push({
          id: `easier-${alt.id}`,
          type: "easier_alternative",
          habit: alt,
          reason: `Easier alternative to "${userHabit.name}" — only ${rate}% completion rate lately`,
          priority: 7,
        });
      }
    }
  }

  // 5. Trending/Popular — suggest popular habits user hasn't tried
  const popularHabits = CATALOG_HABITS.filter(
    (ch) =>
      !userHabitNames.has(ch.name.toLowerCase()) &&
      ch.tags &&
      ch.tags.length > 0
  ).slice(0, 5);

  for (const habit of popularHabits) {
    if (!recommendations.some((r) => r.habit.id === habit.id)) {
      recommendations.push({
        id: `trending-${habit.id}`,
        type: "trending",
        habit,
        reason: "Popular habit among active users",
        priority: 4,
      });
    }
  }

  // Deduplicate by habit ID
  const seen = new Set<string>();
  const unique = recommendations.filter((r) => {
    if (seen.has(r.habit.id)) return false;
    seen.add(r.habit.id);
    return true;
  });

  // Sort by priority and limit
  return unique
    .sort((a, b) => b.priority - a.priority)
    .slice(0, limit);
}

/**
 * Get recommendation type icon
 */
export function getRecommendationIcon(type: Recommendation["type"]): string {
  switch (type) {
    case "complementary": return "🔗";
    case "time_based": return "⏰";
    case "category_diversity": return "🌈";
    case "trending": return "🔥";
    case "easier_alternative": return "💡";
  }
}

/**
 * Get recommendation type label
 */
export function getRecommendationLabel(type: Recommendation["type"]): string {
  switch (type) {
    case "complementary": return "Complementary";
    case "time_based": return "Time-based";
    case "category_diversity": return "New Category";
    case "trending": return "Popular";
    case "easier_alternative": return "Try This Instead";
  }
}
