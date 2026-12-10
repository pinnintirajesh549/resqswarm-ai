-- ResQSwarm AI — Supabase PostgreSQL Schema
-- Simulated Emergency Response & Supply Chain Logistics Swarm

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Incidents
CREATE TABLE IF NOT EXISTS incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  disaster_type TEXT NOT NULL CHECK (disaster_type IN ('Flood', 'Cyclone', 'Earthquake', 'Wildfire', 'Landslide', 'Industrial accident')),
  location TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('Critical', 'High', 'Medium', 'Low')),
  population_affected INTEGER NOT NULL CHECK (population_affected >= 0),
  required_supplies JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL CHECK (status IN ('Active', 'Monitoring', 'Responding', 'Contained', 'Resolved')) DEFAULT 'Active',
  weather_context JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_simulated BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_incidents_status ON incidents(status);
CREATE INDEX IF NOT EXISTS idx_incidents_severity ON incidents(severity);

-- 2. Warehouses
CREATE TABLE IF NOT EXISTS warehouses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  status TEXT NOT NULL CHECK (status IN ('Operational', 'Limited', 'Offline')) DEFAULT 'Operational',
  is_simulated BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Inventory
CREATE TABLE IF NOT EXISTS inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  warehouse_id UUID NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
  supply_type TEXT NOT NULL CHECK (supply_type IN ('Drinking water', 'Food kits', 'Medical kits', 'Blankets', 'Rescue equipment', 'Emergency shelter kits')),
  quantity INTEGER NOT NULL CHECK (quantity >= 0),
  reserved_quantity INTEGER NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
  unit TEXT NOT NULL,
  expiration_date DATE NULL,
  is_simulated BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_reserved_le_quantity CHECK (reserved_quantity <= quantity),
  UNIQUE (warehouse_id, supply_type)
);

CREATE INDEX IF NOT EXISTS idx_inventory_warehouse ON inventory(warehouse_id);

-- 4. Shelters
CREATE TABLE IF NOT EXISTS shelters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  current_occupancy INTEGER NOT NULL DEFAULT 0 CHECK (current_occupancy >= 0),
  status TEXT NOT NULL CHECK (status IN ('Open', 'Near Capacity', 'Full', 'Standby')) DEFAULT 'Open',
  is_simulated BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Vehicles
CREATE TABLE IF NOT EXISTS vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('Heavy Relief Truck', 'Amphibious Rescue Vehicle', 'Medical Rapid Van', 'Utility Cargo 4x4', 'Water Tanker')),
  warehouse_id UUID REFERENCES warehouses(id) ON DELETE SET NULL,
  capacity_units INTEGER NOT NULL CHECK (capacity_units > 0),
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Available', 'Assigned', 'In Transit', 'Maintenance')) DEFAULT 'Available',
  fuel_level INTEGER NOT NULL DEFAULT 100 CHECK (fuel_level BETWEEN 0 AND 100),
  is_simulated BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Missions
CREATE TABLE IF NOT EXISTS missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
  warehouse_id UUID NOT NULL REFERENCES warehouses(id) ON DELETE RESTRICT,
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  destination_name TEXT NOT NULL,
  destination_lat DOUBLE PRECISION NOT NULL,
  destination_lng DOUBLE PRECISION NOT NULL,
  supplies JSONB NOT NULL DEFAULT '{}'::jsonb,
  route JSONB NOT NULL DEFAULT '[]'::jsonb,
  route_risk_score DOUBLE PRECISION NOT NULL DEFAULT 0,
  eta_minutes INTEGER NOT NULL DEFAULT 0,
  distance_km DOUBLE PRECISION NOT NULL DEFAULT 0,
  priority TEXT NOT NULL CHECK (priority IN ('Critical', 'High', 'Medium', 'Low')),
  status TEXT NOT NULL CHECK (status IN ('Pending', 'Planning', 'Assigned', 'Dispatched', 'In Transit', 'Delivered', 'Failed', 'Cancelled')) DEFAULT 'Pending',
  progress_percentage INTEGER NOT NULL DEFAULT 0 CHECK (progress_percentage BETWEEN 0 AND 100),
  ai_rationale TEXT,
  is_simulated BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_missions_status ON missions(status);
CREATE INDEX IF NOT EXISTS idx_missions_incident ON missions(incident_id);

-- 7. Agent Runs
CREATE TABLE IF NOT EXISTS agent_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_run_id UUID NOT NULL,
  agent_id TEXT NOT NULL,
  agent_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Idle', 'Thinking', 'Working', 'Completed', 'Failed')),
  model_used TEXT NOT NULL DEFAULT 'deterministic-fallback',
  duration_ms INTEGER NOT NULL DEFAULT 0,
  input_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  output_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_agent_runs_workflow ON agent_runs(workflow_run_id);

-- 8. Agent Logs
CREATE TABLE IF NOT EXISTS agent_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id TEXT NOT NULL,
  agent_name TEXT NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('info', 'warning', 'critical', 'success')) DEFAULT 'info',
  message TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_agent_logs_created ON agent_logs(created_at DESC);

-- 9. Operational Events
CREATE TABLE IF NOT EXISTS operational_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('info', 'warning', 'critical', 'success')) DEFAULT 'info',
  source TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_operational_events_created ON operational_events(created_at DESC);

-- Row Level Security (RLS)
-- Read-only public demo visibility via anon key; all mutations run server-side via service_role key.
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouses ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE shelters ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE operational_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read on incidents" ON incidents FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read on warehouses" ON warehouses FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read on inventory" ON inventory FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read on shelters" ON shelters FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read on vehicles" ON vehicles FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read on missions" ON missions FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read on agent_runs" ON agent_runs FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read on agent_logs" ON agent_logs FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read on operational_events" ON operational_events FOR SELECT TO anon, authenticated USING (true);
