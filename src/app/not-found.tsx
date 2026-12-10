import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#07090D] px-4 text-center text-[#F8FAFC]">
      <p className="font-mono text-xs font-bold text-[#00E5A8]">404 SECTOR NOT FOUND</p>
      <h1 className="mt-2 text-2xl font-bold">Route Not Mapped</h1>
      <p className="mt-1 text-xs text-[#94A3B8]">
        The requested command center endpoint does not exist.
      </p>
      <Link
        href="/dashboard"
        className="mt-5 rounded-lg bg-[#00E5A8] px-5 py-2.5 text-xs font-bold text-[#07090D]"
      >
        Open Command Center
      </Link>
    </div>
  );
}
