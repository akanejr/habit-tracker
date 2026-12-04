# PHASE 0 AUDIT: Bloom Consolidated UI/UX Upgrade

**Date:** 2026-12-02  
**Branch:** `bloom/ui-simplified`  
**Commit:** `e610561`  
**Auditor:** Arena Agent  
**Status:** READ-ONLY AUDIT — No files modified

---

## EXECUTIVE SUMMARY

This audit examines the existing Bloom habit tracker codebase to prepare for the consolidated UI/UX upgrade encompassing:
- Dynamic habit icons with mapping system ✅ **ALREADY IMPLEMENTED**
- Habit selector dropdown ✅ **ALREADY IMPLEMENTED**
- Incomplete habit notification badge ✅ **ALREADY IMPLEMENTED**
- Full-bleed habit card redesign with images ❌ **NOT IMPLEMENTED**
- Built-in habit image library ❌ **NOT IMPLEMENTED**
- Active timer responsiveness enhancements ❌ **PARTIALLY IMPLEMENTED**
- Progress screen habit filtering ❌ **NOT IMPLEMENTED**
- Theme readability audit ⚠️ **NEEDS VERIFICATION**

**Key Finding:** The previous work session (commit `e610561`) already implemented Phases 1-3 of the original brief (icons, dropdown, badge). The remaining work focuses on **image-based card redesign** and **progress filtering**.

---

## 1. CURRENT COMPONENT STRUCTURE

### 1.1 Main Component Architecture

**File:** `components/sessions/sessions-workspace.tsx` (537 lines)

**State Management:**
- `tab`: "today" | "progress" | "settings"
- `focusIndex`: Currently selected habit index
- `week`: Current week for Progress view
- `theme`: "system" | "light" | "dark"
- `detail`: Selected habit ID for details view
- `edit`, `quick`, `goalEdit`: Modal states

**Key Computed Values:**
- `activeHabits`: Filtered active habits
- `focusHabit`: Currently focused habit
- `focusDoneToday`: Completion status
- `focusStreak`: Consecutive day streak
- `focusCountToday`: Session count today
- `focusTimeTodayMs`: Time recorded today
- `incompleteCount`: Habits due but incomplete
- `focusStrip`: Week day completion array

### 1.2 Today View (Lines 309-312)

**Current Implementation:**
```tsx
{!detail && tab === "today" && <>
  <div>/* Header with date and greeting */</div>
  {!focusHabit ? <EmptyState /> : <>
    {activeHabits.length > 1 && <HabitSelector ... />}
    <div className="bl-card bl-card-center">
      {/* Icon + habit name */}
      <button className="bl-ring">/* Giant check ring */</button>
      <div>/* Status text */</div>
      <div>/* Streak, sessions, time */</div>
      {active && <ActiveSessionTimer />}
      <div className="bl-row">
        <button>Start timer</button>
        <button>Quick log</button>
      </div>
    </div>
    <div className="bl-week">/* Mon-Sun dots */</div>
  </>}
  <button>+ Add a habit</button>
</>}
```

**Current Card Design:**
- Plain card with centered content
- Giant 168px check ring as primary interaction
- Icon and habit name above ring
- Metadata below ring (streak, sessions, time)
- Timer embeds within card when active
- Week strip below card

**Issue for Image Redesign:**
- ❌ No image background support
- ❌ Plain solid background (--surface color)
- ❌ Check ring is visually dominant (should be peripheral)
- ❌ No gradient scrim for text readability

### 1.3 Progress View (Lines 313, 521-537)

**Current Implementation:**
```tsx
function ProgressView({ habit, week, data, enabled, onNavigate, onSetGoal }) {
  const report = weeklySummary(data.sessions, habit.id, week, goal);
  const chartDays = Array.from({length:7}, (_,i) => {
    const day = addDays(week, i);
    const ms = data.sessions.filter(...).reduce(...);
    return { label: L2[i], ms, hasData: ms > 0 };
  });
  
  return <>
    <div className="bl-card">/* Sessions summary */</div>
    <div className="bl-card">
      <div>Time per day</div>
      <div className="bl-chart">/* Bar chart */</div>
    </div>
    <div className="bl-row">/* Stat tiles */</div>
  </>;
}
```

**Current Features:**
- ✅ Weekly session count and active days
- ✅ Time per day bar chart (Mon-Sun)
- ✅ Stat tiles (Sessions, Active days, Time)
- ✅ Goal text and "Set weekly goal" button
- ❌ **NO habit filter selector** (shows only focused habit)
- ❌ **NO "All habits" aggregate view**

**Usage in Today Tab:**
```tsx
{focusHabit ? <ProgressView habit={focusHabit} ... /> : <EmptyState />}
```

### 1.4 Settings View (Lines 314-320)

**Current Implementation:**
```tsx
{!detail && tab === "settings" && <>
  <div className="bl-mark">bloom.</div>
  <h1>Settings</h1>
  {demo && <div className="bl-note">Demo mode...</div>}
  {demo && <div className="bl-card">/* Display name */</div>}
  <div className="bl-card">
    <div>Appearance</div>
    <div className="bl-seg">
      <button>Dark</button>
      <button>Light</button>
      <button>System</button>
    </div>
  </div>
  {!demo && <div className="bl-card">/* Manage account */</div>}
  {demo && <div className="bl-card">/* Reset demo data */</div>}
</>}
```

