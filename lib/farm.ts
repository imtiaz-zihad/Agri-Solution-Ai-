"use client";
import { useEffect, useState } from "react";
export type Plot = { id: string; name: string; crop: string; area: number; planted: string; harvest: string };
export type Act = { id: string; plotId: string; date: string; type: string; note: string };
export type Exp = { id: string; plotId: string; date: string; kind: string; amount: number };
export type Yld = { id: string; plotId: string; date: string; kg: number; income: number };
export type Farm = { name: string; location: string; plots: Plot[]; acts: Act[]; exps: Exp[]; yields: Yld[] };
const KEY = "farm-v1";
const init: Farm = {
  name: "My Farm", location: "Dhaka",
  plots: [
    { id: "a", name: "Plot A", crop: "Rice (Boro)", area: 1.2, planted: "2026-11-01", harvest: "2027-04-20" },
    { id: "b", name: "Plot B", crop: "Potato", area: 0.8, planted: "2026-11-20", harvest: "2027-02-25" },
  ],
  acts: [], yields: [],
  exps: [{ id: "e1", plotId: "a", date: "2026-11-01", kind: "labour", amount: 18500 }, { id: "e2", plotId: "b", date: "2026-11-20", kind: "seed", amount: 9200 }],
};
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
export function useFarm() {
  const [farm, set] = useState<Farm>(init);
  const [ready, setReady] = useState(false);
  useEffect(() => { try { const s = localStorage.getItem(KEY); if (s) set(JSON.parse(s)); } catch {} setReady(true); }, []);
  const update = (f: (x: Farm) => Farm) => set((prev) => { const n = f(prev); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} return n; });
  return { farm, update, ready };
}
export const plotStats = (f: Farm, id: string) => {
  const expense = f.exps.filter((e) => e.plotId === id).reduce((a, e) => a + e.amount, 0);
  const kg = f.yields.filter((y) => y.plotId === id).reduce((a, y) => a + y.kg, 0);
  const income = f.yields.filter((y) => y.plotId === id).reduce((a, y) => a + y.income, 0);
  return { expense, kg, income, profit: income - expense };
};
export const summary = (f: Farm) => ({
  location: f.location,
  plots: f.plots.map((p) => ({ name: p.name, crop: p.crop, acres: p.area, planted: p.planted, expectedHarvest: p.harvest, ...plotStats(f, p.id) })),
  recentActivities: [...f.acts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).map((a) => `${a.date} ${f.plots.find((p) => p.id === a.plotId)?.name ?? ""}: ${a.type} ${a.note}`),
});
