"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Lock, Package, Plus, RefreshCw, Unlock } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/layout/AppShell";
import { DisasterMap } from "@/components/map/DisasterMap";
import { ActionButton, CommandCard } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/ToastProvider";
import { formatNumber } from "@/lib/utils/cn";
import type { SupplyType } from "@/types/incident";
import type { InventoryWithAvailable, ShortageAlert, Warehouse } from "@/types/inventory";

const SUPPLY_TYPES: SupplyType[] = [
  "Drinking water",
  "Food kits",
  "Medical kits",
  "Blankets",
  "Rescue equipment",
  "Emergency shelter kits",
];

export default function LogisticsPage() {
  const { pushToast } = useToast();
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [inventory, setInventory] = useState<InventoryWithAvailable[]>([]);
  const [shortages, setShortages] = useState<ShortageAlert[]>([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>("ALL");
  const [form, setForm] = useState({
    action: "replenish" as "allocate" | "release" | "replenish" | "add",
    warehouse_id: "",
    supply_type: "Food kits" as SupplyType,
    quantity: 250,
  });

  const loadData = useCallback(async () => {
    const res = await fetch("/api/inventory", { cache: "no-store" });
    const json = await res.json();
    if (json.ok) {
      setWarehouses(json.data.warehouses);
      setInventory(json.data.inventory);
      setShortages(json.data.shortages);
      setForm((prev) => ({
        ...prev,
        warehouse_id: prev.warehouse_id || json.data.warehouses[0]?.id || "",
      }));
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(t);
  }, [loadData]);

  const handleInventoryMutation = async (
    action: "allocate" | "release" | "replenish" | "add",
    warehouse_id: string,
    supply_type: SupplyType,
    quantity: number
  ) => {
    const res = await fetch("/api/inventory/allocate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, warehouse_id, supply_type, quantity }),
    });
    const json = await res.json();
    if (!json.ok) {
      pushToast({ title: "Inventory validation blocked", description: json.error, variant: "error" });
      return;
    }
    await loadData();
    pushToast({
      title: `Inventory ${action} succeeded`,
      description: `${supply_type} updated by ${quantity} units.`,
      variant: "success",
    });
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleInventoryMutation(
      form.action,
      form.warehouse_id,
      form.supply_type,
      Number(form.quantity)
    );
  };

  const chartData = SUPPLY_TYPES.map((st) => {
    const items = inventory.filter((i) => i.supply_type === st);
    return {
      name: st.replace("Emergency ", ""),
      available: items.reduce((s, i) => s + i.available_quantity, 0),
      reserved: items.reduce((s, i) => s + i.reserved_quantity, 0),
    };
  });

  const visibleInventory = inventory.filter(
    (i) => selectedWarehouse === "ALL" || i.warehouse_id === selectedWarehouse
  );

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold">Supply Chain & Inventory Control</h1>
            <p className="text-xs text-[#94A3B8]">
              Warehouse reserves, strict allocation locks, and shortage monitoring [Simulated]
            </p>
          </div>
          <ActionButton variant="secondary" onClick={loadData}>
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh Stock
          </ActionButton>
        </div>

        {/* Shortage Alerts */}
        {shortages.length > 0 && (
          <div className="grid gap-3 md:grid-cols-3">
            {shortages.map((sh) => (
              <CommandCard
                key={sh.supply_type}
                className="border-[#F59E0B]/40 bg-[#F59E0B]/5 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FCD34D]">
                    <AlertTriangle className="h-4 w-4" />
                    {sh.supply_type} Deficit
                  </span>
                  <span className="font-mono text-xs font-bold text-[#EF4444]">
                    -{formatNumber(sh.deficit)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  Available: {formatNumber(sh.total_available)} • Required:{" "}
                  {formatNumber(sh.total_required)}
                </p>
              </CommandCard>
            ))}
          </div>
        )}

        {/* Warehouses + Stock Chart */}
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
            {warehouses.map((wh) => {
              const items = inventory.filter((i) => i.warehouse_id === wh.id);
              const totalStock = items.reduce((s, i) => s + i.quantity, 0);
              const pct = Math.min(100, Math.round((totalStock / wh.capacity) * 100));
              return (
                <CommandCard key={wh.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#3B82F6]">
                      {wh.code}
                    </span>
                    <span className="rounded bg-[#00E5A8]/15 px-2 py-0.5 text-[10px] font-semibold text-[#00E5A8]">
                      {wh.status}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold">{wh.name}</p>
                  <p className="text-[11px] text-[#94A3B8]">{wh.location}</p>
                  <div className="mt-3">
                    <div className="mb-1 flex justify-between text-[11px]">
                      <span className="text-[#94A3B8]">Capacity Utilization</span>
                      <span className="font-mono">{pct}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-[#3B82F6]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </CommandCard>
              );
            })}
          </div>

          <CommandCard className="p-4 lg:col-span-6">
            <h2 className="mb-3 text-sm font-bold">
              Stock Availability vs Reserved Units
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="name" tick={{ fill: "#94A3B8", fontSize: 10 }} />
                  <YAxis tick={{ fill: "#94A3B8", fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#141A24",
                      borderColor: "#334155",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="available" name="Available" fill="#00E5A8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="reserved" name="Reserved" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CommandCard>
        </div>

        {/* Allocation / Replenish Form + Warehouse Map */}
        <div className="grid gap-5 lg:grid-cols-12">
          <CommandCard className="p-4 lg:col-span-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
              <Package className="h-4 w-4 text-[#00E5A8]" />
              Allocate, Release, or Replenish Inventory
            </h2>
            <form onSubmit={handleFormSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[#94A3B8]">Operation</label>
                  <select
                    value={form.action}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        action: e.target.value as typeof form.action,
                      })
                    }
                    className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-2.5 text-[#F8FAFC]"
                  >
                    <option value="replenish">Replenish Stock</option>
                    <option value="allocate">Allocate Reserve</option>
                    <option value="release">Release Reserve</option>
                    <option value="add">Add New Stock</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[#94A3B8]">Warehouse</label>
                  <select
                    value={form.warehouse_id}
                    onChange={(e) =>
                      setForm({ ...form, warehouse_id: e.target.value })
                    }
                    className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-2.5 text-[#F8FAFC]"
                  >
                    {warehouses.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[#94A3B8]">Supply Type</label>
                  <select
                    value={form.supply_type}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        supply_type: e.target.value as SupplyType,
                      })
                    }
                    className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-2.5 text-[#F8FAFC]"
                  >
                    {SUPPLY_TYPES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[#94A3B8]">Quantity</label>
                  <input
                    type="number"
                    min={1}
                    value={form.quantity}
                    onChange={(e) =>
                      setForm({ ...form, quantity: Number(e.target.value) })
                    }
                    className="h-9 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-[#F8FAFC]"
                  />
                </div>
              </div>

              <ActionButton type="submit" className="w-full">
                <Plus className="h-3.5 w-3.5" />
                Execute Inventory Update
              </ActionButton>
            </form>
          </CommandCard>

          <div className="lg:col-span-7">
            <DisasterMap
              incidents={[]}
              warehouses={warehouses}
              shelters={[]}
              vehicles={[]}
              missions={[]}
              heightClassName="h-[260px]"
            />
          </div>
        </div>

        {/* Inventory Table */}
        <CommandCard className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-4">
            <h2 className="text-sm font-bold">Warehouse Stock Ledger</h2>
            <select
              value={selectedWarehouse}
              onChange={(e) => setSelectedWarehouse(e.target.value)}
              className="h-8 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-xs text-[#F8FAFC]"
            >
              <option value="ALL">All Warehouses</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.code} — {w.location}
                </option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-[#10141C] text-[11px] uppercase tracking-wider text-[#94A3B8]">
                <tr>
                  <th className="px-4 py-3">Warehouse</th>
                  <th className="px-4 py-3">Supply Type</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Reserved</th>
                  <th className="px-4 py-3">Available</th>
                  <th className="px-4 py-3">Expiration</th>
                  <th className="px-4 py-3 text-right">Quick Ops</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {visibleInventory.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-2.5 font-mono text-[#3B82F6]">
                      {item.warehouse_code}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-[#F8FAFC]">
                      {item.supply_type}
                    </td>
                    <td className="px-4 py-2.5 font-mono">
                      {formatNumber(item.quantity)} {item.unit}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[#F59E0B]">
                      {formatNumber(item.reserved_quantity)}
                    </td>
                    <td className="px-4 py-2.5 font-mono font-bold text-[#00E5A8]">
                      {formatNumber(item.available_quantity)}
                    </td>
                    <td className="px-4 py-2.5 text-[#94A3B8]">
                      {item.expiration_date ?? "N/A"}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleInventoryMutation(
                              "allocate",
                              item.warehouse_id,
                              item.supply_type,
                              50
                            )
                          }
                          className="inline-flex items-center gap-1 rounded border border-slate-700 bg-[#0B0F17] px-2 py-1 text-[11px] hover:border-[#F59E0B]/50"
                        >
                          <Lock className="h-3 w-3 text-[#F59E0B]" /> +50 Res
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleInventoryMutation(
                              "release",
                              item.warehouse_id,
                              item.supply_type,
                              50
                            )
                          }
                          className="inline-flex items-center gap-1 rounded border border-slate-700 bg-[#0B0F17] px-2 py-1 text-[11px] hover:border-[#00E5A8]/50"
                        >
                          <Unlock className="h-3 w-3 text-[#00E5A8]" /> -50
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleInventoryMutation(
                              "replenish",
                              item.warehouse_id,
                              item.supply_type,
                              200
                            )
                          }
                          className="inline-flex items-center gap-1 rounded border border-[#00E5A8]/30 bg-[#00E5A8]/10 px-2 py-1 text-[11px] text-[#00E5A8]"
                        >
                          +200
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CommandCard>
      </div>
    </AppShell>
  );
}
