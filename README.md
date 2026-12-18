# LifeRoute — Dual-Site Emergency Response Demo

Two separate, mobile-first web apps connected in real time:
1. **`emergency/`** — Fast emergency reporting + interactive **SMS Fallback** simulator.
2. **`hospital/`** — Hospital login + per-hospital trauma dashboard.

## 1. Real-Time Sync Setup (Supabase Free Tier)
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql).
3. Copy your **Project URL** (`VITE_SUPABASE_URL`) and **Anon Public Key** (`VITE_SUPABASE_ANON_KEY`) from **Project Settings → API**.

## 2. Deploy 2 Separate Sites on Vercel (from 1 GitHub Repo)
1. Push this repo to GitHub.
2. In [vercel.com](https://vercel.com), click **Add New → Project** and import your repo:
   - **Project 1 (Emergency Site):**
     - **Root Directory:** `emergency`
     - **Environment Variables:** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
     - Deploy → gives you `https://liferoute-emergency.vercel.app`
3. Click **Add New → Project** again and import the **same repo**:
   - **Project 2 (Hospital Site):**
     - **Root Directory:** `hospital`
     - **Environment Variables:** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
     - Deploy → gives you `https://liferoute-hospital.vercel.app`

## Demo Hospital Logins
- `KMC-T1` (Kaveri Highway Trauma Centre) — Passcode: `1234`
- `SRM-T2` (Sriperumbudur Medical Hub) — Passcode: `1234`
- `GHC-T1` (Krishnagiri District Trauma) — Passcode: `1234`
- `PHC-01` (Sunguvarchatram PHC) — Passcode: `1234`
