"use client";

import React from "react";
import { cn } from "@/lib/utils/cn";
import type { SeverityLevel } from "@/types/incident";
import type { MissionStatus } from "@/types/mission";

export function CommandCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-slate-800/80 bg-[#141A24]/90 shadow-[0_8px_30px_rgba(0,0,0,0.35)] backdrop-blur-sm",
        className
      )}
    >
      {children}
    </div>
  );
}

export function SeverityBadge({ severity }: { severity: SeverityLevel }) {
  const styles: Record<SeverityLevel, string> = {
    Critical: "border-[#EF4444]/40 bg-[#EF4444]/15 text-[#FCA5A5]",
    High: "border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#FCD34D]",
    Medium: "border-[#3B82F6]/40 bg-[#3B82F6]/15 text-[#93C5FD]",
    Low: "border-slate-600/50 bg-slate-800/60 text-slate-300",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        styles[severity]
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          severity === "Critical"
            ? "animate-pulse bg-[#EF4444]"
            : severity === "High"
            ? "bg-[#F59E0B]"
            : severity === "Medium"
            ? "bg-[#3B82F6]"
            : "bg-slate-400"
        )}
      />
      {severity}
    </span>
  );
}

export function MissionStatusBadge({ status }: { status: MissionStatus }) {
  const styles: Record<MissionStatus, string> = {
    Pending: "border-slate-700 bg-slate-800/70 text-slate-300",
    Planning: "border-[#3B82F6]/40 bg-[#3B82F6]/15 text-[#93C5FD]",
    Assigned: "border-indigo-500/40 bg-indigo-500/15 text-indigo-300",
    Dispatched: "border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#FCD34D]",
    "In Transit": "border-[#00E5A8]/40 bg-[#00E5A8]/15 text-[#00E5A8]",
    Delivered: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    Failed: "border-[#EF4444]/40 bg-[#EF4444]/15 text-[#FCA5A5]",
    Cancelled: "border-slate-700 bg-slate-900 text-slate-400",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        styles[status]
      )}
    >
      {status}
    </span>
  );
}

export function ActionButton({
  children,
  onClick,
  variant = "primary",
  size = "md",
  disabled,
  type = "button",
  className,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "danger" | "warning" | "ghost";
  size?: "sm" | "md";
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
}) {
  const variants = {
    primary:
      "bg-[#00E5A8] text-[#07090D] hover:bg-[#19F0B6] shadow-[0_0_20px_rgba(0,229,168,0.2)] font-semibold",
    secondary:
      "border border-slate-700/80 bg-[#10141C] text-[#F8FAFC] hover:border-[#3B82F6]/50 hover:bg-[#161D2B]",
    danger:
      "border border-[#EF4444]/40 bg-[#EF4444]/15 text-[#FCA5A5] hover:bg-[#EF4444]/25",
    warning:
      "border border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#FCD34D] hover:bg-[#F59E0B]/25",
    ghost: "text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]",
  };
  const sizes = {
    sm: "h-8 px-3 text-xs",
    md: "h-9 px-4 text-sm",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg transition disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        sizes[size],
        className
      )}
    >
      {children}
    </button>
  );
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[900] flex justify-end bg-black/65 backdrop-blur-xs">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-slate-800 bg-[#10141C] shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-800/80 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-[#F8FAFC]">{title}</h2>
            {subtitle ? (
              <p className="mt-0.5 text-xs text-[#94A3B8]">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-800 px-2.5 py-1 text-xs text-[#94A3B8] transition hover:border-slate-700 hover:text-[#F8FAFC]"
          >
            Close
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </aside>
    </div>
  );
}
