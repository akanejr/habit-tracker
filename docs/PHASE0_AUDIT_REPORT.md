# BLOOM UI/UX REDESIGN — PHASE 0 AUDIT REPORT

**Branch:** `bloom/ui-today-progress-redesign` (from `main` at `6d1cadd`)  
**Date:** 2026-11-17  
**Status:** ✅ No conflicts found — proceeding to Phase 1

---

## 1. Habit Completion Behaviour

### How completion is recorded

| Mode | Function | File |
|------|----------|------|
| **Production** | `executeCommand()` calls Supabase RPCs: `bloom_complete_session`, `bloom_quick_log` | `lib/sessions/client.ts:17-49` |
| **Demo** | `executeDemo()` writes to `localStorage` | `lib/sessions/phase1-mock.ts:23-65` |

### What qualifies a habit as "completed" for a day

`dailyHabitProgress()` in `lib/sessions/core.ts:96-101`:

```typescript
const completed = new Set(
  sessions.filter(s => s.status === "completed" && s.completed_on === day && visible.has(s.habit_id))
    .map(s => s.habit_id)
);
```

- A habit is "completed" if it has **at least one session** with `status === "completed"` and `completed_on === day`
- Counts **distinct habit IDs**, not sessions — 3 sessions for one habit on the same day = 1 completed habit
- Only active habits (`is_active === true`) are counted in the total

### Multiple completions on the same day

- Multiple sessions per habit per day are allowed and stored separately
- For the daily progress bar, the habit counts once
- On habit cards, the exact session count is shown: `{count} sessions today`

### Lagos timezone

- `lagosDate()` in `lib/habits/dates.ts:3-9` converts any `Date` to a Lagos calendar date using `Intl.DateTimeFormat` with `timeZone: "Africa/Lagos"`
- All `completed_on` values are ISO date strings (`YYYY-MM-DD`) in Lagos time
- The workspace ticks every second via `setInterval(() => setNow(Date.now()), 1000)` and derives `today = lagosDate(new Date(now))`

### Completion state is derived, not stored separately

There is no "completed" flag on habits. Completion is always derived from `habit_sessions` records.

---

## 2. Streak Calculation

### No streak calculation exists

Full codebase search (`grep -rn "streak"`) returned **zero results**. No streak logic exists in any file.

### Client-side calculation is feasible

The workspace loads ALL sessions for the user via `loadWorkspace()` (with pagination). Each session has `status`, `completed_on`, `habit_id`, and the habit has `frequency`.

### Approach for Phase 1

- **Daily habits:** Count consecutive Lagos dates (walking backwards from today) where the habit has at least one `status === "completed"` session
- **Weekly habits:** Count consecutive Lagos weeks where the habit met its `target_per_week`
- **Custom/undefined frequency:** Hide the streak — insufficient data for reliable calculation
- **Zero completed sessions:** Show no streak (not "0 days")
- Calculation is purely client-side from `data.sessions` and `data.habits` — no backend changes

---

## 3. Data Layer and Protected Functionality

### Simulation/Demo data

| Storage | Key | Purpose |
|---------|-----|---------|
| `localStorage` | `bloom.phase1.mock.v1` | Full workspace simulation (habits, sessions, segments, versions, goals, receipts) |
| `localStorage` | `bloom.phase1.profile` | Demo display name |
| `localStorage` | `bloom.local.theme` | Theme preference |
| `sessionStorage` | `bloom.local.pending.{userId}` | Idempotent retry persistence |

Demo mode activates when `BLOOM_PHASE1_DEMO=1` AND `VERCEL_ENV !== "production"` AND `NEXT_PUBLIC_SUPABASE_URL` hostname is localhost (`lib/phase1-mode.ts`).

### Real data (Supabase)

`loadWorkspace()` in `lib/sessions/client.ts` fetches from 5 tables:
- `habits` — user's habits
- `habit_sessions` — timed/quick/legacy sessions
- `habit_versions` — habit change history
- `habit_session_goal_versions` — weekly goal history
- `habit_session_segments` — timer segments (only for active timers)

`executeCommand()` calls 10 RPCs:
- `bloom_create_habit`, `bloom_update_habit`, `bloom_archive_habit`
- `bloom_start_session`, `bloom_pause_session`, `bloom_resume_session`, `bloom_complete_session`, `bloom_cancel_session`
- `bloom_quick_log`
- `bloom_set_weekly_goal`

### Protected functionality (must not change)

