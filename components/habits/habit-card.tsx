"use client";

import { type ReactNode } from "react";
import { getHabitPhotoUrl } from "@/lib/habits/images";
import { getHabitColor } from "@/lib/habits/icons";
import type { Habit } from "@/lib/sessions/client";

type HabitCardProps = {
  habit: Habit;
  doneToday: boolean;
  sessionsToday: number;
  streakDays: number | null;
  focusTimeTodayMs: number;
  onToggleDone: () => void;
  onStartTimer: () => void;
  onOpenDetails: () => void;
  enabled: boolean;
  hasActiveTimer: boolean;
  timerElement: ReactNode;
};

/** Format ms as H:MM or M:SS for compact display. */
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
  onOpenDetails,
  enabled,
  hasActiveTimer,
  timerElement,
}: HabitCardProps) {
  const photoUrl = getHabitPhotoUrl(habit);
  const habitColor = getHabitColor(habit);

  // Build meta line
  const metaParts: string[] = [];
  if (doneToday) {
    metaParts.push("Done today");
  } else {
    if (streakDays !== null && streakDays > 0) metaParts.push(`${streakDays}d streak`);
    if (focusTimeTodayMs > 0) metaParts.push(shortMs(focusTimeTodayMs));
    if (sessionsToday > 0) metaParts.push(`${sessionsToday} ${sessionsToday === 1 ? "session" : "sessions"}`);
  }
  const metaText = metaParts.length > 0 ? metaParts.join(" · ") : "";

  return (
    <div
      className={`bloom-v2-card${doneToday ? " is-done" : ""}`}
      role="button"
      tabIndex={0}
      onClick={onOpenDetails}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpenDetails(); } }}
      aria-label={`View details for ${habit.name}`}
    >
      {/* Background image or fallback gradient */}
      <div
        className="bloom-v2-card-bg"
        style={!photoUrl ? { background: `linear-gradient(135deg, ${habitColor}88, ${habitColor}44)` } : undefined}
      >
        {photoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt="" className="bloom-v2-card-img" />
        )}
      </div>

      {/* Scrim gradient — always present */}
      <div className="bloom-v2-card-scrim" />

      {/* Start timer pill — top left */}
      {!hasActiveTimer && (
        <button
          className="bloom-v2-card-pill"
          onClick={(e) => { e.stopPropagation(); onStartTimer(); }}
          disabled={!enabled}
          type="button"
          aria-label={`Start timer for ${habit.name}`}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <polygon points="5 3 19 12 5 21 5 3" />
          </svg>
          Start
        </button>
      )}

      {/* Active timer indicator — top left (when timer running for this habit) */}
      {hasActiveTimer && (
        <div className="bloom-v2-card-pill bloom-v2-card-pill-active" onClick={(e) => e.stopPropagation()}>
          <span className="bloom-v2-card-pill-dot" />
          Timer running
        </div>
      )}

      {/* Title — bottom left */}
      <div className="bloom-v2-card-info">
        <h3 className="bloom-v2-card-title">{habit.name}</h3>
        {metaText && <p className="bloom-v2-card-meta">{metaText}</p>}
      </div>

      {/* Completion button — bottom right, 56px circle */}
      <button
        className={`bloom-v2-card-check${doneToday ? " done" : ""}`}
        onClick={(e) => { e.stopPropagation(); onToggleDone(); }}
        disabled={!enabled}
        type="button"
        aria-label={doneToday ? `${habit.name} done — tap to undo` : `Mark ${habit.name} as done`}
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </button>

      {/* Timer element (rendered off-screen or in takeover when active) */}
      {hasActiveTimer && timerElement && (
        <div className="bloom-v2-card-timer-slot" onClick={(e) => e.stopPropagation()}>
          {timerElement}
        </div>
      )}
    </div>
  );
}
