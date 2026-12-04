"use client";
import { useState } from "react";
import { useFarm, plotStats, uid } from "@/lib/farm";
const inp = "rounded-lg border border-forest/30 bg-white px-2 py-1";
const money = (n: number) => `৳${Math.round(n).toLocaleString()}`;
const today = () => new Date().toISOString().slice(0, 10);
const days = (a: string, b: string) => Math.round((new Date(a).getTime() - new Date(b).getTime()) / 864e5);
const actTypes = ["planting", "fertilizer", "pesticide", "irrigation", "harvest", "other"];
const expKinds = ["labour", "seed", "fertilizer", "pesticide", "irrigation", "other"];

export default function Farm() {
  const { farm, update, ready } = useFarm();
  const [pf, setPf] = useState({ name: "", crop: "", area: "", planted: "", harvest: "" });
  const [af, setAf] = useState({ plotId: "", type: "irrigation", date: "", note: "" });
  const [ef, setEf] = useState({ plotId: "", kind: "labour", amount: "", date: "" });
  const [yf, setYf] = useState({ plotId: "", kg: "", income: "", date: "" });
  if (!ready) return <p>Loading…</p>;
  const now = today();
  const pid = (v: string) => v || farm.plots[0]?.id || "";
  const name = (id: string) => farm.plots.find((p) => p.id === id)?.name ?? "";
  const tot = farm.plots.reduce((a, p) => { const s = plotStats(farm, p.id); return { e: a.e + s.expense, i: a.i + s.income }; }, { e: 0, i: 0 });
  const acres = farm.plots.reduce((a, p) => a + p.area, 0);
  const warn = (id: string): string[] => {
    const p = farm.plots.find((x) => x.id === id)!, s = plotStats(farm, id), w: string[] = [];
    const harvested = s.kg > 0 || farm.acts.some((a) => a.plotId === id && a.type === "harvest");
    if (!harvested && p.harvest) { const d = days(p.harvest, now); if (d >= 0 && d <= 14) w.push(`Harvest due in ${d} days`); if (d < 0) w.push("Harvest date has passed"); }
    const irr = farm.acts.filter((a) => a.plotId === id && a.type === "irrigation").map((a) => a.date).sort().pop();
    if (!harvested && p.planted && days(now, p.planted) > 3 && (!irr || days(now, irr) > 7)) w.push("No irrigation logged in the last 7 days");
    if (s.income > 0 && s.profit < 0) w.push("Expenses are higher than income so far");
    return w;
  };
  const input = (v: string, set: (s: string) => void, ph: string, type = "text") => <input type={type} value={v} placeholder={ph} aria-label={ph} onChange={(e) => set(e.target.value)} className={inp} />;
  const plotSel = (v: string, set: (s: string) => void) => <select value={pid(v)} onChange={(e) => set(e.target.value)} aria-label="Plot" className={inp}>{farm.plots.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end gap-3">
        <h1 className="text-2xl font-bold">My Farm</h1>
        <input value={farm.name} aria-label="Farm name" onChange={(e) => update((f) => ({ ...f, name: e.target.value }))} className={inp} />
        <input value={farm.location} aria-label="Location" onChange={(e) => update((f) => ({ ...f, location: e.target.value }))} className={inp} />
      </div>

      <section className="grid gap-3 sm:grid-cols-4">
        {[["Plots", `${farm.plots.length} (${acres.toFixed(1)} acre)`], ["Expenses", money(tot.e)], ["Income", money(tot.i)], ["Profit", `${money(tot.i - tot.e)}${acres ? ` · ${money((tot.i - tot.e) / acres)}/acre` : ""}`]].map(([k, v]) => <div key={k} className="card"><p className="text-sm">{k}</p><p className="text-lg font-bold">{v}</p></div>)}
      </section>

      <section className="space-y-3"><h2 className="text-xl font-bold">Plots, growth and health</h2>
        <div className="grid gap-4 sm:grid-cols-2">{farm.plots.map((p) => {
          const s = plotStats(farm, p.id), w = warn(p.id);
          const prog = p.planted && p.harvest ? Math.max(0, Math.min(100, (days(now, p.planted) / Math.max(1, days(p.harvest, p.planted))) * 100)) : 0;
          return (
            <div key={p.id} className="card space-y-2">
              <div className="flex justify-between gap-2"><h3 className="text-lg font-bold">{p.name}: {p.crop}</h3>
                <button className="text-sm underline" onClick={() => update((f) => ({ ...f, plots: f.plots.filter((x) => x.id !== p.id), acts: f.acts.filter((x) => x.plotId !== p.id), exps: f.exps.filter((x) => x.plotId !== p.id), yields: f.yields.filter((x) => x.plotId !== p.id) }))}>Remove</button></div>
              <p className="text-sm">{p.area} acre · Planted {p.planted || "-"} · Harvest {p.harvest || "-"}</p>
              <div className="h-3 rounded-full bg-ivory" role="img" aria-label={`Growth progress ${Math.round(prog)}%`}><div className="h-3 rounded-full bg-leaf" style={{ width: `${prog}%` }} /></div>
              <p className="text-sm">Growth {Math.round(prog)}% · Yield {s.kg} kg</p>
              <p>Expenses {money(s.expense)} · Income {money(s.income)} · <b className={s.profit < 0 ? "text-amber" : "text-leaf"}>{s.profit < 0 ? "Loss" : "Profit"} {money(Math.abs(s.profit))}</b></p>
              {w.length ? <ul className="list-disc pl-5 text-sm font-semibold text-amber">{w.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="text-sm font-semibold text-leaf">Plot health: no warnings</p>}
            </div>); })}</div>
        <div className="card flex flex-wrap items-center gap-2">
          {input(pf.name, (v) => setPf({ ...pf, name: v }), "Plot name")}{input(pf.crop, (v) => setPf({ ...pf, crop: v }), "Crop")}{input(pf.area, (v) => setPf({ ...pf, area: v }), "Acres", "number")}
          <label className="text-sm">Planted {input(pf.planted, (v) => setPf({ ...pf, planted: v }), "Planted", "date")}</label><label className="text-sm">Harvest {input(pf.harvest, (v) => setPf({ ...pf, harvest: v }), "Harvest", "date")}</label>
          <button className="btn" onClick={() => { if (!pf.name.trim() || !pf.crop.trim()) return; update((f) => ({ ...f, plots: [...f.plots, { id: uid(), name: pf.name.trim(), crop: pf.crop.trim(), area: Number(pf.area) || 0, planted: pf.planted, harvest: pf.harvest }] })); setPf({ name: "", crop: "", area: "", planted: "", harvest: "" }); }}>Add plot</button>
        </div>
      </section>

      {farm.plots.length > 0 && (<div className="grid gap-6 md:grid-cols-3">
        <section className="card space-y-2"><h2 className="font-bold">Log activity</h2>
          {plotSel(af.plotId, (v) => setAf({ ...af, plotId: v }))}
          <select value={af.type} onChange={(e) => setAf({ ...af, type: e.target.value })} aria-label="Activity" className={inp}>{actTypes.map((t) => <option key={t}>{t}</option>)}</select>
          {input(af.date, (v) => setAf({ ...af, date: v }), "Date", "date")}{input(af.note, (v) => setAf({ ...af, note: v }), "Note (e.g. urea 20 kg)")}
          <button className="btn" onClick={() => { update((f) => ({ ...f, acts: [{ id: uid(), plotId: pid(af.plotId), date: af.date || now, type: af.type, note: af.note }, ...f.acts] })); setAf({ ...af, note: "" }); }}>Save</button></section>
        <section className="card space-y-2"><h2 className="font-bold">Log expense</h2>
          {plotSel(ef.plotId, (v) => setEf({ ...ef, plotId: v }))}
          <select value={ef.kind} onChange={(e) => setEf({ ...ef, kind: e.target.value })} aria-label="Expense type" className={inp}>{expKinds.map((t) => <option key={t}>{t}</option>)}</select>
          {input(ef.amount, (v) => setEf({ ...ef, amount: v }), "Amount (৳)", "number")}{input(ef.date, (v) => setEf({ ...ef, date: v }), "Date", "date")}
          <button className="btn" onClick={() => { const a = Number(ef.amount); if (!(a > 0)) return; update((f) => ({ ...f, exps: [{ id: uid(), plotId: pid(ef.plotId), date: ef.date || now, kind: ef.kind, amount: a }, ...f.exps] })); setEf({ ...ef, amount: "" }); }}>Save</button></section>
        <section className="card space-y-2"><h2 className="font-bold">Record yield and income</h2>
          {plotSel(yf.plotId, (v) => setYf({ ...yf, plotId: v }))}
          {input(yf.kg, (v) => setYf({ ...yf, kg: v }), "Yield (kg)", "number")}{input(yf.income, (v) => setYf({ ...yf, income: v }), "Income (৳)", "number")}{input(yf.date, (v) => setYf({ ...yf, date: v }), "Date", "date")}
          <button className="btn" onClick={() => { const k = Number(yf.kg), i = Number(yf.income); if (!(k > 0) && !(i > 0)) return; update((f) => ({ ...f, yields: [{ id: uid(), plotId: pid(yf.plotId), date: yf.date || now, kg: k || 0, income: i || 0 }, ...f.yields] })); setYf({ ...yf, kg: "", income: "" }); }}>Save</button></section>
      </div>)}

      <section className="grid gap-6 md:grid-cols-2">
        <div className="card"><h2 className="font-bold">Recent activities</h2>
          {farm.acts.length ? <ul className="mt-1 space-y-1">{farm.acts.slice(0, 10).map((a) => <li key={a.id}>{a.date} · {name(a.plotId)} · <b>{a.type}</b> {a.note}</li>)}</ul> : <p>No activities logged yet.</p>}</div>
        <div className="card"><h2 className="font-bold">Recent expenses</h2>
          {farm.exps.length ? <ul className="mt-1 space-y-1">{farm.exps.slice(0, 10).map((e) => <li key={e.id}>{e.date} · {name(e.plotId)} · {e.kind} · {money(e.amount)}</li>)}</ul> : <p>No expenses yet.</p>}</div>
      </section>
      <p className="text-sm">Saved on this device only. The Farmer Agent Desk reads this farm to give plot-specific advice.</p>
    </div>
  );
}
