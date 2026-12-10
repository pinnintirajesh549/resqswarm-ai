"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#07090D] px-4 text-center text-[#F8FAFC]">
      <div className="max-w-md rounded-2xl border border-[#EF4444]/35 bg-[#141A24] p-6 shadow-2xl">
        <AlertTriangle className="mx-auto h-10 w-10 text-[#EF4444]" />
        <h2 className="mt-3 text-lg font-bold">Command Interface Exception</h2>
        <p className="mt-1 text-xs text-[#94A3B8]">
          {error.message || "An unexpected error occurred in the interface."}
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00E5A8] px-4 py-2 text-xs font-bold text-[#07090D]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
          <Link
            href="/dashboard"
            className="rounded-lg border border-slate-700 px-4 py-2 text-xs text-[#F8FAFC]"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
