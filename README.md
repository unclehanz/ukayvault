# Ukay Vault

Mobile sales log for an ukay-ukay: a profit and loss dashboard, quick sale entry with daily history,
and expense tracking for clothing orders.
Built with React, Vite and Supabase.

## Setup

1. Create a project at https://supabase.com.
2. In **SQL Editor**, run `supabase/schema.sql`.
3. Copy `.env.example` to `.env.local` and fill in the project URL and anon key.
4. `npm install`, then `npm run dev`.

Without `.env.local` the app runs in demo mode: sample data, saved only in that browser.

If your database was created with an older `schema.sql`, run `supabase/update.sql` once.

## Use it on a phone

The site deploys to GitHub Pages on every push to `main` (`.github/workflows/deploy.yml`). The Supabase URL and
publishable key come from the repository variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
Open the site on the phone and choose **Add to Home Screen**.

To keep strangers from creating accounts, turn off new sign-ups in Supabase (Authentication settings)
after creating your own account.
