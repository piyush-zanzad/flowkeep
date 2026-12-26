# FlowKeep

A modern, responsive **3-in-1 Notes, Reminders, Visual Flowchart, and Mermaid Diagram** SaaS web application built with **React + Vite**, **Tailwind CSS**, and **Supabase (Auth + PostgreSQL)**.

## Features

- **Supabase Auth & Row Level Security:** Email/password Sign Up, Sign In, protected routes, and strict per-user RLS policies.
- **3-in-1 Workspace (Single `notes` table):**
  - **Text Notes (`text`):** Rich multi-line editor with formatting toolbar, live Markdown preview, tags, color labels, and pin toggle.
  - **Visual Flowcharts (`canvas`):** Lazy-loaded `@xyflow/react` editor with Start/End, Process, and Decision nodes, arrow connections, node/edge label editing, MiniMap, Controls, and Fit View.
  - **Mermaid Diagrams (`mermaid`):** Lazy-loaded split-pane Mermaid syntax editor with live SVG preview, starter templates (Flowchart, Sequence, ER), graceful error handling, and one-click SVG export.
- **Google Keep-Style Reminders:**
  - Every note supports an optional `reminder_at` timestamp (`datetime-local` picker + Clear Reminder).
  - Overdue vs. upcoming reminder badges on cards and a dedicated **Reminders** sidebar view.
  - `useReminderChecker` polls every 30 seconds, triggers desktop browser notifications + in-app toast alerts, and marks `is_reminded = true` in Supabase.
- **SaaS Polish:** Collapsible desktop sidebar, mobile drawer, real-time search, light/dark mode persisted in `localStorage`, loading skeletons, and `vercel.json` SPA rewrites.

---

## Local Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Supabase Database

1. Create a new project in [Supabase](https://supabase.com/dashboard).
2. Open **SQL Editor** in your Supabase project.
3. Paste and run the contents of [`supabase/schema.sql`](./supabase/schema.sql).
   - This creates `public.notes`, indexes, the `updated_at` trigger, and Row Level Security policies.
4. Under **Authentication → Providers**, ensure **Email** is enabled.

### 3. Add Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in your Supabase project credentials (found in **Project Settings → API**):

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. Run Locally

```bash
npm run dev
```

---

## Deploy to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Go to [Vercel](https://vercel.com/new) and import your repository.
3. Framework Preset will auto-detect **Vite** (`npm run build`, output directory `dist`).
4. Add Environment Variables in Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy**. `vercel.json` is included so nested routes like `/notes/:id` and `/reminders` never 404 on page refresh.
6. In Supabase **Authentication → URL Configuration**, add your Vercel production URL to **Site URL** and **Redirect URLs**.
