"use client";
import { useState } from "react";
import { Mod } from "@/lib/modules";
import { useLang } from "@/lib/i18n";
export default function Module({ m }: { m: Mod }) {
  const { l } = useLang();
  const [rows, setRows] = useState(m.rows);
  const [f, setF] = useState<string[]>(m.cols.map(() => ""));
  const add = () => { if (f.every((x) => !x.trim())) return; setRows([...rows, f]); setF(m.cols.map(() => "")); };
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{l === "bn" ? m.bn : m.en} <span className="text-base font-medium text-leaf">{m.tag}</span></h1>
      <ul className="flex flex-wrap gap-2">{m.features.map((x) => <li key={x} className="rounded-full bg-harvest/60 px-3 py-1 text-sm">{x}</li>)}</ul>
      <div className="overflow-x-auto"><table className="w-full text-left">
        <thead><tr className="border-b border-forest/20">{m.cols.map((c) => <th key={c} className="p-2">{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-b border-forest/10">{r.map((c, j) => <td key={j} className="p-2">{c}</td>)}</tr>)}</tbody>
      </table></div>
      <div className="card grid gap-2 sm:grid-cols-5">
        {m.cols.map((c, i) => <input key={c} aria-label={c} placeholder={c} value={f[i]} onChange={(e) => setF(f.map((x, k) => (k === i ? e.target.value : x)))} className="rounded-lg border border-forest/30 bg-white px-2 py-1" />)}
        <button className="btn" onClick={add}>Add entry</button>
      </div>
    </div>
  );
}