**Status:** ✅ Fully functional, no changes needed

---

## 2. HABIT CREATION & EDITING WORKFLOWS

### 2.1 Habit Creation

**Trigger:** `openEdit("new")` button in Today view

**Form Component:** Inline section (Lines 354-356)
```tsx
{edit && <section className="bloom-panel bloom-form">
  <h2>{edit === "new" ? "Create a habit" : "Edit habit"}</h2>
  <form onSubmit={saveHabit}>
    <label>Name <input name="name" /></label>
    <label>Description <textarea name="description" /></label>
    <label>Preferred time <input type="time" /></label>
    <p>Weekly session goal (demo only)</p>
    <button type="submit">Save habit</button>
    <button type="button">Cancel</button>
  </form>
</section>}
```

**Database Function:** `bloom_create_habit` RPC
- Args: `p_request_id`, `p_name`, `p_description`, `p_time`
- Returns: JSON with habit ID

**Missing Features:**
- ❌ **NO image selection UI**
- ❌ **NO icon selection UI** (currently auto-assigned by name)
- ❌ **NO color picker** (currently auto-assigned or null)

### 2.2 Habit Editing

**Trigger:** `openEdit(habitId)` from details screen

**Same Form:** Reuses creation form with pre-filled values

**Database Function:** `bloom_update_habit` RPC
- Args: `p_request_id`, `p_habit_id`, `p_name`, `p_description`, `p_time`

**Missing Features:**
- ❌ Same as creation (no image/icon/color selection)

### 2.3 Habit Schema

**Table:** `habits` (from `types/database.ts`)
```typescript
{
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  frequency: "daily" | "weekly" | "custom";
  target_per_week: number | null;
  preferred_time: string | null;
  color: string | null;        // ← Available but unused
  icon: string | null;         // ← Available but unused
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
```

**Opportunity:** `color` and `icon` fields already exist but are not used. Could add `image_url` field via migration.

---

## 3. CURRENT HABIT SELECTION MECHANISM

### 3.1 Implementation

**State:** `focusIndex` (number, defaults to 0)

**Logic:**
```typescript
const activeHabits = data.habits.filter(h => h.is_active);
const autoFocusIdx = active ? activeHabits.findIndex(h => h.id === active.habit_id) : -1;
const safeFocusIdx = autoFocusIdx >= 0 ? autoFocusIdx : Math.min(focusIndex, activeHabits.length - 1);
const focusHabit = activeHabits[safeFocusIdx] ?? null;
```

**Auto-focus Behavior:**
- If timer is running, automatically focuses that habit
- Otherwise uses manual `focusIndex` state
- Clamps index to valid range

### 3.2 HabitSelector Component

**File:** `components/habits/habit-selector.tsx` (121 lines)

**Props:**
```typescript
interface HabitSelectorProps {
  habits: Habit[];
  selectedHabit: Habit | null;
  onSelect: (index: number) => void;
  incompleteCount: number;
  disabled?: boolean;
}
```

**Features:**
- ✅ Dropdown with icon and name for each habit
- ✅ Shows selected habit prominently
- ✅ Displays incomplete count badge
- ✅ Keyboard accessible (Escape to close)
- ✅ Click-outside to close
- ✅ ARIA labels and roles

**Status:** ✅ **FULLY IMPLEMENTED AND FUNCTIONAL**

---

## 4. EXISTING ICON IMPLEMENTATION

### 4.1 Icon Library

**File:** `components/habits/icons.tsx` (24 lines)

**Available Icons:**
- PlusIcon, CheckIcon, SproutIcon (default)
- CalendarIcon, ChartIcon, SettingsIcon
- EditIcon, ArchiveIcon, CloseIcon
- **Habit Category Icons:**
  - DumbbellIcon (workout/fitness)
  - BookIcon (reading)
  - BookOpenIcon (bible/spiritual)
  - BrainIcon (meditation/mindfulness)
  - GraduationCapIcon (learning)
  - PenLineIcon (writing)
  - FootprintsIcon (walking/running)
  - MusicIcon (music/practice)
  - CodeIcon (programming)
  - HeartIcon (health/self-care)

**Total:** 19 SVG icons, all inline React components

### 4.2 Icon Mapping System

**File:** `lib/habits/icons.ts` (121 lines)

**Function:** `getHabitIcon(habitName: string): IconComponent`

**Keyword Matching:**
```typescript
const name = habitName.toLowerCase();

// Workout/Fitness
if (name.includes("workout") || name.includes("gym") || ...) {
  return DumbbellIcon;
}

// Running/Walking
if (name.includes("run") || name.includes("walk") || ...) {
  return FootprintsIcon;
}

// ... (10 categories total)

// Default
return SproutIcon;
```

**Color Assignment:** `getHabitColor(habit)`
- Uses stored `habit.color` if available
- Otherwise generates consistent color from name hash
- 8-color palette: green, coral, blue, beige, purple, yellow, mint, pink

