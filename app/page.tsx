"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Camera, MapPin, CloudSun, Droplets, TrendingUp, Tractor, Store, Landmark, Users, Phone, Sprout, Layers } from "lucide-react";
import { useLang, B } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import { places } from "@/lib/geo";
import { CROPDATA } from "@/lib/d";
import { alerts, seed, loadLocal } from "@/lib/outbreak";
import { tk } from "@/lib/fmt";

const tiles: [string, typeof Camera, B, B][] = [
  ["/protect/detect", Camera, ["রোগ চিনুন", "Identify disease"], ["ছবি বা লক্ষণ থেকে রোগ ও প্রতিকার", "From a photo or symptoms"]],
  ["/protect/map", MapPin, ["রোগের মানচিত্র", "Disease map"], ["এলাকার রোগ ও সতর্কতা", "Local outbreaks and alerts"]],
  ["/field/weather", CloudSun, ["আবহাওয়া", "Weather"], ["৮ দিনের পূর্বাভাস ও পরামর্শ", "8-day forecast and advice"]],
  ["/field/irrigation", Droplets, ["সেচ", "Irrigation"], ["কখন পানি দেবেন", "When to irrigate"]],
  ["/field/soil", Layers, ["মাটি ও সার", "Soil & fertilizer"], ["সারের পরামর্শ", "Fertilizer advice"]],
  ["/field/profit", TrendingUp, ["লাভ-ক্ষতি", "Profit & loss"], ["২৪টি ফসলের হিসাব", "24 crops compared"]],
  ["/field/farm", Sprout, ["আমার খামার", "My farm"], ["প্লট, খরচ, ফলন", "Plots, costs, yield"]],
  ["/machines", Tractor, ["মেশিন বুকিং", "Machine booking"], ["ভাড়া ও বুকিং", "Hire and book"]],
  ["/market/signal", Store, ["কৃষি বাজার", "Market"], ["চাহিদা, দাম, কেনা-বেচা", "Demand, prices, trade"]],
  ["/money/loans", Landmark, ["ঋণ ও সুবিধা", "Loans & support"], ["ব্যাংক ঋণ ও ভর্তুকি", "Bank loans and subsidies"]],
  ["/community/programs", Users, ["কমিউনিটি", "Community"], ["প্রশিক্ষণ ও এনজিও", "Training and NGOs"]],
  ["/help/agent", Phone, ["সহায়তা", "Help"], ["কৃষি সহকারী ও যোগাযোগ", "Agent desk and contacts"]],
];
type W = { current: { temperature_2m: number; relative_humidity_2m: number; wind_speed_10m: number }; daily: { precipitation_sum: number[] } };

export default function Home() {
  const { l, tx } = useLang();
  const { s } = useSettings();
  const [w, setW] = useState<W | null>(null);
  const [n, setN] = useState(0);
  useEffect(() => { setN(alerts([...seed(), ...loadLocal()]).length); }, []);
  useEffect(() => {
    const p = places.find((x) => x.name === s.district) ?? places[0];
    setW(null);
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=precipitation_sum&forecast_days=8&timezone=auto`)
      .then((r) => r.json()).then(setW).catch(() => {});
  }, [s.district]);
  const rain = w ? Math.round(w.daily.precipitation_sum.reduce((a, b) => a + (b || 0), 0)) : null;
  const top = CROPDATA.PF.map((p, i) => ({ i, v: p[0] * p[3] - p[1] })).sort((a, b) => b.v - a.v).slice(0, 3);
  const chip = (k: string, v: string) => <div className="rounded-xl bg-white/90 px-4 py-2 text-forest"><p className="text-xs">{k}</p><p className="text-lg font-bold">{v}</p></div>;
  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl bg-forest bg-cover bg-center text-white" style={{ backgroundImage: "linear-gradient(90deg,rgba(22,78,59,.92),rgba(22,78,59,.45)),url(/img/l-aerial.jpg)" }}>
        <div className="space-y-4 p-6 sm:p-10">
          <h1 className="max-w-xl text-3xl font-bold leading-tight sm:text-4xl">{l === "bn" ? "কী চাষ করবেন, কীভাবে বাঁচাবেন, কোথায় বেচবেন।" : "Know what to grow, protect it, and sell it well."}</h1>
          <p className="text-sm opacity-90">{s.district}</p>
          <div className="flex flex-wrap gap-3">
            {chip(l === "bn" ? "তাপমাত্রা" : "Temperature", w ? `${w.current.temperature_2m}°C` : "…")}
            {chip(l === "bn" ? "আর্দ্রতা" : "Humidity", w ? `${w.current.relative_humidity_2m}%` : "…")}
            {chip(l === "bn" ? "বাতাস" : "Wind", w ? `${w.current.wind_speed_10m} km/h` : "…")}
            {chip(l === "bn" ? "৮ দিনে বৃষ্টি" : "Rain, 8 days", rain === null ? "…" : `${rain} mm`)}
          </div>
          <Link href="/protect/detect" className="inline-block rounded-xl bg-harvest px-5 py-3 font-semibold text-forest">{l === "bn" ? "রোগ চিনুন" : "Identify a disease"}</Link>
        </div>
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        <Link href="/protect/map" className="card hover:bg-sage"><p className="text-sm opacity-70">{l === "bn" ? "আজকের সতর্কতা" : "Today's alerts"}</p><p className="mt-1 text-lg font-bold">{n ? (l === "bn" ? `${n}টি রোগের সতর্কতা` : `${n} outbreak alert${n > 1 ? "s" : ""}`) : (l === "bn" ? "কোনো সতর্কতা নেই" : "No alerts")}</p></Link>
        <Link href="/field/weather" className="card hover:bg-sage"><p className="text-sm opacity-70">{l === "bn" ? "বৃষ্টির ঝুঁকি" : "Rain outlook"}</p><p className="mt-1 text-lg font-bold">{rain === null ? "…" : rain >= 150 ? (l === "bn" ? "ভারী বৃষ্টির আশঙ্কা" : "Heavy rain expected") : rain >= 30 ? (l === "bn" ? "মাঝারি বৃষ্টি" : "Moderate rain") : (l === "bn" ? "প্রায় শুকনো" : "Mostly dry")}</p></Link>
        <Link href="/field/profit" className="card hover:bg-sage"><p className="text-sm opacity-70">{l === "bn" ? "লাভের সম্ভাবনা (প্রতি বিঘা)" : "Profit potential (per bigha)"}</p>
          <ul className="mt-1 text-sm">{top.map((t) => <li key={t.i}><b>{tx(CROPDATA.CROPS[t.i][0])}</b> {tk(t.v, l)}</li>)}</ul></Link>
      </section>
      <section><h2 className="mb-3 text-lg font-bold">{l === "bn" ? "সেবা" : "Services"}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{tiles.map(([h, I, t, s2]) => (
          <Link key={h} href={h} className="card flex gap-3 hover:bg-sage"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-harvest/60"><I size={20} /></span><span><b className="block">{tx(t)}</b><span className="text-sm opacity-75">{tx(s2)}</span></span></Link>))}</div></section>
    </div>
  );
}
