"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Bot,
  CheckCircle2,
  Cpu,
  Database,
  Globe,
  Layers,
  MapPin,
  Package,
  Radio,
  Route,
  ShieldAlert,
  Sparkles,
  Truck,
  Zap,
} from "lucide-react";

const AGENTS_LIST = [
  {
    step: "01",
    name: "Disaster Monitoring Agent",
    role: "Weather & Telemetry",
    desc: "Ingests simulated rainfall, river crest, and wind speed telemetry to flag escalating hazards.",
  },
  {
    step: "02",
    name: "Disaster Assessment Agent",
    role: "Population Triage",
    desc: "Scores affected populations, vulnerable settlements, and critical supply urgency per sector.",
  },
  {
    step: "03",
    name: "Inventory Management Agent",
    role: "Stock & Deficits",
    desc: "Audits water, food, medical kits, blankets, and rescue gear across regional depots.",
  },
  {
    step: "04",
    name: "Route Optimization Agent",
    role: "A* Risk-Aware Routing",
    desc: "Computes weighted shortest-safe corridors avoiding flood-prone road segments.",
  },
  {
    step: "05",
    name: "Mission Planning Agent",
    role: "Fleet Pairing",
    desc: "Matches available vehicles and cargo capacities to high-priority zones without duplicates.",
  },
  {
    step: "06",
    name: "Mission Coordinator Agent",
    role: "Swarm Orchestrator",
    desc: "Synthesizes specialist decisions, resolves stock contention, and initiates dispatch waves.",
  },
  {
    step: "07",
    name: "Delivery Tracking Agent",
    role: "Live Telemetry",
    desc: "Advances convoy progress along waypoints, detects completion, and reconciles inventory.",
  },
  {
    step: "08",
    name: "Impact Analysis Agent",
    role: "Outcome Auditing",
    desc: "Calculates people served, fulfillment ratios, delivery efficiency, and remaining gaps.",
  },
];

