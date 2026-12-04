"use client";
import { useState } from "react";
export default function Ussd() {
  const [path, setPath] = useState<string[]>([]);
  const [screen, setScreen] = useState("");
  const [ended, setEnded] = useState(false);
  const [v, setV] = useState("");
  async function call(p: string[]) {
    const fd = new FormData(); fd.set("text", p.join("*"));
    try {
      const t = await (await fetch("/api/ussd", { method: "POST", body: fd })).text();
      setEnded(t.startsWith("END")); setScreen(t.replace(/^(CON|END) /, "")); setPath(p);
    } catch { setScreen("সংযোগ নেই। আবার চেষ্টা করুন।"); setEnded(true); }
  }
  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">USSD simulator</h1>
      <p className="text-sm">Works on any basic phone without internet. Dial *123#.</p>
      <div className="card min-h-40 whitespace-pre-wrap" aria-live="polite">{screen || "Press Dial to start."}</div>
      {!screen || ended ? <button className="btn w-full" onClick={() => { setV(""); call([]); }}>{ended ? "Restart" : "Dial *123#"}</button> : (
        <div className="flex gap-2">
          <input value={v} inputMode="numeric" onChange={(e) => setV(e.target.value)} aria-label="Reply" className="flex-1 rounded-xl border border-forest/30 bg-white px-3 py-2" />
          <button className="btn" onClick={() => { if (v.trim()) { call([...path, v.trim()]); setV(""); } }}>Send</button>
        </div>)}
    </div>
  );
}