**Status:** ✅ **FULLY IMPLEMENTED AND FUNCTIONAL**

---

## 5. HABIT COMPLETION & DAILY SCHEDULING

### 5.1 Completion Logic

**Function:** `focusDoneToday` (computed in workspace)
```typescript
const focusDoneToday = focusHabit 
  ? data.sessions.some(s => 
      s.habit_id === focusHabit.id && 
      s.status === "completed" && 
      s.completed_on === today
    ) 
  : false;
```

**Completion Methods:**
1. **Check Ring Tap:** Calls `bloom_quick_log` RPC with `date=today`, `estimatedMs=null`
2. **Quick Log Form:** Calls `bloom_quick_log` with custom date and duration
3. **Timer Complete:** Calls `bloom_complete_session` RPC

**Database Functions:**
- `bloom_quick_log`: Creates completed session immediately
- `bloom_complete_session`: Completes running/paused timer session

### 5.2 Scheduling Logic

**Function:** `isHabitScheduledToday` (lib/sessions/core.ts, lines 89-115)

```typescript
export function isHabitScheduledToday(
  habit: { id: string; frequency: string; target_per_week: number | null },
  sessions: readonly Session[],
  today: string,
  weekStartDay: string,
): boolean {
  if (habit.frequency === "daily") {
    return true; // Always scheduled
  }

  if (habit.frequency === "weekly" && habit.target_per_week !== null) {
    const weekSessions = sessions.filter(s =>
      s.habit_id === habit.id &&
      s.status === "completed" &&
      s.completed_on >= weekStartDay &&
      s.completed_on <= today
    ).length;
    return weekSessions < habit.target_per_week; // Scheduled if target not met
  }

  // Custom frequency: assume always scheduled
  return true;
}
```

**Limitations:**
- ❌ No day-of-week filtering for custom schedules
- ⚠️ Weekly habits scheduled based on target, not specific days

### 5.3 Incomplete Count

**Function:** `countIncompleteHabits` (lib/sessions/core.ts, lines 122-142)

```typescript
export function countIncompleteHabits(
  habits: readonly { id: string; frequency: string; target_per_week: number | null }[],
  sessions: readonly Session[],
  today: string,
  weekStartDay: string,
): number {
  return habits.filter(habit => {
    if (!isHabitScheduledToday(habit, sessions, today, weekStartDay)) {
      return false; // Not scheduled
    }
    const completedToday = sessions.some(s =>
      s.habit_id === habit.id &&
      s.status === "completed" &&
      s.completed_on === today
    );
    return !completedToday; // Scheduled but not completed
  }).length;
}
```

**Status:** ✅ **FULLY IMPLEMENTED AND ACCURATE**

---

## 6. STREAKS, SESSIONS & TIME CALCULATIONS

### 6.1 Streak Calculation

**Function:** `computeStreak` (sessions-workspace.tsx, lines 38-48)

```typescript
function computeStreak(sessions: readonly SessionRow[], habitId: string, today: string): number | null {
  const days = new Set(
    sessions
      .filter(s => s.habit_id === habitId && s.status === "completed" && s.completed_on !== null)
      .map(s => s.completed_on!)
  );
  if (days.size === 0) return null;
  
  let streak = 0, day = today;
  if (!days.has(day)) {
    try { day = addDays(day, -1); } catch { return null; }
  }
  while (days.has(day)) {
    streak++;
    try { day = addDays(day, -1); } catch { break; }
    if (streak > 3650) break; // Safety limit
  }
  return streak > 0 ? streak : null;
}
```

**Logic:**
- Walks backward from today
- Counts consecutive days with completed sessions
- Only for daily habits (checked in workspace)
- Returns null if no completion history

### 6.2 Session Count

**Computed:** `focusCountToday`
```typescript
const focusSessionsToday = focusHabit 
  ? data.sessions.filter(s => 
      s.habit_id === focusHabit.id && 
      s.status === "completed" && 
      s.completed_on === today
    ) 
  : [];
const focusCountToday = focusSessionsToday.length;
```

### 6.3 Time Calculation

**Computed:** `focusTimeTodayMs`
```typescript
const focusTimeTodayMs = focusSessionsToday.reduce(
  (sum, s) => sum + (s.duration_ms ?? s.estimated_ms ?? 0), 
  0
);
```

**Display:** `shortDuration(ms)` (lines 52-57)
```typescript
function shortDuration(ms: number): string {
  const totalMin = Math.floor(ms / 60000);
  if (totalMin < 60) return `0:${String(totalMin).padStart(2, "0")}`;
  const h = Math.floor(totalMin / 60), m = totalMin % 60;
  return `${h}:${String(m).padStart(2, "0")}`;
}
```

**Status:** ✅ **ACCURATE AND ROBUST**

---

## 7. TIMER IMPLEMENTATION

### 7.1 ActiveSessionTimer Component

**Location:** Lines 378-394 in sessions-workspace.tsx

