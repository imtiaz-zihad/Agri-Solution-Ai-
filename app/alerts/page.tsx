"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { alerts, seed, loadLocal, hav } from "@/lib/outbreak";
import { byId } from "@/lib/kb";
import { places } from "@/lib/geo";
import { useSettings } from "@/lib/settings";
import { useLang } from "@/lib/i18n";
import { Head } from "@/components/ui";
export default function Alerts() {
  const { l } = useLang();
  const { s } = useSettings();
  const [z, setZ] = useState<ReturnType<typeof alerts>>([]);
  const [rain, setRain] = useState<number[] | null>(null);
  useEffect(() => { setZ(alerts([...seed(), ...loadLocal()])); }, []);
  useEffect(() => {
    const p = places.find((x) => x.name === s.district) ?? places[0];
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lng}&daily=precipitation_sum&forecast_days=8&timezone=auto`).then((r) => r.json()).then((j) => setRain(j.daily.precipitation_sum)).catch(() => {});
  }, [s.district]);
  const near = (a: number, b: number) => places.reduce((x, p) => (hav(a, b, p.lat, p.lng) < hav(a, b, x.lat, x.lng) ? p : x));
  const total = rain ? Math.round(rain.reduce((a, b) => a + (b || 0), 0)) : 0;
  const wx = rain ? [rain.some((r) => r >= 50) && (l === "bn" ? "একদিনে ৫০ মিমি বা বেশি বৃষ্টির আশঙ্কা" : "Heavy rain (50 mm+ in a day) expected"), total >= 200 && (l === "bn" ? "বন্যার ঝুঁকি: ৮ দিনে অনেক বৃষ্টি" : "Flood risk: very high rain total over 8 days")].filter(Boolean) as string[] : [];
  return (
    <div className="space-y-4">
      <Head title={l === "bn" ? "বিজ্ঞপ্তি" : "Alerts"} sub={s.district} />
      {wx.map((w) => <p key={w} className="card font-semibold text-amber">{w}</p>)}
      {z.map((a, i) => <Link key={i} href="/protect/map" className="card block hover:bg-sage"><b>{byId[a.disease_id].name[l]}</b><p className="text-sm">{l === "bn" ? `${near(a.lat, a.lon).name}-এর কাছে ${a.farms}টি খামারে` : `${a.farms} farms near ${near(a.lat, a.lon).name}`}</p></Link>)}
      {!wx.length && !z.length && <p className="card">{l === "bn" ? "এখন কোনো সতর্কতা নেই।" : "No alerts right now."}</p>}
    </div>
  );
}
