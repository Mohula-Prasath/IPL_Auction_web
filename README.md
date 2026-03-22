# 🏏 IPL Fantasy Auction League

> A real-time multiplayer fantasy auction platform where friends compete to build the best IPL squad through live bidding wars.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?style=for-the-badge&logo=vercel)](https://ipl-auction-web.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Realtime-3ECF8E?style=for-the-badge&logo=supabase)](https://supabase.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)

---

## 🔗 Live Demo

**[ipl-auction-web.vercel.app](https://ipl-auction-web.vercel.app/)**

---

## 📌 Overview

IPL Fantasy Auction League is a full-stack web application that brings the excitement of IPL player auctions to friend groups. Participants register, form teams, and compete in a **controlled, real-time auction room** to draft their ideal squad of 11 players — all within a shared ₹100 Crore budget.

The platform features a **role-based access model**: only the designated **admin can create and manage auction rooms**, ensuring the auction is a structured, fair event rather than a free-for-all. Once the room is live, all participants join simultaneously and bid against each other in real time.

---

## ✨ Features

### 🎯 Core Functionality
- **Admin-Controlled Auction Rooms** — Only the admin can initiate an auction session, preventing unauthorized room creation and maintaining the integrity of the game.
- **Real-Time Live Bidding** — Powered by Supabase Realtime, bid updates are reflected instantly across all participants without page refreshes.
- **₹100 Crore Shared Budget System** — Each team manages a purse of ₹100 Crore across their squad, simulating a real IPL franchise auction experience.
- **11-Player Draft Requirement** — Teams must complete a full squad of exactly 11 players, enforcing strategic budget allocation.

### 📊 Post-Auction
- **Points Tracking** — Players earn points based on their real-world IPL match performance.
- **Live Leaderboard** — Teams are ranked dynamically as the tournament progresses.

### 🔐 Auth & Access Control
- Secure authentication via **Supabase Auth**
- Middleware-protected routes ensuring only authenticated users access auction features
- Role-based permissions distinguishing admin actions from participant actions

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript 5 |
| **Styling** | Tailwind CSS v4, shadcn/ui |
| **Animations** | Framer Motion, react-confetti |
| **Database & Auth** | Supabase (PostgreSQL + Realtime + Auth) |
| **Charts** | Recharts |
| **Drag & Drop** | @hello-pangea/dnd |
| **Deployment** | Vercel |

---

## 🏗️ Architecture Highlights

- **App Router** — Leverages Next.js 15's App Router for nested layouts, server components, and efficient data fetching.
- **Supabase Realtime Subscriptions** — Auction state (current bid, active player, remaining budget) is synchronized across all connected clients via WebSocket-based subscriptions.
- **Row-Level Security (RLS)** — Supabase RLS policies enforce data access rules at the database level, keeping user and team data isolated.
- **Server-Side Auth Middleware** — Route protection is handled at the edge via `middleware.ts`, preventing unauthorized access to auction and dashboard pages.

---

## 📁 Project Structure

```
IPL_Auction_web/
├── app/              # Next.js App Router — pages and layouts
├── components/       # Reusable UI components
├── lib/              # Supabase client, utility functions
├── supabase/         # DB migrations and RLS policies
├── types/            # TypeScript type definitions
└── public/           # Static assets
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A Supabase project (for database and auth)

### Installation

```bash
# Clone the repository
git clone https://github.com/Mohula-Prasath/IPL_Auction_web.git
cd IPL_Auction_web

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Add your Supabase URL and anon key to .env.local

# Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## 🎮 How to Play

1. **Register** an account at the live link.
2. **Wait for the admin** to open the auction room.
3. **Bid live** against other teams for IPL players within your ₹100 Crore budget.
4. **Build your squad** of exactly 11 players.
5. **Track your points** as the IPL season unfolds and compete on the leaderboard.

> ⚠️ **Note:** Only the admin can create and start an auction room. This is intentional — it keeps the auction a controlled, coordinated event for all participants.

---

## 📄 License

This is a personal project built for private recreational use among friends. Not affiliated with BCCI or the IPL.

---

*Built with ❤️ for cricket fans who take fantasy sports seriously.*