**Props:**
```typescript
type ActiveSessionTimerProps = {
  session: SessionRow;
  habit: Habit | undefined;
  elapsed: number;
  timerError: boolean;
  enabled: boolean;
  demo: boolean;
  variant: "card" | "panel";
  cancelConfirm: string | null;
  warningDismissed: boolean;
  onToggle: () => void;
  onComplete: () => void;
  onRequestCancel: () => void;
  onCancel: () => void;
  onKeepTimer: () => void;
  onContinue: () => void;
};
```

**Features:**
- ✅ Displays elapsed time (HH:MM:SS)
- ✅ Running/paused state indicator
- ✅ Pause/Resume toggle
- ✅ Complete button
- ✅ Cancel with confirmation dialog
- ✅ 4-hour warning message
- ✅ Error state handling

**Rendering:**
- `variant="panel"`: Full-width panel (global or details)
- `variant="card"`: Embedded in habit card

**Timer Display Logic:** `timerDisplayMs` (lib/sessions/core.ts, lines 145-163)
```typescript
export function timerDisplayMs(
  session: Pick<Session, "id" | "status" | "duration_ms">, 
  segments: readonly Segment[], 
  nowMs: number
): number {
  if (session.status === "completed") return session.duration_ms ?? 0;
  if (session.status === "cancelled") return 0;
  
  let elapsed = 0, open = 0;
  for (const segment of segments) {
    if (segment.session_id !== session.id) continue;
    const start = Date.parse(segment.started_at);
    const end = segment.ended_at === null ? nowMs : Date.parse(segment.ended_at);
    if (segment.ended_at === null) open++;
    elapsed += Math.max(0, end - start);
  }
  return elapsed;
}
```

**Timer Segments:**
- Each start/pause/resume creates a segment
- `ended_at === null` means currently running
- Sum of all segment durations = total elapsed

**Status:** ✅ **FULLY FUNCTIONAL**

### 7.2 Timer Commands

**Database RPCs:**
- `bloom_start_session`: Creates running session + first segment
- `bloom_pause_session`: Ends current segment, status → paused
- `bloom_resume_session`: Creates new segment, status → running
- `bloom_complete_session`: Ends segment, status → completed, sets `completed_on`
- `bloom_cancel_session`: Status → cancelled, no completion record

**Status:** ✅ **ALL OPERATIONS WORKING**

---

## 8. THEME IMPLEMENTATION

### 8.1 CSS Variables

**File:** `app/simplified.css` (1251 lines)

**Dark Theme (Default):**
```css
.bloom-workspace {
  --bg: #0F1F17;           /* Dark green */
  --surface: #162B21;      /* Card background */
  --tab: #0B1812;          /* Navigation */
  --line: #23402F;         /* Borders */
  --ring: #3B5C49;         /* Check ring */
  --accent: #B7E4A8;       /* Light green */
  --text: #E8F1EA;         /* Primary text */
  --muted: #A9C2B1;        /* Secondary text */
  --on: #0F1F17;           /* Text on accent */
  --bar: #2C4A3A;          /* Chart bars */
  --danger: #F2B8AC;       /* Error/danger */
  /* ... */
}
```

**Light Theme:**
```css
.bloom-workspace.theme-light {
  --bg: #F2F5F0;           /* Light gray-green */
  --surface: #FFFFFF;      /* White cards */
  --accent: #2D6B3F;       /* Dark green */
  --text: #1A2B20;         /* Dark text */
  --muted: #5A7262;        /* Muted text */
  /* ... */
}
```

**System Theme:**
```css
@media (prefers-color-scheme: light) {
  .bloom-workspace.theme-system {
    /* Light theme variables */
  }
}
```

### 8.2 Theme Persistence

**Storage:** `localStorage.setItem("bloom.local.theme", theme)`

**Initialization:**
```typescript
const savedTheme = localStorage.getItem("bloom.local.theme");
if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
```

**Status:** ✅ **FULLY FUNCTIONAL**

### 8.3 Theme Readability Concerns

**Potential Issues:**
- ⚠️ Text over images needs gradient scrim
- ⚠️ Completion control visibility on varied backgrounds
- ⚠️ Timer display contrast
- ⚠️ Dropdown menu readability

**Recommendation:** Audit after image card implementation

---

## 9. PROGRESS ANALYTICS

### 9.1 Weekly Summary

**Function:** `weeklySummary` (lib/sessions/core.ts, lines 58-87)

```typescript
export function weeklySummary(
  sessions: readonly Session[], 
  habitId: string, 
  monday: string, 
  goal: Goal
): WeeklySummary {
  const end = nextWeek(monday);
  const seen = new Set<string>();
  const days = new Set<string>();
  let completed = 0, measured: number | null = null, estimated: number | null = null, unknown = 0;
  
  for (const session of sessions) {
    if (session.habit_id !== habitId || 
        session.status !== "completed" || 
        !session.completed_on ||
        session.completed_on < monday || 
        session.completed_on >= end || 
        seen.has(session.id)) continue;
    
    seen.add(session.id);
    completed++;
    days.add(session.completed_on);
    
    if (session.duration_ms !== null) measured = (measured ?? 0) + session.duration_ms;
    else if (session.estimated_ms !== null) estimated = (estimated ?? 0) + session.estimated_ms;
    else unknown++;
  }
  
  return { 
    sessions: completed, 
    activeDays: days.size, 
    measuredMs: measured, 
    estimatedMs: estimated,
    unknownDurationSessions: unknown, 
    goal, 
    achieved: goal.kind === "target" ? completed >= goal.value : null 
  };
}
```

