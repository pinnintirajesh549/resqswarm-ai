import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/ToastProvider";

export const metadata: Metadata = {
  title: "ResQSwarm AI — Autonomous Emergency Response & Supply Chain Logistics Swarm",
  description:
    "AI-powered disaster response command center coordinating emergency supplies, risk-aware routes, and multi-agent relief missions in real time.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#07090D] font-sans text-[#F8FAFC] antialiased selection:bg-[#00E5A8]/20 selection:text-[#00E5A8]">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
