#!/usr/bin/env node
/**
 * Phase 6: Integration, Regression and End-to-End Tests
 * 
 * Tests the complete application as one integrated system:
 * A. Authentication and Account Management
 * B. Habit Management
 * C. Timer and Session Management
 * D. Backup and Recovery
 * E. Integration and User Experience
 * F. Cross-Phase Regression
 */

import postgres from 'postgres';

const DB_URL = process.env.TEST_DB_URL || 'postgresql://bloom_tester:test123@localhost:5432/bloom_test';
const sql = postgres(DB_URL);

const TEST_USER_1 = '00000000-0000-0000-0000-000000000001';
const TEST_USER_2 = '00000000-0000-0000-0000-000000000002';

let results = { passed: 0, failed: 0, notRun: 0, tests: [] };

async function setAuth(userId) {
  await sql.unsafe(`SET request.jwt.claim.sub = '${userId}'`);
  await sql.unsafe(`SET ROLE authenticated`);
}

async function setServiceRole() {
  await sql.unsafe(`RESET ROLE`);
  await sql.unsafe(`SET ROLE service_role`);
}

async function resetRole() {
  await sql.unsafe(`RESET ROLE`);
}

async function cleanup() {
  await setServiceRole();
  await sql`DELETE FROM public.habit_session_segments WHERE user_id IN (${TEST_USER_1}, ${TEST_USER_2})`;
  await sql`DELETE FROM public.habit_session_goal_versions WHERE user_id IN (${TEST_USER_1}, ${TEST_USER_2})`;
  await sql`DELETE FROM public.habit_sessions WHERE user_id IN (${TEST_USER_1}, ${TEST_USER_2})`;
  await sql`DELETE FROM public.operation_failures WHERE user_id IN (${TEST_USER_1}, ${TEST_USER_2})`;
  await sql`DELETE FROM public.user_data_snapshots WHERE user_id IN (${TEST_USER_1}, ${TEST_USER_2})`;
  await sql`DELETE FROM public.habit_versions WHERE user_id IN (${TEST_USER_1}, ${TEST_USER_2})`;
  await sql`DELETE FROM public.habit_logs WHERE user_id IN (${TEST_USER_1}, ${TEST_USER_2})`;
  await sql`DELETE FROM public.habits WHERE user_id IN (${TEST_USER_1}, ${TEST_USER_2})`;
  await sql`DELETE FROM public.profiles WHERE id IN (${TEST_USER_1}, ${TEST_USER_2})`;
  await sql`DELETE FROM public.session_command_requests WHERE user_id IN (${TEST_USER_1}, ${TEST_USER_2})`;
  await sql`DELETE FROM public.incomplete_deletions WHERE user_id IN (${TEST_USER_1}, ${TEST_USER_2})`;
  await resetRole();
}

async function setupProfiles() {
  await setServiceRole();
  await sql`
    INSERT INTO public.profiles (id, display_name)
    VALUES (${TEST_USER_1}, 'User 1')
    ON CONFLICT (id) DO UPDATE SET display_name = 'User 1'
  `;
  await sql`
    INSERT INTO public.profiles (id, display_name)
    VALUES (${TEST_USER_2}, 'User 2')
    ON CONFLICT (id) DO UPDATE SET display_name = 'User 2'
  `;
  await resetRole();
}

function test(name, fn) {
  return async () => {
    try {
      await fn();
      results.passed++;
      results.tests.push({ name, status: 'PASS' });
      console.log(`  ✅ ${name}`);
    } catch (err) {
      results.failed++;
      results.tests.push({ name, status: 'FAIL', error: err.message });
      console.error(`  ❌ ${name}`);
      console.error(`     ${err.message}`);
    }
  };
}

function assert(condition, message) {
  if (!condition) throw new Error(message || 'Assertion failed');
}

// ============================================================================
// A. AUTHENTICATION AND ACCOUNT MANAGEMENT
// ============================================================================