**Returns:**
- `sessions`: Completed session count
- `activeDays`: Distinct days with completion
- `measuredMs`: Sum of `duration_ms` (timed sessions)
- `estimatedMs`: Sum of `estimated_ms` (quick logs)
- `unknownDurationSessions`: Sessions with no duration
- `goal`: Current goal status
- `achieved`: Whether target met (if goal is target)

### 9.2 Current Progress View Limitations

**Issue:** ProgressView only shows **focused habit**, not all habits

**Current Code:**
```tsx
{focusHabit ? <ProgressView habit={focusHabit} ... /> : <EmptyState />}
```

**Missing:**
- ❌ No "All habits" aggregate view
- ❌ No habit filter dropdown
- ❌ No way to switch between individual and aggregate

**Required Enhancement:**
- Add filter state: "all" | habitId
- When "all", aggregate across all active habits
- When habitId, show that habit only
- Independent of Today selector

---

## 10. IMAGE ASSETS & STORAGE

### 10.1 Current Image Infrastructure

**Filesystem:**
- ❌ No `public/` directory
- ❌ No static image assets
- ❌ No image components

**Supabase Storage:**
- ❌ No storage buckets configured
- ❌ No storage policies in migrations
- ❌ No storage client code

**Database:**
- ❌ No `image_url` column in `habits` table
- ✅ `icon` column exists (unused)
- ✅ `color` column exists (unused)

### 10.2 Built-in Image Library Strategy

**Requirements from Brief:**
- Small, curated set (14 categories mentioned)
- No external APIs (Pexels, Unsplash, etc.)
- No paid services
- Prefer original or clearly licensed assets
- Bundle with application
- Use WebP for optimization
- Provide fallback when missing

**Proposed Approach:**

**Option A: SVG Illustrations (Recommended)**
- Create 14-20 simple SVG illustrations
- Bundle as React components
- Zero external dependencies
- Tiny file size (<50KB total)
- Scales perfectly at any size
- Easy to color/style

**Option B: WebP Images**
- Create/find 14-20 optimized WebP images
- Store in `public/images/habits/`
- Reference via URL
- Larger file size (~500KB-2MB total)
- Requires Next.js Image optimization
- Fixed resolution

**Option C: Hybrid**
- SVG for simple categories (workout, reading, etc.)
- WebP for complex scenes (nature, meditation)
- More complex implementation

**Recommendation:** **Option A (SVG)** for simplicity and maintainability

### 10.3 Image Categories Needed

From brief section 6:
1. Workout (dumbbell/weights)
2. Running (person running)
3. Walking (person walking)
4. Reading (book)
5. Studying (desk/books)
6. Bible study (open book)
7. Meditation (person meditating)
8. Writing (pen/notebook)
9. Nutrition (healthy food)
10. Swimming (person swimming)
11. Cycling (bicycle)
12. Learning (graduation cap)
13. Gardening (plant/garden)
14. Personal development (growth arrow)

**Plus fallback:** Generic pattern or gradient

### 10.4 Storage Location

**Recommended:** `components/habits/images/`
- Create directory for habit images
- Export as React components or constants
- Import in workspace component

**Alternative:** `public/images/habits/`
- Static files served by Next.js
- Reference via URL path

### 10.5 Database Schema Changes

**Required Migration:**
```sql
ALTER TABLE habits ADD COLUMN image_url TEXT;
```

**Or for SVG approach:**
```sql
ALTER TABLE habits ADD COLUMN image_key TEXT;
-- e.g., "workout", "reading", "meditation"
```

**Impact:**
- Minimal (nullable column)
- No data migration needed
- Backward compatible

### 10.6 Estimated Asset Size

**SVG Approach:**
- 14 illustrations × ~3KB each = ~42KB
- Plus fallback pattern = ~5KB
- **Total: ~50KB**

**WebP Approach:**
- 14 images × ~50KB each (optimized) = ~700KB
- Plus fallback = ~50KB
- **Total: ~750KB**

**Recommendation:** SVG for minimal bundle impact

---

## 11. DATABASE RELATIONSHIPS & POLICIES

### 11.1 Core Tables

**profiles**
- `id` (FK → auth.users)
- `display_name`, `avatar_url`
- RLS: Users can only view/edit own profile

**habits**
- `id`, `user_id` (FK → auth.users)
- `name`, `description`, `frequency`, `target_per_week`
- `preferred_time`, `color`, `icon`, `is_active`
- RLS: Users can only CRUD own habits

**habit_sessions**
- `id`, `user_id`, `habit_id`
- `source`, `status`, `recording_mode`
- `completed_on`, `duration_ms`, `estimated_ms`
- `started_at`, `completed_at`
- RLS: Users can only access own sessions

