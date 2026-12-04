"use client";
import { useEffect, useState } from "react";
import { MACH } from "@/lib/d";
import { useLang } from "@/lib/i18n";
import { nf, tk } from "@/lib/fmt";
import { Badge, Head } from "@/components/ui";
const IMG: Record<string, string> = { combine: "m-harv", reaper: "m-tractor", thresher: "m-corn", mill: "m-soil", sprayer: "m-spray" };
const basis: Record<string, [string, string]> = { h: ["ঘণ্টা", "hour"], b: ["বিঘা", "bigha"], m: ["মণ", "maund"] };
type Bk = { id: number; machine: string; date: string; basis: string; qty: number; village: string; est: number };
export default function Machines() {
  const { l, tx } = useLang();
  const [tab, setTab] = useState<"m" | "b">("m");
  const [bk, setBk] = useState<Bk[]>([]);
  const [sel, setSel] = useState(MACH[0].id);
  const [f, setF] = useState({ date: "", basis: "", qty: "", village: "" });
  useEffect(() => { try { setBk(JSON.parse(localStorage.getItem("bookings-v1") || "[]")); } catch {} }, []);
  const save = (n: Bk[]) => { setBk(n); try { localStorage.setItem("bookings-v1", JSON.stringify(n)); } catch {} };
  const m = MACH.find((x) => x.id === sel)!, keys = Object.keys(m.r) as ("h" | "b" | "m")[], bs = f.basis && keys.includes(f.basis as "h") ? f.basis : keys[0];
  const est = (+f.qty || 0) * (m.r[bs as "h" | "b" | "m"] ?? 0);
  return (
    <div className="space-y-6">
      <Head title={l === "bn" ? "কৃষি মেশিন বুকিং" : "Farm machine booking"} sub={l === "bn" ? "ধান কাটা, মাড়াই ও ঝাড়াইয়ের মেশিন ঘণ্টা বা বিঘা হিসাবে বুক করুন।" : "Hire harvesting, threshing and spraying machines by the hour or bigha."} />
      <div className="flex gap-2">{([["m", "মেশিন", "Machines"], ["b", "আমার বুকিং", "My bookings"]] as const).map((t) => <button key={t[0]} onClick={() => setTab(t[0])} className={`pill ${tab === t[0] ? "bg-forest text-ivory" : "bg-white"}`}>{l === "bn" ? t[1] : t[2]}{t[0] === "b" && bk.length ? ` (${bk.length})` : ""}</button>)}</div>
      {tab === "m" ? (<>
        <div className="grid gap-4 md:grid-cols-3">{MACH.map((x) => (
          <div key={x.id} className="card overflow-hidden !p-0">
            <div className="h-36 bg-sage bg-cover bg-center" style={{ backgroundImage: `url(/img/${IMG[x.id]}.jpg)` }} role="img" aria-label={tx(x.n)} />
            <div className="space-y-2 p-4"><div className="flex items-center justify-between gap-2"><h2 className="font-bold">{tx(x.n)}</h2>{x.sub ? <Badge>{l === "bn" ? "ভর্তুকি আছে" : "Subsidy"}</Badge> : null}</div>
              <p className="text-sm opacity-80">{tx(x.d)}</p>
              <p className="flex flex-wrap gap-2 text-sm">{(Object.keys(x.r) as ("h" | "b" | "m")[]).map((k) => <Badge key={k} tone="amber">{tk(x.r[k] ?? 0, l)}/{tx(basis[k])}</Badge>)}</p>
              <button className="btn w-full" onClick={() => { setSel(x.id); setF({ ...f, basis: "" }); document.getElementById("book")?.scrollIntoView({ behavior: "smooth" }); }}>{l === "bn" ? "বুক করুন" : "Book"}</button></div></div>))}</div>
        <p className="text-xs opacity-70">{l === "bn" ? "ভাড়ার রেট আনুমানিক। স্থান ও মৌসুমভেদে ভিন্ন হয়; চূড়ান্ত দাম মেশিন মালিক ফোনে নিশ্চিত করবেন।" : "Rates are estimates for planning. They vary by place and season; the owner confirms the final price by phone."}</p>
        <section id="book" className="card space-y-3"><h2 className="text-lg font-bold">{l === "bn" ? "বুকিং" : "Booking"}: {tx(m.n)}</h2>
          <div className="grid gap-3 sm:grid-cols-4">
            <input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} aria-label="Date" className="input" />
            <select value={bs} onChange={(e) => setF({ ...f, basis: e.target.value })} aria-label="Rate basis" className="input">{keys.map((k) => <option key={k} value={k}>{l === "bn" ? "প্রতি " : "per "}{tx(basis[k])}</option>)}</select>
            <input type="number" min="0" value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value })} placeholder={tx(basis[bs])} aria-label="Quantity" className="input" />
            <input value={f.village} onChange={(e) => setF({ ...f, village: e.target.value })} placeholder={l === "bn" ? "গ্রাম/উপজেলা" : "Village / upazila"} aria-label="Village" className="input" /></div>
          <div className="flex flex-wrap items-center gap-3"><b>{l === "bn" ? "আনুমানিক খরচ" : "Estimated cost"}: {tk(est, l)}</b>
            <button className="btn" disabled={!f.date || !(+f.qty > 0) || !f.village.trim()} onClick={() => { save([{ id: Date.now(), machine: m.id, date: f.date, basis: bs, qty: +f.qty, village: f.village.trim(), est }, ...bk]); setF({ date: "", basis: "", qty: "", village: "" }); setTab("b"); }}>{l === "bn" ? "বুকিং নিশ্চিত করুন" : "Confirm booking"}</button></div></section>
        <section className="card"><h2 className="font-bold">{l === "bn" ? "হাতে কাটা বনাম মেশিন" : "Hand harvesting vs machine"}</h2>
          <p className="mt-1 text-sm">{l === "bn" ? "এক কৃষকের উদাহরণ: ৪ বিঘা জমিতে ৮ জন শ্রমিক ৩ দিনে (দৈনিক প্রায় ৬০০ টাকা) — মোট প্রায় ১৪,৪০০ টাকা, অর্থাৎ বিঘা প্রতি প্রায় ৩,৬০০ টাকা (খাওয়া বাদে)। স্থানীয় থ্রেশারে মাড়াই বিঘা প্রতি ৮০০ টাকা।" : "One farmer's example: 8 labourers for 3 days on 4 bighas (about Tk 600/day), about Tk 14,400, roughly Tk 3,600 per bigha excluding food. Threshing with a local thresher: Tk 800 per bigha."} <a className="underline" href="https://www.thedailystar.net/business/economy/news/farm-mechanisation-solution-labour-crisis-3041071" target="_blank" rel="noopener noreferrer">The Daily Star</a></p></section>
      </>) : (
        <div className="space-y-3">{bk.length ? bk.map((b) => { const mm = MACH.find((x) => x.id === b.machine)!; return (
          <div key={b.id} className="card flex flex-wrap items-center justify-between gap-3"><div><b>{tx(mm.n)}</b><p className="text-sm">{b.date} · {b.village} · {nf(b.qty, l)} {tx(basis[b.basis as "h"])} · {tk(b.est, l)}</p></div>
            <div className="flex items-center gap-2"><Badge tone="amber">{l === "bn" ? "অপেক্ষমাণ" : "Pending"}</Badge><button className="btn2" onClick={() => save(bk.filter((x) => x.id !== b.id))}>{l === "bn" ? "বাতিল" : "Cancel"}</button></div></div>); })
          : <p className="card">{l === "bn" ? "এখনো কোনো বুকিং নেই।" : "No bookings yet."}</p>}
          <p className="text-xs opacity-70">{l === "bn" ? "বুকিং আপনার ফোনেই সংরক্ষিত থাকে। মালিকের সাথে সংযোগ এখনো চালু হয়নি।" : "Bookings are saved on this device. Owner matching is not live yet."}</p></div>)}
    </div>
  );
}
