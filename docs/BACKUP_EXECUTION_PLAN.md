# Bloom Habit Tracker — Corrected Backup Execution Plan

**Date:** 2026-12-01  
**Project:** Habit-Tracker (`retkelaxegvlkuzhgosz`)  
**Status:** PLAN CORRECTED — AWAITING AUTHORIZATION

---

## 1. Backup Coverage

### 1.1 Application Data (public schema) — CAPTURED

| Object Type | Count | Details |
|-------------|-------|---------|
| Tables | 11 | profiles, habits, habit_logs, habit_versions, habit_sessions, habit_session_segments, habit_session_goal_versions, session_command_requests, incomplete_deletions, operation_failures, user_data_snapshots |
| Functions | 28 | 25 distinct names (bloom_quick_log has 2 overloaded signatures) + handle_new_user + handle_updated_at |
| Triggers (on public tables) | 4 | on_profiles_updated, on_habits_updated, on_habit_version_changed, on_segment_insert |
| RLS policies | 30+ | All SELECT/INSERT/UPDATE/DELETE policies for authenticated, anon, service_role |
| Sequences | 7 | With current values preserved |
| Foreign keys (intra-public) | 8 | Between public tables |
| Foreign keys (to auth.users) | 9 | All user_id columns reference auth.users |
| Indexes | All | Including composite and unique indexes |

### 1.2 Supabase-Managed Data — NOT CAPTURED

| Schema | Contents | Impact |
|--------|----------|--------|
| `auth` | User accounts, sessions, MFA factors, refresh tokens | User authentication state not backed up. Supabase Auth manages this independently. |
| `storage` | File objects, buckets | Not used by Bloom currently. No impact. |
| `realtime` | Subscriptions, channels | Ephemeral state. No impact. |
| `supabase_migrations` | Migration history (schema_migrations table) | Captured separately (see Section 1.4). |
| `vault` | Encrypted secrets | Not used by Bloom. No impact. |
| Extensions | pgcrypto, pgjwt, etc. | Managed by Supabase platform. Recreated automatically. |

### 1.3 Cross-Schema Dependencies — PARTIALLY CAPTURED

**Critical finding:** The `--schema=public` dump captures function bodies and RLS policy expressions that reference `auth.uid()` (50 references), but does NOT capture:

| Dependency | Captured? | Restore Impact |
|------------|-----------|----------------|
| FK constraints → `auth.users(id)` | ✅ Yes (9 constraints) | Fails if `auth` schema absent |
| `auth.uid()` in function bodies | ✅ Yes (inside public functions) | Fails if `auth` schema absent |
| `auth.uid()` in RLS policies | ✅ Yes (inside public policies) | Fails if `auth` schema absent |
| Trigger `on_auth_user_created` on `auth.users` | ❌ **NOT captured** | Must be recreated manually after restore |
| `handle_new_user()` function | ✅ Yes (defined in public) | Restored, but trigger calling it is missing |

**The trigger `on_auth_user_created`** fires `public.handle_new_user()` after INSERT on `auth.users` to auto-create profile records. This trigger is defined ON `auth.users` (auth schema), so `pg_dump --schema=public` does not include it. It must be recreated manually after restore:

```sql
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### 1.4 Function Count Resolution

| Source | Count | Explanation |
|--------|-------|-------------|
| Migration files: `CREATE FUNCTION` statements | 47 | Includes multiple `CREATE OR REPLACE` for same function across migrations |
| Migration files: distinct function names | 25 | Unique public function names |
| Local test DB: `information_schema.routines` | 28 | 25 + handle_new_user + handle_updated_at + bloom_quick_log (2 overloads) |
| pg_dump TOC entries | 28 | Matches local test DB |

**Conclusion:** 28 functions will be in the backup. The "47" was counting redefinitions, not distinct functions.

### 1.5 Migration History

**Recommendation:** Include `supabase_migrations` schema in a separate dump.

The `supabase_migrations.schema_migrations` table records which migrations have been applied. Including it allows verification that the restored database matches the expected migration state.

```bash
# Separate dump for migration history
pg_dump ... --schema=supabase_migrations --no-owner --no-privileges -Fc \
  -f bloom_migrations_HISTORY.dump
```

**Restore:** This schema is restored AFTER the public schema and BEFORE running any new migrations. It allows the Supabase migration system to recognize previously applied migrations.

---

## 2. Restore Safety

### 2.1 NEVER Run `pg_restore --clean` Against Production

**Removed from plan.** Running `pg_restore --clean` against the live Supabase database would DROP all public tables before recreating them, destroying any data created since the backup. This is unacceptable as a routine recovery step.

### 2.2 Safe Restoration Test (Disposable Local Database)

The only safe way to verify a backup is to restore it into an isolated, disposable local database:

```bash
# Step 1: Create disposable test database
createdb -h localhost bloom_restore_test

