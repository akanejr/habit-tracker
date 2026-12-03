"use client";

import { useMemo } from "react";
import { type Habit } from "@/lib/habits/progress";
import { type SessionRow } from "@/lib/sessions/client";
import {
  generateDashboardInsights,
  generateHabitAnalytics,
  generateWeeklyHeatmap,
} from "@/lib/habits/analytics";

type ProgressDashboardProps = {
  habits: Habit[];
  week: string;
  today: string;
  sessions: SessionRow[];
  onPrevWeek: () => void;
  onNextWeek: () => void;
  canGoNext: boolean;
};

export function ProgressDashboard({ habits, today, sessions }: ProgressDashboardProps) {
  // Convert sessions to logs format for analytics
  const logs = useMemo(() => {
    return sessions
      .filter(s => s.status === "completed" && s.completed_on)
      .map(s => ({
        id: s.id,
        habit_id: s.habit_id,
        user_id: s.user_id,
        completed_on: s.completed_on!,
        note: s.note,
        created_at: s.created_at,
      }));
  }, [sessions]);
  
  const insights = useMemo(
    () => generateDashboardInsights(habits, logs, today),
    [habits, logs, today]
  );

  const habitAnalytics = useMemo(
    () => generateHabitAnalytics(habits, logs, today),
    [habits, logs, today]
  );

  const heatmap = useMemo(
    () => generateWeeklyHeatmap(logs, today),
    [logs, today]
  );

  const hasData = habits.length > 0 && logs.length > 0;

  if (!hasData) {
    return (
      <div className="progress-empty">
        <div className="progress-empty-icon">📊</div>
        <h2>No data yet</h2>
        <p>Start completing habits to see your progress and insights here.</p>
      </div>
    );
  }

  return (
    <div className="progress-dashboard">
      {/* Overview Cards */}
      <section className="progress-overview">
        <div className="progress-card-stat">
          <div className="progress-card-label">This Week</div>
          <div className="progress-card-value">{insights.completionRateThisWeek}%</div>
          <div className="progress-card-subtitle">Completion Rate</div>
        </div>
        
        <div className="progress-card-stat">
          <div className="progress-card-label">This Month</div>
          <div className="progress-card-value">{insights.completionRateThisMonth}%</div>
          <div className="progress-card-subtitle">Completion Rate</div>
        </div>
        
        <div className="progress-card-stat">
          <div className="progress-card-label">Total Completions</div>
          <div className="progress-card-value">{insights.totalCompletions}</div>
          <div className="progress-card-subtitle">All Time</div>
        </div>
        
        <div className="progress-card-stat">
          <div className="progress-card-label">Active Habits</div>
          <div className="progress-card-value">{insights.activeHabits}</div>
          <div className="progress-card-subtitle">Currently Tracking</div>
        </div>
      </section>

      {/* Weekly Trend Chart */}
      <section className="progress-section">
        <h3 className="progress-section-title">Weekly Trend</h3>
        <p className="progress-section-subtitle">Your completion rate over the last 7 days</p>
        <WeeklyTrendChart data={insights.weeklyTrend} />
      </section>

      {/* Weekly Heatmap */}
      <section className="progress-section">
        <h3 className="progress-section-title">Productivity Heatmap</h3>
        <p className="progress-section-subtitle">Which days you're most active</p>
        <WeeklyHeatmapChart data={heatmap} />
        {insights.bestDay && (
          <p className="progress-insight">
            ✨ Your most productive day is <strong>{insights.bestDay}</strong>
          </p>
        )}
      </section>

      {/* Insights */}
      <section className="progress-section">
        <h3 className="progress-section-title">Your Achievements</h3>
        
        <div className="progress-achievements">
          {insights.bestHabit && (
            <div className="progress-achievement">
              <div className="progress-achievement-icon">🏆</div>
              <div className="progress-achievement-content">
                <div className="progress-achievement-title">Best Performing Habit</div>
                <div className="progress-achievement-name">{insights.bestHabit.habitName}</div>
                <div className="progress-achievement-stat">
                  {insights.bestHabit.completionRate}% completion rate
                </div>
              </div>
            </div>
          )}

          {insights.longestStreak && insights.longestStreak.days > 0 && (
            <div className="progress-achievement">
              <div className="progress-achievement-icon">🔥</div>
              <div className="progress-achievement-content">
                <div className="progress-achievement-title">Longest Streak</div>
                <div className="progress-achievement-name">{insights.longestStreak.habitName}</div>
                <div className="progress-achievement-stat">
                  {insights.longestStreak.days} day{insights.longestStreak.days !== 1 ? "s" : ""}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Habit Breakdown */}
      {habitAnalytics.length > 0 && (
        <section className="progress-section">
          <h3 className="progress-section-title">Habit Breakdown</h3>
          <p className="progress-section-subtitle">Individual habit performance</p>
          
          <div className="progress-habit-list">
            {habitAnalytics.map(habit => (
              <div key={habit.habitId} className="progress-habit-item">
                <div className="progress-habit-header">
                  <div className="progress-habit-name">{habit.habitName}</div>
                  <div className="progress-habit-rate">{habit.completionRate}%</div>
                </div>
                
                <div className="progress-habit-bar">
                  <div 
                    className="progress-habit-bar-fill"
                    style={{ width: `${habit.completionRate}%` }}
                  />
                </div>
                
                <div className="progress-habit-stats">
                  <div className="progress-habit-stat">
                    <span className="progress-habit-stat-label">Current Streak</span>
                    <span className="progress-habit-stat-value">
                      {habit.streak.current} day{habit.streak.current !== 1 ? "s" : ""}
                    </span>
                  </div>
                  
                  <div className="progress-habit-stat">
                    <span className="progress-habit-stat-label">Weekly Avg</span>
                    <span className="progress-habit-stat-value">
                      {habit.weeklyAverage}x
                    </span>
                  </div>
                  
                  <div className="progress-habit-stat">
                    <span className="progress-habit-stat-label">Trend</span>
                    <span className="progress-habit-stat-value">
                      {habit.monthlyTrend === "up" && "📈"}
                      {habit.monthlyTrend === "down" && "📉"}
                      {habit.monthlyTrend === "stable" && "➡️"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/**
 * Weekly Trend Chart (SVG Line Graph)
 */
function WeeklyTrendChart({ data }: { data: number[] }) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const width = 600;
  const height = 200;
  const padding = 40;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const maxVal = Math.max(...data, 100);
  const points = data.map((val, i) => {
    const x = padding + (i / (data.length - 1)) * chartWidth;
    const y = padding + chartHeight - (val / maxVal) * chartHeight;
    return { x, y, val };
  });

  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  return (
    <div className="progress-chart">
      <svg viewBox={`0 0 ${width} ${height}`} className="progress-chart-svg">
        {/* Grid lines */}
        {[0, 25, 50, 75, 100].map(val => {
          const y = padding + chartHeight - (val / 100) * chartHeight;
          return (
            <g key={val}>
              <line
                x1={padding}
                y1={y}
                x2={width - padding}
                y2={y}
                stroke="var(--line)"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <text
                x={padding - 8}
                y={y + 4}
                textAnchor="end"
                className="progress-chart-label"
              >
                {val}%
              </text>
            </g>
          );
        })}

        {/* Line */}
        <path
          d={pathD}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Points */}
        {points.map((p, i) => (
          <g key={i}>
            <circle
              cx={p.x}
              cy={p.y}
              r="6"
              fill="var(--accent)"
              stroke="white"
              strokeWidth="2"
            />
            <text
              x={p.x}
              y={height - 10}
              textAnchor="middle"
              className="progress-chart-label"
            >
              {days[i]}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

/**
 * Weekly Heatmap Chart
 */
function WeeklyHeatmapChart({ data }: { data: Record<string, number> }) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const maxVal = Math.max(...Object.values(data), 1);

  return (
    <div className="progress-heatmap">
      {days.map(day => {
        const count = data[day] || 0;
        const intensity = count / maxVal;
        const opacity = 0.2 + intensity * 0.8;
        
        return (
          <div key={day} className="progress-heatmap-day">
            <div
              className="progress-heatmap-cell"
              style={{ 
                backgroundColor: `rgba(16, 185, 129, ${opacity})`,
              }}
            >
              <span className="progress-heatmap-count">{count}</span>
            </div>
            <span className="progress-heatmap-label">{day}</span>
          </div>
        );
      })}
    </div>
  );
}
