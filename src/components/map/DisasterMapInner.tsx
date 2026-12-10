"use client";

import React, { useEffect, useMemo } from "react";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import { LocateFixed, Layers } from "lucide-react";
import type { Incident } from "@/types/incident";
import type { Warehouse } from "@/types/inventory";
import type { Mission, Vehicle } from "@/types/mission";
import type { Shelter } from "@/types/system";

function createDivMarker(
  color: string,
  label: string,
  shape: "pulse" | "square" | "triangle" | "circle" = "circle"
) {
  const borderRadius = shape === "square" ? "6px" : "9999px";
  const pulseHtml =
    shape === "pulse"
      ? `<span style="position:absolute;inset:-5px;border-radius:9999px;background:${color};opacity:0.35;animation:ping 1.8s cubic-bezier(0,0,0.2,1) infinite;"></span>`
      : "";
  return L.divIcon({
    className: "resq-custom-marker",
    html: `<div style="position:relative;display:flex;align-items:center;justify-content:center;width:24px;height:24px;">
      ${pulseHtml}
      <div style="position:relative;width:18px;height:18px;border-radius:${borderRadius};background:${color};border:2px solid #07090D;box-shadow:0 0 12px ${color};display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:800;color:#07090D;">${label}</div>
    </div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  });
}

function FitBoundsController({
  points,
  fitTrigger,
}: {
  points: Array<[number, number]>;
  fitTrigger: number;
}) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) return;
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
  }, [fitTrigger, map, points]);

  return null;
}

export interface DisasterMapProps {
  incidents: Incident[];
  warehouses: Warehouse[];
  shelters: Shelter[];
  vehicles: Vehicle[];
  missions: Mission[];
  heightClassName?: string;
  selectedMissionId?: string | null;
}

export default function DisasterMapInner({
  incidents,
  warehouses,
  shelters,
  vehicles,
  missions,
  heightClassName = "h-[440px]",
  selectedMissionId,
}: DisasterMapProps) {
  const [fitTrigger, setFitTrigger] = React.useState(0);
  const [showShelters, setShowShelters] = React.useState(true);
  const [showRoutes, setShowRoutes] = React.useState(true);

  const allPoints = useMemo(() => {
    const pts: Array<[number, number]> = [];
    for (const i of incidents) pts.push([i.latitude, i.longitude]);
    for (const w of warehouses) pts.push([w.latitude, w.longitude]);
    for (const v of vehicles) pts.push([v.latitude, v.longitude]);
    return pts;
  }, [incidents, warehouses, vehicles]);

  const icons = useMemo(
    () => ({
      critical: createDivMarker("#EF4444", "!", "pulse"),
      high: createDivMarker("#F97316", "H", "pulse"),
      medium: createDivMarker("#F59E0B", "M", "circle"),
      low: createDivMarker("#64748B", "L", "circle"),
      warehouse: createDivMarker("#3B82F6", "W", "square"),
      shelter: createDivMarker("#22C55E", "S", "circle"),
      vehicle: createDivMarker("#00E5A8", "V", "square"),
    }),
    []
  );

  const activeMissions = useMemo(
    () =>
      missions.filter((m) =>
        selectedMissionId
          ? m.id === selectedMissionId
          : ["Pending", "Assigned", "Dispatched", "In Transit"].includes(m.status)
      ),
    [missions, selectedMissionId]
  );

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-800/90 bg-[#0A0E16]">
      {/* Top Overlay Controls */}
      <div className="pointer-events-none absolute left-3 right-3 top-3 z-[400] flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-slate-800 bg-[#07090D]/90 px-3 py-1.5 text-[11px] backdrop-blur-md">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#00E5A8]" />
          <span className="font-semibold text-[#F8FAFC]">
            Vijayawada Operational Grid
          </span>
          <span className="rounded bg-[#3B82F6]/20 px-1.5 py-0.5 text-[10px] font-medium text-[#93C5FD]">
            SIMULATED
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowRoutes((s) => !s)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium backdrop-blur-md transition ${
              showRoutes
                ? "border-[#00E5A8]/40 bg-[#00E5A8]/15 text-[#00E5A8]"
                : "border-slate-800 bg-[#07090D]/90 text-[#94A3B8]"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Routes
          </button>
          <button
            type="button"
            onClick={() => setShowShelters((s) => !s)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium backdrop-blur-md transition ${
              showShelters
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                : "border-slate-800 bg-[#07090D]/90 text-[#94A3B8]"
            }`}
          >
            Shelters
          </button>
          <button
            type="button"
            onClick={() => setFitTrigger((c) => c + 1)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#07090D]/90 px-2.5 py-1.5 text-[11px] font-medium text-[#F8FAFC] backdrop-blur-md transition hover:border-[#3B82F6]/50"
          >
            <LocateFixed className="h-3.5 w-3.5 text-[#00E5A8]" />
            Fit Bounds
          </button>
        </div>
      </div>

      <MapContainer
        center={[16.515, 80.648]}
        zoom={12}
        className={`w-full ${heightClassName}`}
        scrollWheelZoom={true}
      >
        <TileLayer
          className="osm-dark-tiles"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitBoundsController points={allPoints} fitTrigger={fitTrigger} />

        {/* Planned & Active Routes */}
        {showRoutes &&
          activeMissions.map((m) => {
            if (!m.route || m.route.length < 2) return null;
            const positions: Array<[number, number]> = m.route.map((wp) => [
              wp.lat,
              wp.lng,
            ]);
            const isActive =
              m.status === "In Transit" || m.status === "Dispatched";
            return (
              <Polyline
                key={m.id}
                positions={positions}
                pathOptions={{
                  color: isActive ? "#00E5A8" : "#3B82F6",
                  weight: isActive ? 4 : 2.5,
                  opacity: isActive ? 0.9 : 0.65,
                  dashArray: isActive ? undefined : "6 6",
                }}
              >
                <Popup>
                  <div className="min-w-[190px] space-y-1 text-xs">
                    <p className="font-bold text-[#00E5A8]">{m.code}</p>
                    <p className="font-medium text-white">{m.destination_name}</p>
                    <p className="text-slate-300">
                      Status: <span className="font-semibold">{m.status}</span> ({m.progress_percentage}%)
                    </p>
                    <p className="text-slate-400">
                      Distance: {m.distance_km} km • ETA: {m.eta_minutes} min
                    </p>
                    <p className="text-slate-400">
                      Simulated Risk Score: {m.route_risk_score}
                    </p>
                  </div>
                </Popup>
              </Polyline>
            );
          })}

        {/* Disaster Zones */}
        {incidents.map((inc) => {
          const icon =
            inc.severity === "Critical"
              ? icons.critical
              : inc.severity === "High"
              ? icons.high
              : inc.severity === "Medium"
              ? icons.medium
              : icons.low;
          const reqList = Object.entries(inc.required_supplies)
            .slice(0, 4)
            .map(([k, v]) => `${k}: ${v}`)
            .join(", ");

          return (
            <Marker
              key={inc.id}
              position={[inc.latitude, inc.longitude]}
              icon={icon}
            >
              <Popup>
                <div className="min-w-[220px] space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#EF4444]">
                      {inc.code}
                    </span>
                    <span className="rounded bg-red-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-red-300">
                      {inc.severity}
                    </span>
                  </div>
                  <p className="font-semibold text-white">{inc.name}</p>
                  <p className="text-slate-300">
                    {inc.disaster_type} • {inc.location}
                  </p>
                  <p className="text-slate-300">
                    Affected (Simulated):{" "}
                    <span className="font-semibold text-white">
                      {inc.population_affected.toLocaleString()}
                    </span>
                  </p>
                  {reqList && (
                    <p className="text-[11px] text-slate-400">
                      Needs: {reqList}
                    </p>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Relief Warehouses */}
        {warehouses.map((wh) => (
          <Marker
            key={wh.id}
            position={[wh.latitude, wh.longitude]}
            icon={icons.warehouse}
          >
            <Popup>
              <div className="min-w-[190px] space-y-1 text-xs">
                <p className="font-mono font-bold text-[#3B82F6]">{wh.code}</p>
                <p className="font-semibold text-white">{wh.name}</p>
                <p className="text-slate-300">{wh.location}</p>
                <p className="text-slate-400">
                  Status: {wh.status} • Capacity: {wh.capacity.toLocaleString()} units
                </p>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Emergency Shelters */}
        {showShelters &&
          shelters.map((sh) => (
            <Marker
              key={sh.id}
              position={[sh.latitude, sh.longitude]}
              icon={icons.shelter}
            >
              <Popup>
                <div className="min-w-[190px] space-y-1 text-xs">
                  <p className="font-mono font-bold text-emerald-400">
                    {sh.code}
                  </p>
                  <p className="font-semibold text-white">{sh.name}</p>
                  <p className="text-slate-300">{sh.location}</p>
                  <p className="text-slate-400">
                    Occupancy: {sh.current_occupancy}/{sh.capacity} ({sh.status})
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}

        {/* Delivery Vehicles */}
        {vehicles.map((veh) => (
          <Marker
            key={veh.id}
            position={[veh.latitude, veh.longitude]}
            icon={icons.vehicle}
          >
            <Popup>
              <div className="min-w-[190px] space-y-1 text-xs">
                <p className="font-mono font-bold text-[#00E5A8]">{veh.code}</p>
                <p className="font-semibold text-white">{veh.name}</p>
                <p className="text-slate-300">{veh.vehicle_type}</p>
                <p className="text-slate-400">
                  Status: <span className="text-white">{veh.status}</span> • Fuel:{" "}
                  {veh.fuel_level}%
                </p>
                <p className="text-slate-400">
                  Capacity: {veh.capacity_units} units
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Bottom Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 bg-[#0B0F17] px-3.5 py-2 text-[11px] text-[#94A3B8]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
            Critical Zone
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F97316]" />
            High-Risk Zone
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#3B82F6]" />
            Warehouse
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]" />
            Shelter
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#00E5A8]" />
            Delivery Vehicle
          </span>
        </div>
        <span className="text-[10px] text-slate-400">
          Simulated routes & positions • Not for real-world navigation
        </span>
      </div>
    </div>
  );
}
