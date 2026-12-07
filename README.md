# Smart Expense Manager

A bilingual (Vietnamese/English) personal finance web app built with Next.js, TypeScript and React.

## Current MVP

- Record income and expenses, with date, category and optional note.
- Set a monthly spending budget and see an in-app warning when 80% or more is used.
- Add and manage categories.
- Dashboard totals and spending breakdown by category.
- Responsive Vietnamese/English interface.
- Demo data is persisted in the browser's `localStorage` on this device.

## Important: demo mode

This version does **not** yet have real user authentication or cloud sync. Browser local storage is not an account system, does not synchronize between devices, and should not be used for sensitive financial data. The interface explicitly labels the app as a local demo. To enable secure login and cloud sync, create a Supabase project and configure Supabase Auth, Postgres Row Level Security, and the client environment variables. Do not put a Supabase service-role key in browser code.

## Run locally

Requires Node.js 20.9 or later.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Next: connect Supabase

1. Create a Supabase project.
2. Add the public project URL and anon/publishable key to `.env.local` (never commit secrets).
3. Create profile, category, budget, and transaction tables with per-user Row Level Security policies.
4. Replace localStorage persistence with Supabase Auth and user-scoped database operations.
5. Test sign-up, sign-in, password recovery, access controls, and sync across devices before production.

This repository is a prototype and is not yet a production-ready financial service. Add a privacy policy and review applicable privacy/data-protection requirements before collecting real user data.
