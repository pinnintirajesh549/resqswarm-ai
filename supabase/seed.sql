-- ResQSwarm AI — Simulated Seed Data (Vijayawada, Andhra Pradesh, India)
-- NOTE: All coordinates, incidents, supplies, and vehicles are SIMULATED for hackathon demonstration.

TRUNCATE TABLE operational_events, agent_logs, agent_runs, missions, vehicles, inventory, shelters, warehouses, incidents RESTART IDENTITY CASCADE;

-- Warehouses (4)
INSERT INTO warehouses (id, code, name, location, latitude, longitude, capacity, status, is_simulated) VALUES
  ('10000000-0000-4000-8000-000000000001', 'WH-VJA-01', 'Gannavaram Central Relief Hub [Simulated]', 'Gannavaram Logistics Park, Vijayawada', 16.5390, 80.7950, 25000, 'Operational', true),
  ('10000000-0000-4000-8000-000000000002', 'WH-VJA-02', 'Mangalagiri Regional Depot [Simulated]', 'Mangalagiri NH-16 Corridor', 16.4320, 80.5680, 18000, 'Operational', true),
  ('10000000-0000-4000-8000-000000000003', 'WH-VJA-03', 'Nunna Northern Staging Base [Simulated]', 'Nunna Industrial Estate', 16.5760, 80.6840, 15000, 'Operational', true),
  ('10000000-0000-4000-8000-000000000004', 'WH-VJA-04', 'Ibrahimpatnam Medical & Water Reserve [Simulated]', 'Ibrahimpatnam Ring Road', 16.5910, 80.5250, 12000, 'Limited', true);

-- Inventory across 4 warehouses (6 supply types)
INSERT INTO inventory (warehouse_id, supply_type, quantity, reserved_quantity, unit, expiration_date, is_simulated) VALUES
  ('10000000-0000-4000-8000-000000000001', 'Drinking water', 4800, 600, 'liters', '2027-06-30', true),
  ('10000000-0000-4000-8000-000000000001', 'Food kits', 2600, 400, 'kits', '2027-03-15', true),
  ('10000000-0000-4000-8000-000000000001', 'Medical kits', 950, 150, 'kits', '2027-09-01', true),
  ('10000000-0000-4000-8000-000000000001', 'Blankets', 1800, 200, 'units', NULL, true),
  ('10000000-0000-4000-8000-000000000001', 'Rescue equipment', 320, 40, 'sets', NULL, true),
  ('10000000-0000-4000-8000-000000000001', 'Emergency shelter kits', 480, 60, 'kits', NULL, true),

  ('10000000-0000-4000-8000-000000000002', 'Drinking water', 3600, 400, 'liters', '2027-05-20', true),
  ('10000000-0000-4000-8000-000000000002', 'Food kits', 1900, 250, 'kits', '2027-04-01', true),
  ('10000000-0000-4000-8000-000000000002', 'Medical kits', 620, 80, 'kits', '2027-08-15', true),
  ('10000000-0000-4000-8000-000000000002', 'Blankets', 1400, 150, 'units', NULL, true),
  ('10000000-0000-4000-8000-000000000002', 'Rescue equipment', 210, 30, 'sets', NULL, true),
  ('10000000-0000-4000-8000-000000000002', 'Emergency shelter kits', 360, 40, 'kits', NULL, true),

  ('10000000-0000-4000-8000-000000000003', 'Drinking water', 2900, 300, 'liters', '2027-07-01', true),
  ('10000000-0000-4000-8000-000000000003', 'Food kits', 1350, 200, 'kits', '2027-02-28', true),
  ('10000000-0000-4000-8000-000000000003', 'Medical kits', 440, 60, 'kits', '2027-10-10', true),
  ('10000000-0000-4000-8000-000000000003', 'Blankets', 1100, 100, 'units', NULL, true),
  ('10000000-0000-4000-8000-000000000003', 'Rescue equipment', 280, 50, 'sets', NULL, true),
  ('10000000-0000-4000-8000-000000000003', 'Emergency shelter kits', 290, 30, 'kits', NULL, true),

  ('10000000-0000-4000-8000-000000000004', 'Drinking water', 2400, 200, 'liters', '2027-06-15', true),
  ('10000000-0000-4000-8000-000000000004', 'Food kits', 720, 120, 'kits', '2027-03-30', true),
  ('10000000-0000-4000-8000-000000000004', 'Medical kits', 780, 100, 'kits', '2027-11-20', true),
  ('10000000-0000-4000-8000-000000000004', 'Blankets', 650, 50, 'units', NULL, true),
  ('10000000-0000-4000-8000-000000000004', 'Rescue equipment', 150, 20, 'sets', NULL, true),
  ('10000000-0000-4000-8000-000000000004', 'Emergency shelter kits', 180, 20, 'kits', NULL, true);

