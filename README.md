# LifeRoute

**Capability-Aware Emergency Routing & Trauma Bay Coordination**

LifeRoute connects road crash sites with trauma-ready hospitals in real time—routing casualties by **medical capability, live trauma bay availability, and travel time** rather than proximity alone.

Built for the **Coimbatore – Kinathukadavu – Pollachi (NH-83)** highway corridor as two independent, mobile-first web apps synchronized in real time.

---

## Architecture

| App / Folder | Purpose | Local Port |
| --- | --- | --- |
| [`emergency/`](emergency) | Mobile-first crash reporting, live Leaflet map, GPS detection & dynamic hospital selection | `http://localhost:5173` |
| [`hospital/`](hospital) | Facility-authenticated hospital portal with live trauma bay capacity & handover workflow | `http://localhost:5174` |
| [`shared/`](shared) | Shared TypeScript types, Coimbatore–Pollachi hospital dataset, Haversine routing & realtime store | — |
| [`local-sync-server.mjs`](local-sync-server.mjs) | Zero-dependency SSE server for instant cross-port sync during local development | `http://localhost:4000` |
| [`supabase/schema.sql`](supabase/schema.sql) | Postgres tables & Realtime publication for production sync across Vercel deployments | — |

---

## Key Features

### Emergency Portal (`emergency/`)
- **1-Tap Injury Selection:** Head/Spine, Severe Bleeding, Unconscious, Multi-Crash, and Fracture/Burn with automatic capability matching (`CT Scan`, `Neurosurgery`, `Blood Bank`, `Trauma OT`, `ICU / Ventilator`, `Orthopedics`).
- **Interactive Map & GPS Detection:** Uses browser Geolocation + Leaflet/OpenStreetMap with draggable crash pins, reverse geocoding, and clickable **`H`** hospital markers showing live ETAs.
- **Live Bay & Full-Hospital Rerouting:** Automatically skips facilities with `0` open trauma bays and routes to the next capable hospital.

### Hospital Portal (`hospital/`)
- **Per-Hospital Sign-In:** Separate dashboard experience per facility with quick facility access.
- **Live Trauma Bay Controls:** Automatically decrements open bays when a case is routed, frees a bay when marked **Arrived**, and supports manual `-` / `+` capacity updates.
- **Pre-Arrival Handover Workflow:** Displays incoming ETA, injury checklist, and status progression (`Matched` → `Acknowledged` → `En Route` → `Arrived`).

---

## Corridor Facilities Included

| Code | Hospital | Corridor | Level |
| --- | --- | --- | --- |
| `CMCH` | Coimbatore Medical College Hospital | Coimbatore Central | Level 1 Trauma |
| `GANGA` | Ganga Hospital, Coimbatore | Mettupalayam Rd, CBE | Level 1 Trauma & Ortho |
| `PSG-H` | PSG Hospitals, Peelamedu | Avinashi Rd, CBE | Level 1 Trauma |
| `KMCH` | KMCH, Avinashi Road | Coimbatore East | Level 1 Trauma |
| `SRK-H` | Sri Ramakrishna Hospital | Siddhapudur, CBE | Level 1 Trauma |
| `KDK-GH` | Kinathukadavu Govt. Hospital | NH-83 Kinathukadavu | Basic Stabilization |
| `POL-GH` | Pollachi Govt. Hospital | Pollachi Town | Level 2 Trauma |
| `POL-MC` | Sakthi Trauma & Medical, Pollachi | Coimbatore Rd, Pollachi | Level 2 Trauma |

> **Facility Passcode:** `1234` (or use Quick Facility Access on the login screen).

---

## Local Development

Run the local sync server and both Vite apps in separate terminals:

```powershell
# 1. Start local real-time sync server (port 4000)
node local-sync-server.mjs

# 2. Start Emergency Portal (port 5173)
cd emergency
npm install
npm run dev -- --port 5173

# 3. Start Hospital Portal (port 5174)
cd hospital
npm install
npm run dev -- --port 5174
```

---

## Deploying to Vercel (2 Separate Links + Live Sync)

1. **Create a Supabase Project**
   - Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase **SQL Editor** to create the `incidents` and `hospitals` tables with Realtime enabled.
   - Copy `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from **Project Settings → API**.

2. **Deploy Emergency Site on Vercel**
   - Import this repository with **Root Directory** set to `emergency` (Framework: `Vite`).
   - Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Environment Variables.

3. **Deploy Hospital Portal on Vercel**
   - Import the **same repository** as a second Vercel project with **Root Directory** set to `hospital`.
   - Add the same `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` Environment Variables.
