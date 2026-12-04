"use client";
import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";
import { listen } from "@/lib/voice";
import { kb, byId, Disease } from "@/lib/kb";
import { WIZ } from "@/lib/d";
import { seed, loadLocal, saveLocal, nearCount, Rep } from "@/lib/outbreak";
import { Badge, Head } from "@/components/ui";

const parts: [string, string, string][] = [["leaf", "পাতা", "Leaf"], ["stem", "কান্ড/ডাল", "Stem / branch"], ["fruit", "ফল", "Fruit"], ["panicle", "শীষ/ফুল", "Ear / flower"]];
const hintCrops = ["auto", "Rice", "Potato", "Tomato", "Brinjal", "Maize"];
const shrink = (src: string, max: number, q: number) => new Promise<string>((ok, no) => {
  const i = new Image();
  i.onload = () => { const s = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); c.getContext("2d")!.drawImage(i, 0, 0, c.width, c.height); ok(c.toDataURL("image/jpeg", q)); };
  i.onerror = no; i.src = src;
});
type H = { id: number; thumb: string; label: string; date: string };
type Hit = { d: Disease; conf?: number };

export default function Detect() {
  const { l } = useLang();
  const [mode, setMode] = useState<"guided" | "photo">("guided");
  const [crop, setCrop] = useState(""); const [ps, setPs] = useState<string[]>([]); const [sy, setSy] = useState<string[]>([]);
  const [file, setFile] = useState<File | null>(null); const [text, setText] = useState(""); const [hint, setHint] = useState("auto");
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [msg, setMsg] = useState("");
  const [hits, setHits] = useState<Hit[] | null>(null); const [mode2, setMode2] = useState(""); const [warn, setWarn] = useState<string[]>([]);
  const [hist, setHist] = useState<H[]>([]);
  const preview = file ? URL.createObjectURL(file) : null;
  useEffect(() => { try { setHist(JSON.parse(localStorage.getItem("detect-history") || "[]")); } catch {} }, []);
  const tog = (a: string[], v: string, set: (x: string[]) => void) => set(a.includes(v) ? a.filter((x) => x !== v) : [...a, v]);

  function find() {
    setMsg(""); setMode2("guided"); setWarn([]);
    const r = Object.entries(WIZ.tag).filter(([, t]) => t[0] === crop).map(([id, t]) => ({ id, s: t[1].filter((p) => ps.includes(p)).length + 2 * t[2].filter((x) => sy.includes(x)).length })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 3);
    setHits(r.filter((x) => byId[x.id]).map((x) => ({ d: byId[x.id] })));
  }
  async function run() {
    if (!file && !text.trim()) return;
    setBusy(true); setErr(""); setMsg(""); setHits(null);
    try {
      const url = file ? URL.createObjectURL(file) : null;
      const image = url ? await shrink(url, 1024, 0.85) : undefined;
      const res = await fetch("/api/detect", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ image, text, crop: hint }) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Detection failed.");
      setMode2(j.mode); setWarn(j.warnings ?? []);
      const d = j.diagnosis ? byId[j.diagnosis.disease_id] : null;
      setHits(d ? [{ d, conf: j.diagnosis.confidence }] : []);
      if (d) {
        const h: H[] = [{ id: Date.now(), thumb: url ? await shrink(url, 96, 0.6) : "", label: `${T(d.crop)}: ${T(d.name)}`, date: new Date().toLocaleDateString() }, ...hist].slice(0, 10);
        setHist(h); try { localStorage.setItem("detect-history", JSON.stringify(h)); } catch {}
      }
    } catch (e) { setErr(e instanceof Error ? e.message : "Something went wrong."); }
    setBusy(false);
  }
  function report(d: Disease) {
    navigator.geolocation.getCurrentPosition((p) => {
      const rep: Rep = { farm_id: "u" + Date.now(), disease_id: d.id, crop: d.crop.en, lat: p.coords.latitude, lon: p.coords.longitude, district: "", severity: d.severity, ts: Date.now() };
      const n = nearCount([...seed(), ...loadLocal(), rep], rep); saveLocal(rep);
      setMsg(n >= 4 ? `Outbreak alert: ${n} farms report this within 5 km.` : "Saved to the outbreak map.");
    }, () => setMsg("Allow location access to report on the map."), { timeout: 10000 });
  }
  const T = (b: { bn: string; en: string }) => b[l];
  const noGuide = crop && !Object.values(WIZ.tag).some((t) => t[0] === crop);
  return (
    <div className="space-y-6">
      <Head title={l === "bn" ? "রোগ চিনুন" : "Identify disease"} sub={l === "bn" ? "ধাপে ধাপে বাছুন, অথবা ছবি/লেখা/কণ্ঠে বলুন।" : "Pick step by step, or use a photo, text or voice."} />
      <div className="flex gap-2">{(["guided", "photo"] as const).map((m) => <button key={m} onClick={() => setMode(m)} className={`pill ${mode === m ? "bg-forest text-ivory" : "bg-white"}`}>{m === "guided" ? (l === "bn" ? "ধাপে ধাপে" : "Step by step") : (l === "bn" ? "ছবি / লেখা / কণ্ঠ" : "Photo / text / voice")}</button>)}</div>
      <div className="grid gap-6 md:grid-cols-2">
        {mode === "guided" ? (
          <div className="card space-y-5">
            <div><p className="mb-2 font-semibold">1. {l === "bn" ? "কোন ফসল?" : "Which crop?"}</p>
              <div className="flex flex-wrap gap-2">{WIZ.crops.map((c) => <button key={c[0]} onClick={() => { setCrop(c[0]); setHits(null); }} aria-pressed={crop === c[0]} className={`pill ${crop === c[0] ? "bg-forest text-ivory" : "bg-sage"}`}>{l === "bn" ? c[2] : c[3]}</button>)}</div></div>
            <div><p className="mb-2 font-semibold">2. {l === "bn" ? "কোথায় সমস্যা?" : "Where is the problem?"}</p>
              <div className="flex flex-wrap gap-2">{parts.map((p) => <button key={p[0]} onClick={() => tog(ps, p[0], setPs)} aria-pressed={ps.includes(p[0])} className={`pill ${ps.includes(p[0]) ? "bg-forest text-ivory" : "bg-sage"}`}>{l === "bn" ? p[1] : p[2]}</button>)}</div></div>
            <div><p className="mb-2 font-semibold">3. {l === "bn" ? "কী দেখছেন?" : "What do you see?"}</p>
              <div className="flex flex-wrap gap-2">{WIZ.syms.map((x) => <button key={x[0]} onClick={() => tog(sy, x[0], setSy)} aria-pressed={sy.includes(x[0])} className={`pill ${sy.includes(x[0]) ? "bg-forest text-ivory" : "bg-sage"}`}>{l === "bn" ? x[2] : x[3]}</button>)}</div></div>
            <button className="btn" disabled={!crop || (!ps.length && !sy.length)} onClick={find}>{l === "bn" ? "ফলাফল দেখুন" : "Show result"}</button>
            {noGuide && <p className="text-sm text-amber">{l === "bn" ? "এই ফসলের জন্য ধাপে ধাপে গাইড এখনো নেই। ছবি বা লেখা ব্যবহার করুন।" : "No step-by-step guide for this crop yet. Use photo or text."}</p>}
          </div>
        ) : (
          <div className="card space-y-4">
            <input type="file" accept="image/*" capture="environment" aria-label="Crop photo" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setHits(null); setErr(""); }} />
            {preview && <img src={preview} alt="Selected crop" className="max-h-56 rounded-xl" />}
            <div className="flex gap-2">
              <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={500} rows={2} placeholder="ধানের পাতায় চোখের মতো দাগ…" aria-label="Describe the problem" className="input flex-1" />
              <button type="button" className="btn2" aria-label="Voice input" onClick={() => listen(setText, () => setErr("Voice input is not supported in this browser."))}>🎤</button>
            </div>
            <label className="block text-sm">Crop (optional)<select value={hint} onChange={(e) => setHint(e.target.value)} className="input mt-1 block w-full">{hintCrops.map((c) => <option key={c}>{c}</option>)}</select></label>
            <button className="btn w-full" disabled={(!file && !text.trim()) || busy} onClick={run}>{busy ? "Analysing…" : l === "bn" ? "রোগ শনাক্ত করুন" : "Detect disease"}</button>
            {err && <p role="alert" className="text-sm font-semibold text-amber">{err}</p>}
          </div>
        )}
        <div className="space-y-4" aria-live="polite">
          {hits === null ? <div className="card text-sm opacity-80">{l === "bn" ? "ফলাফল এখানে আসবে।" : "Your result will appear here."}</div>
            : !hits.length ? <div className="card">{l === "bn" ? "নিশ্চিত কিছু পাওয়া যায়নি। কাছের ছবি বা আরও বিবরণ দিন, অথবা উপজেলা কৃষি অফিসারের সাথে কথা বলুন।" : "No confident match. Try a closer photo or more detail, or ask your local agriculture officer."}</div>
            : hits.map(({ d, conf }) => (
              <div key={d.id} className="card space-y-2">
                <div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-bold">{T(d.name)}</h2><Badge>{T(d.crop)}</Badge>{d.id !== "healthy" && <Badge tone={d.severity === "high" ? "red" : "amber"}>{d.severity}</Badge>}</div>
                {conf !== undefined && <p className="text-sm">{l === "bn" ? "নিশ্চয়তা" : "Confidence"} {Math.round(conf * 100)}% ({mode2 === "ai" ? "AI estimate" : "keyword match"})</p>}
                <p><b>{l === "bn" ? "লক্ষণ:" : "Symptoms:"}</b> {T(d.symptoms)}</p>
                <p><b>{l === "bn" ? "জৈব:" : "Organic:"}</b> {T(d.organic)}</p>
                <p><b>{l === "bn" ? "রাসায়নিক:" : "Chemical:"}</b> {T(d.chemical)}</p>
                {d.id !== "healthy" && <button className="btn2" onClick={() => report(d)}>{l === "bn" ? "মানচিত্রে জানান" : "Report to outbreak map"}</button>}
              </div>))}
          {msg && <p className="font-semibold text-leaf">{msg}</p>}
          {warn.map((w) => <p key={w} className="text-sm text-amber">{w}</p>)}
        </div>
      </div>
      {hist.length > 0 && <section className="space-y-2"><h2 className="text-lg font-bold">{l === "bn" ? "আগের ফলাফল" : "Detection history"}</h2>
        <ul className="grid gap-3 sm:grid-cols-2">{hist.map((h) => <li key={h.id} className="card flex items-center gap-3 !p-3">{h.thumb && <img src={h.thumb} alt="" className="h-12 w-12 rounded-lg object-cover" />}<span>{h.label} · {h.date}</span></li>)}</ul></section>}
    </div>
  );
}
