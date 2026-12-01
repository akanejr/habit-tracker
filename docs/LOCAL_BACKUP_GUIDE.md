# Bloom Habit Tracker — Local Database Backup Guide (Windows)

**Project:** Habit-Tracker (`retkelaxegvlkuzhgosz`)  
**PostgreSQL Version:** 17.12  
**Supabase Plan:** Free  
**Last Updated:** 2026-12-01

This guide walks you through creating an encrypted, independently recoverable backup of the hosted Bloom Supabase database on your own Windows computer.

**Why locally?** Your terminal supports genuine interactive password prompts — passwords never appear in commands, files, logs, or chat messages.

---

## Stage 1: Install and Verify Required Tools

### What This Stage Does

Installs three tools on your Windows computer:
- **PostgreSQL client tools** (`pg_dump`, `pg_restore`, `psql`) — for database export and restore
- **Gpg4win** (GPG encryption) — for encrypting the backup files
- Verifies all tools are working before any database connection is made.

### Step 1.1: Install PostgreSQL Client Tools

You only need the command-line tools, not the full PostgreSQL server.

**Option A: Download from PostgreSQL.org (Recommended)**

1. Open your browser and go to:  
   **https://www.enterprisedb.com/downloads/postgres-postgresql-downloads**

2. Download the **PostgreSQL 17** installer for Windows (x86-64).

3. Run the installer. When you reach the **Select Components** screen:
   - ✅ **Uncheck** "PostgreSQL Server"
   - ✅ **Uncheck** "pgAdmin 4"
   - ✅ **Uncheck** "Stack Builder"
   - ✅ **Check** "Command Line Tools" only

4. Complete the installation with default settings.

5. The tools are installed to:  
   `C:\Program Files\PostgreSQL\17\bin\`

**Option B: Using winget (Windows Package Manager)**

Open **PowerShell** and run:
```powershell
winget install PostgreSQL.PostgreSQL.17
```

After installation, the tools are in `C:\Program Files\PostgreSQL\17\bin\`.

### Step 1.2: Add PostgreSQL Tools to Your PATH

This lets you run `pg_dump`, `pg_restore`, and `psql` from any terminal window.

1. Press **Windows Key + S** and search for **"Environment Variables"**
2. Click **"Edit the system environment variables"**
3. Click the **"Environment Variables..."** button
4. Under **"System variables"**, find the **Path** variable and click **"Edit"**
5. Click **"New"** and paste:  
   `C:\Program Files\PostgreSQL\17\bin`
6. Click **OK** on all three dialogs to save

### Step 1.3: Verify PostgreSQL Tools

**Close and reopen** your terminal (PowerShell or Command Prompt), then run:

```powershell
pg_dump --version
```

**Expected result:**
```
pg_dump (PostgreSQL) 17.x
```

Then verify the other tools:
```powershell
pg_restore --version
psql --version
```

**Expected result for each:** Version 17.x displayed.

⚠️ **If you see "not recognized":** The PATH was not set correctly. Re-check Step 1.2 and reopen your terminal.

---

### Step 1.4: Install Gpg4win (GPG Encryption)

1. Open your browser and go to:  
   **https://www.gpg4win.org/download.html**

2. Download **Gpg4win** (the free version — you can set the donation amount to 0).

3. Run the installer with default settings. Make sure **"GnuPG"** is checked during installation.

4. The GPG tools are installed to:  
   `C:\Program Files (x86)\GnuPG\bin\`

### Step 1.5: Add GPG to Your PATH

Follow the same process as Step 1.2, but add:  
`C:\Program Files (x86)\GnuPG\bin`

### Step 1.6: Verify GPG

**Close and reopen** your terminal, then run:

```powershell
gpg --version
```

**Expected result:**
```
gpg (GnuPG) 2.x.x
libgcrypt x.x.x
...
```

---

### Step 1.7: Create a Backup Folder

Create a dedicated folder for your backup files. This should be **outside** the project repository.

```powershell
mkdir C:\BloomBackup
```

**Expected result:** Folder created. No output.

Verify:
```powershell
dir C:\BloomBackup
```

**Expected result:** Empty folder listing.

---

### ✅ Stage 1 Verification Checklist

Before proceeding to Stage 2, confirm ALL of these pass:

- [ ] `pg_dump --version` shows version 17.x
- [ ] `pg_restore --version` shows version 17.x
- [ ] `psql --version` shows version 17.x
- [ ] `gpg --version` shows GnuPG 2.x
- [ ] `C:\BloomBackup` folder exists

**If any check fails:** Fix the issue before proceeding. Do not continue to Stage 2 without all tools verified.

---

## Stages Overview (Remaining)

After you confirm Stage 1 is complete, the remaining stages are:

| Stage | Description |
|-------|-------------|
| **Stage 2** | Retrieve connection details from Supabase Dashboard |
| **Stage 3** | Test database connectivity |
| **Stage 4** | Create the public schema backup |
| **Stage 5** | Create the migration history backup |
| **Stage 6** | Generate SHA-256 checksums |
| **Stage 7** | Encrypt both backups with GPG AES-256 |
| **Stage 8** | Verify encrypted archives (decrypt + inspect) |
| **Stage 9** | Local restoration test (disposable database) |
| **Stage 10** | Secure storage and recovery documentation |

**Each stage will be provided one at a time after you confirm the previous stage is complete.**

---

## Security Reminders

- ✅ Passwords are entered interactively at your terminal prompt (`-W` flag)
- ✅ Passwords never appear in commands, scripts, files, or chat
- ✅ No credentials are sent to Arena, ChatGPT, or any AI service
- ✅ The backup is created entirely on your local machine
- ✅ The encrypted backup can be stored and restored independently
