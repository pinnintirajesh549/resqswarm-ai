"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Bot, CheckCircle2, Play, Sparkles, Terminal } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ActionButton, CommandCard, Drawer } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/ToastProvider";
import { formatRelativeTime } from "@/lib/utils/cn";
import type { AgentLog, AgentMetadata, AgentRunRecord, OrchestrationResult } from "@/types/agent";

export default function AgentsPage() {
  const { pushToast } = useToast();
  const [agents, setAgents] = useState<AgentMetadata[]>([]);
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [runs, setRuns] = useState<AgentRunRecord[]>([]);
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [runningSwarm, setRunningSwarm] = useState(false);
  const [lastResult, setLastResult] = useState<OrchestrationResult | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<AgentMetadata | null>(null);

  const loadSwarm = useCallback(async () => {
    const [aRes, lRes] = await Promise.all([
      fetch("/api/agents", { cache: "no-store" }),
      fetch("/api/agents/logs", { cache: "no-store" }),
    ]);
    const aJson = await aRes.json();
    const lJson = await lRes.json();
    if (aJson.ok) {
      setAgents(aJson.data.agents);
      setGeminiConfigured(aJson.data.geminiConfigured);
    }
    if (lJson.ok) {
      setLogs(lJson.data.logs);
      setRuns(lJson.data.runs);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadSwarm();
    }, 0);
    return () => clearTimeout(t);
  }, [loadSwarm]);

  const handleRunSwarmAnalysis = async () => {
    setRunningSwarm(true);
    try {
      const res = await fetch("/api/agents/orchestrate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ autoCreateMissions: true }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      setLastResult(json.data);
      await loadSwarm();
      pushToast({
        title: "8-Agent Swarm Orchestration Complete",
        description: `${json.data.createdMissionsCount} new mission(s) staged (${json.data.aiMode}).`,
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: "Swarm orchestration failed",
        description: err instanceof Error ? err.message : "Error",
        variant: "error",
      });
    } finally {
      setRunningSwarm(false);
    }
  };

  const orderedAgents = [...agents].sort((a, b) => a.stepOrder - b.stepOrder);

  return (
    <AppShell geminiConfigured={geminiConfigured}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold">AI Agent Swarm Monitor</h1>
            <p className="text-xs text-[#94A3B8]">
              8 specialized autonomous agents executing sequential disaster triage, routing & dispatch
            </p>
          </div>
          <ActionButton
            onClick={handleRunSwarmAnalysis}
            disabled={runningSwarm}
          >
            {runningSwarm ? (
              <>
                <Sparkles className="h-4 w-4 animate-spin" />
                Executing 8-Agent Swarm...
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Run Swarm Analysis
              </>
            )}
          </ActionButton>
        </div>

        {/* Orchestration Pipeline Graph */}
        <CommandCard className="p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold">
                Orchestration Workflow Graph
              </h2>
              <p className="text-[11px] text-[#94A3B8]">
                Sequential dataflow across monitoring, assessment, inventory, A* routing, planning, coordination, tracking & impact
              </p>
            </div>
            <span className="rounded-full border border-[#00E5A8]/30 bg-[#00E5A8]/10 px-3 py-1 font-mono text-[11px] text-[#00E5A8]">
              {geminiConfigured ? "GEMINI + DETERMINISTIC" : "DETERMINISTIC FALLBACK"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {orderedAgents.map((agent, idx) => (
              <React.Fragment key={agent.id}>
                <motion.button
                  type="button"
                  onClick={() => setSelectedAgent(agent)}
                  whileHover={{ y: -2 }}
                  className="flex min-w-[140px] flex-1 flex-col rounded-xl border border-slate-800 bg-[#0B0F17] p-3 text-left transition hover:border-[#00E5A8]/50"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-[#3B82F6]">
                      STEP 0{agent.stepOrder}
                    </span>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        agent.status === "Working"
                          ? "animate-ping bg-[#00E5A8]"
                          : agent.status === "Failed"
                          ? "bg-[#EF4444]"
                          : "bg-[#00E5A8]"
                      }`}
                    />
                  </div>
                  <span className="mt-1.5 text-xs font-semibold text-[#F8FAFC]">
                    {agent.name.replace(" Agent", "")}
                  </span>
                  <span className="mt-0.5 text-[10px] text-[#94A3B8]">
                    {agent.status}
                  </span>
                </motion.button>
                {idx < orderedAgents.length - 1 && (
                  <ArrowRight className="hidden h-4 w-4 shrink-0 text-[#00E5A8]/60 xl:block" />
                )}
              </React.Fragment>
            ))}
          </div>

          {lastResult && (
            <div className="mt-4 rounded-xl border border-[#00E5A8]/30 bg-[#00E5A8]/5 p-4 text-xs">
              <p className="font-bold text-[#00E5A8]">
                Latest Consensus Plan ({lastResult.aiMode})
              </p>
              <p className="mt-1 text-slate-200">{lastResult.summary}</p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-[#94A3B8]">
                {lastResult.recommendations.map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </CommandCard>

        {/* 8 Agent Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {orderedAgents.map((agent) => (
            <CommandCard
              key={agent.id}
              className="flex flex-col justify-between p-4 transition hover:border-[#3B82F6]/40"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00E5A8]">
                    <Bot className="h-4 w-4" />
                    {agent.role}
                  </span>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    {agent.status}
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-bold text-[#F8FAFC]">
                  {agent.name}
                </h3>
                <p className="mt-1 text-xs text-[#94A3B8]">{agent.currentTask}</p>
              </div>

              <div className="mt-4 space-y-2 border-t border-slate-800/80 pt-3 text-[11px]">
                <div className="flex justify-between text-[#94A3B8]">
                  <span>Success Rate</span>
                  <span className="font-mono font-bold text-[#00E5A8]">
                    {agent.successRate}% ({agent.taskCount} runs)
                  </span>
                </div>
                <div className="flex justify-between text-[#94A3B8]">
                  <span>Last Execution</span>
                  <span>{formatRelativeTime(agent.lastExecution)}</span>
                </div>
                <ActionButton
                  size="sm"
                  variant="secondary"
                  className="mt-2 w-full"
                  onClick={() => setSelectedAgent(agent)}
                >
                  Inspect Agent Details
                </ActionButton>
              </div>
            </CommandCard>
          ))}
        </div>

        {/* Execution Logs & Recent Runs */}
        <div className="grid gap-5 lg:grid-cols-12">
          <CommandCard className="p-4 lg:col-span-7">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
              <Terminal className="h-4 w-4 text-[#00E5A8]" />
              Agent Decision Logs
            </h2>
            <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-lg border border-slate-800/80 bg-[#0B0F17] p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#00E5A8]">
                      {log.agent_name}
                    </span>
                    <span className="font-mono text-[10px] text-[#94A3B8]">
                      {formatRelativeTime(log.created_at)}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-300">{log.message}</p>
                </div>
              ))}
            </div>
          </CommandCard>

          <CommandCard className="p-4 lg:col-span-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
              <CheckCircle2 className="h-4 w-4 text-[#3B82F6]" />
              Recent Workflow Runs
            </h2>
            <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
              {runs.slice(0, 12).map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-[#0B0F17] px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-medium text-[#F8FAFC]">{r.agent_name}</p>
                    <p className="font-mono text-[10px] text-[#94A3B8]">
                      {r.model_used} • {r.duration_ms}ms
                    </p>
                  </div>
                  <span className="rounded bg-[#00E5A8]/15 px-2 py-0.5 text-[10px] font-semibold text-[#00E5A8]">
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          </CommandCard>
        </div>
      </div>

      {/* Agent Detail Modal / Drawer */}
      <Drawer
        open={Boolean(selectedAgent)}
        onClose={() => setSelectedAgent(null)}
        title={selectedAgent?.name ?? ""}
        subtitle={selectedAgent?.role}
      >
        {selectedAgent && (
          <div className="space-y-4 text-xs">
            <p className="leading-relaxed text-slate-300">
              {selectedAgent.description}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
                <span className="text-[#94A3B8]">Model / Engine</span>
                <p className="mt-1 font-mono font-bold text-[#00E5A8]">
                  {selectedAgent.modelUsed}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
                <span className="text-[#94A3B8]">Success Rate</span>
                <p className="mt-1 font-mono font-bold">
                  {selectedAgent.successRate}% ({selectedAgent.successCount}/{selectedAgent.taskCount})
                </p>
              </div>
            </div>
            <div>
              <h3 className="mb-2 font-semibold text-[#F8FAFC]">
                Latest Structured Output
              </h3>
              <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#0B0F17] p-3 font-mono text-[11px] text-[#93C5FD]">
                {JSON.stringify(selectedAgent.latestOutput ?? {}, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </Drawer>
    </AppShell>
  );
}