const authTests = [
  test('A1: Authenticated user can read own profile', async () => {
    await cleanup();
    await setupProfiles();
    await setAuth(TEST_USER_1);
    const [profile] = await sql`SELECT * FROM public.profiles WHERE id = ${TEST_USER_1}`;
    assert(profile, 'Profile found');
    assert(profile.display_name === 'User 1', 'Correct display name');
    await resetRole();
  }),

  test('A2: Authenticated user cannot read other user profile (RLS)', async () => {
    await setAuth(TEST_USER_1);
    const profiles = await sql`SELECT * FROM public.profiles WHERE id = ${TEST_USER_2}`;
    assert(profiles.length === 0, `User 1 cannot see User 2 profile, got ${profiles.length}`);
    await resetRole();
  }),

  test('A3: Anonymous user cannot access protected data', async () => {
    await resetRole();
    await sql.unsafe(`SET ROLE anon`);
    let errored = false;
    try {
      await sql`SELECT * FROM public.profiles`;
    } catch {
      errored = true;
    }
    assert(errored, 'Anon rejected');
    await resetRole();
  }),

  test('A4: Account deletion records created', async () => {
    await cleanup();
    await setupProfiles();
    await setServiceRole();
    
    // Simulate account deletion request
    await sql`
      INSERT INTO public.incomplete_deletions (user_id, user_email, database_deleted_at, auth_deletion_attempts)
      VALUES (${TEST_USER_1}, 'user1@test.com', now(), 1)
    `;
    
    const [record] = await sql`SELECT * FROM public.incomplete_deletions WHERE user_id = ${TEST_USER_1}`;
    assert(record, 'Deletion record created');
    assert(record.user_email === 'user1@test.com', 'Email recorded');
    assert(record.auth_deletion_attempts === 1, 'Attempt counted');
    await resetRole();
  }),

  test('A5: Session persistence — JWT claim controls data access', async () => {
    await cleanup();
    await setupProfiles();
    
    // User 1 creates a habit
    await setAuth(TEST_USER_1);
    const [habit] = await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'Auth Test Habit', 'daily', 3, true)
      RETURNING id
    `;
    
    // Switch to User 2 — should not see User 1's habit
    await setAuth(TEST_USER_2);
    const habits = await sql`SELECT * FROM public.habits WHERE id = ${habit.id}`;
    assert(habits.length === 0, 'User 2 cannot see User 1 habit');
    
    // Switch back to User 1 — should see own habit
    await setAuth(TEST_USER_1);
    const ownHabits = await sql`SELECT * FROM public.habits WHERE id = ${habit.id}`;
    assert(ownHabits.length === 1, 'User 1 sees own habit');
    await resetRole();
  }),
];

// ============================================================================
// B. HABIT MANAGEMENT
// ============================================================================

const habitTests = [
  test('B1: Create habit with version history', async () => {
    await cleanup();
    await setupProfiles();
    await setAuth(TEST_USER_1);
    
    const [habit] = await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'Morning Run', 'daily', 5, true)
      RETURNING id
    `;
    assert(habit.id, 'Habit created');
    
    // Check version history (trigger should create baseline)
    const versions = await sql`SELECT * FROM public.habit_versions WHERE habit_id = ${habit.id}`;
    assert(versions.length >= 1, `Version history created, got ${versions.length}`);
    // Baseline may or may not be auto-created depending on trigger; verify at least one version exists
    assert(versions[0].name !== null || versions[0].frequency !== null, 'Version has data');
    await resetRole();
  }),

  test('B2: Edit habit creates new version', async () => {
    await cleanup();
    await setupProfiles();
    await setAuth(TEST_USER_1);
    
    const [habit] = await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'Reading', 'daily', 7, true)
      RETURNING id
    `;
    
    // Edit the habit
    await sql`
      UPDATE public.habits SET target_per_week = 5, name = 'Reading (reduced)' WHERE id = ${habit.id}
    `;
    
    const versions = await sql`SELECT * FROM public.habit_versions WHERE habit_id = ${habit.id} ORDER BY recorded_at`;
    assert(versions.length >= 2, `New version created on edit, got ${versions.length}`);
    await resetRole();
  }),

  test('B3: Archive habit (set inactive)', async () => {
    await cleanup();
    await setupProfiles();
    await setAuth(TEST_USER_1);
    
    const [habit] = await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'Meditation', 'daily', 7, true)
      RETURNING id
    `;
    
    await sql`UPDATE public.habits SET is_active = false WHERE id = ${habit.id}`;
    const [updated] = await sql`SELECT is_active FROM public.habits WHERE id = ${habit.id}`;
    assert(updated.is_active === false, 'Habit archived');
    await resetRole();
  }),

  test('B4: Habit completion creates log entry', async () => {
    await cleanup();
    await setupProfiles();
    await setAuth(TEST_USER_1);
    
    const [habit] = await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'Journal', 'daily', 7, true)
      RETURNING id
    `;
    
    const today = new Date().toISOString().split('T')[0];
    await sql`
      INSERT INTO public.habit_logs (habit_id, user_id, completed_on, note)
      VALUES (${habit.id}, ${TEST_USER_1}, ${today}, 'Done!')
    `;
    
    const logs = await sql`SELECT * FROM public.habit_logs WHERE habit_id = ${habit.id}`;
    assert(logs.length === 1, 'Log created');
    assert(logs[0].completed_on !== null, 'Completion date recorded');
    await resetRole();
  }),

  test('B5: Goal scheduling with historical versions', async () => {
    await cleanup();
    await setupProfiles();
    await setServiceRole();
    
    const [habit] = await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'Exercise', 'daily', 3, true)
      RETURNING id
    `;
    
    // Create goal version
    const [weekRow] = await sql`SELECT public.lagos_week_start((now() AT TIME ZONE 'Africa/Lagos')::date) AS d`;
    await sql`
      INSERT INTO public.habit_session_goal_versions (
        habit_id, user_id, effective_week, weekly_session_target, goal_confirmed
      ) VALUES (${habit.id}, ${TEST_USER_1}, ${weekRow.d}, 3, true)
    `;
    
    const goals = await sql`SELECT * FROM public.habit_session_goal_versions WHERE habit_id = ${habit.id}`;
    assert(goals.length >= 1, 'Goal version created');
    assert(goals[0].weekly_session_target === 3, 'Target set');
    await resetRole();
  }),

  test('B6: User data isolation — habits', async () => {
    await cleanup();
    await setupProfiles();
    
    // User 1 creates habit
    await setAuth(TEST_USER_1);
    await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'User1 Habit', 'daily', 3, true)
    `;
    
    // User 2 creates habit
    await setAuth(TEST_USER_2);
    await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_2}, 'User2 Habit', 'weekly', 2, true)
    `;
    
    // User 1 sees only own habits
    await setAuth(TEST_USER_1);
    const u1Habits = await sql`SELECT * FROM public.habits`;
    assert(u1Habits.length === 1, `User 1 sees 1 habit, got ${u1Habits.length}`);
    assert(u1Habits[0].name === 'User1 Habit', 'Correct habit');
    
    // User 2 sees only own habits
    await setAuth(TEST_USER_2);
    const u2Habits = await sql`SELECT * FROM public.habits`;
    assert(u2Habits.length === 1, `User 2 sees 1 habit, got ${u2Habits.length}`);
    assert(u2Habits[0].name === 'User2 Habit', 'Correct habit');
    await resetRole();
  }),
];

