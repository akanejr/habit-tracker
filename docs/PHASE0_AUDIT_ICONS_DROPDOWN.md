# PHASE 0 AUDIT: Dynamic Icons & Habit Selector Dropdown

**Date:** 2026-12-01  
**Branch:** `bloom/ui-simplified`  
**Commit:** `c493f3b`  
**Auditor:** Arena Agent

---

## EXECUTIVE SUMMARY

This audit examines the current Bloom dashboard implementation to prepare for Phase 1-7 enhancements: dynamic habit icons, habit selector dropdown, and incomplete habit notification badge. The current implementation uses a simplified single-habit focus design with dot navigation for habit switching.

**Key Findings:**
- ✅ Habit data structure already supports `icon` and `color` fields (unused)
- ✅ Current habit selection uses dot navigation (to be replaced with dropdown)
- ✅ Completion logic is robust and reusable
- ⚠️ No icon mapping system exists (all habits currently display without icons)
- ⚠️ No dropdown component exists (requires new implementation)

---

## 1. EXISTING DASHBOARD COMPONENT STRUCTURE

### Main Component
**File:** `components/sessions/sessions-workspace.tsx` (534 lines)

**Key Sections:**
- Lines 1-100: Imports, types, helper functions
- Lines 100-250: State management and data loading
- Lines 250-310: Computed values (focusHabit, streak, sessions, etc.)
- Lines 310-350: Today view rendering
- Lines 350-380: Progress view (ProgressView component)
- Lines 380-420: Settings view
- Lines 420-534: Habit details and forms

### Supporting Components
1. **ActiveSessionTimer** - Timer display and controls (lines ~400-450)
2. **HabitDetailsScreen** - Detailed habit view (lines ~450-500)
3. **ProgressView** - Weekly progress display (lines ~510-534)
4. **QuickForm** - Quick log form (separate file)
5. **GoalForm** - Goal setting form (separate file)

---

## 2. CURRENT HABIT-SELECTION MECHANISM

### Implementation
**State:** `focusIndex` (number, defaults to 0)

**Logic (lines 263-270):**
```typescript
const activeHabits = data.habits.filter(h => h.is_active);
const autoFocusIdx = active ? activeHabits.findIndex(h => h.id === active.habit_id) : -1;
const safeFocusIdx = autoFocusIdx >= 0 ? autoFocusIdx : (activeHabits.length > 0 ? Math.min(focusIndex, activeHabits.length - 1) : 0);
const focusHabit = activeHabits[safeFocusIdx] ?? null;
```

**Auto-focus Behavior:**
- If a timer is running, automatically focuses that habit
- Otherwise, uses manual `focusIndex` state
- Clamps index to valid range

### Current UI (Dot Navigation)
**Location:** Today view, below week strip (line ~320)

```tsx
{activeHabits.length > 1 && <div className="bl-habit-nav">
  {activeHabits.map((h, i) => 
    <button 
      key={h.id} 
      className={`bl-habit-dot${i === safeFocusIdx ? " active" : ""}`} 
      aria-label={`Switch to ${h.name}`} 
      onClick={() => setFocusIndex(i)} 
    />
  )}
</div>}
```

**Styling (simplified.css):**
```css
.bl-habit-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ring);
  border: none;
}
.bl-habit-dot.active {
  background: var(--accent);
  width: 24px;
  border-radius: 4px;
}
```

**Issues:**
- No visual indication of habit name
- No icons displayed
- Difficult to identify which dot represents which habit
- No incomplete count indicator

---

## 3. EXISTING ICON IMPLEMENTATION

### Current State
**Available Icons (components/habits/icons.tsx):**
- PlusIcon
- CheckIcon
- SproutIcon (currently unused in simplified design)
- CalendarIcon
- ChartIcon
- SettingsIcon
- EditIcon
- ArchiveIcon
- CloseIcon

**Usage in Today View:**
- **NONE** - The simplified design removed all habit-specific icons
- Only generic UI icons (checkmark in ring, navigation icons)

### Database Support
**Habit Table Schema (types/database.ts):**
```typescript
habits: {
  Row: {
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
}
```

**Opportunity:**
- `icon` and `color` fields already exist in database
- No migration required
- Can store icon names (e.g., "dumbbell", "book", "brain")
- Can store hex colors (e.g., "#B7E4A8")

---

## 4. DAILY COMPLETION CALCULATION

