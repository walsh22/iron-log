# IRONLOG — Deploy to Netlify + Supabase

Full-stack workout tracker: React frontend on Netlify, Supabase for auth + database.

---

## Quick Start (15 minutes total)

### Step 1: Set Up Supabase (5 min)

1. Go to [supabase.com](https://supabase.com) → **New Project**
2. Choose a name, set a database password, pick a region
3. Once created, go to **Settings → API** and copy:
   - **Project URL** (e.g. `https://abc123.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)
4. Go to **SQL Editor → New Query**
5. Paste the ENTIRE contents of `src/utils/supabase-schema.sql` and click **Run**
   - This creates all tables, RLS policies, and auto-seeds exercises for new users

#### Optional: Enable Google OAuth
1. In Supabase → **Authentication → Providers → Google**
2. Add your Google OAuth client ID/secret ([console.cloud.google.com](https://console.cloud.google.com))
3. Set the redirect URL to `https://your-project.supabase.co/auth/v1/callback`

### Step 2: Configure the App (2 min)

```bash
cd ironlog-web
cp .env.example .env
```

Edit `.env`:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJI...your-anon-key
```

### Step 3: Test Locally (3 min)

```bash
npm install
npm run dev
```

Open `http://localhost:5173` — sign up, log a workout, verify it saves.

### Step 4: Deploy to Netlify (5 min)

#### Option A: Netlify CLI (fastest)
```bash
npm install -g netlify-cli
netlify login
netlify init          # Link to new site
netlify env:set VITE_SUPABASE_URL https://your-project.supabase.co
netlify env:set VITE_SUPABASE_ANON_KEY your-anon-key
netlify deploy --prod
```

#### Option B: GitHub → Netlify (auto-deploys)
1. Push this project to a GitHub repo
2. Go to [app.netlify.com](https://app.netlify.com) → **Add new site → Import from Git**
3. Select your repo
4. Build settings (auto-detected from `netlify.toml`):
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Go to **Site settings → Environment variables** and add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Trigger a redeploy

### Step 5: Update Supabase Auth Redirect

After deploying, go to Supabase → **Authentication → URL Configuration**:
- **Site URL**: `https://your-site.netlify.app`
- **Redirect URLs**: Add `https://your-site.netlify.app`

---

## Architecture

```
┌─────────────────────────────────────────────┐
│                 NETLIFY                       │
│  ┌─────────────────────────────────────┐     │
│  │  Vite + React SPA                    │     │
│  │  • Dashboard, Log, History, Trends   │     │
│  │  • AI Coach, Goals                   │     │
│  │  • PWA installable                   │     │
│  └──────────────┬──────────────────────┘     │
│                 │                              │
└─────────────────┼──────────────────────────────┘
                  │ HTTPS
┌─────────────────┼──────────────────────────────┐
│              SUPABASE                          │
│  ┌──────────────┴──────────────────────┐       │
│  │  Auth (email/password, Google OAuth) │       │
│  └──────────────┬──────────────────────┘       │
│  ┌──────────────┴──────────────────────┐       │
│  │  PostgreSQL Database                 │       │
│  │  • profiles (user goals)             │       │
│  │  • exercises (per-user library)      │       │
│  │  • workouts → entries → sets         │       │
│  │  • RLS: users see only own data      │       │
│  └─────────────────────────────────────┘       │
└────────────────────────────────────────────────┘
```

## Database Schema

| Table | Purpose |
|-------|---------|
| `profiles` | User goals/settings, auto-created on signup |
| `exercises` | Per-user exercise library, auto-seeded with defaults |
| `workouts` | Workout sessions (date, type) |
| `workout_entries` | Exercises within a workout |
| `sets` | Individual sets (weight × reps) per entry |

All tables have **Row Level Security** — users can only access their own data.

---

## Sharing with Others

Once deployed, just share the Netlify URL. Anyone can:
1. Visit the link
2. Create an account (email or Google)
3. Start tracking workouts immediately
4. Their data is isolated and private via RLS

For mobile: users can **"Add to Home Screen"** from their browser — the PWA manifest makes it look and feel like a native app.

---

## Project Structure

```
ironlog-web/
├── index.html                    # Entry HTML with PWA meta
├── netlify.toml                  # Netlify build config
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── .env.example                  # Template for env vars
├── public/
│   └── manifest.json             # PWA manifest
└── src/
    ├── main.jsx                  # React entry
    ├── App.jsx                   # Auth gate + providers
    ├── index.css                 # Tailwind + global styles
    ├── hooks/
    │   ├── useAuth.jsx           # Supabase session management
    │   └── useData.jsx           # Data context (syncs w/ Supabase)
    ├── screens/
    │   ├── AuthPage.jsx          # Sign in / sign up
    │   └── AppShell.jsx          # Full app (all screens)
    └── utils/
        ├── supabase.js           # Supabase client init
        ├── supabase-schema.sql   # Database schema (run in SQL Editor)
        ├── db.js                 # All CRUD operations
        └── helpers.js            # Date/math utilities
```

---

## Costs

| Service | Free Tier | Paid |
|---------|-----------|------|
| **Supabase** | 50K auth users, 500MB DB, 1GB storage | $25/mo (Pro) |
| **Netlify** | 100GB bandwidth, 300 build min/mo | $19/mo (Pro) |
| **AI Coach** | — | ~$0.003/suggestion via Anthropic API |

For a personal app with < 100 users, you'll likely stay on free tiers for both.

---

## Custom Domain

1. Buy a domain (e.g. `ironlog.app`) from Namecheap, Cloudflare, etc.
2. In Netlify → **Domain settings → Add custom domain**
3. Follow the DNS instructions (usually add a CNAME record)
4. Netlify auto-provisions HTTPS via Let's Encrypt
5. Update Supabase redirect URLs to include your custom domain
