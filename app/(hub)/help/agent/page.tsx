"use client";
import { useEffect, useRef, useState } from "react";
import { useFarm, summary } from "@/lib/farm";
import { listen } from "@/lib/voice";

type M = { role: "user" | "assistant"; content: string };
const hello: M = { role: "assistant", content: "আসসালামু আলাইকুম! আপনার ফসল, রোগ, সার বা সেচ নিয়ে যেকোনো প্রশ্ন করুন। Ask in Bangla or English." };
const ideas = ["আমার ধানের পাতায় দাগ পড়েছে, কী করব?", "Plot B-তে আলুতে কখন সেচ দেব?", "ইউরিয়া সার কখন দিলে ভালো?"];

export default function Chat() {
  const { farm } = useFarm();
  const [m, setM] = useState<M[]>([hello]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [m, busy]);

  async function send(text: string) {
    const t = text.trim();
    if (!t || busy) return;
    const next: M[] = [...m, { role: "user", content: t }];
    setM(next); setQ(""); setBusy(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: next, farm: summary(farm) }) });
      const j = await res.json();
      setM([...next, { role: "assistant", content: res.ok ? j.reply : `⚠️ ${j.error || "Something went wrong."}` }]);
    } catch {
      setM([...next, { role: "assistant", content: "⚠️ ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।" }]);
    }
    setBusy(false);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Farmer Agent Desk</h1>
      <p className="text-sm">Answers use your farm profile ({farm.plots.map((p) => p.crop).join(", ")}). AI advice, so confirm serious problems with a local agriculture officer.</p>
      <div className="card h-96 space-y-2 overflow-y-auto" aria-live="polite">
        {m.map((x, i) => <p key={i} className={`w-fit max-w-[85%] whitespace-pre-wrap rounded-xl px-3 py-2 ${x.role === "user" ? "ml-auto bg-harvest" : "bg-ivory"}`}>{x.content}</p>)}
        {busy && <p className="w-fit rounded-xl bg-ivory px-3 py-2">লিখছে…</p>}
        <div ref={end} />
      </div>
      {m.length === 1 && <div className="flex flex-wrap gap-2">{ideas.map((i) => <button key={i} onClick={() => send(i)} className="rounded-full bg-harvest/60 px-3 py-1 text-sm">{i}</button>)}</div>}
      <div className="flex gap-2">
        <input value={q} maxLength={1000} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send(q)} placeholder="আপনার প্রশ্ন লিখুন…" aria-label="Your question" className="flex-1 rounded-xl border border-forest/30 bg-white px-3 py-2" />
        <button type="button" className="btn" aria-label="Voice input" onClick={() => listen(setQ, () => alert("Voice input is not supported in this browser."))}>🎤</button>
        <button className="btn" disabled={busy || !q.trim()} onClick={() => send(q)}>Send</button>
      </div>
    </div>
  );
}
