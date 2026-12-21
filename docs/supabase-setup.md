# Supabase setup

Supabase gives the site three things for free: **login** (Auth), a **database** (Postgres) and
**file storage** (Storage).

- Project: `test-data-hub`, region Central EU (Frankfurt), Free plan.
- Project URL and publishable key: see [.env.example](../.env.example).

## Create the tables and the storage bucket (once)

1. Open the Supabase project → **SQL Editor** → **New query**.
2. Paste the whole [supabase/migrations/001_init.sql](../supabase/migrations/001_init.sql).
3. Click **Run**. You should see `Success. No rows returned`.
4. Check: **Table Editor** shows `files` and `downloads`; **Storage** shows the `files` bucket.

## What the database holds

| Table | What is inside | Who can see it |
|-------|----------------|----------------|
| `files` | Uploaded files: name, kind (image/video/audio), format, size, owner | Any logged-in user; only the owner can delete |
| `downloads` | Who downloaded which file and when (for History) | Only the user themselves |

Files are stored in the private `files` bucket as `<user id>/<file name>`. The bucket accepts only
the 9 supported formats and files up to 50 MB.

## Run the site locally with Supabase

```bash
cp .env.example .env.local
npm run dev
```

## Never share

- The **secret key** (`sb_secret_...`, or `service_role` in the old UI)
- The **database password**
