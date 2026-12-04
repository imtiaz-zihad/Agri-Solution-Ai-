"use client";
import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Circle, Popup, useMapEvents } from "react-leaflet";
import { places, levels, rainLevel } from "@/lib/risk";
import { kb, byId } from "@/lib/kb";
import { useLang } from "@/lib/i18n";
import { seed, loadLocal, saveLocal, alerts, hav, RADIUS_KM, WINDOW, Rep } from "@/lib/outbreak";

const sev: Record<string, string> = { high: "#B4442F", medium: "#D99B45", low: "#43A66A" };
const diseases = kb.filter((d) => d.id !== "healthy");
const cropList = ["All", ...Array.from(new Set(diseases.map((d) => d.crop.en)))];
const Picker = ({ on, set }: { on: boolean; set: (p: [number, number]) => void }) => {
  useMapEvents({ click(e) { if (on) set([e.latlng.lat, e.latlng.lng]); } });
  return null;
};

export default function RiskMap() {
  const { l } = useLang();
  const [mode, setMode] = useState<"disease" | "rain">("disease");
  const [crop, setCrop] = useState("All");
  const [rain, setRain] = useState<number[] | null>(null);
  const [rainErr, setRainErr] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [pt, setPt] = useState<[number, number] | null>(null);
  const [did, setDid] = useState(diseases[0].id);
  const [mine, setMine] = useState<Rep[]>([]);
  const sample = useMemo(() => seed(), []);
  useEffect(() => setMine(loadLocal()), []);
  useEffect(() => {
    if (mode !== "rain" || rain) return;
    const la = places.map((p) => p.lat).join(","), lo = places.map((p) => p.lng).join(",");
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&daily=precipitation_sum&forecast_days=8&timezone=auto`)
      .then((r) => r.json())
      .then((j) => setRain((Array.isArray(j) ? j : [j]).map((x: { daily: { precipitation_sum: number[] } }) => Math.round(x.daily.precipitation_sum.reduce((a, b) => a + (b || 0), 0)))))
      .catch(() => setRainErr(true));
  }, [mode, rain]);

  const reps = [...sample, ...mine].filter((r) => (crop === "All" || r.crop === crop) && Date.now() - r.ts <= WINDOW);
  const zones = alerts(reps);
  const nearest = (a: number, b: number) => places.reduce((x, p) => (hav(a, b, p.lat, p.lng) < hav(a, b, x.lat, x.lng) ? p : x)).name;
  const save = () => {
    if (!pt) return;
    const d = byId[did];
    const rep: Rep = { farm_id: "u" + Date.now(), disease_id: did, crop: d.crop.en, lat: pt[0], lon: pt[1], district: "", severity: d.severity, ts: Date.now() };
    saveLocal(rep); setMine([rep, ...mine]); setPt(null); setReporting(false);
  };
  const rl = (i: number) => (rain ? rainLevel(rain[i]) : 0);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Disease & risk map</h1>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex overflow-hidden rounded-xl border border-forest/30" role="group" aria-label="Map layer">
          {(["disease", "rain"] as const).map((k) => <button key={k} onClick={() => setMode(k)} aria-pressed={mode === k} className={`px-4 py-2 ${mode === k ? "bg-forest text-ivory" : "bg-white"}`}>{k === "disease" ? "Outbreaks" : "Rain risk (8 days)"}</button>)}
        </div>
        {mode === "disease" && <select value={crop} onChange={(e) => setCrop(e.target.value)} aria-label="Crop" className="rounded-lg border border-forest/30 bg-white px-3 py-2">{cropList.map((c) => <option key={c}>{c}</option>)}</select>}
        {mode === "disease" && <button className="btn" onClick={() => { setReporting(!reporting); setPt(null); }}>{reporting ? "Cancel report" : "Report outbreak"}</button>}
      </div>
      {reporting && <p className="text-sm font-semibold">Tap the map where you saw the problem.</p>}
      {pt && (
        <div className="card flex flex-wrap items-center gap-2">
          <select value={did} onChange={(e) => setDid(e.target.value)} aria-label="Disease" className="min-w-0 flex-1 rounded-lg border border-forest/30 bg-white px-2 py-1">{diseases.map((d) => <option key={d.id} value={d.id}>{d.name[l]}</option>)}</select>
          <button className="btn" onClick={save}>Save report</button>
        </div>)}
      <MapContainer center={[23.8, 90.3]} zoom={7} scrollWheelZoom className="z-0 h-[28rem] w-full rounded-2xl">
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Picker on={reporting} set={setPt} />
        {mode === "disease" && zones.map((z, i) => (
          <Circle key={i} center={[z.lat, z.lon]} radius={RADIUS_KM * 1000} pathOptions={{ color: "#B4442F", fillOpacity: 0.2 }}>
            <Popup><b>Outbreak alert</b><br />{byId[z.disease_id].name[l]}<br />{z.farms} farms within {RADIUS_KM} km</Popup>
          </Circle>))}
        {mode === "disease" && reps.map((r) => (
          <CircleMarker key={r.farm_id} center={[r.lat, r.lon]} radius={6} pathOptions={{ color: "#164E3B", fillColor: sev[r.severity] ?? sev.low, fillOpacity: r.sample ? 0.5 : 1 }}>
            <Popup>{byId[r.disease_id]?.name[l]}<br />{r.crop} · {r.sample ? "sample" : "farmer report"}</Popup>
          </CircleMarker>))}
        {mode === "rain" && places.map((p, i) => { const [n, c] = levels[rl(i)]; return (
          <CircleMarker key={p.name} center={[p.lat, p.lng]} radius={9 + rl(i) * 4} pathOptions={{ color: c, fillColor: c, fillOpacity: 0.65 }}>
            <Popup><b>{p.name}</b><br />{n} risk<br />{rain ? `${rain[i]} mm expected` : "Loading…"}</Popup>
          </CircleMarker>); })}
      </MapContainer>
      <div className="flex flex-wrap gap-3 text-sm">
        {mode === "disease" ? (<>{["high", "medium"].map((k) => <span key={k} className="flex items-center gap-1"><i className="inline-block h-3 w-3 rounded-full" style={{ background: sev[k] }} />{k} severity</span>)}<span>Red circle = outbreak alert (4+ farms within 5 km, 14 days)</span></>)
          : levels.map(([n, c]) => <span key={n} className="flex items-center gap-1"><i className="inline-block h-3 w-3 rounded-full" style={{ background: c }} />{n}</span>)}
      </div>
      {rainErr && <p role="alert" className="text-sm font-semibold text-amber">Could not load rain data. Check your connection.</p>}
      <section className="card"><h2 className="font-bold">High-risk areas</h2>
        {mode === "disease" ? (zones.length ? <ul className="mt-1">{zones.map((z, i) => <li key={i}>{nearest(z.lat, z.lon)}: {byId[z.disease_id].name[l]} ({z.farms} farms)</li>)}</ul> : <p>No outbreak alerts for this crop.</p>)
          : (<ul className="mt-1">{places.map((p, i) => ({ p, i })).filter((x) => rl(x.i) >= 2).map((x) => <li key={x.p.name}>{x.p.name}: {levels[rl(x.i)][0]} ({rain?.[x.i]} mm)</li>)}</ul>)}
      </section>
      <p className="text-sm">Faded dots are sample reports. Alerts use the AgriPulse rule: 4+ farms, same disease, within 5 km, last 14 days. Your reports are saved on this device only. Rain risk uses live Open-Meteo forecasts.</p>
    </div>
  );
}
