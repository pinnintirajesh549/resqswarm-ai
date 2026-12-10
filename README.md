# ResQSwarm AI — Autonomous Emergency Response & Supply Chain Logistics Swarm

**Intelligence That Saves Lives.**

ResQSwarm AI is a full-stack emergency operations and humanitarian supply chain command center powered by a collaborative 8-agent AI swarm, risk-aware A* corridor routing, interactive geospatial telemetry, and live delivery simulation.

> **Disclaimer:** All disaster incidents, weather readings, populations, warehouses, shelters, vehicles, and routes in this MVP are **simulated** for demonstration purposes (centered around Vijayawada, Andhra Pradesh, India). Do not use this prototype for real-world emergency dispatch or navigation.

---

## Problem Statement

During rapid-onset disasters such as flash floods, cyclones, and landslides, emergency response agencies struggle with fragmented situational awareness, static spreadsheets, unverified road hazards, and uncoordinated supply dispatches—delaying drinking water, food kits, and medical aid to vulnerable shelters.

## Solution Overview

ResQSwarm AI unifies situational monitoring, population triage, inventory validation, risk-aware A* route planning, convoy dispatch, and impact auditing into a single real-time dark command center driven by 8 specialized agents.

---

## Key Features

- **Real-Time Command Center (`/dashboard`)**: Live KPI telemetry, interactive Leaflet + OpenStreetMap situational map, AI operations feed, active mission progress bars, critical hazard/shortage alerts, and one-click hackathon demo workflow (`Simulate Disaster`).
- **8-Agent Collaborative Swarm (`/agents`)**: Sequential orchestration pipeline with live status tracking, execution logs, structured outputs, and an interactive workflow graph.
- **Disaster Incident Management (`/incidents`)**: Filterable incident registry, creation drawer, severity/status controls, and per-incident AI swarm assessment.
- **Supply Chain & Inventory (`/logistics`)**: Multi-warehouse stock ledger, strict over-allocation prevention, shortage deficit alerts, stock replenishment, and Recharts availability visualization.
- **Relief Delivery Missions (`/missions`)**: Route-mapped mission table, waypoint inspector, manual staging, Dispatch/Complete/Cancel controls, and variable-speed simulation (`1x`, `2x`, `4x`).
- **Impact & Operational Analytics (`/analytics`)**: Interactive Recharts dashboards (deliveries over time, severity breakdown, supply demand vs fulfillment, agent latency) plus one-click CSV report export.
- **System Configuration & Health (`/settings`)**: Server-side connectivity checks for Google Gemini and Supabase PostgreSQL without exposing secrets.

---

## AI Multi-Agent Architecture

```mermaid
flowchart LR
  M["1. Disaster Monitoring Agent"] --> A["2. Disaster Assessment Agent"]
  A --> I["3. Inventory Management Agent"]
  I --> P["5. Mission Planning Agent"]
  P --> R["4. Route Optimization Agent (A*)"]
  R --> C["6. Mission Coordinator Agent"]
  C --> D["7. Delivery Tracking Agent"]
  D --> IM["8. Impact Analysis Agent"]
```

1. **Disaster Monitoring Agent**: Evaluates simulated rainfall, wind speed, river crest levels, and hazard escalation.
2. **Disaster Assessment Agent**: Calculates zone priority scores from affected population and vulnerable groups.
3. **Inventory Management Agent**: Detects supply deficits across depots and enforces available vs reserved stock constraints.
4. **Route Optimization Agent**: Runs deterministic A* shortest-safe-path planning over a weighted Vijayawada road graph with flood-node hazard penalties and vehicle type adjustments.
5. **Mission Planning Agent**: Pairs prioritized zones with optimal warehouses, available vehicles, and cargo quotas while preventing duplicate assignments.
6. **Mission Coordinator Agent**: Orchestrates all specialist agents, resolves resource contention, and emits consensus operational plans.
7. **Delivery Tracking Agent**: Steps convoy progress along route waypoints and reconciles warehouse inventory upon delivery completion.
8. **Impact Analysis Agent**: Computes estimated people served, fulfillment ratios, efficiency scores, and strategic recommendations.

