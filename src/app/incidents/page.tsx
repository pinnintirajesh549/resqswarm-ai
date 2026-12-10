"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Bot, CheckCircle2, Plus, Search, ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  ActionButton,
  CommandCard,
  Drawer,
  SeverityBadge,
} from "@/components/ui/primitives";
import { useToast } from "@/components/ui/ToastProvider";
import { formatNumber, formatRelativeTime } from "@/lib/utils/cn";
import type { DisasterType, Incident, IncidentStatus, SeverityLevel } from "@/types/incident";

const DISASTER_TYPES: DisasterType[] = [
  "Flood",
  "Cyclone",
  "Earthquake",
  "Wildfire",
  "Landslide",
  "Industrial accident",
];
const SEVERITIES: SeverityLevel[] = ["Critical", "High", "Medium", "Low"];

export default function IncidentsPage() {
  const { pushToast } = useToast();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState<string>("ALL");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [selected, setSelected] = useState<Incident | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    disaster_type: "Flood" as DisasterType,
    location: "",
    latitude: 16.518,
    longitude: 80.648,
    severity: "High" as SeverityLevel,
    population_affected: 4500,
    rainfall_mm_hr: 65,
    wind_kmh: 40,
  });

  const loadIncidents = useCallback(async () => {
    try {
      const res = await fetch("/api/incidents", { cache: "no-store" });
      const json = await res.json();
      if (json.ok) {
        setIncidents(json.data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/incidents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        disaster_type: form.disaster_type,
        location: form.location,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        severity: form.severity,
        population_affected: Number(form.population_affected),
        weather_context: {
          rainfall_mm_hr: Number(form.rainfall_mm_hr),
          wind_kmh: Number(form.wind_kmh),
        },
      }),
    });
    const json = await res.json();
    if (!json.ok) {
      pushToast({ title: "Create failed", description: json.error, variant: "error" });
      return;
    }
    setCreateOpen(false);
    setForm({
      name: "",
      disaster_type: "Flood",
      location: "",
      latitude: 16.518,
      longitude: 80.648,
      severity: "High",
      population_affected: 4500,
      rainfall_mm_hr: 65,
      wind_kmh: 40,
    });
    await loadIncidents();
    pushToast({
      title: "Incident Created",
      description: `${json.data.code} added to simulated operational grid.`,
      variant: "success",
    });
  };

  const handleUpdateIncident = async (
    id: string,
    patch: { status?: IncidentStatus; severity?: SeverityLevel }
  ) => {
    const res = await fetch(`/api/incidents/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const json = await res.json();
    if (!json.ok) {
      pushToast({ title: "Update failed", description: json.error, variant: "error" });
      return;
    }
    await loadIncidents();
    setSelected(json.data);
    pushToast({
      title: "Incident Updated",
      description: `${json.data.code} is now ${json.data.status} (${json.data.severity}).`,
      variant: "info",
    });
  };

  const handleRunAssessment = async (inc: Incident) => {
    setAnalyzingId(inc.id);
    try {
      const res = await fetch("/api/agents/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ incidentId: inc.id }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      await loadIncidents();
      pushToast({
        title: `Assessment Complete for ${inc.code}`,
        description: `${json.data.createdMissionsCount} mission(s) planned via ${json.data.aiMode}.`,
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: "Assessment failed",
        description: err instanceof Error ? err.message : "Error",
        variant: "error",
      });
    } finally {
      setAnalyzingId(null);
    }
  };

  const filtered = incidents.filter((inc) => {
    if (severityFilter !== "ALL" && inc.severity !== severityFilter) return false;
    if (typeFilter !== "ALL" && inc.disaster_type !== typeFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        inc.code.toLowerCase().includes(q) ||
        inc.name.toLowerCase().includes(q) ||
        inc.location.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <AppShell searchQuery={search} onSearchChange={setSearch}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold">Disaster Incident Management</h1>
            <p className="text-xs text-[#94A3B8]">
              Monitor, classify, and trigger autonomous assessments for simulated hazard zones
            </p>
          </div>
          <ActionButton onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Create Simulated Incident
          </ActionButton>
        </div>

        {/* Filters */}
        <CommandCard className="flex flex-wrap items-center gap-3 p-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by incident ID, name, or location..."
              className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] pl-9 pr-3 text-xs text-[#F8FAFC] focus:border-[#00E5A8]/60 focus:outline-none"
            />
          </div>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-xs text-[#F8FAFC]"
          >
            <option value="ALL">All Severities</option>
            {SEVERITIES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-xs text-[#F8FAFC]"
          >
            <option value="ALL">All Disaster Types</option>
            {DISASTER_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </CommandCard>

        {/* Table */}
        <CommandCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-[#10141C] text-[11px] uppercase tracking-wider text-[#94A3B8]">
                <tr>
                  <th className="px-4 py-3">Incident ID</th>
                  <th className="px-4 py-3">Zone & Location</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Severity</th>
                  <th className="px-4 py-3">Population</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-[#94A3B8]">
                      Loading simulated incidents...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-[#94A3B8]">
                      No incidents match the current filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((inc) => (
                    <tr
                      key={inc.id}
                      onClick={() => setSelected(inc)}
                      className="cursor-pointer transition hover:bg-white/[0.03]"
                    >
                      <td className="px-4 py-3 font-mono font-bold text-[#00E5A8]">
                        {inc.code}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#F8FAFC]">{inc.name}</p>
                        <p className="text-[11px] text-[#94A3B8]">{inc.location}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-300">{inc.disaster_type}</td>
                      <td className="px-4 py-3">
                        <SeverityBadge severity={inc.severity} />
                      </td>
                      <td className="px-4 py-3 font-mono">
                        {formatNumber(inc.population_affected)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-md border border-slate-700 bg-[#0B0F17] px-2 py-0.5 text-[11px]">
                          {inc.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#94A3B8]">
                        {formatRelativeTime(inc.created_at)}
                      </td>
                      <td
                        className="px-4 py-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <ActionButton
                            size="sm"
                            variant="secondary"
                            disabled={analyzingId === inc.id}
                            onClick={() => handleRunAssessment(inc)}
                          >
                            <Bot className="h-3.5 w-3.5 text-[#00E5A8]" />
                            {analyzingId === inc.id ? "Running..." : "Assess"}
                          </ActionButton>
                          {inc.status !== "Resolved" && (
                            <ActionButton
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                handleUpdateIncident(inc.id, { status: "Resolved" })
                              }
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                              Resolve
                            </ActionButton>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CommandCard>
      </div>

      {/* Detail Drawer */}
      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.code} — ${selected.name}` : ""}
        subtitle={selected ? `${selected.location} (${selected.latitude}, ${selected.longitude})` : ""}
      >
        {selected && (
          <div className="space-y-5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={selected.severity} />
              <span className="rounded-full border border-slate-700 px-2.5 py-0.5">
                {selected.disaster_type}
              </span>
              <span className="rounded-full border border-[#3B82F6]/30 bg-[#3B82F6]/10 px-2.5 py-0.5 text-[#93C5FD]">
                Status: {selected.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
                <span className="text-[#94A3B8]">Population Affected</span>
                <p className="mt-1 font-mono text-lg font-bold">
                  {formatNumber(selected.population_affected)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
                <span className="text-[#94A3B8]">Simulated Weather</span>
                <p className="mt-1 font-mono text-sm font-semibold">
                  {selected.weather_context.rainfall_mm_hr} mm/hr •{" "}
                  {selected.weather_context.wind_kmh} km/h
                </p>
              </div>
            </div>

            <div>
              <h3 className="mb-2 font-semibold text-[#F8FAFC]">
                Required Relief Supplies
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(selected.required_supplies).map(([k, v]) => (
                  <div
                    key={k}
                    className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2"
                  >
                    <span className="text-[#94A3B8]">{k}</span>
                    <span className="font-mono font-bold text-[#00E5A8]">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2 font-semibold text-[#F8FAFC]">
                Update Severity / Status
              </h3>
              <div className="flex flex-wrap gap-2">
                {SEVERITIES.map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => handleUpdateIncident(selected.id, { severity: sev })}
                    className={`rounded-lg border px-2.5 py-1 text-xs ${
                      selected.severity === sev
                        ? "border-[#00E5A8] bg-[#00E5A8]/15 text-[#00E5A8]"
                        : "border-slate-800 bg-[#0B0F17] text-[#94A3B8]"
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <ActionButton
                onClick={() => handleRunAssessment(selected)}
                disabled={analyzingId === selected.id}
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                Run Swarm Assessment
              </ActionButton>
              {selected.status !== "Resolved" && (
                <ActionButton
                  variant="secondary"
                  onClick={() =>
                    handleUpdateIncident(selected.id, { status: "Resolved" })
                  }
                >
                  Mark Resolved
                </ActionButton>
              )}
            </div>
          </div>
        )}
      </Drawer>

      {/* Create Drawer */}
      <Drawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Simulated Disaster Incident"
        subtitle="Add a new simulated hazard zone in the Vijayawada operational sector"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-[#94A3B8]">
              Incident Name
            </label>
            <input
              required
              minLength={3}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Enikepadu Canal Breach"
              className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-[#F8FAFC]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-[#94A3B8]">
                Disaster Type
              </label>
              <select
                value={form.disaster_type}
                onChange={(e) =>
                  setForm({ ...form, disaster_type: e.target.value as DisasterType })
                }
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-[#F8FAFC]"
              >
                {DISASTER_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#94A3B8]">
                Severity
              </label>
              <select
                value={form.severity}
                onChange={(e) =>
                  setForm({ ...form, severity: e.target.value as SeverityLevel })
                }
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-[#F8FAFC]"
              >
                {SEVERITIES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium text-[#94A3B8]">
              Location Name
            </label>
            <input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g., Enikepadu East, Vijayawada"
              className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-[#F8FAFC]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-[#94A3B8]">
                Latitude
              </label>
              <input
                type="number"
                step="0.0001"
                value={form.latitude}
                onChange={(e) =>
                  setForm({ ...form, latitude: Number(e.target.value) })
                }
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#94A3B8]">
                Longitude
              </label>
              <input
                type="number"
                step="0.0001"
                value={form.longitude}
                onChange={(e) =>
                  setForm({ ...form, longitude: Number(e.target.value) })
                }
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-[#F8FAFC]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block font-medium text-[#94A3B8]">
                Pop. Affected
              </label>
              <input
                type="number"
                min={0}
                value={form.population_affected}
                onChange={(e) =>
                  setForm({ ...form, population_affected: Number(e.target.value) })
                }
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#94A3B8]">
                Rain (mm/hr)
              </label>
              <input
                type="number"
                min={0}
                value={form.rainfall_mm_hr}
                onChange={(e) =>
                  setForm({ ...form, rainfall_mm_hr: Number(e.target.value) })
                }
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#94A3B8]">
                Wind (km/h)
              </label>
              <input
                type="number"
                min={0}
                value={form.wind_kmh}
                onChange={(e) =>
                  setForm({ ...form, wind_kmh: Number(e.target.value) })
                }
                className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-[#F8FAFC]"
              />
            </div>
          </div>

          <ActionButton type="submit" className="w-full">
            Log Simulated Incident
          </ActionButton>
        </form>
      </Drawer>
    </AppShell>
  );
}