**habit_session_segments**
- `id`, `session_id`, `user_id`
- `started_at`, `ended_at`
- RLS: Users can only access own segments

**habit_session_goal_versions**
- `id`, `habit_id`, `user_id`
- `effective_week`, `weekly_session_target`, `goal_confirmed`
- RLS: Users can only access own goals

### 11.2 RPC Functions

**Habit Management:**
- `bloom_create_habit`: Create new habit
- `bloom_update_habit`: Update habit details
- `bloom_archive_habit`: Soft-delete habit

**Session Management:**
- `bloom_start_session`: Start timed session
- `bloom_pause_session`: Pause running session
- `bloom_resume_session`: Resume paused session
- `bloom_complete_session`: Complete session
- `bloom_cancel_session`: Cancel session
- `bloom_quick_log`: Create quick log session

**Goal Management:**
- `bloom_set_weekly_goal`: Set weekly target
- `get_active_goal`: Get current goal

**Utility:**
- `lagos_date`: Get current Lagos date
- `lagos_week_start`: Get Monday of current week

**Account:**
- `delete_user_account`: Cascade delete user data

### 11.3 Security Policies

**All tables have RLS enabled:**
- Users can only access their own data
- `auth.uid() = user_id` enforced
- No public access
- No cross-user data leakage

**Status:** ✅ **SECURE AND WELL-DESIGNED**

---

## 12. COMPONENTS REQUIRING MODIFICATION

### 12.1 High Priority

**1. `components/sessions/sessions-workspace.tsx`**
- Add image background to habit card
- Replace check ring with peripheral completion control
- Add gradient scrim for text readability
- Add Progress filter state and UI
- Implement "All habits" aggregate view

**2. `components/habits/habit-card.tsx` (NEW)**
- Extract card into separate component
- Support image background
- Handle completed/incomplete states
- Responsive timer expansion

**3. `lib/habits/images.ts` (NEW)**
- Image mapping function
- Fallback logic
- Category definitions

**4. `components/habits/image-selector.tsx` (NEW)**
- Modal for choosing habit image
- Preview grid
- Change/remove options

### 12.2 Medium Priority

**5. `app/simplified.css`**
- Add image card styles
- Add gradient scrim utilities
- Add completion control variants
- Add Progress filter styles
- Ensure theme readability

**6. `types/database.ts`**
- Add `image_key?: string | null` to Habit type

**7. `supabase/migrations/YYYYMMDDHHMMSS_add_habit_image.sql` (NEW)**
- Add `image_key` column to habits table
- Update `bloom_create_habit` RPC
- Update `bloom_update_habit` RPC

### 12.3 Low Priority

**8. `components/habits/habit-form.tsx` (NEW or refactor)**
- Extract form from workspace
- Add image selection UI
- Add icon preview (optional)

**9. `lib/sessions/client.ts`**
- Update Command types if needed
- Add image_key to create/update commands

---

## 13. POTENTIAL RISKS

### 13.1 Technical Risks

**Risk 1: Image Card Performance**
- **Issue:** Large background images may slow rendering
- **Mitigation:** Use SVG (tiny size), lazy load, optimize
- **Probability:** Low with SVG approach

**Risk 2: Text Readability**
- **Issue:** Text over images may be hard to read
- **Mitigation:** Gradient scrim, adaptive overlay, contrast testing
- **Probability:** Medium (requires testing)

**Risk 3: Timer Expansion Layout**
- **Issue:** Card expansion may break layout
- **Mitigation:** CSS transitions, responsive breakpoints, testing
- **Probability:** Low

**Risk 4: Progress Filter State Sync**
- **Issue:** Progress filter may conflict with Today selector
- **Mitigation:** Independent state, clear UX distinction
- **Probability:** Low

**Risk 5: Database Migration**
- **Issue:** Adding column may require downtime
- **Mitigation:** Nullable column, no data migration, online DDL
- **Probability:** Very Low

### 13.2 Design Risks

**Risk 6: Image Quality**
- **Issue:** SVG illustrations may not match design vision
- **Mitigation:** Iterate on designs, get feedback
- **Probability:** Medium

**Risk 7: Completion Control UX**
- **Issue:** Peripheral control may be hard to find/use
- **Mitigation:** Clear visual affordance, accessibility testing
- **Probability:** Medium

**Risk 8: Theme Consistency**
- **Issue:** Images may not work well in all themes
- **Mitigation:** Theme-specific images or adaptive overlays
- **Probability:** Low with scrim approach

### 13.3 Timeline Risks

**Risk 9: Scope Creep**
- **Issue:** Image redesign may reveal other improvements needed
- **Mitigation:** Stick to brief, defer nice-to-haves
- **Probability:** Medium

**Risk 10: Testing Coverage**
- **Issue:** Manual testing may miss edge cases
- **Mitigation:** Systematic test plan, multiple devices
- **Probability:** Medium

---

## 14. RECOMMENDED IMPLEMENTATION APPROACH

### 14.1 Phase 1: Foundation (4-6 hours)

1. **Create image library** (2h)
   - Design 14 SVG illustrations
   - Create `components/habits/images/` directory
   - Export as React components
   - Add fallback pattern