const TECH_STACK = [
  { name: "Next.js App Router", detail: "Full-stack React & API Routes" },
  { name: "Google Gemini AI", detail: "Structured JSON reasoning + Zod" },
  { name: "Leaflet + OpenStreetMap", detail: "Interactive disaster & route mapping" },
  { name: "Supabase PostgreSQL", detail: "Schema, RLS & Demo Mode fallback" },
  { name: "Tailwind CSS + Framer Motion", detail: "Dark command-center UI" },
  { name: "Recharts + TypeScript", detail: "Live operational telemetry" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#07090D] text-[#F8FAFC]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#07090D]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#00E5A8]/40 bg-[#00E5A8]/10 text-[#00E5A8]">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight">ResQSwarm AI</span>
              <span className="ml-2 hidden rounded-full border border-[#00E5A8]/30 bg-[#00E5A8]/10 px-2 py-0.5 text-[10px] font-semibold text-[#00E5A8] sm:inline">
                AUTONOMOUS SWARM
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-xs font-medium text-[#94A3B8] md:flex">
            <a href="#problem" className="transition hover:text-[#F8FAFC]">
              Problem
            </a>
            <a href="#swarm" className="transition hover:text-[#F8FAFC]">
              AI Swarm
            </a>
            <a href="#workflow" className="transition hover:text-[#F8FAFC]">
              How It Works
            </a>
            <a href="#tech" className="transition hover:text-[#F8FAFC]">
              Architecture
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/agents"
              className="hidden rounded-lg border border-slate-800 bg-[#10141C] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] transition hover:border-[#3B82F6]/50 sm:inline-flex"
            >
              Explore AI Swarm
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00E5A8] px-4 py-2 text-xs font-bold text-[#07090D] shadow-[0_0_24px_rgba(0,229,168,0.28)] transition hover:bg-[#19F0B6]"
            >
              Launch Command Center
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="command-grid-bg relative overflow-hidden border-b border-slate-800/80">
        <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-[#00E5A8]/10 blur-[120px]" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-[#3B82F6]/15 blur-[130px]" />

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6 lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#00E5A8]/30 bg-[#00E5A8]/10 px-3 py-1 text-xs font-medium text-[#00E5A8]">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              <span>8-Agent Humanitarian Logistics Network • Vijayawada Demo</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-5xl lg:text-6xl">
              Intelligence That{" "}
              <span className="bg-gradient-to-r from-[#00E5A8] to-[#3B82F6] bg-clip-text text-transparent">
                Saves Lives.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#94A3B8] sm:text-lg">
              An autonomous AI-powered disaster response network coordinating
              emergency supplies, safe routes, and relief missions in real time.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-[#00E5A8] px-6 py-3 text-sm font-bold text-[#07090D] shadow-[0_0_30px_rgba(0,229,168,0.28)] transition hover:bg-[#19F0B6]"
              >
                Launch Command Center
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/agents"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#141A24] px-6 py-3 text-sm font-semibold text-[#F8FAFC] transition hover:border-[#3B82F6]/60 hover:bg-[#1A2230]"
              >
                <Bot className="h-4 w-4 text-[#3B82F6]" />
                Explore AI Swarm
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-slate-800/80 pt-6">
              <div>
                <p className="font-mono text-xl font-bold text-[#00E5A8]">8 Agents</p>
                <p className="text-xs text-[#94A3B8]">Collaborative swarm pipeline</p>
              </div>
              <div>
                <p className="font-mono text-xl font-bold text-[#F8FAFC]">A* Routing</p>
                <p className="text-xs text-[#94A3B8]">Risk-aware corridor graph</p>
              </div>
              <div>
                <p className="font-mono text-xl font-bold text-[#3B82F6]">100% Ready</p>
                <p className="text-xs text-[#94A3B8]">Gemini + deterministic fallback</p>
              </div>
            </div>
          </motion.div>

          {/* Cinematic Logistics Network Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#10141C] p-5 shadow-2xl">
              <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#00E5A8]">
                  <Activity className="h-4 w-4" />
                  <span>LIVE SWARM TOPOLOGY [SIMULATED]</span>
                </div>
                <span className="rounded bg-[#3B82F6]/15 px-2 py-0.5 font-mono text-[10px] text-[#93C5FD]">
                  SECTOR: VIJAYAWADA
                </span>
              </div>

              {/* SVG Network Diagram */}
              <div className="relative rounded-xl border border-slate-800/80 bg-[#07090D] p-4">
                <svg viewBox="0 0 520 280" className="h-60 w-full">
                  <defs>
                    <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#3B82F6" />
                      <stop offset="100%" stopColor="#00E5A8" />
                    </linearGradient>
                  </defs>

                  {/* Route lines */}
                  <path
                    d="M 85 70 Q 200 35 305 110 T 435 75"
                    fill="none"
                    stroke="url(#routeGrad)"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                  />
                  <path
                    d="M 95 215 Q 210 185 305 110 T 425 205"
                    fill="none"
                    stroke="#00E5A8"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M 245 235 L 305 110"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />

                  {/* Warehouses (Blue) */}
                  <g transform="translate(85,70)">
                    <rect x="-14" y="-14" width="28" height="28" rx="6" fill="#141A24" stroke="#3B82F6" strokeWidth="2" />
                    <text x="0" y="4" textAnchor="middle" fill="#3B82F6" fontSize="11" fontWeight="bold">WH1</text>
                  </g>
                  <g transform="translate(95,215)">
                    <rect x="-14" y="-14" width="28" height="28" rx="6" fill="#141A24" stroke="#3B82F6" strokeWidth="2" />
                    <text x="0" y="4" textAnchor="middle" fill="#3B82F6" fontSize="11" fontWeight="bold">WH2</text>
                  </g>

                  {/* Central AI Coordinator Hub */}
                  <g transform="translate(305,110)">
                    <circle r="28" fill="#00E5A8" fillOpacity="0.12" />
                    <circle r="18" fill="#141A24" stroke="#00E5A8" strokeWidth="2.5" />
                    <text x="0" y="4" textAnchor="middle" fill="#00E5A8" fontSize="10" fontWeight="bold">SWARM</text>
                  </g>

                  {/* Vehicle Node */}
                  <g transform="translate(215,155)">
                    <rect x="-13" y="-11" width="26" height="22" rx="5" fill="#00E5A8" />
                    <text x="0" y="3" textAnchor="middle" fill="#07090D" fontSize="10" fontWeight="bold">V-02</text>
                  </g>

                  {/* Disaster Zones (Red/Orange) */}
                  <g transform="translate(435,75)">
                    <circle r="22" fill="#EF4444" fillOpacity="0.18" />
                    <circle r="13" fill="#EF4444" />
                    <text x="0" y="4" textAnchor="middle" fill="#FFF" fontSize="10" fontWeight="bold">Z-1</text>
                  </g>
                  <g transform="translate(425,205)">
                    <circle r="18" fill="#F59E0B" fillOpacity="0.2" />
                    <circle r="12" fill="#F59E0B" />
                    <text x="0" y="4" textAnchor="middle" fill="#07090D" fontSize="10" fontWeight="bold">Z-2</text>
                  </g>

                  {/* Labels */}
                  <text x="85" y="102" textAnchor="middle" fill="#94A3B8" fontSize="10">Gannavaram Hub</text>
                  <text x="95" y="247" textAnchor="middle" fill="#94A3B8" fontSize="10">Mangalagiri Depot</text>
                  <text x="435" y="110" textAnchor="middle" fill="#FCA5A5" fontSize="10">Budameru Flood</text>
                  <text x="425" y="236" textAnchor="middle" fill="#FCD34D" fontSize="10">Krishnalanka Zone</text>
                </svg>

                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
                  <div className="rounded-lg border border-slate-800 bg-[#10141C] p-2">
                    <span className="block font-mono font-bold text-[#00E5A8]">14m ETA</span>
                    <span className="text-[#94A3B8]">Amphibious V-02</span>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-[#10141C] p-2">
                    <span className="block font-mono font-bold text-[#F59E0B]">0.22 Risk</span>
                    <span className="text-[#94A3B8]">A* Bypass Route</span>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-[#10141C] p-2">
                    <span className="block font-mono font-bold text-[#3B82F6]">6 Zones</span>
                    <span className="text-[#94A3B8]">Active Triage</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Problem & Solution */}
      <section id="problem" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-[#141A24] p-7">
            <div className="mb-3 inline-flex items-center gap-2 rounded-lg bg-[#EF4444]/10 px-3 py-1 text-xs font-semibold text-[#FCA5A5]">
              <ShieldAlert className="h-4 w-4" />
              THE PROBLEM
            </div>
            <h2 className="text-2xl font-bold">Fragmented Logistics Cost Critical Hours</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
              During floods and cyclones, emergency agencies juggle disconnected
              spreadsheets, stale warehouse counts, blocked arterial roads, and
              uncoordinated truck dispatches—delaying water, food, and medical kits
              to the most vulnerable shelters.
            </p>
          </div>

          <div className="rounded-2xl border border-[#00E5A8]/30 bg-[#141A24] p-7">
            <div className="mb-3 inline-flex items-center gap-2 rounded-lg bg-[#00E5A8]/10 px-3 py-1 text-xs font-semibold text-[#00E5A8]">
              <Sparkles className="h-4 w-4" />
              OUR SOLUTION
            </div>
            <h2 className="text-2xl font-bold">Autonomous Multi-Agent Swarm Coordination</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
              ResQSwarm AI unites 8 specialized AI and deterministic logistics
              agents under a central Mission Coordinator. Every hazard signal
              triggers automated triage, shortage detection, A* risk-aware routing,
              and live vehicle dispatch tracking.
            </p>
          </div>
        </div>
      </section>

      {/* 8-Agent Swarm Grid */}
      <section id="swarm" className="border-y border-slate-800/80 bg-[#10141C]/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#00E5A8]">
                COLLABORATIVE INTELLIGENCE
              </p>
              <h2 className="mt-1 text-3xl font-bold">The 8-Agent Emergency Swarm</h2>
            </div>
            <Link
              href="/agents"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00E5A8] hover:underline"
            >
              Inspect Live Swarm Monitor
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {AGENTS_LIST.map((agent) => (
              <div
                key={agent.step}
                className="rounded-xl border border-slate-800 bg-[#141A24] p-5 transition hover:border-[#00E5A8]/40"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#00E5A8]">
                    AGENT {agent.step}
                  </span>
                  <Bot className="h-4 w-4 text-[#3B82F6]" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-[#F8FAFC]">
                  {agent.name}
                </h3>
                <p className="mt-0.5 text-[11px] font-medium text-[#3B82F6]">
                  {agent.role}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                  {agent.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="workflow" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#3B82F6]">
            ORCHESTRATED PIPELINE
          </p>
          <h2 className="mt-1 text-3xl font-bold">From Hazard Detection to Verified Relief</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {[
            { icon: Zap, title: "1. Detect & Triage", body: "Monitoring & Assessment agents score weather severity and affected populations." },
            { icon: Package, title: "2. Match Supplies", body: "Inventory agent identifies deficits and reserves stock across regional warehouses." },
            { icon: Route, title: "3. Route & Plan", body: "A* Route Optimization avoids flood-prone nodes while matching fleet capacity." },
            { icon: Truck, title: "4. Dispatch & Audit", body: "Delivery Tracking updates progress live while Impact Analysis audits people served." },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl border border-slate-800 bg-[#141A24] p-5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#00E5A8]/10 text-[#00E5A8]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-bold">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                  {item.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Impact Metrics + Tech Stack */}
      <section id="tech" className="border-t border-slate-800/80 bg-[#10141C]/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#00E5A8]">
                SIMULATED IMPACT BENCHMARKS
              </p>
              <h2 className="text-2xl font-bold">Built for High-Stakes Clarity</h2>
              <p className="text-sm text-[#94A3B8]">
                Zero external paid dependencies required to demonstrate the full
                end-to-end disaster swarm. Connect Gemini and Supabase at any time
                via environment variables.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="rounded-xl border border-slate-800 bg-[#141A24] p-4">
                  <p className="font-mono text-2xl font-bold text-[#00E5A8]">4 Depots</p>
                  <p className="text-xs text-[#94A3B8]">10 Shelters & 8 Vehicles</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#141A24] p-4">
                  <p className="font-mono text-2xl font-bold text-[#3B82F6]">6 Supplies</p>
                  <p className="text-xs text-[#94A3B8]">Strict allocation locks</p>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              {TECH_STACK.map((t) => (
                <div
                  key={t.name}
                  className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#141A24] p-4"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00E5A8]" />
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-[#94A3B8]">{t.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Final CTA */}
          <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-2xl border border-[#00E5A8]/30 bg-gradient-to-r from-[#10141C] via-[#141A24] to-[#10141C] p-8 text-center md:flex-row md:text-left">
            <div>
              <h2 className="text-2xl font-bold">
                Ready to run the Vijayawada Flood Simulation?
              </h2>
              <p className="mt-1 text-sm text-[#94A3B8]">
                Launch the Command Center and click &ldquo;Simulate Disaster&rdquo; to watch all 8 AI agents coordinate relief live.
              </p>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#00E5A8] px-6 py-3 text-sm font-bold text-[#07090D] transition hover:bg-[#19F0B6]"
            >
              Launch Command Center
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-[#94A3B8]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5 text-[#00E5A8]" />
            ResQSwarm AI — Hackathon MVP (Simulated Disaster Data)
          </span>
          <span className="inline-flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" /> Vijayawada, AP, India
            </span>
            <span className="inline-flex items-center gap-1">
              <Database className="h-3 w-3" /> Demo Mode + Supabase Ready
            </span>
            <span className="inline-flex items-center gap-1">
              <Globe className="h-3 w-3" /> OpenStreetMap
            </span>
            <span className="inline-flex items-center gap-1">
              <Layers className="h-3 w-3" /> Next.js App Router
            </span>
          </span>
        </div>
      </footer>
    </div>
  );
}