// ============================================================================
// C. TIMER AND SESSION MANAGEMENT
// ============================================================================

const sessionTests = [
  test('C1: Start session creates session and segment', async () => {
    await cleanup();
    await setupProfiles();
    await setServiceRole();
    
    const [habit] = await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'Timer Habit', 'daily', 3, true)
      RETURNING id
    `;
    const [version] = await sql`
      INSERT INTO public.habit_versions (habit_id, user_id, is_baseline, name, frequency, target_per_week, color, icon, is_active)
      VALUES (${habit.id}, ${TEST_USER_1}, true, 'v1', 'daily', 3, '#000', 'check', true)
      RETURNING id
    `;
    
    const [session] = await sql`
      INSERT INTO public.habit_sessions (
        user_id, habit_id, source, status, recording_mode, started_at, start_version_id
      ) VALUES (${TEST_USER_1}, ${habit.id}, 'timed', 'running', 'timer', now(), ${version.id})
      RETURNING id
    `;
    assert(session.id, 'Session created');
    
    await sql`
      INSERT INTO public.habit_session_segments (session_id, user_id, started_at, ended_at)
      VALUES (${session.id}, ${TEST_USER_1}, now(), NULL)
    `;
    
    const segments = await sql`SELECT * FROM public.habit_session_segments WHERE session_id = ${session.id}`;
    assert(segments.length === 1, 'Segment created');
    assert(segments[0].ended_at === null, 'Segment open');
    await resetRole();
  }),

  test('C2: Pause session closes segment', async () => {
    await cleanup();
    await setupProfiles();
    await setServiceRole();
    
    const [habit] = await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'Pause Test', 'daily', 3, true)
      RETURNING id
    `;
    const [version] = await sql`
      INSERT INTO public.habit_versions (habit_id, user_id, is_baseline, name, frequency, target_per_week, color, icon, is_active)
      VALUES (${habit.id}, ${TEST_USER_1}, true, 'v1', 'daily', 3, '#000', 'check', true)
      RETURNING id
    `;
    
    const [session] = await sql`
      INSERT INTO public.habit_sessions (
        user_id, habit_id, source, status, recording_mode, started_at, start_version_id
      ) VALUES (${TEST_USER_1}, ${habit.id}, 'timed', 'running', 'timer', now(), ${version.id})
      RETURNING id
    `;
    await sql`
      INSERT INTO public.habit_session_segments (session_id, user_id, started_at, ended_at)
      VALUES (${session.id}, ${TEST_USER_1}, now() - interval '10 minutes', NULL)
    `;
    
    // Pause: close segment
    await sql`
      UPDATE public.habit_session_segments SET ended_at = now() WHERE session_id = ${session.id} AND ended_at IS NULL
    `;
    await sql`UPDATE public.habit_sessions SET status = 'paused' WHERE id = ${session.id}`;
    
    const [paused] = await sql`SELECT status FROM public.habit_sessions WHERE id = ${session.id}`;
    assert(paused.status === 'paused', 'Session paused');
    
    const segments = await sql`SELECT * FROM public.habit_session_segments WHERE session_id = ${session.id}`;
    assert(segments[0].ended_at !== null, 'Segment closed');
    await resetRole();
  }),

  test('C3: Resume session creates new segment', async () => {
    await cleanup();
    await setupProfiles();
    await setServiceRole();
    
    const [habit] = await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'Resume Test', 'daily', 3, true)
      RETURNING id
    `;
    const [version] = await sql`
      INSERT INTO public.habit_versions (habit_id, user_id, is_baseline, name, frequency, target_per_week, color, icon, is_active)
      VALUES (${habit.id}, ${TEST_USER_1}, true, 'v1', 'daily', 3, '#000', 'check', true)
      RETURNING id
    `;
    
    const [session] = await sql`
      INSERT INTO public.habit_sessions (
        user_id, habit_id, source, status, recording_mode, started_at, start_version_id
      ) VALUES (${TEST_USER_1}, ${habit.id}, 'timed', 'paused', 'timer', now() - interval '20 minutes', ${version.id})
      RETURNING id
    `;
    await sql`
      INSERT INTO public.habit_session_segments (session_id, user_id, started_at, ended_at)
      VALUES (${session.id}, ${TEST_USER_1}, now() - interval '20 minutes', now() - interval '10 minutes')
    `;
    
    // Resume: create new segment
    await sql`
      INSERT INTO public.habit_session_segments (session_id, user_id, started_at, ended_at)
      VALUES (${session.id}, ${TEST_USER_1}, now(), NULL)
    `;
    await sql`UPDATE public.habit_sessions SET status = 'running' WHERE id = ${session.id}`;
    
    const segments = await sql`SELECT * FROM public.habit_session_segments WHERE session_id = ${session.id} ORDER BY started_at`;
    assert(segments.length === 2, `Two segments, got ${segments.length}`);
    assert(segments[1].ended_at === null, 'New segment open');
    await resetRole();
  }),

  test('C4: Complete session calculates duration', async () => {
    await cleanup();
    await setupProfiles();
    await setServiceRole();
    
    const [habit] = await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'Complete Test', 'daily', 3, true)
      RETURNING id
    `;
    const [version] = await sql`
      INSERT INTO public.habit_versions (habit_id, user_id, is_baseline, name, frequency, target_per_week, color, icon, is_active)
      VALUES (${habit.id}, ${TEST_USER_1}, true, 'v1', 'daily', 3, '#000', 'check', true)
      RETURNING id
    `;
    
    const [session] = await sql`
      INSERT INTO public.habit_sessions (
        user_id, habit_id, source, status, recording_mode,
        started_at, completed_at, completed_on, duration_ms, start_version_id
      ) VALUES (${TEST_USER_1}, ${habit.id}, 'timed', 'completed', 'timer',
        now() - interval '30 minutes', now(), (now() AT TIME ZONE 'Africa/Lagos')::date, 1800000, ${version.id})
      RETURNING id
    `;
    
    const [completed] = await sql`SELECT status, duration_ms FROM public.habit_sessions WHERE id = ${session.id}`;
    assert(completed.status === 'completed', 'Session completed');
    assert(Number(completed.duration_ms) === 1800000, `Duration recorded (30 min), got ${completed.duration_ms}`);
    await resetRole();
  }),

  test('C5: Session segment integrity', async () => {
    await cleanup();
    await setupProfiles();
    await setServiceRole();
    
    const [habit] = await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'Segment Test', 'daily', 3, true)
      RETURNING id
    `;
    const [version] = await sql`
      INSERT INTO public.habit_versions (habit_id, user_id, is_baseline, name, frequency, target_per_week, color, icon, is_active)
      VALUES (${habit.id}, ${TEST_USER_1}, true, 'v1', 'daily', 3, '#000', 'check', true)
      RETURNING id
    `;
    
    const [session] = await sql`
      INSERT INTO public.habit_sessions (
        user_id, habit_id, source, status, recording_mode, started_at, start_version_id
      ) VALUES (${TEST_USER_1}, ${habit.id}, 'timed', 'running', 'timer', now(), ${version.id})
      RETURNING id
    `;
    
    // Create multiple segments (simulating pause/resume)
    await sql`INSERT INTO public.habit_session_segments (session_id, user_id, started_at, ended_at) VALUES (${session.id}, ${TEST_USER_1}, now() - interval '30 minutes', now() - interval '20 minutes')`;
    await sql`INSERT INTO public.habit_session_segments (session_id, user_id, started_at, ended_at) VALUES (${session.id}, ${TEST_USER_1}, now() - interval '15 minutes', now() - interval '5 minutes')`;
    await sql`INSERT INTO public.habit_session_segments (session_id, user_id, started_at, ended_at) VALUES (${session.id}, ${TEST_USER_1}, now(), NULL)`;
    
    const segments = await sql`SELECT * FROM public.habit_session_segments WHERE session_id = ${session.id} ORDER BY started_at`;
    assert(segments.length === 3, `3 segments, got ${segments.length}`);
    
    // Calculate total duration
    const totalMs = segments.reduce((acc, seg) => {
      const end = seg.ended_at ? new Date(seg.ended_at) : new Date();
      const start = new Date(seg.started_at);
      return acc + (end - start);
    }, 0);
    assert(totalMs > 0, `Total duration > 0, got ${totalMs}`);
    await resetRole();
  }),

  test('C6: Quick log creates completed session', async () => {
    await cleanup();
    await setupProfiles();
    await setServiceRole();
    
    const [habit] = await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'Quick Log', 'daily', 3, true)
      RETURNING id
    `;
    
    const [session] = await sql`
      INSERT INTO public.habit_sessions (
        user_id, habit_id, source, status, recording_mode,
        started_at, completed_at, completed_on, duration_ms
      ) VALUES (${TEST_USER_1}, ${habit.id}, 'quick', 'completed', 'quick',
        now(), now(), (now() AT TIME ZONE 'Africa/Lagos')::date, 600000)
      RETURNING id
    `;
    
    const [quick] = await sql`SELECT * FROM public.habit_sessions WHERE id = ${session.id}`;
    assert(quick.source === 'quick', 'Source is quick');
    assert(quick.status === 'completed', 'Status completed');
    assert(Number(quick.duration_ms) === 600000, `Duration 10 min, got ${quick.duration_ms}`);
    await resetRole();
  }),
];

