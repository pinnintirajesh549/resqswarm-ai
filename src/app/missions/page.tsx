"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Send,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { DisasterMap } from "@/components/map/DisasterMap";
import {
  ActionButton,
  CommandCard,
  Drawer,
  MissionStatusBadge,
  SeverityBadge,
} from "@/components/ui/primitives";
import { useToast } from "@/components/ui/ToastProvider";
import type { DashboardSnapshot } from "@/types/system";
import type { Mission } from "@/types/mission";

export default function MissionsPage() {
  const { pushToast } = useToast();
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    incident_id: "",
    warehouse_id: "",
    vehicle_id: "",
    waterQty: 200,
    foodQty: 150,
    medQty: 50,
  });

  const loadSnapshot = useCallback(async () => {
    const res = await fetch("/api/dashboard", { cache: "no-store" });
    const json = await res.json();
    if (json.ok) {
      setSnapshot(json.data);
      setForm((prev) => ({
        ...prev,
        incident_id: prev.incident_id || json.data.incidents[0]?.id || "",
        warehouse_id: prev.warehouse_id || json.data.warehouses[0]?.id || "",
      }));
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadSnapshot();
    }, 0);
    return () => clearTimeout(t);
  }, [loadSnapshot]);

  useEffect(() => {
    if (!snapshot?.simulation.running) return;
    const timer = setInterval(async () => {
      await fetch("/api/simulation/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tickOnly: true,
          speedMultiplier: snapshot.simulation.speedMultiplier,
        }),
      });
      await loadSnapshot();
    }, 2400);
    return () => clearInterval(timer);
  }, [
    snapshot?.simulation.running,
    snapshot?.simulation.speedMultiplier,
    loadSnapshot,
  ]);

  const runMissionAction = async (
    id: string,
    action: "dispatch" | "complete" | "cancel"
  ) => {
    const res = await fetch(`/api/missions/${id}/${action}`, { method: "POST" });
    const json = await res.json();
    if (!json.ok) {
      pushToast({ title: "Action failed", description: json.error, variant: "error" });
      return;
    }
    await loadSnapshot();
    setSelectedMission(json.data);
    pushToast({
      title: `Mission ${action}ed`,
      description: `${json.data.code} is now ${json.data.status}.`,
      variant: action === "cancel" ? "warning" : "success",
    });
  };

  const handleSimSpeed = async (speed: 1 | 2 | 4) => {
    await fetch("/api/simulation/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ speedMultiplier: speed }),
    });
    await loadSnapshot();
  };

  const handleCreateMission = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/missions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        incident_id: form.incident_id,
        warehouse_id: form.warehouse_id,
        vehicle_id: form.vehicle_id || null,
        supplies: {
          "Drinking water": Number(form.waterQty),
          "Food kits": Number(form.foodQty),
          "Medical kits": Number(form.medQty),
        },
      }),
    });
    const json = await res.json();
    if (!json.ok) {
      pushToast({ title: "Mission creation failed", description: json.error, variant: "error" });
      return;
    }
    setCreateOpen(false);
    await loadSnapshot();
    pushToast({
      title: "Relief Mission Staged",
      description: `${json.data.code} planned with A* route (${json.data.distance_km} km).`,
      variant: "success",
    });
  };

  const missions = (snapshot?.missions ?? []).filter(
    (m) => priorityFilter === "ALL" || m.priority === priorityFilter
  );

  return (
    <AppShell events={snapshot?.events ?? []}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold">Relief Delivery Missions</h1>
            <p className="text-xs text-[#94A3B8]">
              Dispatch convoys, track live route progression, and control simulation speed
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {([1, 2, 4] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => handleSimSpeed(spd)}
                className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold ${
                  snapshot?.simulation.speedMultiplier === spd
                    ? "border-[#00E5A8] bg-[#00E5A8]/15 text-[#00E5A8]"
                    : "border-slate-800 bg-[#10141C] text-[#94A3B8]"
                }`}
              >
                {spd}x
              </button>
            ))}

            <ActionButton
              variant="secondary"
              onClick={async () => {
                await fetch(
                  snapshot?.simulation.running
                    ? "/api/simulation/pause"
                    : "/api/simulation/start",
                  { method: "POST" }
                );
                await loadSnapshot();
              }}
            >
              {snapshot?.simulation.running ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#F59E0B]" />
                  Pause Simulation
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-[#00E5A8]" />
                  Start Simulation
                </>
              )}
            </ActionButton>

            <ActionButton
              variant="ghost"
              onClick={async () => {
                await fetch("/api/simulation/reset", { method: "POST" });
                await loadSnapshot();
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reset
            </ActionButton>

            <ActionButton onClick={() => setCreateOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              New Mission
            </ActionButton>
          </div>
        </div>

        {snapshot && (
          <DisasterMap
            incidents={snapshot.incidents}
            warehouses={snapshot.warehouses}
            shelters={snapshot.shelters}
            vehicles={snapshot.vehicles}
            missions={snapshot.missions}
            selectedMissionId={selectedMission?.id ?? null}
            heightClassName="h-[320px]"
          />
        )}

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {["ALL", "Critical", "High", "Medium", "Low"].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriorityFilter(p)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                  priorityFilter === p
                    ? "border-[#00E5A8] bg-[#00E5A8]/15 text-[#00E5A8]"
                    : "border-slate-800 bg-[#10141C] text-[#94A3B8]"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <span className="text-xs text-[#94A3B8]">
            {missions.length} mission(s)
          </span>
        </div>

        <CommandCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-[#10141C] text-[11px] uppercase tracking-wider text-[#94A3B8]">
                <tr>
                  <th className="px-4 py-3">Mission ID</th>
                  <th className="px-4 py-3">Destination</th>
                  <th className="px-4 py-3">Vehicle</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3">Distance / ETA</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {missions.map((m) => {
                  const veh = snapshot?.vehicles.find((v) => v.id === m.vehicle_id);
                  return (
                    <tr
                      key={m.id}
                      onClick={() => setSelectedMission(m)}
                      className="cursor-pointer hover:bg-white/[0.03]"
                    >
                      <td className="px-4 py-3 font-mono font-bold text-[#00E5A8]">
                        {m.code}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#F8FAFC]">
                        {m.destination_name}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-300">
                        {veh ? veh.code : "Unassigned"}
                      </td>
                      <td className="px-4 py-3">
                        <SeverityBadge severity={m.priority} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full bg-[#00E5A8]"
                              style={{ width: `${m.progress_percentage}%` }}
                            />
                          </div>
                          <span className="font-mono">{m.progress_percentage}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[#94A3B8]">
                        {m.distance_km} km • {m.eta_minutes}m
                      </td>
                      <td className="px-4 py-3">
                        <MissionStatusBadge status={m.status} />
                      </td>
                      <td
                        className="px-4 py-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex gap-1.5">
                          {(m.status === "Pending" || m.status === "Assigned") && (
                            <ActionButton
                              size="sm"
                              onClick={() => runMissionAction(m.id, "dispatch")}
                            >
                              <Send className="h-3 w-3" /> Dispatch
                            </ActionButton>
                          )}
                          {(m.status === "Dispatched" || m.status === "In Transit") && (
                            <ActionButton
                              size="sm"
                              variant="secondary"
                              onClick={() => runMissionAction(m.id, "complete")}
                            >
                              <CheckCircle2 className="h-3 w-3 text-[#00E5A8]" /> Complete
                            </ActionButton>
                          )}
                          {!["Delivered", "Cancelled"].includes(m.status) && (
                            <ActionButton
                              size="sm"
                              variant="ghost"
                              onClick={() => runMissionAction(m.id, "cancel")}
                            >
                              <XCircle className="h-3 w-3 text-[#EF4444]" />
                            </ActionButton>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CommandCard>
      </div>

      {/* Mission Detail Drawer */}
      <Drawer
        open={Boolean(selectedMission)}
        onClose={() => setSelectedMission(null)}
        title={selectedMission ? `${selectedMission.code} Route & Cargo` : ""}
        subtitle={selectedMission?.destination_name}
      >
        {selectedMission && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-2">
              <SeverityBadge severity={selectedMission.priority} />
              <MissionStatusBadge status={selectedMission.status} />
              <span className="font-mono text-[#94A3B8]">
                Risk Score: {selectedMission.route_risk_score}
              </span>
            </div>

            {selectedMission.ai_rationale && (
              <div className="rounded-lg border border-[#00E5A8]/30 bg-[#00E5A8]/5 p-3 text-slate-200">
                {selectedMission.ai_rationale}
              </div>
            )}

            <div>
              <h3 className="mb-2 font-semibold">Allocated Cargo</h3>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(selectedMission.supplies).map(([k, v]) => (
                  <div
                    key={k}
                    className="flex justify-between rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2"
                  >
                    <span className="text-[#94A3B8]">{k}</span>
                    <span className="font-mono font-bold text-[#00E5A8]">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2 font-semibold">
                Simulated A* Corridor Waypoints ({selectedMission.route.length})
              </h3>
              <div className="space-y-1.5">
                {selectedMission.route.map((wp, idx) => (
                  <div
                    key={`${wp.node_id}-${idx}`}
                    className="flex items-center justify-between rounded border border-slate-800/80 bg-[#0B0F17] px-3 py-2"
                  >
                    <span>
                      {idx + 1}. {wp.name}
                    </span>
                    <span className="font-mono text-[#94A3B8]">
                      risk {wp.segment_risk}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* Create Mission Drawer */}
      <Drawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Stage New Relief Mission"
        subtitle="Automatically reserves warehouse stock and computes A* risk-aware route"
      >
        <form onSubmit={handleCreateMission} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block text-[#94A3B8]">Target Incident</label>
            <select
              value={form.incident_id}
              onChange={(e) => setForm({ ...form, incident_id: e.target.value })}
              className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-[#F8FAFC]"
            >
              {(snapshot?.incidents ?? []).map((inc) => (
                <option key={inc.id} value={inc.id}>
                  {inc.code} — {inc.location}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[#94A3B8]">Source Warehouse</label>
            <select
              value={form.warehouse_id}
              onChange={(e) => setForm({ ...form, warehouse_id: e.target.value })}
              className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-[#F8FAFC]"
            >
              {(snapshot?.warehouses ?? []).map((wh) => (
                <option key={wh.id} value={wh.id}>
                  {wh.code} — {wh.location}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[#94A3B8]">
              Assign Vehicle (Optional)
            </label>
            <select
              value={form.vehicle_id}
              onChange={(e) => setForm({ ...form, vehicle_id: e.target.value })}
              className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-[#F8FAFC]"
            >
              <option value="">Auto-assign on dispatch</option>
              {(snapshot?.vehicles ?? [])
                .filter((v) => v.status === "Available")
                .map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.code} — {v.vehicle_type} (cap {v.capacity_units})
                  </option>
                ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="mb-1 block text-[#94A3B8]">Water (L)</label>
              <input
                type="number"
                min={0}
                value={form.waterQty}
                onChange={(e) => setForm({ ...form, waterQty: Number(e.target.value) })}
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-2 text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[#94A3B8]">Food Kits</label>
              <input
                type="number"
                min={0}
                value={form.foodQty}
                onChange={(e) => setForm({ ...form, foodQty: Number(e.target.value) })}
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-2 text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[#94A3B8]">Med Kits</label>
              <input
                type="number"
                min={0}
                value={form.medQty}
                onChange={(e) => setForm({ ...form, medQty: Number(e.target.value) })}
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-2 text-[#F8FAFC]"
              />
            </div>
          </div>
          <ActionButton type="submit" className="w-full">
            Create & Reserve Supplies
          </ActionButton>
        </form>
      </Drawer>
    </AppShell>
  );
}