- ❌ Database tables and schemas (24 migrations)
- ❌ RPC functions (all 10 listed above)
- ❌ RLS policies
- ❌ Authentication flow (login, signup, logout, password reset, email confirmation)
- ❌ Timer/session operations
- ❌ Goal calculations (`goalForWeek`, `weeklySummary`)
- ❌ Idempotent retry logic
- ❌ Theme persistence mechanism
- ❌ Application routes

---

## 4. Progress and Week Strip Behaviour

### Progress screen calculations

`weeklySummary()` in `lib/sessions/core.ts:64-93` calculates **per individual habit**:

| Field | Calculation |
|-------|-------------|
| `sessions` | Count of distinct completed sessions in [monday, next monday) |
| `activeDays` | Count of distinct `completed_on` dates |
| `measuredMs` | Sum of `duration_ms` (timed sessions) |
| `estimatedMs` | Sum of `estimated_ms` (quick logs) |
| `unknownDurationSessions` | Sessions with neither duration |
| `achieved` | Whether sessions ≥ goal target |

The Progress page iterates **ALL habits** (including archived) and shows each one's weekly report.

### Daily progress (Today dashboard)

`dailyHabitProgress()` counts distinct active habits with at least one completed session on the current Lagos date vs. total active habits.

### Today view — no existing "week strip"

The current Today view shows:
1. Welcome section with daily progress bar
2. List of active habit cards (each showing today's session count)

There is **no week strip, no hero card, and no per-habit weekly chart** in the current Today view. The "week strip" in the design specification would be a **new UI element**.

### Habit selection for Today

`activeHabits = data.habits.filter(h => h.is_active)` — all active habits, no schedule-based filtering.

**Note:** Legacy `lib/habits/progress.ts` has `todayHabits()` with frequency/schedule filtering, but it is NOT used by the current `SessionsWorkspace`.

### No conflict

No existing week strip or hero card could misattribute data. Any new week strip must correctly reference the habit it belongs to.

---

## 5. Existing Fonts and Dependencies

### On `main` branch (current production)

| Font | Availability |
|------|-------------|
| Fraunces | ❌ Not loaded |
| Inter | ❌ Not loaded |
| Georgia | ✅ Available as system font, used via `--serif: Georgia, "Times New Roman", serif` |
| Arial | ✅ Available as system font, used via `--sans: Arial, Helvetica, sans-serif` |

### Font loading approach

Adding Google Fonts via `<link>` tags in `layout.tsx` does **not** require npm package installation. This is a frontend-only change:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="" />
<link href="https://fonts.googleapis.com/css2?family=Fraunces:...&family=Inter:..." rel="stylesheet" />
```

**No new npm dependencies required.**

---

## 6. Light, Dark, and System Theme Behaviour

### Current implementation

| Aspect | Detail |
|--------|--------|
| State | `"system" \| "light" \| "dark"`, default `"system"` |
| Storage | `localStorage` key `bloom.local.theme` |
| Application | CSS class: `className={`bloom-workspace theme-${theme}`}` |
| Selector | Settings tab `<select>` with System/Light/Dark options |

### CSS variable switching

| Class | Behaviour |
|-------|-----------|
| `.bloom-workspace` | Light theme tokens (default) |
| `.bloom-workspace.theme-dark` | Dark theme tokens |
| `.bloom-workspace.theme-system` + `@media (prefers-color-scheme: dark)` | Follows OS preference |

### Scope

Theme affects ALL workspace screens: Today, Progress, Settings, Details, and the bottom navigation bar.

### Conflict analysis

**No conflict.** The design specification requires:
- New dark botanical tokens as the primary visual direction
- Theme preferences preserved
- Settings screen unchanged
- No forced dark mode

**Resolution:** The new dark botanical tokens become the `.bloom-workspace` default (dark-first design). A properly designed `.bloom-workspace.theme-light` provides light tokens. The `.theme-system` class respects OS preference. The Settings HTML, controls, and logic remain untouched.

---

## Summary

| Area | Finding | Conflict? |
|------|---------|-----------|
| 1. Habit completion | Derived from sessions, Lagos-based, multiple allowed | ✅ None |
| 2. Streak | Does not exist; client-side calculation feasible | ✅ None |
| 3. Data layer | Clear demo/real separation; protected items identified | ✅ None |
| 4. Progress/week strip | Per-habit calculations; no existing strip | ✅ None |
| 5. Fonts | Georgia/Arial fallbacks; Fraunces/Inter via Google Fonts links | ✅ None |
| 6. Themes | System/light/dark with CSS variables; preserved | ✅ None |

**Conclusion:** No material conflicts. Implementation can safely proceed to Phase 1.
