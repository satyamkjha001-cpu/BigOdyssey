# Accounts

Everyone can play as a guest, with progress saved in the browser. To let players sign in and keep progress on every device, connect a free [Supabase](https://supabase.com) project:

1. Create a project, open **SQL Editor**, paste in [`supabase/schema.sql`](../supabase/schema.sql) and run it.
2. In **Authentication > URL Configuration**, set the Site URL to where the game runs: `http://127.0.0.1:3000` at home, or your own address online. Add the same address followed by `/account` to the redirect URLs.
3. Copy `.env.example` to `.env.local` and fill in the project URL and the **publishable** key. Never use the secret key.
4. Restart `npm run dev`. On a hosting service, add the same two values as environment variables and publish again.

Supabase's built-in email only reaches members of your own Supabase team, two messages an hour. Connect your own email sender (custom SMTP) before opening accounts to the public.

How progress is kept:

- Each player can read, add and erase only their own rows, enforced by the database.
- Guests can move their progress into an account when they sign in.
- Progress made offline waits in the browser and is sent later.
- Code drafts stay in the browser, not in the account, so people sharing a browser can see them.
- Stages are cleared in the browser, so don't use XP for prizes or a public ranking without checking results on a server.
