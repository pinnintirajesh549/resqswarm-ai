"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  AlertOctagon,
  BarChart3,
  Bell,
  Bot,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Menu,
  Package,
  Radio,
  Search,
  Settings,
  ShieldAlert,
  Truck,
  User,
  X,
} from "lucide-react";
import { cn, formatRelativeTime } from "@/lib/utils/cn";
import type { OperationalEvent } from "@/types/system";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/incidents", label: "Incidents", icon: AlertOctagon },
  { href: "/logistics", label: "Supply Chain", icon: Package },
  { href: "/missions", label: "Missions", icon: Truck },
  { href: "/agents", label: "AI Agents", icon: Bot },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({
  children,
  events = [],
  demoMode = true,
  geminiConfigured = false,
  searchQuery = "",
  onSearchChange,
}: {
  children: React.ReactNode;
  events?: OperationalEvent[];
  demoMode?: boolean;
  geminiConfigured?: boolean;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = localSearch.trim().toLowerCase();
    if (!q || onSearchChange) return;
    if (q.includes("flood") || q.includes("inc") || q.includes("landslide")) {
      router.push("/incidents");
    } else if (q.includes("water") || q.includes("food") || q.includes("ware")) {
      router.push("/logistics");
    } else if (q.includes("msn") || q.includes("truck") || q.includes("mission")) {
      router.push("/missions");
    } else if (q.includes("agent") || q.includes("swarm")) {
      router.push("/agents");
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="flex min-h-screen bg-[#07090D] text-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden flex-col border-r border-slate-800/80 bg-[#10141C] transition-all duration-200 lg:flex",
          collapsed ? "w-[74px]" : "w-64"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-4">
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#00E5A8]/40 bg-[#00E5A8]/10 text-[#00E5A8]">
              <ShieldAlert className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-bold tracking-tight text-[#F8FAFC]">
                  ResQSwarm AI
                </p>
                <p className="truncate text-[10px] uppercase tracking-widest text-[#00E5A8]">
                  Command Swarm
                </p>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="rounded-md p-1 text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]"
            aria-label="Toggle sidebar"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                  active
                    ? "border border-[#00E5A8]/30 bg-[#00E5A8]/10 text-[#00E5A8]"
                    : "border border-transparent text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="m-3 rounded-xl border border-slate-800 bg-[#0B0F17] p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#00E5A8]">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              <span>VIJAYAWADA SECTOR</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-[#94A3B8]">
              Simulated emergency response network. All coordinates & vehicles are demo data.
            </p>
          </div>
        )}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[950] flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col border-r border-slate-800 bg-[#10141C]">
            <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
              <Link
                href="/"
                className="flex items-center gap-2"
                onClick={() => setMobileOpen(false)}
              >
                <ShieldAlert className="h-5 w-5 text-[#00E5A8]" />
                <span className="font-bold">ResQSwarm AI</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded p-1 text-[#94A3B8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                      active
                        ? "bg-[#00E5A8]/10 text-[#00E5A8]"
                        : "text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-[500] flex h-16 items-center justify-between gap-3 border-b border-slate-800/80 bg-[#07090D]/90 px-4 backdrop-blur-md lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-800 p-2 text-[#94A3B8] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="hidden items-center gap-2 rounded-full border border-[#00E5A8]/30 bg-[#00E5A8]/10 px-3 py-1 text-xs font-semibold text-[#00E5A8] sm:inline-flex">
              <Activity className="h-3.5 w-3.5" />
              <span>SYSTEM: OPERATIONAL</span>
            </div>

            <span className="inline-flex items-center rounded-full border border-[#3B82F6]/30 bg-[#3B82F6]/10 px-2.5 py-1 text-[11px] font-medium text-[#93C5FD]">
              {demoMode ? "SIMULATED DEMO" : "LIVE MODE"}
            </span>

            <span className="hidden rounded-full border border-slate-800 bg-[#10141C] px-2.5 py-1 text-[11px] text-[#94A3B8] xl:inline-flex">
              AI: {geminiConfigured ? "Gemini Connected" : "Deterministic Fallback"}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <form onSubmit={handleSearchSubmit} className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="search"
                value={onSearchChange ? searchQuery : localSearch}
                onChange={(e) => {
                  if (onSearchChange) onSearchChange(e.target.value);
                  else setLocalSearch(e.target.value);
                }}
                placeholder="Search zones, missions, supplies..."
                className="h-9 w-56 rounded-lg border border-slate-800 bg-[#10141C] pl-9 pr-3 text-xs text-[#F8FAFC] placeholder:text-[#94A3B8] focus:border-[#00E5A8]/60 focus:outline-none lg:w-64"
              />
            </form>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-[#10141C] text-[#94A3B8] transition hover:border-slate-700 hover:text-[#F8FAFC]"
                aria-label="Operational notifications"
              >
                <Bell className="h-4 w-4" />
                {events.length > 0 && (
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#00E5A8]" />
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-800 bg-[#141A24] p-3 shadow-2xl">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                      Operational Alerts
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-[#94A3B8] hover:text-[#F8FAFC]"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-72 space-y-2 overflow-y-auto">
                    {events.length === 0 ? (
                      <p className="py-4 text-center text-xs text-[#94A3B8]">
                        No recent alerts.
                      </p>
                    ) : (
                      events.slice(0, 6).map((ev) => (
                        <div
                          key={ev.id}
                          className="rounded-lg border border-slate-800/80 bg-[#0B0F17] p-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-[#F8FAFC]">
                              {ev.title}
                            </span>
                            <span className="text-[10px] text-[#94A3B8]">
                              {formatRelativeTime(ev.created_at)}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-[#94A3B8]">
                            {ev.description}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex h-9 items-center gap-2 rounded-lg border border-slate-800 bg-[#10141C] px-2.5 text-xs text-[#F8FAFC] transition hover:border-slate-700"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#3B82F6]/20 text-[#3B82F6]">
                  <User className="h-3.5 w-3.5" />
                </div>
                <span className="hidden sm:inline">Ops Commander</span>
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-800 bg-[#141A24] p-2 shadow-2xl">
                  <div className="border-b border-slate-800 px-2.5 py-2">
                    <p className="text-xs font-semibold text-[#F8FAFC]">
                      Emergency Ops Admin
                    </p>
                    <p className="text-[11px] text-[#94A3B8]">
                      Vijayawada Demo Sector
                    </p>
                  </div>
                  <Link
                    href="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="mt-1 block rounded-lg px-2.5 py-2 text-xs text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]"
                  >
                    System Configuration
                  </Link>
                  <Link
                    href="/"
                    onClick={() => setProfileOpen(false)}
                    className="block rounded-lg px-2.5 py-2 text-xs text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]"
                  >
                    Landing Overview
                  </Link>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