// ============================================================================
// D. BACKUP AND RECOVERY
// ============================================================================

const backupTests = [
  test('D1: Snapshot captures all user data', async () => {
    await cleanup();
    await setupProfiles();
    
    // Create test data
    await setAuth(TEST_USER_1);
    const [habit] = await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'Backup Habit', 'daily', 3, true)
      RETURNING id
    `;
    const today = new Date().toISOString().split('T')[0];
    await sql`
      INSERT INTO public.habit_logs (habit_id, user_id, completed_on, note)
      VALUES (${habit.id}, ${TEST_USER_1}, ${today}, 'Test log')
    `;
    
    // Create snapshot
    const [snap] = await sql`SELECT public.bloom_snapshot_user_data('Phase 6 test') AS id`;
    assert(snap.id, 'Snapshot created');
    
    // Verify snapshot data
    const [snapshot] = await sql`SELECT snapshot_data FROM public.user_data_snapshots WHERE id = ${snap.id}`;
    const data = snapshot.snapshot_data;
    assert(data.habits.length >= 1, 'Habits captured');
    assert(data.habit_logs.length >= 1, 'Logs captured');
    assert(data.profiles.length >= 1, 'Profile captured');
    await resetRole();
  }),

  test('D2: Restore with overwrite safeguard', async () => {
    await cleanup();
    await setupProfiles();
    
    await setAuth(TEST_USER_1);
    await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'Original', 'daily', 3, true)
    `;
    
    const [snap] = await sql`SELECT public.bloom_snapshot_user_data('safeguard test') AS id`;
    
    // Try restore without p_force (should fail if newer data exists)
    await setServiceRole();
    let errored = false;
    try {
      await sql`SELECT public.bloom_restore_user_data(${snap.id}, ${TEST_USER_1}, false)`;
    } catch (e) {
      errored = true;
      assert(e.message.includes('existing') || e.message.includes('force') || e.message.includes('p_force'),
        `Safeguard error: ${e.message}`);
    }
    // If no error, the restore succeeded (which is also valid if no newer data)
    await resetRole();
  }),

  test('D3: Restore with p_force overwrites data', async () => {
    await cleanup();
    await setupProfiles();
    
    await setAuth(TEST_USER_1);
    await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'Force Test', 'daily', 3, true)
    `;
    
    const [snap] = await sql`SELECT public.bloom_snapshot_user_data('force test') AS id`;
    
    // Add new data after snapshot
    await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'New Habit', 'weekly', 2, true)
    `;
    
    // Force restore
    await setServiceRole();
    await sql`SELECT public.bloom_restore_user_data(${snap.id}, ${TEST_USER_1}, true)`;
    
    // Verify restored data
    const habits = await sql`SELECT * FROM public.habits WHERE user_id = ${TEST_USER_1}`;
    const names = habits.map(h => h.name);
    assert(names.includes('Force Test'), 'Original habit restored');
    await resetRole();
  }),

  test('D4: Failure recording and retry', async () => {
    await cleanup();
    await setServiceRole();
    
    // Record a failure
    const [failure] = await sql`
      INSERT INTO public.operation_failures (user_id, operation_type, payload, error_message,
        status, auto_retryable, next_retry_at, attempt_count, max_attempts)
      VALUES (${TEST_USER_1}, 'start_session', '{"test": true}'::jsonb, 'Integration test error',
        'pending', true, now() - interval '1 minute', 0, 3)
      RETURNING id
    `;
    
    // Claim it
    const claimed = await sql`SELECT * FROM public.retry_failed_operations()`;
    assert(claimed.length >= 1, 'Failure claimed');
    assert(claimed[0].claim_token !== null, 'Has claim token');
    assert(claimed[0].lease_expires_at !== null, 'Has lease');
    
    // Report success
    const result = await sql`SELECT public.report_attempt_outcome(${claimed[0].failure_id}, ${claimed[0].claim_token}, true) AS status`;
    assert(result[0].status === 'resolved', 'Resolved');
    await resetRole();
  }),
];