### Implementation (lines 267-270)
```typescript
const focusDoneToday = focusHabit 
  ? data.sessions.some(s => 
      s.habit_id === focusHabit.id && 
      s.status === "completed" && 
      s.completed_on === today
    ) 
  : false;
```

**Logic:**
- Filters sessions by `habit_id`
- Checks `status === "completed"`
- Checks `completed_on === today` (Lagos date)
- Returns boolean

**Session Count:**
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

**Time Calculation:**
```typescript
const focusTimeTodayMs = focusSessionsToday.reduce(
  (sum, s) => sum + (s.duration_ms ?? s.estimated_ms ?? 0), 
  0
);
```

**Strengths:**
- ✅ Accurate completion detection
- ✅ Handles multiple sessions per day
- ✅ Includes both measured and estimated durations
- ✅ Uses Lagos timezone

---

## 5. SCHEDULED HABITS IDENTIFICATION

### Current Logic
**Frequency Field:**
```typescript
frequency: "daily" | "weekly" | "custom"
```

**Streak Calculation (lines 30-40):**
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
    if (streak > 3650) break; 
  }
  return streak > 0 ? streak : null;
}
```

**Issues for Incomplete Badge:**
- ❌ No logic to determine if a habit is "scheduled" for today
- ❌ Only checks `frequency === "daily"` for streak display
- ❌ No consideration of `target_per_week` for weekly habits
- ❌ No day-of-week filtering for custom schedules

**Required Enhancement:**
Need new function: `isHabitScheduledToday(habit, today, sessions)`:
- Daily habits: Always scheduled
- Weekly habits: Scheduled if `sessions_this_week < target_per_week`
- Custom habits: Requires day-of-week mapping (not currently stored)

---

## 6. STREAK AND SESSION METRICS

### Streak Display (line 272)
```typescript
const focusStreak = focusHabit && focusHabit.frequency === "daily" 
  ? computeStreak(data.sessions, focusHabit.id, today) 
  : null;
```

**Display Logic (line 315):**
```tsx
<div className="bl-sm bl-muted">
  {focusStreak !== null && focusStreak > 0 ? `${focusStreak} day streak · ` : ""}
  {focusCountToday} {focusCountToday === 1 ? "session" : "sessions"}
  {focusTimeTodayMs > 0 ? ` · ${shortDuration(focusTimeTodayMs)} today` : ""}
