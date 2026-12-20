
<div align="center">

# 🚑 LifeRoute

### Capability-Aware Emergency Routing & Trauma Care Coordination

**Connecting accident victims to the right hospital, not just the nearest hospital.**

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

[Emergency Portal](https://life-route-emergency.vercel.app/) |
[Hospital Dashboard](https://life-route-na9e.vercel.app/)

</div>

---

## 📌 Overview

LifeRoute is a real-time emergency response and trauma care coordination platform designed to reduce delays in providing appropriate medical treatment to road accident victims.

Unlike conventional proximity-based hospital selection, LifeRoute identifies suitable hospitals based on injury severity, required medical capabilities, trauma bay availability, and estimated travel time.

The platform connects bystanders, first responders, and hospitals through a unified emergency coordination system.

## 🎯 Problem Statement

During road accidents, victims are often transported to the nearest hospital without knowing whether it has the medical facilities required to treat their injuries.

This results in:

- Delays in receiving appropriate trauma care.
- Unnecessary secondary hospital transfers.
- Lack of real-time hospital capacity information.
- Poor communication between accident sites and hospitals.
- Communication failures in low-connectivity areas.

## 💡 Our Solution

LifeRoute integrates capability-based hospital selection, real-time trauma bay monitoring, pre-arrival hospital communication, and connectivity-resilient emergency reporting into a single coordinated platform.

## ✨ Key Features

### 🚨 Emergency Portal

- Quick and simplified emergency reporting.
- GPS-based accident location detection.
- Interactive maps and hospital discovery.
- Injury-based hospital capability matching.
- Hospital selection based on estimated travel time.
- Automatic rerouting when trauma bays are unavailable.
- Emergency status tracking.
- Offline support and SMS fallback.

### 🏥 Hospital Dashboard

- Facility-specific dashboard access.
- Real-time incoming emergency reports.
- Live trauma bay availability management.
- Pre-arrival patient information.
- Incident acknowledgement and status updates.
- Patient handover coordination.
- Inbound emergency SMS webhook.

### 📡 Connectivity-Resilient Communication

- Offline access to previously cached application resources.
- Structured emergency SMS generation.
- SMS fallback when mobile internet is unavailable.
- Inbound SMS processing through a configured gateway.
- Duplicate incident prevention using unique report IDs.

## 🔄 System Workflow

```mermaid
flowchart TD
    A[Road Accident] --> B[Emergency Portal]
    B --> C[Location and Injury Identification]
    C --> D[Capability-Based Hospital Matching]
    D --> E[Trauma Bay Availability Check]
    E --> F[Suitable Hospital Selection]
    F --> G[Emergency Incident Report]
    G --> H[Supabase Realtime]
    H --> I[Hospital Dashboard]
    I --> J[Hospital Acknowledgement]
    J --> K[Patient Arrival and Handover]
    B -->|No Internet| L[Structured SMS]
    L --> M[Configured SMS Gateway]
    M --> H
```

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, TypeScript |
| UI Design | Tailwind CSS, Lucide React |
| Backend | Node.js, Supabase, Serverless APIs |
| Database | PostgreSQL |
| Real-Time Sync | Supabase Realtime, SSE |
| Maps | Leaflet.js, OpenStreetMap |
| Location | Browser Geolocation API |
| Routing | Haversine Algorithm, Rule-Based Matching |
| Offline Communication | Service Workers, SMS Webhooks |
| Deployment | Vercel |
| Version Control | Git, GitHub |

## 🧠 Hospital Selection Engine

LifeRoute evaluates hospitals using four primary parameters:

- Medical capabilities required for the reported injury.
- Availability of trauma bays.
- Distance from the accident location.
- Estimated travel time.

The system prioritizes eligible hospitals rather than relying solely on geographical proximity.

## 📂 Project Structure

```text
LifeRoute/
├── emergency/              # Emergency reporting portal
├── hospital/               # Hospital dashboard
├── shared/                 # Shared routing logic and data
├── supabase/               # Database schema
├── local-sync-server.mjs    # Local real-time synchronization
└── README.md
```

## ⚙️ Installation & Setup

### Clone the Repository

```bash
git clone https://github.com/GauthamHarishvar/LifeRoute.git
cd LifeRoute
```

### Start the Local Synchronization Server

```bash
node local-sync-server.mjs
```

### Run the Emergency Portal

```bash
cd emergency
npm install
npm run dev -- --port 5173
```

### Run the Hospital Dashboard

```bash
cd hospital
npm install
npm run dev -- --port 5174
```

### Configure Environment Variables

Create a `.env.local` file in both application directories.

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Execute `supabase/schema.sql` in the Supabase SQL Editor to configure the database and real-time synchronization.

## 🌍 Pilot Implementation

LifeRoute's initial demonstration focuses on the **Coimbatore – Kinathukadavu – Pollachi (NH-83) highway corridor** in Tamil Nadu, India.

The architecture is designed to support future expansion across multiple highway corridors, districts, and states.

## 🚀 Future Scope

- Integration with emergency ambulance services.
- Multilingual and voice-assisted emergency reporting.
- Traffic-aware hospital routing.
- Integration with hospital information systems.
- Feature-phone-accessible emergency reporting.
- Verified hospital infrastructure and capacity data.
- Production SMS gateway integration.
- Secure role-based authentication.

## ⚠️ Prototype Status

LifeRoute is a proof of concept for emergency coordination. Hospital data and travel-time estimates require real-world validation. Live SMS delivery requires a configured SMS gateway, and production deployment requires secure authentication and database access policies.

## 👥 Our Team

**Sri Eshwar College of Engineering, Coimbatore**

Department of Artificial Intelligence and Data Science

| Name | Role |
|---|---|
| Azeem M S | Team Lead |
| Bharath Kumar S | Team Member |
| Dev Akash K L | Team Member |
| Gautham Harishvar K | Team Member |

---

<div align="center">

### Every Second Matters. Every Life Matters.

**LifeRoute — Smarter Routing. Faster Response. Better Coordination.**

⭐ Star this repository if you find our project valuable!

</div>
