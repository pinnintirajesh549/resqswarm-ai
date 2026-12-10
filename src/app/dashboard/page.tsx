"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Flame,
  Package,
  Pause,
  Play,
  RefreshCw,
  Route,
  Send,
  ShieldAlert,
  Sparkles,
  Truck,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { DisasterMap } from "@/components/map/DisasterMap";
import {
  ActionButton,
  CommandCard,
  MissionStatusBadge,
  SeverityBadge,
} from "@/components/ui/primitives";
import { useToast } from "@/components/ui/ToastProvider";
import { formatNumber, formatRelativeTime } from "@/lib/utils/cn";
import type { DashboardSnapshot } from "@/types/system";
import type { OrchestrationResult } from "@/types/agent";

export default function DashboardPage() {
  const { pushToast } = useToast();
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [lastOrchestration, setLastOrchestration] =
    useState<OrchestrationResult | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchSnapshot = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      const json = await res.json();
      if (json.ok) {
        setSnapshot(json.data);
      }
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchSnapshot();
    }, 0);
    return () => clearTimeout(t);
  }, [fetchSnapshot]);

  // Controlled simulation stepping only while simulation.running is true
  useEffect(() => {
    if (!snapshot?.simulation.running) return;
    const timer = setInterval(async () => {
      try {
        await fetch("/api/simulation/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tickOnly: true,
            speedMultiplier: snapshot.simulation.speedMultiplier,
          }),
        });
        await fetchSnapshot();
      } catch {
        // ignore transient tick failure
      }
    }, 2500);
    return () => clearInterval(timer);
  }, [
    snapshot?.simulation.running,
    snapshot?.simulation.speedMultiplier,
    fetchSnapshot,
  ]);

  const handleSimulateDisaster = async () => {
    setBusyAction("simulate");
    try {
      const res = await fetch("/api/agents/orchestrate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          simulateFloodScenario: true,
          autoCreateMissions: true,
        }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      setLastOrchestration(json.data);
      await fetchSnapshot();
      pushToast({
        title: "Simulated Flood Escalation & Swarm Complete",
        description: `${json.data.createdMissionsCount} relief mission(s) staged by 8 agents (${json.data.aiMode}).`,
        variant: "warning",
      });
    } catch (err) {
      pushToast({
        title: "Simulation failed",
        description: err instanceof Error ? err.message : "Error",
        variant: "error",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleRunSwarm = async (label: string) => {
    setBusyAction(label);
    try {
      const res = await fetch("/api/agents/orchestrate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ autoCreateMissions: true }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      setLastOrchestration(json.data);
      await fetchSnapshot();
      pushToast({
        title: `${label} Complete`,
        description: json.data.summary,
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: `${label} failed`,
        description: err instanceof Error ? err.message : "Error",
        variant: "error",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleDispatchRelief = async () => {
    if (!snapshot) return;
    setBusyAction("dispatch");
    try {
      const ready = snapshot.missions.find(
        (m) => m.status === "Assigned" || m.status === "Pending"
      );
      if (ready) {
        const res = await fetch(`/api/missions/${ready.id}/dispatch`, {
          method: "POST",
        });
        const json = await res.json();
        if (!json.ok) throw new Error(json.error);
      }
      await fetch("/api/simulation/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ speedMultiplier: snapshot.simulation.speedMultiplier }),
      });
      await fetchSnapshot();
      pushToast({
        title: "Relief Dispatch & Simulation Active",
        description: ready
          ? `Dispatched ${ready.code} and started live convoy progression.`
          : "Live delivery simulation started for active convoys.",
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: "Dispatch failed",
        description: err instanceof Error ? err.message : "Error",
        variant: "error",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleToggleSimulation = async () => {
    if (!snapshot) return;
    const running = snapshot.simulation.running;
    await fetch(running ? "/api/simulation/pause" : "/api/simulation/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ speedMultiplier: snapshot.simulation.speedMultiplier }),
    });
    await fetchSnapshot();
  };

  const handleResetDemo = async () => {
    setBusyAction("reset");
    try {
      await fetch("/api/simulation/reset", { method: "POST" });
      setLastOrchestration(null);
      await fetchSnapshot();
      pushToast({
        title: "Demo State Restored",
        description: "Reset Vijayawada incidents, fleet, and inventory to initial baseline.",
        variant: "info",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleMissionAction = async (
    id: string,
    action: "dispatch" | "complete"
  ) => {
    const res = await fetch(`/api/missions/${id}/${action}`, { method: "POST" });
    const json = await res.json();
    if (!json.ok) {
      pushToast({ title: "Action failed", description: json.error, variant: "error" });
      return;
    }
    await fetchSnapshot();
    pushToast({
      title: action === "dispatch" ? "Mission Dispatched" : "Delivery Completed",
      description: `Mission ${json.data.code} updated to ${json.data.status}.`,
      variant: "success",
    });
  };

  const kpis = snapshot?.kpis;
  const filteredMissions = (snapshot?.missions ?? []).filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      m.code.toLowerCase().includes(q) ||
      m.destination_name.toLowerCase().includes(q) ||
      m.status.toLowerCase().includes(q)
    );
  });

  return (
    <AppShell
      events={snapshot?.events ?? []}
      demoMode={snapshot?.settings.demoMode ?? true}
      geminiConfigured={snapshot?.geminiConfigured ?? false}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="space-y-5">
        {/* Command Header + Quick Actions */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800/80 bg-[#10141C] p-4 xl:flex-row xl:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight sm:text-xl">
                Emergency Operations Command Center
              </h1>
              <span className="rounded border border-[#00E5A8]/30 bg-[#00E5A8]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#00E5A8]">
                {snapshot?.persistenceMode === "supabase" ? "SUPABASE" : "DEMO MEMORY"}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#94A3B8]">
              Autonomous swarm coordination across Vijayawada, Andhra Pradesh [Simulated Data]
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ActionButton
              variant="danger"
              onClick={handleSimulateDisaster}
              disabled={busyAction !== null}
            >
              <Flame className="h-3.5 w-3.5" />
              {busyAction === "simulate" ? "Simulating..." : "Simulate Disaster"}
            </ActionButton>
            <ActionButton
              variant="secondary"
              onClick={() => handleRunSwarm("Run AI Analysis")}
              disabled={busyAction !== null}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#00E5A8]" />
              {busyAction === "Run AI Analysis" ? "Analyzing..." : "Run AI Analysis"}
            </ActionButton>
            <ActionButton
              variant="secondary"
              onClick={() => handleRunSwarm("Route Optimization")}
              disabled={busyAction !== null}
            >
              <Route className="h-3.5 w-3.5 text-[#3B82F6]" />
              Optimize Routes
            </ActionButton>
            <ActionButton
              variant="primary"
              onClick={handleDispatchRelief}
              disabled={busyAction !== null}
            >
              <Send className="h-3.5 w-3.5" />
              Dispatch Relief
            </ActionButton>
            <ActionButton
              variant="secondary"
              onClick={handleToggleSimulation}
              disabled={!snapshot}
            >
              {snapshot?.simulation.running ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#F59E0B]" />
                  Pause Sim
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-[#00E5A8]" />
                  Start Sim
                </>
              )}
            </ActionButton>
            <ActionButton
              variant="ghost"
              onClick={handleResetDemo}
              disabled={busyAction !== null}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reset Demo
            </ActionButton>
          </div>
        </div>

        {/* Last Orchestration Summary Banner */}
        {lastOrchestration && (
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#00E5A8]/35 bg-[#00E5A8]/10 p-4 md:flex-row md:items-center">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-[#00E5A8]">
                <Bot className="h-4 w-4" />
                <span>
                  SWARM CONSENSUS ({lastOrchestration.aiMode.toUpperCase()})
                </span>
              </div>
              <p className="text-sm text-[#F8FAFC]">{lastOrchestration.summary}</p>
            </div>
            <Link
              href="/agents"
              className="shrink-0 rounded-lg border border-[#00E5A8]/40 bg-[#07090D]/60 px-3 py-1.5 text-xs font-semibold text-[#00E5A8] hover:bg-[#07090D]"
            >
              Inspect 8 Agent Runs
            </Link>
          </div>
        )}

        {/* A. KPI Cards */}
        {loading || !kpis ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-24 animate-pulse rounded-xl border border-slate-800 bg-[#141A24]"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {[
              {
                label: "Active Disasters",
                value: formatNumber(kpis.activeDisasters),
                sub: `${kpis.criticalDisasters} Critical zones`,
                icon: ShieldAlert,
                accent: "text-[#EF4444]",
              },
              {
                label: "People Affected",
                value: formatNumber(kpis.peopleAffected),
                sub: "Simulated census sum",
                icon: Users,
                accent: "text-[#F59E0B]",
              },
              {
                label: "Active Missions",
                value: formatNumber(kpis.activeMissions),
                sub: snapshot.simulation.running ? "Simulation active" : "Simulation paused",
                icon: Truck,
                accent: "text-[#00E5A8]",
              },
              {
                label: "Deliveries Done",
                value: formatNumber(kpis.deliveriesCompleted),
                sub: `~${formatNumber(kpis.peopleServedEstimated)} served`,
                icon: CheckCircle2,
                accent: "text-emerald-400",
              },
              {
                label: "Available Supplies",
                value: formatNumber(kpis.availableSupplies),
                sub: `${snapshot.shortages.length} buffer alert(s)`,
                icon: Package,
                accent: "text-[#3B82F6]",
              },
              {
                label: "Active AI Agents",
                value: `${kpis.activeAgents}/8`,
                sub: `${kpis.fulfillmentRatePct}% fulfillment`,
                icon: Bot,
                accent: "text-[#00E5A8]",
              },
            ].map((card, i) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <CommandCard className="p-4 transition hover:border-slate-700">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-[#94A3B8]">
                        {card.label}
                      </span>
                      <Icon className={`h-4 w-4 ${card.accent}`} />
                    </div>
                    <p className="mt-2 font-mono text-2xl font-bold text-[#F8FAFC]">
                      {card.value}
                    </p>
                    <p className="mt-1 text-[11px] text-[#94A3B8]">{card.sub}</p>
                  </CommandCard>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* B. Full-Width Interactive Disaster Map */}
        {snapshot && (
          <DisasterMap
            incidents={snapshot.incidents}
            warehouses={snapshot.warehouses}
            shelters={snapshot.shelters}
            vehicles={snapshot.vehicles}
            missions={snapshot.missions}
          />
        )}

        {/* C, D, E: Operational Panels */}
        <div className="grid gap-5 lg:grid-cols-12">
          {/* D. Active Missions Panel */}
          <CommandCard className="p-4 lg:col-span-6">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold">Active Relief Missions</h2>
                <p className="text-[11px] text-[#94A3B8]">
                  Live convoy telemetry & dispatch controls
                </p>
              </div>
              <Link
                href="/missions"
                className="text-xs font-medium text-[#00E5A8] hover:underline"
              >
                View All
              </Link>
            </div>

            <div className="max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
              {filteredMissions.slice(0, 6).map((m) => {
                const veh = snapshot?.vehicles.find((v) => v.id === m.vehicle_id);
                const suppliesText = Object.entries(m.supplies)
                  .map(([k, v]) => `${k}: ${v}`)
                  .join(" • ");
                return (
                  <div
                    key={m.id}
                    className="rounded-lg border border-slate-800/80 bg-[#0B0F17] p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#00E5A8]">
                          {m.code}
                        </span>
                        <SeverityBadge severity={m.priority} />
                        <MissionStatusBadge status={m.status} />
                      </div>
                      <span className="font-mono text-[11px] text-[#94A3B8]">
                        {veh ? veh.code : "Unassigned"} • {m.eta_minutes}m ETA
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-[#F8FAFC]">
                      {m.destination_name}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[#94A3B8]">
                      {suppliesText}
                    </p>

                    <div className="mt-2.5 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-[#00E5A8] transition-all duration-500"
                          style={{ width: `${m.progress_percentage}%` }}
                        />
                      </div>
                      <span className="font-mono text-[11px] text-[#F8FAFC]">
                        {m.progress_percentage}%
                      </span>
                      {(m.status === "Pending" || m.status === "Assigned") && (
                        <button
                          type="button"
                          onClick={() => handleMissionAction(m.id, "dispatch")}
                          className="rounded bg-[#00E5A8]/15 px-2 py-0.5 text-[11px] font-semibold text-[#00E5A8] hover:bg-[#00E5A8]/25"
                        >
                          Dispatch
                        </button>
                      )}
                      {(m.status === "Dispatched" || m.status === "In Transit") && (
                        <button
                          type="button"
                          onClick={() => handleMissionAction(m.id, "complete")}
                          className="rounded bg-[#3B82F6]/15 px-2 py-0.5 text-[11px] font-semibold text-[#93C5FD] hover:bg-[#3B82F6]/25"
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CommandCard>

          {/* C. AI Operations Feed */}
          <CommandCard className="p-4 lg:col-span-3">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold">AI Operations Feed</h2>
                <p className="text-[11px] text-[#94A3B8]">
                  Real-time agent decisions
                </p>
              </div>
              <Link
                href="/agents"
                className="text-xs font-medium text-[#3B82F6] hover:underline"
              >
                Swarm
              </Link>
            </div>
            <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
              {(snapshot?.agentLogs ?? []).slice(0, 10).map((log) => (
                <div
                  key={log.id}
                  className="rounded-lg border border-slate-800/70 bg-[#0B0F17] p-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#00E5A8]">
                      {log.agent_name}
                    </span>
                    <span className="text-[10px] text-[#94A3B8]">
                      {formatRelativeTime(log.created_at)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {log.message}
                  </p>
                </div>
              ))}
            </div>
          </CommandCard>

          {/* E. Critical Alerts */}
          <CommandCard className="p-4 lg:col-span-3">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold">Critical Alerts</h2>
                <p className="text-[11px] text-[#94A3B8]">
                  Active hazards & shortages
                </p>
              </div>
              <Link
                href="/incidents"
                className="text-xs font-medium text-[#EF4444] hover:underline"
              >
                Manage
              </Link>
            </div>
            <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
              {(snapshot?.incidents ?? [])
                .filter((i) => i.status !== "Resolved" && (i.severity === "Critical" || i.severity === "High"))
                .map((inc) => (
                  <div
                    key={inc.id}
                    className="rounded-lg border border-[#EF4444]/25 bg-[#EF4444]/5 p-2.5"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[11px] font-bold text-[#FCA5A5]">
                        {inc.code}
                      </span>
                      <SeverityBadge severity={inc.severity} />
                    </div>
                    <p className="mt-1 text-xs font-medium text-[#F8FAFC]">
                      {inc.location}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                      {inc.disaster_type} • {formatNumber(inc.population_affected)} affected
                    </p>
                  </div>
                ))}

              {(snapshot?.shortages ?? []).map((sh) => (
                <div
                  key={sh.supply_type}
                  className="rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/5 p-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FCD34D]">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {sh.supply_type}
                    </span>
                    <span className="font-mono text-[11px] text-[#FCD34D]">
                      -{formatNumber(sh.deficit)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#94A3B8]">
                    Available {formatNumber(sh.total_available)} vs Req{" "}
                    {formatNumber(sh.total_required)}
                  </p>
                </div>
              ))}
            </div>
          </CommandCard>
        </div>
      </div>
    </AppShell>
  );
}
