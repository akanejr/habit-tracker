/**
 * Analytics utilities for Progress Dashboard
 * Calculates streaks, completion rates, trends, and insights
 */

import type { Habit, HabitLog } from "./progress";

export type StreakInfo = {
  current: number;
  longest: number;
  lastCompleted: string | null;
};

export type HabitAnalytics = {
  habitId: string;
  habitName: string;
  completionRate: number; // 0-100
  totalCompletions: number;
  streak: StreakInfo;
  weeklyAverage: number;
  monthlyTrend: "up" | "down" | "stable";
};

export type WeeklyHeatmap = {
  [day: string]: number; // day: "Mon", "Tue", etc. -> count
};

export type DashboardInsights = {
  totalHabits: number;
  activeHabits: number;
  completionRateThisWeek: number;
  completionRateThisMonth: number;
  bestDay: string | null;
  bestHabit: HabitAnalytics | null;
  longestStreak: { habitName: string; days: number } | null;
  totalCompletions: number;
  weeklyTrend: number[]; // last 7 days completion percentages
};

/**
 * Calculate streak for a habit
 */
export function calculateStreak(logs: HabitLog[], habitId: string, today: string): StreakInfo {
  const habitLogs = logs
    .filter(log => log.habit_id === habitId)
    .map(log => log.completed_on)
    .sort((a, b) => b.localeCompare(a)); // newest first

  if (habitLogs.length === 0) {
    return { current: 0, longest: 0, lastCompleted: null };
  }

  let current = 0;
  let longest = 0;
  let tempStreak = 0;
  const lastCompleted = habitLogs[0];

  // Calculate current streak
  const todayDate = new Date(today);
  for (let i = 0; i < habitLogs.length; i++) {
    const logDate = new Date(habitLogs[i]);
    const daysDiff = Math.floor((todayDate.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (i === 0) {
      // First log should be today or yesterday
      if (daysDiff === 0 || daysDiff === 1) {
        current = 1;
      } else {
        break;
      }
    } else {
      const prevDate = new Date(habitLogs[i - 1]);
      const diff = Math.floor((prevDate.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));
      if (diff === 1) {
        current++;
      } else {
        break;
      }
    }
  }

  // Calculate longest streak
  tempStreak = 1;
  longest = 1;
  for (let i = 1; i < habitLogs.length; i++) {
    const currDate = new Date(habitLogs[i]);
    const prevDate = new Date(habitLogs[i - 1]);
    const diff = Math.floor((prevDate.getTime() - currDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diff === 1) {
      tempStreak++;
      longest = Math.max(longest, tempStreak);
    } else if (diff > 1) {
      tempStreak = 1;
    }
  }

  return { current, longest: Math.max(longest, current), lastCompleted };
}

/**
 * Calculate completion rate for a habit over a period
 */
export function calculateCompletionRate(
  logs: HabitLog[],
  habitId: string,
  startDate: string,
  endDate: string
): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const totalDays = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  
  if (totalDays <= 0) return 0;

  const completions = logs.filter(log => {
    if (log.habit_id !== habitId) return false;
    const logDate = new Date(log.completed_on);
    return logDate >= start && logDate <= end;
  }).length;

  return Math.round((completions / totalDays) * 100);
}

/**
 * Calculate weekly average completions
 */
export function calculateWeeklyAverage(logs: HabitLog[], habitId: string, today: string): number {
  const todayDate = new Date(today);
  const weekAgo = new Date(todayDate);
  weekAgo.setDate(weekAgo.getDate() - 7);
  
  const weekStart = weekAgo.toISOString().split("T")[0];
  const completions = logs.filter(log => {
    if (log.habit_id !== habitId) return false;
    return log.completed_on >= weekStart && log.completed_on <= today;
  }).length;

  return Math.round((completions / 7) * 10) / 10;
}

/**
 * Determine monthly trend (comparing last 30 days vs previous 30 days)
 */
export function calculateMonthlyTrend(logs: HabitLog[], habitId: string, today: string): "up" | "down" | "stable" {
  const todayDate = new Date(today);
  
  const last30Start = new Date(todayDate);
  last30Start.setDate(last30Start.getDate() - 30);
  
  const prev30Start = new Date(last30Start);
  prev30Start.setDate(prev30Start.getDate() - 30);
  
  const last30Str = last30Start.toISOString().split("T")[0];
  const prev30Str = prev30Start.toISOString().split("T")[0];
  const last30End = last30Start.toISOString().split("T")[0];
  
  const last30Count = logs.filter(log => {
    if (log.habit_id !== habitId) return false;
    return log.completed_on >= last30Str && log.completed_on <= today;
  }).length;
  
  const prev30Count = logs.filter(log => {
    if (log.habit_id !== habitId) return false;
    return log.completed_on >= prev30Str && log.completed_on < last30Str;
  }).length;

  if (last30Count > prev30Count * 1.1) return "up";
  if (last30Count < prev30Count * 0.9) return "down";
  return "stable";
}

/**
 * Generate analytics for all habits
 */
export function generateHabitAnalytics(
  habits: Habit[],
  logs: HabitLog[],
  today: string
): HabitAnalytics[] {
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const startDate = thirtyDaysAgo.toISOString().split("T")[0];

  return habits
    .filter(h => h.is_active)
    .map(habit => {
      const streak = calculateStreak(logs, habit.id, today);
      const completionRate = calculateCompletionRate(logs, habit.id, startDate, today);
      const totalCompletions = logs.filter(log => log.habit_id === habit.id).length;
      const weeklyAverage = calculateWeeklyAverage(logs, habit.id, today);
      const monthlyTrend = calculateMonthlyTrend(logs, habit.id, today);

      return {
        habitId: habit.id,
        habitName: habit.name,
        completionRate,
        totalCompletions,
        streak,
        weeklyAverage,
        monthlyTrend,
      };
    });
}

/**
 * Generate weekly heatmap (which days of week are most productive)
 */
export function generateWeeklyHeatmap(logs: HabitLog[], today: string): WeeklyHeatmap {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const heatmap: WeeklyHeatmap = {
    Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0
  };

  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const startDate = thirtyDaysAgo.toISOString().split("T")[0];

  logs.forEach(log => {
    if (log.completed_on >= startDate && log.completed_on <= today) {
      const date = new Date(log.completed_on);
      const dayName = days[date.getDay()];
      heatmap[dayName]++;
    }
  });

  return heatmap;
}

/**
 * Generate dashboard insights
 */
export function generateDashboardInsights(
  habits: Habit[],
  logs: HabitLog[],
  today: string
): DashboardInsights {
  const todayDate = new Date(today);
  
  // Week start (Monday)
  const weekStart = new Date(todayDate);
  const dayOfWeek = weekStart.getDay();
  const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  weekStart.setDate(weekStart.getDate() - diff);
  const weekStartStr = weekStart.toISOString().split("T")[0];

  // Month start
  const monthStart = new Date(todayDate);
  monthStart.setDate(1);
  const monthStartStr = monthStart.toISOString().split("T")[0];

  const activeHabits = habits.filter(h => h.is_active);
  const habitAnalytics = generateHabitAnalytics(habits, logs, today);

  // Completion rate this week
  const weekLogs = logs.filter(log => log.completed_on >= weekStartStr && log.completed_on <= today);
  const weekCompletions = weekLogs.length;
  const weekExpected = activeHabits.length * 7;
  const completionRateThisWeek = weekExpected > 0 ? Math.round((weekCompletions / weekExpected) * 100) : 0;

  // Completion rate this month
  const monthLogs = logs.filter(log => log.completed_on >= monthStartStr && log.completed_on <= today);
  const monthCompletions = monthLogs.length;
  const daysInMonth = todayDate.getDate();
  const monthExpected = activeHabits.length * daysInMonth;
  const completionRateThisMonth = monthExpected > 0 ? Math.round((monthCompletions / monthExpected) * 100) : 0;

  // Best day (from heatmap)
  const heatmap = generateWeeklyHeatmap(logs, today);
  let bestDay: string | null = null;
  let bestDayCount = 0;
  Object.entries(heatmap).forEach(([day, count]) => {
    if (count > bestDayCount) {
      bestDayCount = count;
      bestDay = day;
    }
  });

  // Best habit (highest completion rate)
  const bestHabit = habitAnalytics.reduce((best, curr) => {
    if (!best || curr.completionRate > best.completionRate) return curr;
    return best;
  }, null as HabitAnalytics | null);

  // Longest streak
  const longestStreak = habitAnalytics.reduce((best, curr) => {
    if (!best || curr.streak.longest > best.days) {
      return { habitName: curr.habitName, days: curr.streak.longest };
    }
    return best;
  }, null as { habitName: string; days: number } | null);

  // Total completions
  const totalCompletions = logs.length;

  // Weekly trend (last 7 days)
  const weeklyTrend: number[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(todayDate);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split("T")[0];
    const dayLogs = logs.filter(log => log.completed_on === dateStr);
    const percentage = activeHabits.length > 0 ? Math.round((dayLogs.length / activeHabits.length) * 100) : 0;
    weeklyTrend.push(percentage);
  }

  return {
    totalHabits: habits.length,
    activeHabits: activeHabits.length,
    completionRateThisWeek,
    completionRateThisMonth,
    bestDay,
    bestHabit,
    longestStreak,
    totalCompletions,
    weeklyTrend,
  };
}
