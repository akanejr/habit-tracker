"use client";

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
  timerElapsedMs: number;
  timerRunning: boolean;
  onTimerToggle: () => void;
  onTimerComplete: () => void;
};

/** Format ms as H:MM or M:SS for compact display. */
function shortMs(ms: number): string {
  const totalMin = Math.floor(ms / 60000);
  if (totalMin < 60) return `0:${String(totalMin).padStart(2, "0")}`;
  const h = Math.floor(totalMin / 60), m = totalMin % 60;
  return `${h}:${String(m).padStart(2, "0")}`;
}

/** Format ms as H:MM:SS for timer display. */
function timerFmt(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 3600)}:${String(Math.floor(seconds / 60) % 60).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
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
  timerElapsedMs,
  timerRunning,
  onTimerToggle,
  onTimerComplete,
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
      {/* Background: image with ambient animation */}
      <div
        className="bloom-v2-card-bg"
        style={!photoUrl ? { background: `linear-gradient(135deg, ${habitColor}88, ${habitColor}44)` } : undefined}
      >
        {photoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt="" className="bloom-v2-card-img" />
        )}
        <div className="bloom-v2-card-ambient" aria-hidden="true" />
      </div>

      {/* Scrim gradient */}
      <div className="bloom-v2-card-scrim" />

      {/* TOP-RIGHT: Glassmorphism completion checkbox */}
      <button
        className={`bloom-v2-card-check${doneToday ? " done" : ""}`}
        onClick={(e) => { e.stopPropagation(); onToggleDone(); }}
        disabled={!enabled}
        type="button"
        aria-label={doneToday ? `${habit.name} done — tap to undo` : `Mark ${habit.name} as done`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </button>

      {/* BOTTOM-CENTER: Main control area */}
      <div className="bloom-v2-card-controls" onClick={(e) => e.stopPropagation()}>
        {!hasActiveTimer ? (
          /* Idle state: glassmorphism play button */
          <button
            className="bloom-v2-card-play"
            onClick={onStartTimer}
            disabled={!enabled}
            type="button"
            aria-label={`Start timer for ${habit.name}`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M6 3.5a1 1 0 0 1 1.5-.87l12 8.5a1 1 0 0 1 0 1.74l-12 8.5A1 1 0 0 1 6 20.5V3.5z" />
            </svg>
            <span className="bloom-v2-card-play-label">Start</span>
          </button>
        ) : (
          /* Active state: timer display with pause/complete controls */
          <div className="bloom-v2-card-timer-group">
            {/* Timer display */}
            <div className="bloom-v2-card-timer-display">
              <span className={`bloom-v2-card-timer-dot${timerRunning ? "" : " paused"}`} aria-hidden="true" />
              <span className="bloom-v2-card-timer-clock" role="timer" aria-label={`Elapsed ${timerFmt(timerElapsedMs)}`}>
                {timerFmt(timerElapsedMs)}
              </span>
            </div>
            {/* Timer controls */}
            <div className="bloom-v2-card-timer-actions">
              <button
                className="bloom-v2-card-ctrl-btn"
                onClick={onTimerToggle}
                disabled={!enabled}
                type="button"
                aria-label={timerRunning ? "Pause timer" : "Resume timer"}
              >
                {timerRunning ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <rect x="5" y="3" width="5" height="18" rx="1.5" />
                    <rect x="14" y="3" width="5" height="18" rx="1.5" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M6 3.5a1 1 0 0 1 1.5-.87l12 8.5a1 1 0 0 1 0 1.74l-12 8.5A1 1 0 0 1 6 20.5V3.5z" />
                  </svg>
                )}
              </button>
              <button
                className="bloom-v2-card-ctrl-btn bloom-v2-card-ctrl-complete"
                onClick={onTimerComplete}
                disabled={!enabled}
                type="button"
                aria-label="Complete session"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12l5 5L20 7" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM-LEFT: Title + meta */}
      <div className="bloom-v2-card-info">
        <h3 className="bloom-v2-card-title">{habit.name}</h3>
        {metaText && <p className="bloom-v2-card-meta">{metaText}</p>}
      </div>

    </div>
  );
}