# Step 2: Create auth schema stub (required for FK constraints)
psql -h localhost -d bloom_restore_test -c "
  CREATE SCHEMA IF NOT EXISTS auth;
  CREATE TABLE IF NOT EXISTS auth.users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid()
  );
  CREATE OR REPLACE FUNCTION auth.uid() RETURNS uuid
  LANGUAGE sql STABLE AS \$\$ SELECT '00000000-0000-0000-0000-000000000001'::uuid; \$\$;
"

# Step 3: Restore public schema from backup
pg_restore -h localhost -d bloom_restore_test \
  --schema=public --no-owner --no-privileges \
  bloom_backup_YYYYMMDD.dump

# Step 4: Restore migration history
pg_restore -h localhost -d bloom_restore_test \
  --schema=supabase_migrations --no-owner --no-privileges \
  bloom_migrations_HISTORY.dump

# Step 5: Recreate the missing auth trigger
psql -h localhost -d bloom_restore_test -c "
  CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
"

# Step 6: Verify restoration
psql -h localhost -d bloom_restore_test -c "
  SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename;
  SELECT COUNT(*) as functions FROM information_schema.routines WHERE routine_schema='public';
  SELECT COUNT(*) as policies FROM pg_policies WHERE schemaname='public';
  SELECT version, name FROM supabase_migrations.schema_migrations ORDER BY version;
"

# Step 7: Dispose
dropdb -h localhost bloom_restore_test
```

### 2.3 Restoring to the Existing Supabase Project

**IMPORTANT:** Restoration to the live Supabase project is a last-resort operation. All restoration testing must first be validated in a disposable local database (Section 2.2).

Two distinct recovery scenarios exist:

#### Scenario A: Data-Only Recovery (Schema Intact)

Use when the database schema is intact but application data needs to be restored to a previous state. This does NOT recreate schema objects.

```bash
# 1. Create a fresh backup first (safety net before any destructive operation)
pg_dump ... --schema=public -Fc -f pre_restore_safety.dump

# 2. Truncate tables in reverse dependency order (data only)
psql ... -c "
  TRUNCATE user_data_snapshots, operation_failures, incomplete_deletions,
    session_command_requests, habit_session_goal_versions, habit_session_segments,
    habit_sessions, habit_logs, habit_versions, habits, profiles CASCADE;
"

# 3. Restore data only (no schema changes)
pg_restore ... --schema=public --data-only --no-owner --no-privileges \
  bloom_backup_YYYYMMDD.dump

# 4. Reset sequences to match restored data
psql ... -c "
  SELECT setval('habit_versions_id_seq', COALESCE(MAX(id), 1)) FROM habit_versions;
  SELECT setval('habit_sessions_id_seq', COALESCE(MAX(id), 1)) FROM habit_sessions;
  -- Repeat for all 7 sequences
"
```

**Limitations:** Cannot repair damaged schema, missing functions, broken triggers, or corrupted RLS policies.

#### Scenario B: Complete Database Restoration (Schema + Data)

Use when schema objects are damaged, missing, or corrupted. This recreates everything: tables, functions, triggers, indexes, constraints, sequences, RLS policies, and data.

**Prerequisites:**
- The `auth` schema must exist (it does in Supabase — managed by Supabase Auth)
- The `auth.users` table must exist with the `id uuid PRIMARY KEY` column
- The `auth.uid()` function must exist
- Supabase-managed schemas (auth, storage, realtime) must be intact

**Complete restoration sequence:**
```bash
# 1. Create a fresh backup first (safety net)
pg_dump ... --schema=public -Fc -f pre_restore_safety.dump

# 2. Drop all public schema objects (complete reset)
psql ... -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"

# 3. Re-grant base permissions
psql ... -c "
  GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
  GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
  GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
  GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;
"

# 4. Restore complete public schema (schema + data + functions + triggers + RLS + indexes)
pg_restore ... --schema=public --no-owner --no-privileges \
  bloom_backup_YYYYMMDD.dump

# 5. Restore migration history
pg_restore ... --schema=supabase_migrations --no-owner --no-privileges \
  bloom_migrations_HISTORY_YYYYMMDD.dump

# 6. Recreate the missing auth trigger (not captured by --schema=public)
psql ... -c "
  CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
"

