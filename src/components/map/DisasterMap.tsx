"use client";

import dynamic from "next/dynamic";
import type { DisasterMapProps } from "./DisasterMapInner";

const DisasterMapInner = dynamic(() => import("./DisasterMapInner"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[440px] w-full items-center justify-center rounded-xl border border-slate-800 bg-[#0B0F17] text-xs text-[#94A3B8]">
      Initializing Vijayawada Telemetry Map...
    </div>
  ),
});

export function DisasterMap(props: DisasterMapProps) {
  return <DisasterMapInner {...props} />;
}
