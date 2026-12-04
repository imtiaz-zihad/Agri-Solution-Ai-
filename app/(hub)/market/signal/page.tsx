"use client";
import { useState } from "react";
import { crops, margin, score, bestMarket, TRANSPORT_PER_KG_KM } from "@/lib/market";

const ranked = [...crops].sort((a, b) => score(b) - score(a));
const lvl = (n: number) => (n >= 75 ? "High" : n >= 60 ? "Medium" : "Low");
export default function CropSignal() {
  const [sel, setSel] = useState("Tomato");
  const c = crops.find((x) => x.name === sel)!;
  const mk = bestMarket(c), over = c.supply > 110, low = c.demand < 60 || over;
  const alt = ranked.filter((x) => x.name !== c.name).slice(0, 2);
  const months = ["Next month", "In 2 months", "In 3 months"];
  return (
    <div className="space-y-8">
      <div><h1 className="text-2xl font-bold">CropSignal</h1><p>Market demand, selling advice and oversupply alerts. Sample data, BDT per kg.</p></div>

      <section className="card"><h2 className="font-bold">Sell first</h2>
        <p>Prioritise <b>{ranked[0].name}</b> and <b>{ranked[1].name}</b>: strong demand and healthy margins. Hold or diversify away from <b>{ranked[ranked.length - 1].name}</b>.</p></section>

      <section className="space-y-2"><h2 className="text-xl font-bold">Demand, price and profitability</h2>
        <div className="overflow-x-auto"><table className="w-full text-left">
          <thead><tr className="border-b border-forest/20"><th className="p-2">Crop</th><th>Demand</th><th>Price</th><th>30-day</th><th>Cost</th><th>Margin</th><th>Regional supply</th><th>Alert</th></tr></thead>
          <tbody>{ranked.map((x) => (
            <tr key={x.name} className="border-b border-forest/10">
              <td className="p-2 font-semibold">{x.name}</td><td>{lvl(x.demand)} ({x.demand})</td><td>{x.price}</td>
              <td className={x.price >= x.prev ? "text-leaf" : "text-amber"}>{x.price >= x.prev ? "▲" : "▼"} {Math.abs(x.price - x.prev)}</td>
              <td>{x.cost}</td><td className="font-semibold text-leaf">{margin(x)}%</td><td>{x.supply}%</td>
              <td className={x.supply > 110 ? "font-semibold text-amber" : ""}>{x.supply > 110 ? "Oversupply risk" : x.supply < 80 ? "Short supply" : "Balanced"}</td>
            </tr>))}</tbody></table></div>
        <p className="text-sm">Regional supply = expected planted area vs. local demand (100% = balanced).</p>
      </section>

      <section className="space-y-4"><div className="flex flex-wrap items-center gap-3"><h2 className="text-xl font-bold">Crop detail</h2>
        <select value={sel} onChange={(e) => setSel(e.target.value)} aria-label="Crop" className="rounded-lg border border-forest/30 bg-white px-3 py-2">{crops.map((x) => <option key={x.name}>{x.name}</option>)}</select></div>
        {over && <p role="alert" className="card font-semibold text-amber">Oversupply alert: planted area in your region is {c.supply - 100}% above local demand. Prices may fall at harvest.</p>}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="card"><h3 className="font-bold">Best market</h3>
            <ul className="mt-1">{mk.map((m, i) => <li key={m.name} className={i === 0 ? "font-bold text-leaf" : ""}>{m.name}: ৳{m.gross} − transport = <b>৳{m.net}</b> ({m.km} km)</li>)}</ul>
            <p className="mt-1 text-sm">Transport estimated at ৳{TRANSPORT_PER_KG_KM}/kg/km. Best: <b>{mk[0].name}</b>.</p></div>
          <div className="card"><h3 className="font-bold">Demand forecast</h3>
            <ul className="mt-1 space-y-1">{c.fc.map((v, i) => <li key={i}><span className="text-sm">{months[i]}: {v}</span><div className="h-2 rounded-full bg-ivory"><div className="h-2 rounded-full bg-leaf" style={{ width: `${v}%` }} /></div></li>)}</ul>
            <p className="mt-1 text-sm">Based on seasonal patterns (sample).</p></div>
          <div className="card"><h3 className="font-bold">Buyer demand</h3>
            <ul className="mt-1">{c.buyers.map(([t, d, n]) => <li key={t}><b>{t}</b>: {d}. {n}</li>)}</ul></div>
        </div>
        {low && <div className="card"><h3 className="font-bold">Consider instead</h3>
          <p>{c.name} demand is {over ? "outpaced by regional supply" : "low"}. Alternatives with better outlook: {alt.map((a) => `${a.name} (${margin(a)}% margin, demand ${a.demand})`).join(" and ")}.</p></div>}
      </section>
    </div>
  );
}