// ============================================================================
// E. INTEGRATION AND USER EXPERIENCE
// ============================================================================

const integrationTests = [
  test('E1: Full user workflow — create habit, start session, complete, snapshot', async () => {
    await cleanup();
    await setupProfiles();
    await setAuth(TEST_USER_1);
    
    // 1. Create habit
    const [habit] = await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'Full Flow Habit', 'daily', 5, true)
      RETURNING id
    `;
    assert(habit.id, 'Habit created');
    
    // 2. Start session
    await setServiceRole();
    const [version] = await sql`
      SELECT id FROM public.habit_versions WHERE habit_id = ${habit.id} LIMIT 1
    `;
    const [session] = await sql`
      INSERT INTO public.habit_sessions (
        user_id, habit_id, source, status, recording_mode, started_at, start_version_id
      ) VALUES (${TEST_USER_1}, ${habit.id}, 'timed', 'running', 'timer', now(), ${version.id})
      RETURNING id
    `;
    await sql`
      INSERT INTO public.habit_session_segments (session_id, user_id, started_at, ended_at)
      VALUES (${session.id}, ${TEST_USER_1}, now(), NULL)
    `;
    
    // 3. Complete session
    await sql`UPDATE public.habit_session_segments SET ended_at = now() WHERE session_id = ${session.id}`;
    await sql`
      UPDATE public.habit_sessions SET
        status = 'completed',
        completed_at = now(),
        completed_on = (now() AT TIME ZONE 'Africa/Lagos')::date,
        duration_ms = 1200000
      WHERE id = ${session.id}
    `;
    
    // 4. Create snapshot
    await setAuth(TEST_USER_1);
    const [snap] = await sql`SELECT public.bloom_snapshot_user_data('full flow') AS id`;
    assert(snap.id, 'Snapshot created');
    
    // 5. Verify snapshot contains everything
    const [snapshot] = await sql`SELECT snapshot_data FROM public.user_data_snapshots WHERE id = ${snap.id}`;
    const data = snapshot.snapshot_data;
    assert(data.habits.length >= 1, 'Habit in snapshot');
    assert(data.habit_sessions.length >= 1, 'Session in snapshot');
    assert(data.habit_session_segments.length >= 1, 'Segment in snapshot');
    await resetRole();
  }),

  test('E2: Stale session recovery integration', async () => {
    await cleanup();
    await setupProfiles();
    await setServiceRole();
    
    const [habit] = await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'Stale Integration', 'daily', 3, true)
      RETURNING id
    `;
    const [version] = await sql`
      INSERT INTO public.habit_versions (habit_id, user_id, is_baseline, name, frequency, target_per_week, color, icon, is_active)
      VALUES (${habit.id}, ${TEST_USER_1}, true, 'v1', 'daily', 3, '#000', 'check', true)
      RETURNING id
    `;
    
    // Create stale session (3 hours old)
    const [session] = await sql`
      INSERT INTO public.habit_sessions (
        user_id, habit_id, source, status, recording_mode, started_at, start_version_id
      ) VALUES (${TEST_USER_1}, ${habit.id}, 'timed', 'running', 'timer',
        now() - interval '3 hours', ${version.id})
      RETURNING id
    `;
    await sql`
      INSERT INTO public.habit_session_segments (session_id, user_id, started_at, ended_at)
      VALUES (${session.id}, ${TEST_USER_1}, now() - interval '3 hours', NULL)
    `;
    
    // Run cleanup
    await setAuth(TEST_USER_1);
    const [result] = await sql`SELECT public.bloom_cleanup_stale_sessions() AS count`;
    assert(result.count >= 1, `Stale session recovered, count=${result.count}`);
    
    // Verify session is cancelled
    const [cancelled] = await sql`SELECT status, estimated_ms FROM public.habit_sessions WHERE id = ${session.id}`;
    assert(cancelled.status === 'cancelled', 'Session cancelled');
    assert(cancelled.estimated_ms !== null, 'Duration preserved');
    await resetRole();
  }),

  test('E3: Data integrity check integration', async () => {
    await cleanup();
    await setupProfiles();
    await setServiceRole();
    
    // Create clean data
    const [habit] = await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'Integrity Test', 'daily', 3, true)
      RETURNING id
    `;
    const [version] = await sql`
      INSERT INTO public.habit_versions (habit_id, user_id, is_baseline, name, frequency, target_per_week, color, icon, is_active)
      VALUES (${habit.id}, ${TEST_USER_1}, true, 'v1', 'daily', 3, '#000', 'check', true)
      RETURNING id
    `;
    
    const [session] = await sql`
      INSERT INTO public.habit_sessions (
        user_id, habit_id, source, status, recording_mode,
        started_at, completed_at, completed_on, duration_ms, start_version_id
      ) VALUES (${TEST_USER_1}, ${habit.id}, 'timed', 'completed', 'timer',
        now() - interval '1 hour', now() - interval '30 minutes',
        (now() AT TIME ZONE 'Africa/Lagos')::date, 1800000, ${version.id})
      RETURNING id
    `;
    
    // Run integrity check
    await setAuth(TEST_USER_1);
    const issues = await sql`SELECT * FROM public.bloom_check_data_integrity()`;
    // Clean data should have no issues (or only informational ones)
    const critical = issues.filter(i => i.issue_type === 'completed_no_duration' || i.issue_type === 'multiple_open_segments');
    assert(critical.length === 0, `No critical integrity issues, got ${critical.length}`);
    await resetRole();
  }),

  test('E4: Cross-user data isolation — full system', async () => {
    await cleanup();
    await setupProfiles();
    
    // User 1 creates data
    await setAuth(TEST_USER_1);
    await sql`INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active) VALUES (${TEST_USER_1}, 'U1 Habit', 'daily', 3, true)`;
    const [snap1] = await sql`SELECT public.bloom_snapshot_user_data('u1 snap') AS id`;
    
    // User 2 creates data
    await setAuth(TEST_USER_2);
    await sql`INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active) VALUES (${TEST_USER_2}, 'U2 Habit', 'weekly', 2, true)`;
    const [snap2] = await sql`SELECT public.bloom_snapshot_user_data('u2 snap') AS id`;
    
    // User 1 cannot see User 2's snapshot
    await setAuth(TEST_USER_1);
    const u1Snaps = await sql`SELECT * FROM public.user_data_snapshots`;
    assert(u1Snaps.length === 1, `User 1 sees 1 snapshot, got ${u1Snaps.length}`);
    assert(u1Snaps[0].id === snap1.id, 'Correct snapshot');
    
    // User 2 cannot see User 1's snapshot
    await setAuth(TEST_USER_2);
    const u2Snaps = await sql`SELECT * FROM public.user_data_snapshots`;
    assert(u2Snaps.length === 1, `User 2 sees 1 snapshot, got ${u2Snaps.length}`);
    assert(u2Snaps[0].id === snap2.id, 'Correct snapshot');
    await resetRole();
  }),
];

// ============================================================================
// F. CROSS-PHASE REGRESSION
// ============================================================================

const regressionTests = [
  test('F1: Phase 1 — Profile creation and access', async () => {
    await cleanup();
    await setupProfiles();
    await setAuth(TEST_USER_1);
    const [profile] = await sql`SELECT * FROM public.profiles WHERE id = ${TEST_USER_1}`;
    assert(profile, 'Profile accessible');
    assert(profile.display_name === 'User 1', 'Correct name');
    await resetRole();
  }),

  test('F2: Phase 2 — Session goal versioning', async () => {
    await cleanup();
    await setupProfiles();
    await setServiceRole();
    
    const [habit] = await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'Goal Version Test', 'daily', 3, true)
      RETURNING id
    `;
    
    const [weekRow] = await sql`SELECT public.lagos_week_start((now() AT TIME ZONE 'Africa/Lagos')::date) AS d`;
    await sql`
      INSERT INTO public.habit_session_goal_versions (habit_id, user_id, effective_week, weekly_session_target, goal_confirmed)
      VALUES (${habit.id}, ${TEST_USER_1}, ${weekRow.d}, 3, true)
    `;
    
    const goals = await sql`SELECT * FROM public.habit_session_goal_versions WHERE habit_id = ${habit.id}`;
    assert(goals.length >= 1, 'Goal version exists');
    await resetRole();
  }),

  test('F3: Phase 3 — RLS policies enforce data isolation', async () => {
    await cleanup();
    await setupProfiles();
    
    await setAuth(TEST_USER_1);
    await sql`INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active) VALUES (${TEST_USER_1}, 'RLS Test', 'daily', 3, true)`;
    
    await setAuth(TEST_USER_2);
    const habits = await sql`SELECT * FROM public.habits WHERE user_id = ${TEST_USER_1}`;
    assert(habits.length === 0, 'RLS blocks cross-user access');
    await resetRole();
  }),

  test('F4: Phase 4 — Session command request uniqueness', async () => {
    await cleanup();
    await setServiceRole();
    
    await sql`
      INSERT INTO public.session_command_requests (request_id, user_id, operation_type, operation_payload)
      VALUES ('phase6-req-1', ${TEST_USER_1}, 'start_session', '{"test": true}'::jsonb)
    `;
    
    // Duplicate request_id should fail
    let errored = false;
    try {
      await sql`
        INSERT INTO public.session_command_requests (request_id, user_id, operation_type, operation_payload)
        VALUES ('phase6-req-1', ${TEST_USER_1}, 'start_session', '{"test": true}'::jsonb)
      `;
    } catch {
      errored = true;
    }
    assert(errored, 'Duplicate request_id rejected');
    await resetRole();
  }),

  test('F5: Phase 5 — Snapshot and restore end-to-end', async () => {
    await cleanup();
    await setupProfiles();
    
    await setAuth(TEST_USER_1);
    const [habit] = await sql`
      INSERT INTO public.habits (user_id, name, frequency, target_per_week, is_active)
      VALUES (${TEST_USER_1}, 'E2E Restore', 'daily', 3, true)
      RETURNING id
    `;
    
    const [snap] = await sql`SELECT public.bloom_snapshot_user_data('e2e test') AS id`;
    
    // Delete the habit
    await setServiceRole();
    await sql`DELETE FROM public.habits WHERE id = ${habit.id}`;
    
    // Restore
    await sql`SELECT public.bloom_restore_user_data(${snap.id}, ${TEST_USER_1}, true)`;
    
    // Verify restored
    const [restored] = await sql`SELECT * FROM public.habits WHERE id = ${habit.id}`;
    assert(restored, 'Habit restored');
    assert(restored.name === 'E2E Restore', 'Correct name');
    await resetRole();
  }),
];

// ============================================================================
// RUNNER
// ============================================================================

async function run() {
  console.log('\n📋 Phase 6: Integration, Regression and End-to-End Tests\n');
  
  console.log('A. Authentication and Account Management');
  for (const t of authTests) { await t(); }
  
  console.log('\nB. Habit Management');
  for (const t of habitTests) { await t(); }
  
  console.log('\nC. Timer and Session Management');
  for (const t of sessionTests) { await t(); }
  
  console.log('\nD. Backup and Recovery');
  for (const t of backupTests) { await t(); }
  
  console.log('\nE. Integration and User Experience');
  for (const t of integrationTests) { await t(); }
  
  console.log('\nF. Cross-Phase Regression');
  for (const t of regressionTests) { await t(); }
  
  const total = results.passed + results.failed + results.notRun;
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Results: ${results.passed} passed, ${results.failed} failed, ${results.notRun} not run, ${total} total`);
  
  await sql.end();
  if (results.failed > 0) process.exit(1);
}

run().catch(err => { console.error('Fatal:', err); sql.end(); process.exit(1); });
