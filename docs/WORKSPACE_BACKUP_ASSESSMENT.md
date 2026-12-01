# Arena Workspace Backup Assessment

**Date:** 2026-12-01  
**Project:** Habit-Tracker (`retkelaxegvlkuzhgosz`)  
**Verdict:** ❌ **NO — Cannot safely perform this operation**

---

## Assessment Summary

| Requirement | Status | Details |
|-------------|--------|---------|
| PostgreSQL tools available | ✅ YES | pg_dump, pg_restore, psql v17.12 |
| Sufficient storage | ✅ YES | 19 GB free; backup expected < 1 MB |
| GPG encryption available | ✅ YES | GnuPG 2.4.7 with AES-256 |
| Complete export possible | ✅ YES | All schema objects capturable |
| Local restore testing | ✅ YES | Local PostgreSQL 17 running |
| Download capability | ✅ YES | Files accessible via workspace viewer |
| **Secure credential handling** | **❌ NO** | **No terminal, stdin closed — all methods expose password** |

**The single blocking limitation is secure credential handling.**

---

## 1. PostgreSQL Tools and Storage — ✅ PASS

| Tool | Version | Location |
|------|---------|----------|
| `pg_dump` | 17.12 (Debian) | `/usr/bin/pg_dump` |
| `pg_restore` | 17.12 (Debian) | `/usr/bin/pg_restore` |
| `psql` | 17.12 (Debian) | `/usr/bin/psql` |
| `gpg` | 2.4.7 | `/usr/bin/gpg` |

**Storage:** 19 GB available. Expected backup size: < 1 MB (current hosted database has minimal production data).

**Local PostgreSQL:** Version 17 running on localhost:5432 with `bloom_test` database — available for restore testing.

---

## 2. Secure Credential Handling — ❌ FAIL

### Terminal Capabilities (Verified)

| Capability | Status | Impact |
|------------|--------|--------|
| Controlling terminal | ❌ None (`not a tty`) | `pg_dump -W` interactive prompt cannot display |
| stdin | ❌ Closed | Cannot pipe password interactively |
| stdout | Pipe/file only | No terminal output for prompts |

### Every Credential Method Exposes the Password

| Method | Where Password Is Exposed | Risk Level |
|--------|--------------------------|------------|
| `pg_dump -W` (interactive) | **Does not work** — no terminal | N/A |
| `echo "password" \| pg_dump -W` | Command string (visible in conversation) | HIGH |
| `PGPASSWORD=xxx pg_dump` | Command string + `/proc/*/environ` | HIGH |
| `.pgpass` file | Workspace file (included in snapshots) | HIGH |
| Connection string with password | Command string (visible in conversation) | HIGH |
| User provides in chat | Conversation history | HIGH |

### Test Evidence

```
stdin: closed
stdout: pipe/file
TTY: not a tty
```

`PGPASSWORD` test: password visible in `/proc/self/environ` during execution.

`.pgpass` exclusion check: NOT in the snapshot exclusion list (only `.git-credentials` and `.netrc` are excluded).

### Why This Matters

The database password grants full access to the hosted Supabase database. Exposure in any of the following is unacceptable:
- **Conversation history** — accessible to anyone with conversation access
- **Workspace files** — included in snapshots, potentially persisted
- **Command strings** — visible in tool call records
- **Process environment** — briefly visible to other processes via `/proc`

---

## 3. Complete Export — ✅ Technically Possible (If Credentials Were Available)

A `pg_dump --schema=public -Fc` would capture:

| Object | Count | Verified |
|--------|-------|----------|
| Tables (with data) | 11 | ✅ Dry-run tested against local DB |
| Functions | 28 | ✅ All RPC + trigger functions |
| Triggers (on public tables) | 4 | ✅ updated_at, versioning, segment validation |
| RLS policies | 30+ | ✅ All ROW SECURITY + POLICY entries |
| Sequences (with values) | 7 | ✅ Current values preserved |
| Indexes | All | ✅ Including composite and unique |
| Foreign keys (intra-public) | 8 | ✅ Between public tables |
| Foreign keys (to auth.users) | 9 | ✅ Captured but require auth schema on restore |

**Migration history** (`supabase_migrations` schema) would be captured in a separate dump.

---

## 4. Supabase-Managed Components Not Included

