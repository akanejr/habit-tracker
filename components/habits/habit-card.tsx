"use client";

import { type ReactNode } from "react";
import Image from "next/image";
import { getHabitImagePath } from "@/lib/habits/images";
import { getHabitIcon } from "@/lib/habits/icons";
import type { Habit, SessionRow } from "@/lib/sessions/client";

type HabitCardProps = {
  habit: Habit;
  doneToday: boolean;
  sessionsToday: number;
  streakDays: number | null;
  focusTimeTodayMs: number;
  onToggleDone: () => void;
  onStartTimer: () => void;
  onQuickLog: () => void;
  enabled: boolean;
  hasActiveTimer: boolean;
  timerElement: ReactNode;
  weekStrip: ReactNode;
};

/** Short duration for compact display: M:SS or H:MM */
function shortMs(ms: number): string {
  const totalMin = Math.floor(ms / 60000);
  if (totalMin < 60) return `0:${String(totalMin).padStart(2, "0")}`;
  const h = Math.floor(totalMin / 60), m = totalMin % 60;
  return `${h}:${String(m).padStart(2, "0")}`;
}

export function HabitCard({
  habit,
  doneToday,
  sessionsToday,
  streakDays,
  focusTimeTodayMs,
  onToggleDone,
  onStartTimer,
  onQuickLog,
  enabled,
  hasActiveTimer,
  timerElement,
  weekStrip,
}: HabitCardProps) {
  const imagePath = getHabitImagePath(habit);
  const Icon = getHabitIcon(habit.name);

  return (
    <div className={`bl-habit-card${doneToday ? " done" : ""}${hasActiveTimer ? " has-timer" : ""}`}>
      {/* Background image layer */}
      <div className="bl-habit-card-bg">
        <Image
          src={imagePath}
          alt=""
          fill
          className="bl-habit-card-img"
          sizes="(max-width: 520px) 100vw, 520px"
          priority
        />
      </div>

      {/* Gradient scrim for text readability */}
      <div className="bl-habit-card-scrim" />

      {/* Completed overlay */}
      {doneToday && <div className="bl-habit-card-done-overlay" aria-hidden="true" />}

      {/* Top-right completion control */}
      <button
        className={`bl-habit-card-check${doneToday ? " checked" : ""}`}
        aria-label={doneToday ? `${habit.name} completed today` : `Mark ${habit.name} as done`}
        disabled={!enabled || doneToday}
        onClick={onToggleDone}
        type="button"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </button>

      {/* Content layer */}
      <div className="bl-habit-card-content">
        {/* Habit icon + name */}
        <div className="bl-habit-card-header">
          <div className="bl-habit-card-icon">
            <Icon width={22} height={22} aria-hidden="true" />
          </div>
          <h2 className="bl-habit-card-title">{habit.name}</h2>
        </div>

        {/* Status line */}
        <p className="bl-habit-card-status">
          {doneToday
            ? "Done for today ✓"
            : "Tap ✓ when done"
          }
        </p>

        {/* Stats row */}
        <div className="bl-habit-card-stats">
          {streakDays !== null && streakDays > 0 && (
            <span className="bl-habit-card-stat">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z"/>
              </svg>
              {streakDays} day streak
            </span>
          )}
          <span className="bl-habit-card-stat">
            {sessionsToday} {sessionsToday === 1 ? "session" : "sessions"}
          </span>
          {focusTimeTodayMs > 0 && (
            <span className="bl-habit-card-stat">
              {shortMs(focusTimeTodayMs)}
            </span>
          )}
        </div>

        {/* Timer (shown when active for this habit) */}
        {hasActiveTimer && timerElement && (
          <div className="bl-habit-card-timer">
            {timerElement}
          </div>
        )}

        {/* Action buttons */}
        <div className="bl-habit-card-actions">
          <button
            className="bl-habit-card-btn bl-habit-card-btn-primary"
            disabled={!enabled || hasActiveTimer}
            onClick={onStartTimer}
            type="button"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            Start timer
          </button>
          <button
            className="bl-habit-card-btn"
            disabled={!enabled}
            onClick={onQuickLog}
            type="button"
          >
            Quick log
          </button>
        </div>
      </div>

      {/* Week strip (outside the image area) */}
      <div className="bl-habit-card-weekstrip">
        {weekStrip}
      </div>
    </div>
  );
}