-- Incidents (6)
INSERT INTO incidents (id, code, name, disaster_type, location, latitude, longitude, severity, population_affected, required_supplies, status, weather_context, is_simulated) VALUES
  ('20000000-0000-4000-8000-000000000001', 'INC-VJA-101', 'Budameru Basin Flash Flood [Simulated]', 'Flood', 'Ajit Singh Nagar & Payakapuram', 16.5440, 80.6420, 'Critical', 18500, '{"Drinking water": 2200, "Food kits": 1200, "Medical kits": 320, "Blankets": 900, "Rescue equipment": 90, "Emergency shelter kits": 220}'::jsonb, 'Responding', '{"rainfall_mm_hr": 84, "wind_kmh": 52, "water_level_m": 4.2}'::jsonb, true),
  ('20000000-0000-4000-8000-000000000002', 'INC-VJA-102', 'Krishnalanka Embankment Overflow [Simulated]', 'Flood', 'Krishnalanka Riverfront', 16.4970, 80.6380, 'Critical', 14200, '{"Drinking water": 1800, "Food kits": 950, "Medical kits": 260, "Blankets": 700, "Rescue equipment": 75, "Emergency shelter kits": 160}'::jsonb, 'Active', '{"rainfall_mm_hr": 76, "wind_kmh": 48, "water_level_m": 3.9}'::jsonb, true),
  ('20000000-0000-4000-8000-000000000003', 'INC-VJA-103', 'Bhavanipuram Low-Lying Inundation [Simulated]', 'Flood', 'Bhavanipuram West', 16.5260, 80.5920, 'High', 9400, '{"Drinking water": 1100, "Food kits": 640, "Medical kits": 160, "Blankets": 450, "Rescue equipment": 45, "Emergency shelter kits": 110}'::jsonb, 'Active', '{"rainfall_mm_hr": 62, "wind_kmh": 41, "water_level_m": 2.8}'::jsonb, true),
  ('20000000-0000-4000-8000-000000000004', 'INC-VJA-104', 'Gunadala Hill Slope Mudslide [Simulated]', 'Landslide', 'Gunadala Hillside Sector', 16.5240, 80.6680, 'High', 3800, '{"Drinking water": 500, "Food kits": 320, "Medical kits": 180, "Blankets": 280, "Rescue equipment": 65, "Emergency shelter kits": 90}'::jsonb, 'Responding', '{"rainfall_mm_hr": 58, "wind_kmh": 38, "slope_saturation": 0.91}'::jsonb, true),
  ('20000000-0000-4000-8000-000000000005', 'INC-VJA-105', 'Tadepalli Coastal Cyclone Gusts [Simulated]', 'Cyclone', 'Tadepalli Canal Belt', 16.4710, 80.6020, 'Medium', 5600, '{"Drinking water": 700, "Food kits": 410, "Medical kits": 110, "Blankets": 320, "Rescue equipment": 30, "Emergency shelter kits": 80}'::jsonb, 'Monitoring', '{"rainfall_mm_hr": 41, "wind_kmh": 78, "pressure_hpa": 989}'::jsonb, true),
  ('20000000-0000-4000-8000-000000000006', 'INC-VJA-106', 'Autonagar Substation Chemical Leak [Simulated]', 'Industrial accident', 'Autonagar Phase II', 16.4940, 80.6810, 'Low', 1900, '{"Drinking water": 300, "Food kits": 140, "Medical kits": 120, "Blankets": 80, "Rescue equipment": 40, "Emergency shelter kits": 30}'::jsonb, 'Contained', '{"rainfall_mm_hr": 18, "wind_kmh": 24, "air_quality_index": 215}'::jsonb, true);

