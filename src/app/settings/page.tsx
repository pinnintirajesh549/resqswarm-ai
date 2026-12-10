"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Cpu, Database, RefreshCw, Save, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ActionButton, CommandCard } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/ToastProvider";
import type { SystemSettings } from "@/types/system";

interface HealthState {
  status: string;
  geminiConfigured: boolean;
  supabaseConfigured: boolean;
  persistenceMode: string;
  region: string;
}

export default function SettingsPage() {
  const { pushToast } = useToast();
  const [settings, setSettings] = useState<SystemSettings>({
    aiMode: "auto",
    simulationSpeed: 1,
    criticalAlertsEnabled: true,
    shortageThresholdPct: 20,
    operationalRegion: "Vijayawada, Andhra Pradesh, India [Simulated]",
    demoMode: true,
  });
  const [health, setHealth] = useState<HealthState | null>(null);
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    const [sRes, hRes] = await Promise.all([
      fetch("/api/settings", { cache: "no-store" }),
      fetch("/api/health", { cache: "no-store" }),
    ]);
    const sJson = await sRes.json();
    const hJson = await hRes.json();
    if (sJson.ok) setSettings(sJson.data.settings);
    if (hJson.ok) setHealth(hJson.data);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadAll();
    }, 0);
    return () => clearTimeout(t);
  }, [loadAll]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          aiMode: settings.aiMode,
          simulationSpeed: settings.simulationSpeed,
          criticalAlertsEnabled: settings.criticalAlertsEnabled,
          shortageThresholdPct: Number(settings.shortageThresholdPct),
          operationalRegion: settings.operationalRegion,
        }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      setSettings(json.data);
      pushToast({
        title: "Configuration Saved",
        description: "Updated AI orchestration and simulation preferences.",
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: "Save failed",
        description: err instanceof Error ? err.message : "Error",
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell geminiConfigured={health?.geminiConfigured ?? false}>
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">System Configuration & Health</h1>
            <p className="text-xs text-[#94A3B8]">
              Verify server-side API integrations, simulation parameters, and operational safeguards
            </p>
          </div>
          <ActionButton variant="secondary" onClick={loadAll}>
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh Health
          </ActionButton>
        </div>

        {/* Connectivity Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <CommandCard className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#94A3B8]">
                Gemini AI Engine
              </span>
              <Cpu className="h-4 w-4 text-[#00E5A8]" />
            </div>
            <p className="mt-2 text-sm font-bold">
              {health?.geminiConfigured
                ? "Connected (Server-Side)"
                : "Deterministic Fallback"}
            </p>
            <p className="mt-1 text-[11px] text-[#94A3B8]">
              {health?.geminiConfigured
                ? "GEMINI_API_KEY detected on server."
                : "Add GEMINI_API_KEY in .env.local to enable Gemini synthesis."}
            </p>
          </CommandCard>

          <CommandCard className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#94A3B8]">
                Supabase PostgreSQL
              </span>
              <Database className="h-4 w-4 text-[#3B82F6]" />
            </div>
            <p className="mt-2 text-sm font-bold">
              {health?.supabaseConfigured
                ? "Configured"
                : "Demo Memory Repository"}
            </p>
            <p className="mt-1 text-[11px] text-[#94A3B8]">
              {health?.supabaseConfigured
                ? `Persistence mode: ${health.persistenceMode}`
                : "Demo writes persist in active server memory only."}
            </p>
          </CommandCard>

          <CommandCard className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#94A3B8]">
                System Security
              </span>
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              {health?.status ?? "OPERATIONAL"}
            </p>
            <p className="mt-1 text-[11px] text-[#94A3B8]">
              Secret keys remain strictly server-side; Zod validation active.
            </p>
          </CommandCard>
        </div>

        {/* Settings Form */}
        <CommandCard className="p-6">
          <form onSubmit={handleSave} className="space-y-5 text-xs">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-medium text-[#94A3B8]">
                  AI Orchestration Mode
                </label>
                <select
                  value={settings.aiMode}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      aiMode: e.target.value as SystemSettings["aiMode"],
                    })
                  }
                  className="h-10 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-[#F8FAFC]"
                >
                  <option value="auto">Auto (Gemini + Deterministic Fallback)</option>
                  <option value="deterministic">Deterministic Rules Only</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-medium text-[#94A3B8]">
                  Default Simulation Speed
                </label>
                <select
                  value={settings.simulationSpeed}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      simulationSpeed: Number(e.target.value) as 1 | 2 | 4,
                    })
                  }
                  className="h-10 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-[#F8FAFC]"
                >
                  <option value={1}>1x Standard Pace</option>
                  <option value={2}>2x Accelerated</option>
                  <option value={4}>4x Rapid Demo</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-medium text-[#94A3B8]">
                  Operational Region
                </label>
                <input
                  value={settings.operationalRegion}
                  onChange={(e) =>
                    setSettings({ ...settings, operationalRegion: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-[#F8FAFC]"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-medium text-[#94A3B8]">
                  Shortage Alert Buffer (%)
                </label>
                <input
                  type="number"
                  min={5}
                  max={80}
                  value={settings.shortageThresholdPct}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      shortageThresholdPct: Number(e.target.value),
                    })
                  }
                  className="h-10 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-[#F8FAFC]"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-slate-300">
              <input
                type="checkbox"
                checked={settings.criticalAlertsEnabled}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    criticalAlertsEnabled: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-[#00E5A8]"
              />
              Enable real-time critical hazard & shortage alert banners
            </label>

            <div className="flex justify-end pt-2">
              <ActionButton type="submit" disabled={saving}>
                <Save className="h-3.5 w-3.5" />
                {saving ? "Saving..." : "Save Configuration"}
              </ActionButton>
            </div>
          </form>
        </CommandCard>
      </div>
    </AppShell>
  );
}