# 7. Verify complete restoration
psql ... -c "
  SELECT COUNT(*) as tables FROM pg_tables WHERE schemaname='public';
  SELECT COUNT(*) as functions FROM information_schema.routines WHERE routine_schema='public';
  SELECT COUNT(*) as policies FROM pg_policies WHERE schemaname='public';
  SELECT COUNT(*) as triggers FROM pg_trigger t JOIN pg_class c ON t.tgrelid = c.oid
    JOIN pg_namespace n ON c.relnamespace = n.oid WHERE n.nspname='public';
  SELECT COUNT(*) as sequences FROM information_schema.sequences WHERE sequence_schema='public';
"
# Expected: 11 tables, 28 functions, 30+ policies, 4 triggers, 7 sequences
```

#### Handling Supabase-Managed Dependencies

| Dependency | Handling |
|------------|----------|
| `auth` schema | Already exists in Supabase (managed by Supabase Auth). No action needed. |
| `auth.users` table | Already exists. Foreign keys from 9 public tables will resolve. |
| `auth.uid()` function | Already exists. RLS policies and SECURITY DEFINER functions will work. |
| `on_auth_user_created` trigger | **NOT in backup** (defined ON auth.users, outside public schema). Must be recreated manually (Step 6 above). |
| `handle_new_user()` function | **IS in backup** (defined in public schema). Restored automatically. |
| Supabase extensions (pgcrypto, etc.) | Managed by Supabase platform. Not in backup. Automatically available. |
| Migration history | Restored from separate `supabase_migrations` dump (Step 5 above). |

#### When NOT to Restore

- If the issue is a single corrupted row → use targeted SQL fix, not full restore
- If the issue is a misconfigured RLS policy → fix the policy directly
- If the issue is a failing function → update the function via migration
- If Supabase Auth is broken → contact Supabase support (not a database issue)

**Full restoration is appropriate only for:**
- Catastrophic data loss affecting multiple tables
- Schema corruption preventing normal operations
- Accidental mass deletion of application data
- Failed migration that damaged multiple schema objects

---

## 3. Encryption and Integrity

### 3.1 Encryption Procedure

```bash
# Encrypt with GPG (symmetric AES-256)
# Passphrase is entered interactively — NEVER in commands or files
gpg --symmetric --cipher-algo AES256 --output bloom_backup_YYYYMMDD.dump.gpg \
  bloom_backup_YYYYMMDD.dump

# Remove unencrypted copy immediately
rm bloom_backup_YYYYMMDD.dump
```

**Passphrase rules:**
- Enter interactively when prompted by GPG
- NEVER include in commands, environment variables, logs, or chat messages
- Store in a secure password manager separate from the backup file
- Required for decryption — loss means backup is unrecoverable

### 3.2 Integrity Verification Checklist

All four steps must pass before the backup is considered valid:

```bash
# Step 1: SHA-256 checksum (record immediately after creation)
sha256sum bloom_backup_YYYYMMDD.dump > bloom_backup_YYYYMMDD.sha256
# Store checksum separately from backup

# Step 2: Archive listing (after decryption)
gpg --decrypt bloom_backup_YYYYMMDD.dump.gpg > /tmp/verify_dump.dump
pg_restore -l /tmp/verify_dump.dump | head -15
# Verify: Archive created at [date], Format: CUSTOM, Dumped from: 17.x

# Step 3: Object count verification
pg_restore -l /tmp/verify_dump.dump | grep " TABLE " | wc -l
# Expected: 11

pg_restore -l /tmp/verify_dump.dump | grep " FUNCTION " | wc -l
# Expected: 28

pg_restore -l /tmp/verify_dump.dump | grep " POLICY " | wc -l
# Expected: 30+

pg_restore -l /tmp/verify_dump.dump | grep " TRIGGER " | wc -l
# Expected: 4

# Step 4: Isolated restore test (Section 2.2)
# Restore to disposable local database and verify all objects present
```

### 3.3 Post-Verification Cleanup

```bash
# Remove temporary decrypted file immediately
rm /tmp/verify_dump.dump
```

---

## 4. Credential Protection

### 4.1 Secure Password Provision

**Recommended method: `.pgpass` file**

The PostgreSQL `.pgpass` file provides credentials without exposing them in commands, environment variables, or process lists:

```bash
# Create .pgpass file (permissions MUST be 0600)
touch ~/.pgpass
chmod 0600 ~/.pgpass

# Add connection entry (user enters password manually, NOT via chat)
# Format: hostname:port:database:username:password
echo "db.retkelaxegvlkuzhgosz.supabase.co:5432:postgres:postgres:<ENTER_PASSWORD_HERE>" >> ~/.pgpass

