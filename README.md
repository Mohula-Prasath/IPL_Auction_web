# IPL 2026 Fantasy Auction League

A full-stack, real-time private web application to host and manage your own IPL 2026 fantasy auction with friends.

## Tech Stack
* **Framework:** Next.js 14 (App Router)
* **Styling:** Tailwind CSS + Shadcn UI
* **Database & Auth:** Supabase (PostgreSQL)
* **Realtime:** Supabase Realtime Channels (bidding and presence)
* **Hosting:** Vercel (recommended)

---

## 🚀 Setup Instructions

### 1. Create a Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a free account + project.
2. Once created, go to **Project Settings -> API** to find your `URL`, `anon key`, and `service_role secret`.

### 2. Database Schema & Migrations
1. In the Supabase Dashboard, go to the **SQL Editor**.
2. Run the provided SQL files IN ORDER from the `supabase/` folder:
   - `001_schema.sql` — Creates tables.
   - `002_rls.sql` — Enables Row Level Security.
   - `003_functions.sql` — Triggers for auto-computing points.
   - `seed.sql` — Inserts the ~200+ IPL 2026 players.

### 3. Environment Variables
Rename the `.env.local.example` file to `.env.local`:
```bash
cp .env.local.example .env.local
```
Fill in the values:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
# The email address below will be granted full admin rights automatically
NEXT_PUBLIC_ADMIN_EMAIL=mohulb9@gmail.com
```

### 4. Run Locally
```bash
npm install
npm run dev
```
Navigate to `http://localhost:3000`.

### 5. Deployment (Vercel)
1. Push this code to a GitHub repository.
2. Sign in to [Vercel](https://vercel.com) and click **Add New Project**.
3. Import your GitHub repository.
4. Add the 4 environment variables from your `.env.local` into the Vercel variables section.
5. Click **Deploy**.

---

## 📋 Features

* **Admin Controls**: Manage players, create auction sessions, skip/sell players, and input match-by-match scores to update leaderboards.
* **Live Auction Room**: WebSockets power a unified timer, real-time bidding, and presence indicators.
* **Team Wallets**: Each team gets ₹100 Crore. Budgets are tracked live.
* **Points System**: Custom triggers auto-calculate Points (Runs = 1, Wickets = 20, Maidens = 20, etc.)

---

## 🎨 Theme Notes
Built with a dark-mode first design utilizing deep navy, IPL gold (`#F4C430`), and glassmorphism elements (`bg-background/50 backdrop-blur-sm`) to feel premium and fast.
