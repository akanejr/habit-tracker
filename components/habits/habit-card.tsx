"use client";

import { type ReactNode } from "react";
import Image from "next/image";
import { getHabitPhotoUrl } from "@/lib/habits/images";
import type { Habit } from "@/lib/sessions/client";

type HabitCardProps = {
  habit: Habit;
  doneToday: boolean;
  sessionsToday: number;
  streakDays: number | null;
  onMarkComplete: () => void;
  onStartTimer: () => void;
  onQuickLog: () => void;
  enabled: boolean;
  hasActiveTimer: boolean;
  timerElement: ReactNode;
};

export function HabitCard({
  habit,
  doneToday,
  sessionsToday,
  streakDays,
  onMarkComplete,
  onStartTimer,
  onQuickLog,
  enabled,
  hasActiveTimer,
  timerElement,
}: HabitCardProps) {
  const photoUrl = getHabitPhotoUrl(habit);

  return (
    <article className={`bloom-habit-card${doneToday ? " is-completed" : ""}`}>
      {/* A. Header: Habit name + status badge */}
      <div className="bloom-habit-card-header">
        <h3 className="bloom-habit-card-name">{habit.name}</h3>
        {doneToday && (
          <span className="bloom-habit-card-badge">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            Done
          </span>
        )}
        {streakDays !== null && streakDays > 0 && !doneToday && (
          <span className="bloom-habit-card-badge streak">
            {streakDays}d streak
          </span>
        )}
      </div>

      {/* B. Large photograph */}
      <div className="bloom-habit-card-photo">
        <Image
          src={photoUrl}
          alt={`${habit.name} activity`}
          fill
          className="bloom-habit-card-img"
          sizes="(max-width: 520px) calc(100vw - 48px), 480px"
        />
      </div>

      {/* Active timer display (when running for this habit) */}
      {hasActiveTimer && timerElement && (
        <div className="bloom-habit-card-active-timer">
          {timerElement}
        </div>
      )}

      {/* C. Timer section */}
      {!hasActiveTimer && (
        <div className="bloom-habit-card-timer-section">
          <div className="bloom-habit-card-timer-text">
            <h4 className="bloom-habit-card-section-title">Start Timer</h4>
            <p className="bloom-habit-card-section-desc">Track your session duration for {habit.name.toLowerCase()}.</p>
          </div>
          <button
            className="bloom-habit-card-btn bloom-habit-card-btn-outline"
            disabled={!enabled}
            onClick={onStartTimer}
            type="button"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            Start
          </button>
        </div>
      )}

      {/* D. Divider */}
      <div className="bloom-habit-card-divider" />

      {/* E. Manual completion section */}
      <div className="bloom-habit-card-complete-section">
        <div className="bloom-habit-card-complete-text">
          <h4 className="bloom-habit-card-section-title">Mark as Complete</h4>
          <p className="bloom-habit-card-section-desc">
            {doneToday
              ? `Completed ${sessionsToday} ${sessionsToday === 1 ? "session" : "sessions"} today.`
              : "Already done? Log your completion."}
          </p>
        </div>
        <button
          className={`bloom-habit-card-btn bloom-habit-card-btn-done${doneToday ? " completed" : ""}`}
          disabled={!enabled || doneToday}
          onClick={onMarkComplete}
          type="button"
          aria-label={doneToday ? `${habit.name} completed today` : `Mark ${habit.name} as complete`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          {doneToday ? "Done" : "Done"}
        </button>
      </div>
    </article>
  );
}