-- Shelters (10)
INSERT INTO shelters (code, name, location, latitude, longitude, capacity, current_occupancy, status, is_simulated) VALUES
  ('SHL-01', 'Indira Gandhi Municipal Stadium Shelter [Simulated]', 'MG Road, Vijayawada', 16.5045, 80.6425, 2500, 1980, 'Near Capacity', true),
  ('SHL-02', 'Makineni Basavapunnaiah Auditorium [Simulated]', 'Ajit Singh Nagar', 16.5480, 80.6490, 1400, 1340, 'Near Capacity', true),
  ('SHL-03', 'Siddhartha Engineering Relief Camp [Simulated]', 'Kanuru', 16.4890, 80.6920, 1800, 920, 'Open', true),
  ('SHL-04', 'Patamata ZPH School Camp [Simulated]', 'Patamata', 16.4960, 80.6650, 900, 610, 'Open', true),
  ('SHL-05', 'Bhavanipuram Community Hall [Simulated]', 'Bhavanipuram', 16.5285, 80.5980, 1100, 880, 'Near Capacity', true),
  ('SHL-06', 'Gollapudi Agriculture Market Shelter [Simulated]', 'Gollapudi', 16.5470, 80.5810, 1600, 740, 'Open', true),
  ('SHL-07', 'Poranki High School Relief Hub [Simulated]', 'Poranki', 16.4750, 80.7150, 1000, 320, 'Open', true),
  ('SHL-08', 'KL University Transit Shelter [Simulated]', 'Vaddeswaram', 16.4415, 80.6225, 2200, 640, 'Open', true),
  ('SHL-09', 'Gunadala St. Marys Grounds Camp [Simulated]', 'Gunadala', 16.5210, 80.6620, 850, 790, 'Near Capacity', true),
  ('SHL-10', 'Ramavarappadu Ring Relief Camp [Simulated]', 'Ramavarappadu', 16.5220, 80.6840, 1200, 410, 'Open', true);

-- Vehicles (8)
INSERT INTO vehicles (id, code, name, vehicle_type, warehouse_id, capacity_units, latitude, longitude, status, fuel_level, is_simulated) VALUES
  ('30000000-0000-4000-8000-000000000001', 'V-01', 'Garuda Heavy Hauler 01 [Simulated]', 'Heavy Relief Truck', '10000000-0000-4000-8000-000000000001', 1200, 16.5390, 80.7950, 'In Transit', 86, true),
  ('30000000-0000-4000-8000-000000000002', 'V-02', 'Krishna Amphibious Unit 02 [Simulated]', 'Amphibious Rescue Vehicle', '10000000-0000-4000-8000-000000000003', 650, 16.5610, 80.6610, 'In Transit', 91, true),
  ('30000000-0000-4000-8000-000000000003', 'V-03', 'Vajra Rapid Medical 03 [Simulated]', 'Medical Rapid Van', '10000000-0000-4000-8000-000000000004', 500, 16.5550, 80.5620, 'Assigned', 94, true),
  ('30000000-0000-4000-8000-000000000004', 'V-04', 'Godavari Cargo 4x4 04 [Simulated]', 'Utility Cargo 4x4', '10000000-0000-4000-8000-000000000002', 800, 16.4620, 80.5980, 'In Transit', 79, true),
  ('30000000-0000-4000-8000-000000000005', 'V-05', 'Nirmal Water Tanker 05 [Simulated]', 'Water Tanker', '10000000-0000-4000-8000-000000000001', 1500, 16.5350, 80.7420, 'Available', 95, true),
  ('30000000-0000-4000-8000-000000000006', 'V-06', 'Amaravati Heavy Relief 06 [Simulated]', 'Heavy Relief Truck', '10000000-0000-4000-8000-000000000002', 1200, 16.4320, 80.5680, 'Available', 88, true),
  ('30000000-0000-4000-8000-000000000007', 'V-07', 'Surya Amphibious Rescue 07 [Simulated]', 'Amphibious Rescue Vehicle', '10000000-0000-4000-8000-000000000003', 650, 16.5760, 80.6840, 'Available', 92, true),
  ('30000000-0000-4000-8000-000000000008', 'V-08', 'Prana Medical Express 08 [Simulated]', 'Medical Rapid Van', '10000000-0000-4000-8000-000000000004', 500, 16.5910, 80.5250, 'Available', 97, true);