---

## Technology Stack

- **Frontend**: Next.js App Router (TypeScript), React, Tailwind CSS, Framer Motion, Lucide React
- **Maps & Charts**: Leaflet, React Leaflet, OpenStreetMap tiles, Recharts
- **Backend & Validation**: Next.js Route Handlers, Zod
- **AI**: Google Gemini API (`@google/genai`) with deterministic rule-based fallback
- **Database**: Supabase PostgreSQL (`@supabase/supabase-js`) with full in-memory Demo Mode fallback

---

## Demo Workflow ("Severe Flooding in Vijayawada")

1. Open `/dashboard`.
2. Click **Simulate Disaster** to escalate the Budameru Basin simulated flood incident and trigger all 8 agents sequentially.
3. Inspect the newly staged relief missions and risk-aware A* routes on the Vijayawada map.
4. Click **Dispatch Relief** (or **Start Sim**) to watch convoys move from `Dispatched` → `In Transit` → `Delivered`.
5. Observe warehouse stock reconciliation, updated impact metrics on `/analytics`, and export the CSV operational report.
6. Click **Reset Demo** at any time to restore the initial baseline.

---

## Local Development

### Prerequisites

- Node.js 20+
- npm 10+

### Installation

```bash
git clone <your-repo-url>
cd resqswarm-ai
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

> **Note on Demo Mode:** If `GEMINI_API_KEY` or Supabase environment variables are not set, the application runs automatically in **Demo Mode** using deterministic fallback intelligence and an active-session in-memory repository (writes in Demo Mode do not persist across server restarts).

---

## Environment Variables

See `.env.example`:

| Variable | Scope | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Server-only | Google Gemini API key for AI synthesis |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anonymous key (read-only RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | Supabase service role key for server mutations |

---

## Gemini API Setup

1. Create an API key in [Google AI Studio](https://aistudio.google.com/).
2. Add `GEMINI_API_KEY=your_key_here` to `.env.local` (locally) and Vercel Environment Variables (in production).
3. All Gemini calls execute exclusively inside server-side API routes (`/api/agents/orchestrate`, `/api/agents/analyze`) with Zod schema validation and automatic deterministic fallback.

---

## Supabase Setup

1. Create a new project in [Supabase](https://supabase.com/).
2. Open the **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql) to create all 9 tables (`incidents`, `warehouses`, `inventory`, `shelters`, `vehicles`, `missions`, `agent_runs`, `agent_logs`, `operational_events`) and Row Level Security policies.
3. Run [`supabase/seed.sql`](supabase/seed.sql) to populate the simulated Vijayawada baseline data.
4. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` / Vercel.

---

## GitHub Publishing

```bash
git init
git add .
git commit -m "feat: initial ResQSwarm AI emergency logistics swarm MVP"
git branch -M main
git remote add origin https://github.com/<your-username>/resqswarm-ai.git
git push -u origin main
```

---

## Vercel Deployment

1. Push the repository to GitHub (make sure `.env.local` is not committed).
2. Go to [Vercel](https://vercel.com/new) and import your `resqswarm-ai` GitHub repository.
3. Framework preset is automatically detected as **Next.js**.
4. Add optional environment variables (`GEMINI_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) in **Project Settings → Environment Variables**.
5. Click **Deploy** and verify `/api/health` and `/dashboard` after deployment.

---

## Limitations & Future Enhancements

- **Simulated Telemetry**: Weather, road segments, vehicles, and populations are simulated demo datasets rather than live meteorological or traffic feeds.
- **In-Memory Demo Fallback**: Without Supabase configured, mutations live in active runtime memory (`globalThis`) and reset on serverless cold starts or server restarts.
- **Future Enhancements**: Live IMD/NOAA weather webhook ingestion, multi-agency RBAC authentication, and real-time Supabase Realtime channel subscriptions.
