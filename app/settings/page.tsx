"use client";
import { useState } from "react";
import { places } from "@/lib/geo";
import { useSettings } from "@/lib/settings";
import { useLang } from "@/lib/i18n";
import { Head } from "@/components/ui";
const keys = ["farm-v1", "bookings-v1", "outbreak-reports", "detect-history", "settings-v1"];
export default function SettingsPage() {
  const { l, setL } = useLang();
  const { s, save } = useSettings();
  const [done, setDone] = useState(false);
  return (
    <div className="max-w-xl space-y-6">
      <Head title={l === "bn" ? "সেটিংস" : "Settings"} />
      <section className="card space-y-3"><h2 className="font-bold">{l === "bn" ? "ভাষা" : "Language"}</h2>
        <div className="flex gap-2">{(["bn", "en"] as const).map((x) => <button key={x} onClick={() => setL(x)} aria-pressed={l === x} className={`pill ${l === x ? "bg-forest text-ivory" : "bg-sage"}`}>{x === "bn" ? "বাংলা" : "English"}</button>)}</div></section>
      <section className="card space-y-3"><h2 className="font-bold">{l === "bn" ? "আপনার জেলা" : "Your district"}</h2>
        <select value={s.district} onChange={(e) => save({ district: e.target.value })} className="input w-full">{places.map((p) => <option key={p.name} value={p.name}>{l === "bn" ? p.bn : p.name}</option>)}</select>
        <p className="text-sm opacity-70">{l === "bn" ? "হোম, আবহাওয়া ও বিজ্ঞপ্তিতে এই জেলা ব্যবহার হবে।" : "Used for Home, Weather and Alerts."}</p></section>
      <section className="card space-y-3"><h2 className="font-bold">{l === "bn" ? "সংরক্ষিত তথ্য" : "Saved data"}</h2>
        <p className="text-sm">{l === "bn" ? "খামার, বুকিং ও রিপোর্ট এই ফোনেই থাকে।" : "Farm records, bookings and reports are stored on this device only."}</p>
        <button className="btn2" onClick={() => { keys.forEach((k) => { try { localStorage.removeItem(k); } catch {} }); setDone(true); }}>{l === "bn" ? "সব মুছুন" : "Clear all saved data"}</button>{done && <p className="text-sm text-leaf">{l === "bn" ? "মুছে ফেলা হয়েছে। পেজ রিফ্রেশ করুন।" : "Cleared. Refresh the page."}</p>}</section>
    </div>
  );
}
