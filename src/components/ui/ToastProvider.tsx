"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

type ToastVariant = "success" | "error" | "warning" | "info";

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  pushToast: (toast: Omit<ToastItem, "id">) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, "id">) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [{ id, ...toast }, ...prev].slice(0, 4));
      setTimeout(() => removeToast(id), 4500);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-[1000] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        {toasts.map((t) => {
          const border =
            t.variant === "success"
              ? "border-[#00E5A8]/40"
              : t.variant === "error"
              ? "border-[#EF4444]/40"
              : t.variant === "warning"
              ? "border-[#F59E0B]/40"
              : "border-[#3B82F6]/40";
          const Icon =
            t.variant === "success"
              ? CheckCircle2
              : t.variant === "error" || t.variant === "warning"
              ? AlertTriangle
              : Info;
          const iconColor =
            t.variant === "success"
              ? "text-[#00E5A8]"
              : t.variant === "error"
              ? "text-[#EF4444]"
              : t.variant === "warning"
              ? "text-[#F59E0B]"
              : "text-[#3B82F6]";

          return (
            <div
              key={t.id}
              className={`flex items-start gap-3 rounded-xl border ${border} bg-[#141A24]/95 p-3.5 shadow-2xl backdrop-blur-md`}
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-[#F8FAFC]">{t.title}</p>
                {t.description ? (
                  <p className="mt-0.5 text-xs text-[#94A3B8]">{t.description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                className="rounded p-0.5 text-[#94A3B8] transition hover:bg-white/5 hover:text-[#F8FAFC]"
                aria-label="Close notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