# pg_dump will read credentials from .pgpass automatically
# No PGPASSWORD needed in commands
```

**Alternative: Interactive prompt**

```bash
# pg_dump -W forces interactive password prompt
pg_dump -W -h db.retkelaxegvlkuzhgosz.supabase.co -p 5432 -U postgres -d postgres \
  --schema=public --no-owner --no-privileges -Fc \
  -f bloom_backup.dump
# Password entered interactively, not visible in commands or history
```

### 4.2 Confirmed Credential Method for Actual Execution

The actual backup command will use `pg_dump -W` (interactive password prompt):

```bash
# -W forces an interactive password prompt at the terminal
# Password is typed directly — not visible in commands, shell history, or process list
pg_dump -W \
  -h db.retkelaxegvlkuzhgosz.supabase.co \
  -p 5432 \
  -U postgres \
  -d postgres \
  --schema=public \
  --no-owner \
  --no-privileges \
  -Fc \
  -f backups/bloom_backup_$(date +%Y%m%d_%H%M%S).dump
```

**Why `-W` (interactive prompt):**
- Password is entered at the terminal prompt, not in the command line
- Does NOT appear in shell history (`~/.bash_history`)
- Does NOT appear in `/proc/*/cmdline` or process listings
- Does NOT appear in Arena chat, logs, or any workspace file
- Does NOT require creating a `.pgpass` file on disk

**Confirmed: No password will be exposed in chat, logs, shell history, or repository files.**

### 4.3 What NOT to Do

- ❌ Never paste database password in Arena chat
- ❌ Never set `PGPASSWORD` in environment (visible in `/proc/*/environ`)
- ❌ Never include password in scripts committed to source control
- ❌ Never include password in `.env` files
- ❌ Never request the password from the user in chat
- ❌ Never write password to any file in the workspace

---

## 5. Backup Storage

### 5.1 Persistent Location

The encrypted backup will be saved to:

```
/home/user/habit-tracker/backups/bloom_backup_YYYYMMDD_HHMMSS.dump.gpg
/home/user/habit-tracker/backups/bloom_migrations_HISTORY_YYYYMMDD.dump.gpg
/home/user/habit-tracker/backups/bloom_backup_YYYYMMDD.sha256
```

This path is within the persistent workspace and will survive across messages.

### 5.2 User Retrieval — Confirmed

The backup archive **can be downloaded from the workspace and stored independently:**

- Files in `/home/user/habit-tracker/backups/` are accessible via the Arena workspace file viewer
- The user can download the encrypted `.gpg` files and `.sha256` checksums directly
- Once downloaded, the backup is fully independent of the workspace — it can be decrypted and restored on any machine with `pg_restore` 17.x and GPG installed
- The encrypted backup contains no workspace-specific paths or dependencies

**Deliverable files:**
| File | Purpose |
|------|---------|
| `bloom_backup_YYYYMMDD_HHMMSS.dump.gpg` | Encrypted application data backup |
| `bloom_migrations_HISTORY_YYYYMMDD.dump.gpg` | Encrypted migration history backup |
| `bloom_backup_YYYYMMDD.sha256` | SHA-256 checksum for integrity verification |
| `bloom_migrations_HISTORY_YYYYMMDD.sha256` | SHA-256 checksum for migration history |

### 5.3 Storage Redundancy Recommendation

The workspace is NOT a permanent backup solution. After creation:

1. **Download** the encrypted backup files from the workspace
2. **Store** in at least one external location:
   - Encrypted cloud storage (e.g., Google Drive, Dropbox with client-side encryption)
   - Password manager secure notes (for checksum and metadata)
   - Offline USB drive (for air-gapped backup)
3. **Record** the backup metadata (date, size, checksum) in a secure document
4. **Delete** from workspace after confirmed external storage

---

## 6. Final Recommendation

### 6.1 What This Backup Protects

✅ **All application data** — 11 tables containing habits, logs, sessions, segments, goals, versions, snapshots, failure records, and deletion tracking  
✅ **All business logic** — 28 functions including session lifecycle, backup/restore, integrity checks, stale recovery, and account deletion  
✅ **All security policies** — 30+ RLS policies enforcing user data isolation  
✅ **All triggers** — 4 triggers for updated_at timestamps, version tracking, and segment validation  
✅ **All sequences** — 7 identity sequences with current values preserved  
✅ **Migration history** — Separate dump of `supabase_migrations` schema  

### 6.2 What This Backup Does NOT Protect

❌ **Supabase Auth accounts** — User email/password credentials, sessions, MFA factors (managed by Supabase Auth platform)  
❌ **Storage files** — Not used by Bloom (no impact)  
❌ **Realtime subscriptions** — Ephemeral state (no impact)  
❌ **Supabase platform configuration** — API keys, auth settings, email templates, domain settings (stored in Supabase Dashboard, not database)  
❌ **Point-in-time recovery** — Backup captures state at execution time only  
❌ **The `on_auth_user_created` trigger** — Must be recreated manually after restore  

### 6.3 Remaining Recovery Limitations

| Limitation | Severity | Mitigation |
|------------|----------|------------|
| Auth accounts not backed up | Medium | Supabase Auth persists independently; users can reset passwords |
| `on_auth_user_created` trigger missing from dump | Low | One-line SQL to recreate; documented in restore procedure |
| No automatic scheduling | Low | Manual process; set calendar reminder |
| Point-in-time recovery unavailable | Low | Application has low write volume; frequent manual backups reduce gap |
| Free Plan projects may pause | Low | Verify ACTIVE_HEALTHY before backup; restore paused project first |

### 6.4 Corrected Execution Procedure

```
STEP 1: PREPARE
├── 1a. Create backups/ directory in workspace
├── 1b. Verify pg_dump version matches Supabase (17.x)
├── 1c. Verify project is ACTIVE_HEALTHY (via Supabase Dashboard, read-only)
└── 1d. Confirm network connectivity to Supabase host (port 5432)