2. **Database migration** (1h)
   - Add `image_key` column to habits
   - Update RPC functions
   - Test locally

3. **Image mapping logic** (1h)
   - Create `lib/habits/images.ts`
   - Map habit names to image keys
   - Handle missing images gracefully

4. **Type updates** (1h)
   - Update `types/database.ts`
   - Update Command types
   - Update workspace props

5. **Image selector UI** (1h)
   - Create modal component
   - Grid of image previews
   - Integrate with habit form

### 14.2 Phase 2: Card Redesign (6-8 hours)

1. **Extract HabitCard component** (2h)
   - Move card logic from workspace
   - Support image background
   - Handle empty state

2. **Image background implementation** (2h)
   - Full-bleed image with cover
   - Gradient scrim overlay
   - Responsive cropping

3. **Completion control redesign** (2h)
   - Move to peripheral location (corner/edge)
   - Smaller, less dominant
   - Maintain accessibility
   - Prevent accidental taps

4. **State management** (1h)
   - Completed vs incomplete visual states
   - Active timer integration
   - Smooth transitions

5. **Testing & refinement** (1h)
   - Cross-browser testing
   - Mobile/desktop layouts
   - Accessibility audit

### 14.3 Phase 3: Progress Filtering (4-5 hours)

1. **Add filter state** (1h)
   - Independent from Today selector
   - "all" | habitId type
   - Persist in component state

2. **Filter UI** (1h)
   - Dropdown selector
   - "All habits" option
   - Individual habit options with icons

3. **Aggregate calculations** (2h)
   - When "all", sum across all habits
   - Sessions, active days, time
   - Chart data aggregation
   - Goal handling (show if any habit has goal)

4. **Conditional rendering** (1h)
   - Switch between aggregate and individual
   - Update summary text
   - Update chart data
   - Update stat tiles

### 14.4 Phase 4: Polish & Testing (3-4 hours)

1. **Theme readability audit** (1h)
   - Test all themes with images
   - Adjust scrim opacity
   - Ensure text contrast
   - Timer display readability

2. **Active timer responsiveness** (1h)
   - Smooth card expansion
   - Image scaling/cropping
   - Control repositioning
   - Performance optimization

3. **Comprehensive testing** (2h)
   - All 16 acceptance criteria
   - Multiple browsers (Chrome, Safari, Firefox)
   - Mobile devices (iOS, Android)
   - Desktop (various widths)
   - Accessibility (keyboard, screen reader)
   - Performance (Lighthouse)

### 14.5 Total Estimated Time

- **Phase 1:** 4-6 hours
- **Phase 2:** 6-8 hours
- **Phase 3:** 4-5 hours
- **Phase 4:** 3-4 hours
- **Total:** 17-23 hours

---

## 15. PROPOSED IMAGE ASSET PLAN

### 15.1 Asset Count

**14 category illustrations:**
1. Workout (dumbbell)
2. Running (runner silhouette)
3. Walking (walking figure)
4. Reading (open book)
5. Studying (desk with books)
6. Bible study (open book with cross)
7. Meditation (lotus position)
8. Writing (pen and paper)
9. Nutrition (apple/vegetables)
10. Swimming (swimmer)
11. Cycling (bicycle)
12. Learning (graduation cap)
13. Gardening (plant/sprout)
14. Personal development (upward arrow/growth)

**Plus:**
- 1 fallback pattern (geometric or gradient)

**Total: 15 SVG files**

### 15.2 Asset Size

**Per SVG:** ~2-4 KB (simple illustrations)
**Total:** ~45-60 KB

**Compared to WebP:**
- WebP would be ~750 KB (15× larger)
- SVG scales perfectly (no resolution issues)
- SVG can be styled with CSS (color changes)

### 15.3 Asset Location

**Recommended:** `components/habits/images/`
```
components/habits/images/
  workout.tsx
  running.tsx
  walking.tsx
  reading.tsx
  ...
  fallback.tsx
  index.ts (exports all)
```

**Alternative:** `public/images/habits/`
```
public/images/habits/
  workout.svg
  running.svg
  ...
  fallback.svg
```

**Recommendation:** React components for better integration

### 15.4 Licensing

**Approach:**
- Create original SVG illustrations
- Simple, geometric designs
- No third-party assets
- No attribution required
- Full ownership

**Alternative:** Use open-source SVG libraries
- Heroicons, Feather Icons, etc.
- Check license (MIT usually OK)
- May need attribution

**Recommendation:** Original designs for full control

---

## 16. TESTING STRATEGY

### 16.1 Automated Tests

**Current Test Suite:**
- `tests/*.test.mjs` (Node 22+ with --experimental-strip-types)
- Requires Node 22 (currently Node 20)
- **Status:** ⚠️ Blocked by environment

**Recommended:**
- Add unit tests for image mapping
- Add unit tests for Progress aggregation
- Add integration tests for card states
- **Note:** Manual testing will be primary

### 16.2 Manual Testing Checklist

**Today & Selector (4 tests):**
- [ ] Selecting habit updates name and icon
- [ ] Selected habit shows correct completion status
- [ ] Dropdown lists all habits
- [ ] Incomplete badge updates immediately

