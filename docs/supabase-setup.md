# Supabase setup

Supabase gives the site three things for free: **login** (Auth), a **database** (Postgres) and
**file storage** (Storage).

- Project: `test-data-hub`, region Central EU (Frankfurt), Free plan.
- Project URL and publishable key: see [.env.example](../.env.example).

## Create the tables and the storage bucket (once)

1. Open the Supabase project → **SQL Editor** → **New query**.
2. Paste the whole [supabase/migrations/001_init.sql](../supabase/migrations/001_init.sql).
3. Click **Run**. You should see `Success. No rows returned`.
4. Check: **Table Editor** shows `files` and `downloads` (002 renames it to `history`); **Storage** shows the `files` bucket.

Then do the same with
[002_upload_and_history.sql](../supabase/migrations/002_upload_and_history.sql). It is needed for the Upload
page, uploaded files in Search, "Your files" and History. Then run
[003_clear_history.sql](../supabase/migrations/003_clear_history.sql), needed for the "Clear history" button, and
[004_create_in_history.sql](../supabase/migrations/004_create_in_history.sql), needed to show created files in History. Last, run
[005_created_files.sql](../supabase/migrations/005_created_files.sql), needed to show created files in "Your files". Each script is run only once.

## What the database holds

| Table | What is inside | Who can see it |
|-------|----------------|----------------|
| `files` | Uploaded files: name, kind (image/video/audio), format, size, owner | Everyone, also guests; only the owner can delete |
| `created_files` | What was chosen on the Create page: type, size, width, height. The files themselves are not stored | Only the user themselves; they can also delete it |
| `history` | Who uploaded, downloaded or created which file and when | Only the user themselves; they can also clear it |

Files are stored in the `files` bucket as `<user id>/<file id>.<type>`, with a small preview picture next to
images and videos. The bucket is public: anyone can download, only logged-in users can upload. It accepts only
the 9 supported formats and files up to 50 MB.

Free plan limits: 1 GB for all files together (about 20 files of 50 MB) and 5 GB of downloads a month. A free
project is paused after a week without use; it is started again in the Supabase dashboard.

## Run the site locally with Supabase

```bash
cp .env.example .env.local
npm run dev
```

## Never share

- The **secret key** (`sb_secret_...`, or `service_role` in the old UI)
- The **database password**

## Login settings (once)

So that the "Confirm your email" letter opens the live site, in Supabase go to
**Authentication → URL Configuration**:

- **Site URL:** `https://test-data-hub.vercel.app`
- **Redirect URLs:** add `https://test-data-hub.vercel.app/auth/callback` and `http://localhost:3000/auth/callback`

Optional, for easier testing: **Authentication → Sign In / Providers → Email → Confirm email** can be turned
off. Then a new account can log in right after Sign up, without a letter. (The free plan sends only a few
emails per hour.)