STEP 2: DUMP (interactive password prompt via -W flag)
├── 2a. pg_dump -W --schema=public --no-owner --no-privileges -Fc
│       → backups/bloom_backup_YYYYMMDD_HHMMSS.dump
│       Password entered at terminal prompt. Not in chat, logs, or history.
├── 2b. pg_dump -W --schema=supabase_migrations --no-owner --no-privileges -Fc
│       → backups/bloom_migrations_HISTORY_YYYYMMDD_HHMMSS.dump
│       Same interactive password prompt.
└── 2c. Record file sizes and timestamps

STEP 3: CHECKSUM
├── 3a. sha256sum bloom_backup → .sha256 file
└── 3b. sha256sum bloom_migrations_HISTORY → .sha256 file

STEP 4: ENCRYPT (interactive passphrase prompt)
├── 4a. gpg --symmetric --cipher-algo AES256 bloom_backup.dump
├── 4b. gpg --symmetric --cipher-algo AES256 bloom_migrations_HISTORY.dump
├── 4c. rm unencrypted .dump files immediately
└── 4d. Passphrase entered interactively at terminal. Never in commands or files.

STEP 5: VERIFY (local only, no hosted connection)
├── 5a. Decrypt to /tmp/ (interactive passphrase)
├── 5b. pg_restore -l (archive listing) — verify TOC counts
├── 5c. Create disposable local database
├── 5d. Create auth schema stub in disposable database
├── 5e. pg_restore --schema=public into disposable database
├── 5f. Verify: 11 tables, 28 functions, 30+ policies, 4 triggers, 7 sequences
├── 5g. Recreate on_auth_user_created trigger in disposable database
├── 5h. dropdb disposable test database
└── 5i. rm /tmp/ decrypted files

STEP 6: DELIVER
├── 6a. Confirm encrypted files in backups/ directory
├── 6b. Report: file sizes, checksums, object counts, verification results
├── 6c. Present encrypted files to user for download
├── 6d. Provide checksums for external verification
└── 6e. Recommend external storage locations
```

### 6.5 Verification Checklist

- [ ] pg_dump version matches Supabase PostgreSQL version (17.x)
- [ ] Project status is ACTIVE_HEALTHY before backup (verified via Dashboard, read-only)
- [ ] Database password entered via `-W` interactive prompt only
- [ ] Public schema dump created successfully (no errors in output)
- [ ] Migration history dump created successfully (no errors in output)
- [ ] SHA-256 checksums recorded immediately after dump creation
- [ ] Both dumps encrypted with GPG AES-256 (interactive passphrase)
- [ ] Unencrypted `.dump` copies deleted immediately after encryption
- [ ] Archive listing verified: 11 tables, 28 functions, 30+ policies, 4 triggers, 7 sequences
- [ ] Isolated restore test passed against disposable local database
- [ ] `on_auth_user_created` trigger recreated and verified in test restore
- [ ] Disposable test database dropped after verification
- [ ] All temporary decrypted files deleted from `/tmp/`
- [ ] Encrypted `.gpg` files and `.sha256` checksums delivered to user
- [ ] No passwords in commands, logs, chat messages, shell history, or repository files
- [ ] Backup files downloadable from workspace by user

---

**Awaiting authorization to execute this plan.**