</div>
```

**Strengths:**
- ✅ Accurate streak calculation
- ✅ Handles null/zero cases
- ✅ Only shows streak for daily habits
- ✅ Compact, readable display

---

## 7. COMPONENTS REQUIRING MODIFICATION

### Primary Changes

1. **components/sessions/sessions-workspace.tsx**
   - Replace dot navigation with dropdown component
   - Add icon display logic
   - Add incomplete badge calculation
   - Update Today view rendering (lines 310-320)

2. **components/habits/icons.tsx**
   - Add new habit category icons:
     - DumbbellIcon (workout)
     - BookIcon (reading)
     - BookOpenIcon (bible study)
     - BrainIcon (meditation)
     - GraduationCapIcon (learning)
     - PenLineIcon (writing)
     - FootprintsIcon (walking)
     - DefaultIcon (custom)

3. **lib/habits/icons.ts** (NEW FILE)
   - Create icon mapping function
   - Map habit names/categories to icons
   - Provide fallback icon

4. **app/simplified.css**
   - Add dropdown styles
   - Add badge styles
   - Add icon display styles
   - Maintain responsive design

### Secondary Changes

5. **lib/sessions/core.ts** (OPTIONAL)
   - Add `isHabitScheduledToday()` helper
   - Add `countIncompleteHabits()` helper

6. **types/database.ts** (NO CHANGE)
   - Already has `icon` and `color` fields
   - No migration required

---

## 8. POTENTIAL RISKS

### Risk 1: Habit Scheduling Logic
**Issue:** No clear way to determine if a habit is "scheduled" for today
- Daily: Always scheduled ✅
- Weekly: Need to check if weekly target met
- Custom: No day-of-week data stored

**Mitigation:**
- Phase 1: Only count daily habits for badge
- Phase 2: Add weekly logic (check if `sessions_this_week < target_per_week`)
- Phase 3: Document custom schedule limitation

### Risk 2: Icon Mapping Accuracy
**Issue:** Habit names are user-defined (e.g., "Morning Run" vs "Workout")
- Cannot rely on exact name matches
- Need fuzzy matching or keyword detection

**Mitigation:**
- Implement keyword-based matching (e.g., "run", "workout", "gym" → DumbbellIcon)
- Provide default icon for unmatched habits
- Allow manual icon selection in future (out of scope)

### Risk 3: Performance with Many Habits
**Issue:** Dropdown with 20+ habits could be unwieldy
- Long scroll list
- Slow rendering

**Mitigation:**
- Limit visible items (show 5-7, scroll for more)
- Virtualize list if needed (react-window)
- Search/filter for large lists (future enhancement)

### Risk 4: Mobile Dropdown UX
**Issue:** Dropdowns can be difficult on mobile
- Small touch targets
- Keyboard navigation
- Screen space

**Mitigation:**
- Use native `<select>` on mobile (better UX)
- Custom dropdown on desktop
- Ensure 44px minimum touch targets
- Test on multiple screen sizes

### Risk 5: Badge Count Accuracy
**Issue:** Badge must update immediately when habits are completed
- Requires reactive updates
- Must avoid stale counts

**Mitigation:**
- Calculate badge from current `data.sessions` state
- Recompute on every render (fast enough for <50 habits)
- Test completion/uncompletion scenarios

---

## 9. RECOMMENDED IMPLEMENTATION APPROACH

### Phase 1: Icon System (Low Risk)
1. Add new icon components to `icons.tsx`
2. Create `lib/habits/icons.ts` with mapping function
3. Test icon rendering in isolation
4. **Estimated:** 2-3 hours

### Phase 2: Dropdown Component (Medium Risk)
1. Create `HabitSelector` component
2. Implement desktop custom dropdown
3. Implement mobile native select
4. Integrate with `focusIndex` state
5. **Estimated:** 4-6 hours

### Phase 3: Incomplete Badge (Medium Risk)
1. Implement `isHabitScheduledToday()` helper
2. Implement `countIncompleteHabits()` helper
3. Add badge to dropdown trigger
4. Test all completion scenarios
5. **Estimated:** 3-4 hours

### Phase 4: Integration & Testing (Low Risk)
1. Replace dot navigation with dropdown
2. Add icons to dropdown items
3. Test all 13 acceptance criteria
4. Fix responsive layout issues
5. **Estimated:** 2-3 hours

**Total Estimated Time:** 11-16 hours

---

## 10. TESTING STRATEGY

### Automated Tests
- Unit tests for icon mapping function
- Unit tests for scheduling logic
- Integration tests for dropdown state management
- **Note:** Current test suite requires Node 22+ (blocked in this environment)

### Manual Testing
1. Create 3-5 habits with different names
2. Verify icons display correctly
3. Test dropdown on desktop (click, keyboard, escape)
4. Test dropdown on mobile (native select)
5. Complete/uncomplete habits and verify badge updates
6. Test with 10+ habits (scroll behavior)
7. Test timer auto-focus still works
8. Verify Progress view still accurate

### Browser Testing
- Chrome/Edge (desktop)
- Safari (desktop + iOS)
- Firefox (desktop)
- Chrome (Android)

---

## 11. OUT OF SCOPE

The following are **NOT** part of this enhancement:

- ❌ Habit creation/edit forms
- ❌ Habit details screen
- ❌ Progress view redesign
- ❌ Settings view changes
- ❌ Database migrations
- ❌ Backend API changes
- ❌ Goal scheduling logic
- ❌ Streak calculation changes
- ❌ Timer functionality
- ❌ Session tracking
- ❌ Manual icon selection UI (future feature)
- ❌ Custom day-of-week scheduling (future feature)

---

## 12. CONCLUSION

The current Bloom implementation provides a solid foundation for the icon and dropdown enhancements:

**Strengths:**
- ✅ Database already supports icon/color fields
- ✅ Robust completion and streak logic
- ✅ Clean component architecture
- ✅ Responsive design system

**Gaps:**
- ❌ No icon mapping system
- ❌ No dropdown component
- ❌ No habit scheduling logic (for badge)

**Recommendation:**
Proceed with implementation in the recommended phase order. The changes are low-risk and can be completed without database migrations or breaking changes. All existing functionality will be preserved.

---

**AUDIT COMPLETE**

**Next Step:** Await approval to proceed with Phase 1-7 implementation.
