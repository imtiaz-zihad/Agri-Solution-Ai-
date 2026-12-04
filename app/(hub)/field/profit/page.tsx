"use client";
import { useState } from "react";
import { CROPDATA } from "@/lib/d";
import { useLang } from "@/lib/i18n";
import { nf, tk } from "@/lib/fmt";
import { Head } from "@/components/ui";
const { CROPS, CX, PF } = CROPDATA;
const UNIT: Record<string, number> = { bigha: 33, decimal: 1, acre: 100, hectare: 247.1 };
const pf = (i: number) => { const p = PF[i]; return { low: p[0] * p[2] - p[1], typ: p[0] * p[3] - p[1], high: p[0] * p[4] - p[1], mon: p[5] }; };
export default function Profit() {
  const { l, tx } = useLang();
  const [i, setI] = useState(7); const [area, setArea] = useState("1"); const [unit, setUnit] = useState("bigha"); const [price, setPrice] = useState("");
  const p = PF[i], bigha = ((+area || 0) * UNIT[unit]) / 33, pr = +price > 0 ? +price : p[3];
  const kg = p[0] * bigha, rev = kg * pr, cost = p[1] * bigha, profit = rev - cost;
  const rank = CROPS.map((c, k) => ({ c, k, ...pf(k) })).sort((a, b) => b.typ - a.typ), max = Math.max(...rank.map((r) => r.typ), 1);
  const row = (k: string, v: string, b = false) => <div className="flex justify-between gap-3 border-b border-forest/10 py-1.5"><span>{k}</span><span className={b ? "font-bold" : ""}>{v}</span></div>;
  return (
    <div className="space-y-8">
      <Head title={l === "bn" ? "ফসলের লাভ-ক্ষতি" : "Crop profit & loss"} sub={l === "bn" ? "আনুমানিক হিসাব, প্রতি বিঘায় (৩৩ শতাংশ)। আপনার এলাকার দাম বসিয়ে দেখুন।" : "Estimates per bigha (33 decimals). Enter your local price to see your own numbers."} />
      <section className="card space-y-3">
        <div className="grid gap-3 sm:grid-cols-4">
          <select value={i} onChange={(e) => setI(+e.target.value)} aria-label="Crop" className="input">{CROPS.map((c, k) => <option key={k} value={k}>{tx(c[0])}</option>)}</select>
          <input value={area} onChange={(e) => setArea(e.target.value)} type="number" min="0" aria-label="Area" className="input" />
          <select value={unit} onChange={(e) => setUnit(e.target.value)} aria-label="Unit" className="input">{Object.keys(UNIT).map((u) => <option key={u}>{u}</option>)}</select>
          <input value={price} onChange={(e) => setPrice(e.target.value)} type="number" min="0" placeholder={`${l === "bn" ? "দাম" : "Price"} ৳/kg (${p[3]})`} aria-label="Price per kg" className="input" />
        </div>
        <div>{row(l === "bn" ? "আনুমানিক ফলন" : "Expected yield", `${nf(Math.round(kg), l)} kg`)}{row(l === "bn" ? "বিক্রয়" : "Revenue", tk(rev, l))}{row(l === "bn" ? "খরচ" : "Cost", tk(cost, l))}{row(profit >= 0 ? (l === "bn" ? "লাভ" : "Profit") : (l === "bn" ? "লোকসান" : "Loss"), tk(profit, l), true)}</div>
        <p className="text-sm opacity-75">{l === "bn" ? "ফসলের সময়কাল প্রায়" : "Crop cycle about"} {pf(i).mon} {l === "bn" ? "মাস" : "months"}. {l === "bn" ? "ফলন ও খরচ গড় ধরা, আপনার জমিতে ভিন্ন হতে পারে।" : "Yield and cost are averages and will differ on your land."}</p>
      </section>
      <section><h2 className="mb-3 text-xl font-bold">{l === "bn" ? "কোন ফসলে কত লাভ (প্রতি বিঘা)" : "Which crop earns most (per bigha)"}</h2>
        <div className="space-y-3">{rank.map((r, n) => (
          <div key={r.k}><div className="flex justify-between text-sm"><span>{n + 1}. <b>{tx(r.c[0])}</b></span><b>{tk(r.typ, l)}</b></div>
            <div className="h-2 rounded-full bg-sage"><div className={`h-2 rounded-full ${r.typ < 0 ? "bg-amber" : "bg-leaf"}`} style={{ width: `${Math.max(2, (Math.max(r.typ, 0) / max) * 100)}%` }} /></div>
            <p className="text-xs opacity-70">{l === "bn" ? "দাম কম/বেশি হলে" : "If price is low / high"}: {tk(r.low, l)} → {tk(r.high, l)}</p></div>))}</div></section>
      <section><h2 className="mb-3 text-xl font-bold">{l === "bn" ? "ফসলের তথ্য" : "Crop guide"}</h2>
        <div className="space-y-2">{CROPS.map((c, k) => (
          <details key={k} className="card !p-4"><summary className="cursor-pointer font-semibold">{tx(c[0])} <span className="text-sm font-normal opacity-70">· {tx(c[2])} · {tk(pf(k).typ, l)}/{l === "bn" ? "বিঘা" : "bigha"}</span></summary>
            <div className="mt-3 text-sm">{row(l === "bn" ? "সময়কাল (দিন)" : "Duration (days)", c[3])}{row(l === "bn" ? "ফলন (t/ha)" : "Yield (t/ha)", c[4])}{row(l === "bn" ? "পানি" : "Water", tx(c[5]))}{row(l === "bn" ? "ঝুঁকি" : "Risks", tx(c[6]))}
              {CX[k]?.map((x, n) => <div key={n}>{row(tx(x[0]), tx(x[1]))}</div>)}</div></details>))}</div></section>
    </div>
  );
}