| Component | Schema | Impact |
|-----------|--------|--------|
| User accounts & sessions | `auth` | Managed by Supabase Auth independently |
| File storage | `storage` | Not used by Bloom |
| Realtime subscriptions | `realtime` | Ephemeral, no impact |
| `on_auth_user_created` trigger | Defined ON `auth.users` | Not captured; must be recreated manually |
| Platform extensions | Various | Managed by Supabase platform |
| API keys & auth config | Platform | Stored in Supabase Dashboard, not database |

---

## 5. GPG Encryption — ✅ Available

| Capability | Status |
|------------|--------|
| GPG version | 2.4.7 |
| AES-256 symmetric encryption | ✅ Supported |
| Interactive passphrase entry | ❌ No terminal (same blocker as credentials) |
| Passphrase from pipe | Possible but exposes passphrase in command |

---

## 6. Local Restore Testing — ✅ Possible

| Capability | Status |
|------------|--------|
| Local PostgreSQL 17 | ✅ Running on localhost:5432 |
| Create disposable databases | ✅ Verified (CREATE DATABASE works) |
| pg_restore into fresh DB | ✅ Tested successfully |
| Auth schema stub creation | ✅ Can create stub for FK resolution |
| Verification queries | ✅ All object counts verifiable |

---

## 7. Download Capability — ✅ Confirmed

Files saved under `/home/user/` are:
- Accessible via the Arena workspace file viewer
- Downloadable by the user
- Independent of the workspace once downloaded (restorable on any machine with pg_restore 17.x + GPG)

---

## 8. Workspace Persistence

| Aspect | Details |
|--------|---------|
| **Files persist across messages** | ✅ All files under `/home/user/` survive |
| **Installed packages** | ❌ Not preserved (node_modules, apt packages lost between sessions) |
| **Running processes** | ❌ Not preserved (servers, background jobs stopped) |
| **Shell history** | ❌ Not preserved |
| **Environment variables** | ❌ Not preserved |
| **Snapshot size limit** | ~128 MB or 10,000 files (best-effort cap) |
| **Workspace reset/deletion** | All files permanently lost — encrypted backup MUST be downloaded and stored externally |

**Critical:** The workspace is a temporary staging area. Any backup file stored only in the workspace will be lost if the workspace is reset or deleted. The encrypted backup must be downloaded immediately and stored in independent, secure external storage.

---

## Final Verdict: ❌ NO

**Arena cannot safely perform this operation** because there is no method to provide the database password without exposing it in at least one of: conversation history, command strings, workspace files, or process environment.

### The Precise Limitation

The Arena sandbox runs commands **without a controlling terminal and with stdin closed**. This eliminates the only genuinely secure password entry method (`pg_dump -W` interactive prompt). Every alternative method places the password in a location that violates the security requirements.

### Safest Alternative: Option D (Local Execution)

The user runs `pg_dump` on their own Windows machine where:
- Their terminal supports genuine interactive prompts (`-W` works)
- The password never appears in commands, files, logs, or chat
- The resulting dump can be uploaded to Arena for encryption, verification, and restore testing

**This is the procedure documented in `docs/LOCAL_BACKUP_GUIDE.md` (Stage 1 delivered, awaiting user confirmation).**

---

## What Arena CAN Do (After User Creates Local Backup)

If the user creates an unencrypted `pg_dump` file locally and uploads it to the workspace, Arena can:

1. ✅ Encrypt it with GPG AES-256 (passphrase entered... same terminal blocker applies)
2. ✅ Generate SHA-256 checksums
3. ✅ Verify archive contents (`pg_restore -l`)
4. ✅ Perform isolated local restoration test
5. ✅ Verify all objects (tables, functions, triggers, RLS, sequences)
6. ✅ Store encrypted files for download
7. ✅ Document the complete restoration procedure

**Note:** GPG encryption also requires a passphrase, which faces the same terminal limitation. The user would need to encrypt locally as well, or accept limited passphrase exposure.

### Modified Option D: User Handles Encryption Locally Too

If both password and passphrase must remain completely secure:
1. User runs `pg_dump -W` locally → unencrypted dump
2. User runs `gpg --symmetric --cipher-algo AES256` locally → encrypted backup
3. User generates `sha256sum` locally → checksum
4. User uploads encrypted `.gpg` file to Arena for restore verification only
5. Arena decrypts (passphrase provided by user), restores to disposable DB, verifies, cleans up

This keeps all credentials and passphrases on the user's machine. Arena only handles the encrypted file for verification.
