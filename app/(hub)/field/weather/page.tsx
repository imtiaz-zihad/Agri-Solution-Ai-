"use client";
import { useEffect, useState } from "react";
import { places } from "@/lib/geo";

type D = { time: string[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_sum: number[]; wind_speed_10m_max: number[]; et0_fao_evapotranspiration: number[]; precipitation_probability_max: number[] };
type W = { current: { temperature_2m: number; relative_humidity_2m: number; wind_speed_10m: number }; daily: D };
const cropList = ["Rice", "Potato", "Tomato", "Brinjal", "Maize", "Chilli"];
const disease: Record<string, string> = { Rice: "rice blast", Potato: "late blight", Tomato: "late blight", Brinjal: "fungal leaf spot", Maize: "rust", Chilli: "fungal leaf spot" };
const cropTip = (c: string, rain: number, tmax: number) =>
  c === "Rice" ? (rain < 2 && tmax > 33 ? "Keep 3-5 cm of water in the field." : rain > 30 ? "Open drainage; avoid extra urea." : "")
  : c === "Potato" ? (tmax > 30 ? "Heat reduces tuber formation: irrigate lightly." : rain > 10 ? "Wet leaves: watch for blight, earth up ridges." : "")
  : c === "Tomato" ? (rain > 10 ? "Stake plants and improve airflow." : tmax > 34 ? "Shade flowers; irrigate in the evening." : "")
  : c === "Maize" ? (rain < 2 && tmax > 33 ? "Irrigate at tasseling and silking if due." : "")
  : rain > 20 ? "Protect young plants; clear drainage." : "";
const tip = (c: string, rain: number, tmax: number) =>
  rain >= 50 ? "Heavy rain: clear drainage, harvest ripe produce early." : rain >= 10 ? "Skip irrigation and spraying today." : tmax >= 35 ? "Heat stress: irrigate early morning or evening." : cropTip(c, rain, tmax) || "Good day for field work.";

export default function Weather() {
  const [pl, setPl] = useState("Dhaka");
  const [crop, setCrop] = useState("Rice");
  const [w, setW] = useState<W | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => { try { const d = JSON.parse(localStorage.getItem("settings-v1") || "{}").district; if (d) setPl(d); } catch {} }, []);
  useEffect(() => {
    const p = places.find((x) => x.name === pl)!;
    setW(null); setErr(false);
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,et0_fao_evapotranspiration,precipitation_probability_max&forecast_days=8&timezone=auto`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); }).then(setW).catch(() => setErr(true));
  }, [pl]);
  if (err) return <p>Could not load the forecast. Check your connection and refresh.</p>;
  const sel = (
    <div className="flex flex-wrap gap-3">
      <select value={pl} onChange={(e) => setPl(e.target.value)} aria-label="Location" className="rounded-lg border border-forest/30 bg-white px-3 py-2">{places.map((p) => <option key={p.name}>{p.name}</option>)}</select>
      <select value={crop} onChange={(e) => setCrop(e.target.value)} aria-label="Crop" className="rounded-lg border border-forest/30 bg-white px-3 py-2">{cropList.map((c) => <option key={c}>{c}</option>)}</select>
    </div>);
  if (!w) return <div className="space-y-4"><h1 className="text-2xl font-bold">Weather & advisory</h1>{sel}<p>Loading forecast…</p></div>;
  const d = w.daily, rain = d.precipitation_sum, n = d.time.length;
  const total = rain.reduce((a, b) => a + (b || 0), 0), avgMax = d.temperature_2m_max.reduce((a, b) => a + b, 0) / n;
  const wet = rain.filter((r) => r > 3).length;
  const need = d.et0_fao_evapotranspiration.slice(0, 3).reduce((a, b) => a + b, 0) - rain.slice(0, 3).reduce((a, b) => a + b, 0);
  const alerts: string[] = [];
  if (rain.some((r) => r >= 50)) alerts.push("Heavy rainfall expected (50 mm or more in a day).");
  if (total >= 200) alerts.push("Flood risk: very high rain total over 8 days. Watch river levels.");
  if (total < 5 && avgMax >= 34) alerts.push("Drought and heat risk: little rain and high temperatures ahead.");
  if (wet >= 3 && avgMax >= 20 && avgMax <= 32) alerts.push(`Weather favours ${disease[crop]} in ${crop.toLowerCase()}: scout fields and consider preventive action.`);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Weather & agricultural advisory</h1>
      {sel}
      <section className="grid gap-3 sm:grid-cols-3">
        {[["Now", `${w.current.temperature_2m}°C`], ["Humidity", `${w.current.relative_humidity_2m}%`], ["Wind", `${w.current.wind_speed_10m} km/h`]].map(([k, v]) => <div key={k} className="card"><p className="text-sm">{k}</p><p className="text-xl font-bold">{v}</p></div>)}
      </section>
      <section className="grid gap-3 md:grid-cols-2">
        <div className="card"><h2 className="font-bold">Irrigation ({crop})</h2>
          <p>{need > 10 ? `Irrigate within 2 days: about ${Math.round(need)} mm deficit over the next 3 days.` : "No irrigation needed in the next 3 days: rain covers crop water use."}</p></div>
        <div className="card"><h2 className="font-bold">Alerts</h2>
          {alerts.length ? <ul className="list-disc pl-5 font-semibold text-amber">{alerts.map((a) => <li key={a}>{a}</li>)}</ul> : <p>No weather alerts for {pl} in the next 8 days.</p>}</div>
      </section>
      <div className="grid gap-3 sm:grid-cols-2">
        {d.time.map((day, i) => (
          <div key={day} className="card">
            <p className="font-semibold">{new Date(day).toDateString()}</p>
            <p>{d.temperature_2m_min[i]}–{d.temperature_2m_max[i]}°C · Rain {rain[i]} mm ({d.precipitation_probability_max[i]}%) · Wind {d.wind_speed_10m_max[i]} km/h</p>
            <p className="mt-1 text-sm text-leaf">{tip(crop, rain[i], d.temperature_2m_max[i])}</p>
          </div>))}
      </div>
    </div>
  );
}