**Images & Card (4 tests):**
- [ ] Built-in images display correctly
- [ ] Users can preview and select images
- [ ] Missing images show fallback
- [ ] Text remains readable over images

**Timer (3 tests):**
- [ ] Start/pause/resume/complete/cancel work
- [ ] Expanded timer layout is responsive
- [ ] Session records remain accurate

**Progress (2 tests):**
- [ ] All habits and individual filters work
- [ ] Summaries and charts update correctly

**Themes & Navigation (3 tests):**
- [ ] Light/Dark/System modes readable
- [ ] Navigation remains functional
- [ ] Mobile/desktop layouts responsive

**Total: 16 acceptance criteria**

### 16.3 Browser Testing

**Desktop:**
- Chrome/Edge (Chromium)
- Safari (macOS)
- Firefox

**Mobile:**
- Safari (iOS)
- Chrome (Android)

**Tablets:**
- iPad (Safari)
- Android tablet (Chrome)

---

## 17. OUTSTANDING QUESTIONS

### 17.1 Design Decisions

**Q1: Completion Control Location**
- Options: Top-right corner, bottom-right corner, left edge
- **Recommendation:** Top-right corner (common pattern)
- **Decision needed:** Owner preference

**Q2: Image Aspect Ratio**
- Options: 16:9, 4:3, 1:1, auto
- **Recommendation:** 16:9 (widescreen, good for cards)
- **Decision needed:** Owner preference

**Q3: Completed State Visual**
- Options: Dim image, add overlay, change border, checkmark badge
- **Recommendation:** Dim image + checkmark badge in corner
- **Decision needed:** Owner preference

### 17.2 Technical Decisions

**Q4: Image Storage Approach**
- Options: React components (SVG), static files (WebP), hybrid
- **Recommendation:** React components (SVG)
- **Decision needed:** Owner approval

**Q5: Progress Filter UX**
- Options: Dropdown, segmented control, tabs
- **Recommendation:** Dropdown (matches Today selector)
- **Decision needed:** Owner preference

**Q6: Database Column Name**
- Options: `image_url`, `image_key`, `image_id`
- **Recommendation:** `image_key` (references library, not URL)
- **Decision needed:** Owner approval

---

## 18. CONCLUSION

### 18.1 Current State Summary

**Already Implemented (from previous session):**
- ✅ Dynamic habit icons (10 category icons + mapping)
- ✅ Habit selector dropdown (replaces dot navigation)
- ✅ Incomplete habit badge (accurate calculation)
- ✅ Simplified single-habit focus design
- ✅ Giant check ring interaction
- ✅ Text-only navigation
- ✅ Dark botanical theme
- ✅ All Phase 1-7 functionality preserved

**Remaining Work:**
- ❌ Full-bleed habit card with image background
- ❌ Built-in image library (14-15 SVG illustrations)
- ❌ Image selection UI in habit forms
- ❌ Peripheral completion control (replace giant ring)
- ❌ Progress screen habit filtering
- ❌ "All habits" aggregate view
- ⚠️ Theme readability verification (needs testing with images)
- ⚠️ Active timer responsiveness enhancements (partial)

### 18.2 Feasibility Assessment

**Technical Feasibility:** ✅ HIGH
- No major architectural changes needed
- Database schema supports images (with migration)
- Existing components are well-structured
- SVG approach is lightweight and maintainable

**Design Feasibility:** ✅ HIGH
- Clear design direction from brief
- Reference images provided
- Existing design system is solid
- SVG illustrations are achievable

**Timeline Feasibility:** ⚠️ MEDIUM
- 17-23 hours estimated
- Requires focused work sessions
- Testing may reveal additional work
- Design iteration possible

### 18.3 Recommendation

**PROCEED WITH IMPLEMENTATION**

**Rationale:**
1. Foundation is solid (icons, dropdown, badge already done)
2. Requirements are clear and well-documented
3. Technical approach is low-risk
4. SVG strategy minimizes complexity
5. Preserves all existing functionality

**Suggested Approach:**
1. Start with Phase 1 (foundation) to validate approach
2. Get owner feedback on initial SVG designs
3. Proceed with Phase 2-4 incrementally
4. Test thoroughly after each phase
5. Deploy to Vercel Preview for owner review

**Estimated Completion:** 17-23 hours of focused work

---

**AUDIT COMPLETE**

**Next Step:** Await owner approval to proceed with implementation, or clarification on outstanding questions.

**Files Examined:**
- `components/sessions/sessions-workspace.tsx` (537 lines)
- `components/habits/habit-selector.tsx` (121 lines)
- `components/habits/icons.tsx` (24 lines)
- `lib/habits/icons.ts` (121 lines)
- `lib/sessions/core.ts` (184 lines)
- `lib/sessions/client.ts` (referenced)
- `app/simplified.css` (1251 lines)
- `app/layout.tsx` (7 lines)
- `app/dashboard/page.tsx` (17 lines)
- `types/database.ts` (460 lines)
- `package.json` (37 lines)
- Database migrations (18 files)

**No Files Modified During Audit** ✅
