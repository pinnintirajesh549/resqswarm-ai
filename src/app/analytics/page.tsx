"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/layout/AppShell";
import { ActionButton, CommandCard } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/ToastProvider";
import { formatNumber } from "@/lib/utils/cn";
import type { AnalyticsSummary } from "@/types/system";

const PIE_COLORS = ["#EF4444", "#F59E0B", "#3B82F6", "#64748B"];

export default function AnalyticsPage() {
  const { pushToast } = useToast();
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [range, setRange] = useState<"Today" | "Last 7 Days" | "Last 30 Days">("Today");

  const loadAnalytics = useCallback(async () => {
    const res = await fetch("/api/analytics", { cache: "no-store" });
    const json = await res.json();
    if (json.ok) {
      setData(json.data);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadAnalytics();
    }, 0);
    return () => clearTimeout(t);
  }, [loadAnalytics]);

  const handleExportCsv = () => {
    if (!data) return;
    const rows = [
      ["Section", "Metric", "Value"],
      ["Impact", "Estimated People Served", String(data.impactMetrics.peopleServed)],
      ["Impact", "Supplies Delivered Units", String(data.impactMetrics.suppliesDeliveredUnits)],
      ["Impact", "Missions Completed", String(data.impactMetrics.missionsCompleted)],
      ["Impact", "Delivery Efficiency %", String(data.impactMetrics.deliveryEfficiencyPct)],
      ["Impact", "Remaining Shortages", String(data.impactMetrics.remainingShortagesCount)],
      ...data.supplyDemandVsFulfillment.map((s) => [
        "Supply",
        s.supplyType,
        `Demanded:${s.demanded} | Available:${s.available} | Delivered:${s.delivered}`,
      ]),
      ...data.warehouseUtilization.map((w) => [
        "Warehouse",
        w.code,
        `${w.usedUnits}/${w.capacity} (${w.utilizationPct}%)`,
      ]),
    ];

    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `resqswarm-impact-report-${range.toLowerCase().replace(/\s+/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: "CSV Report Exported",
      description: `Downloaded operational impact report (${range}).`,
      variant: "success",
    });
  };

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold">Operational & Impact Analytics</h1>
            <p className="text-xs text-[#94A3B8]">
              Live metrics computed directly from simulated incidents, missions, inventory & agent runs
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(["Today", "Last 7 Days", "Last 30 Days"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                  range === r
                    ? "border-[#00E5A8] bg-[#00E5A8]/15 text-[#00E5A8]"
                    : "border-slate-800 bg-[#10141C] text-[#94A3B8]"
                }`}
              >
                {r}
              </button>
            ))}
            <ActionButton variant="secondary" onClick={loadAnalytics}>
              <RefreshCw className="h-3.5 w-3.5" />
            </ActionButton>
            <ActionButton onClick={handleExportCsv} disabled={!data}>
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </ActionButton>
          </div>
        </div>

        {/* Impact Report Summary */}
        {data && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <CommandCard className="p-4">
              <p className="text-[11px] text-[#94A3B8]">Est. People Served</p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#00E5A8]">
                {formatNumber(data.impactMetrics.peopleServed)}
              </p>
            </CommandCard>
            <CommandCard className="p-4">
              <p className="text-[11px] text-[#94A3B8]">Supplies Delivered</p>
              <p className="mt-1 font-mono text-2xl font-bold">
                {formatNumber(data.impactMetrics.suppliesDeliveredUnits)}
              </p>
            </CommandCard>
            <CommandCard className="p-4">
              <p className="text-[11px] text-[#94A3B8]">Missions Completed</p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#3B82F6]">
                {data.impactMetrics.missionsCompleted}
              </p>
            </CommandCard>
            <CommandCard className="p-4">
              <p className="text-[11px] text-[#94A3B8]">Delivery Efficiency</p>
              <p className="mt-1 font-mono text-2xl font-bold text-emerald-400">
                {data.impactMetrics.deliveryEfficiencyPct}%
              </p>
            </CommandCard>
            <CommandCard className="p-4">
              <p className="text-[11px] text-[#94A3B8]">Active Shortages</p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#F59E0B]">
                {data.impactMetrics.remainingShortagesCount}
              </p>
            </CommandCard>
          </div>
        )}

        {/* Charts Row 1 */}
        {data && (
          <div className="grid gap-5 lg:grid-cols-12">
            <CommandCard className="p-4 lg:col-span-7">
              <h2 className="mb-3 text-sm font-bold">
                Deliveries & Operational Efficiency ({range})
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.deliveriesOverTime}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="label" tick={{ fill: "#94A3B8", fontSize: 11 }} />
                    <YAxis tick={{ fill: "#94A3B8", fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#141A24",
                        borderColor: "#334155",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="efficiency"
                      name="Efficiency %"
                      stroke="#00E5A8"
                      fill="#00E5A8"
                      fillOpacity={0.18}
                    />
                    <Area
                      type="monotone"
                      dataKey="delivered"
                      name="Delivered Missions"
                      stroke="#3B82F6"
                      fill="#3B82F6"
                      fillOpacity={0.22}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CommandCard>

            <CommandCard className="p-4 lg:col-span-5">
              <h2 className="mb-3 text-sm font-bold">
                Disaster Severity Distribution
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.severityDistribution}
                      dataKey="count"
                      nameKey="severity"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label
                    >
                      {data.severityDistribution.map((entry, index) => (
                        <Cell
                          key={entry.severity}
                          fill={PIE_COLORS[index % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#141A24",
                        borderColor: "#334155",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CommandCard>
          </div>
        )}

        {/* Charts Row 2 */}
        {data && (
          <div className="grid gap-5 lg:grid-cols-12">
            <CommandCard className="p-4 lg:col-span-6">
              <h2 className="mb-3 text-sm font-bold">
                Supply Demand vs Available vs Delivered
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.supplyDemandVsFulfillment}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="supplyType" tick={{ fill: "#94A3B8", fontSize: 10 }} />
                    <YAxis tick={{ fill: "#94A3B8", fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#141A24",
                        borderColor: "#334155",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="demanded" name="Demanded" fill="#EF4444" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="available" name="Available" fill="#3B82F6" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="delivered" name="Delivered" fill="#00E5A8" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CommandCard>

            <CommandCard className="p-4 lg:col-span-6">
              <h2 className="mb-3 text-sm font-bold">
                Warehouse Utilization & Agent Execution Latency
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.agentPerformance}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="agentName" tick={{ fill: "#94A3B8", fontSize: 9 }} />
                    <YAxis tick={{ fill: "#94A3B8", fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#141A24",
                        borderColor: "#334155",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="avgDurationMs" name="Avg Latency (ms)" fill="#00E5A8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CommandCard>
          </div>
        )}
      </div>
    </AppShell>
  );
}
