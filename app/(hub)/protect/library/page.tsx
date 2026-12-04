"use client";
import { useState } from "react";
import { kb } from "@/lib/kb";
import { PLAN } from "@/lib/d";
import { useLang } from "@/lib/i18n";
import { Badge, Head } from "@/components/ui";
const plan: [string, string, string][] = [["insect", "পোকা", "Insect pests"], ["air", "বাতাসে ছড়ানো রোগ", "Air-borne disease"], ["water", "পানিতে ছড়ানো রোগ", "Water-borne disease"], ["soil", "মাটিতে থাকা রোগ", "Soil-borne disease"]];
export default function Library() {
  const { l } = useLang();
  const crops = ["All", ...Array.from(new Set(kb.filter((d) => d.id !== "healthy").map((d) => d.crop.en)))];
  const [c, setC] = useState("All");
  const list = kb.filter((d) => d.id !== "healthy" && (c === "All" || d.crop.en === c));
  return (
    <div className="space-y-8">
      <Head title={l === "bn" ? "রোগ ও প্রতিকার" : "Disease library"} sub={l === "bn" ? "লক্ষণ, জৈব ও রাসায়নিক সমাধান। রাসায়নিকের আগে কৃষি অফিসারের পরামর্শ নিন।" : "Symptoms, organic and chemical options. Ask an agriculture officer before using chemicals."} />
      <select value={c} onChange={(e) => setC(e.target.value)} aria-label="Crop" className="input">{crops.map((x) => <option key={x}>{x}</option>)}</select>
      <div className="grid gap-4 md:grid-cols-2">{list.map((d) => (
        <div key={d.id} className="card space-y-2">
          <div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-bold">{d.name[l]}</h2><Badge>{d.crop[l]}</Badge><Badge tone={d.severity === "high" ? "red" : "amber"}>{d.severity}</Badge></div>
          <p><b>{l === "bn" ? "লক্ষণ:" : "Symptoms:"}</b> {d.symptoms[l]}</p><p><b>{l === "bn" ? "জৈব:" : "Organic:"}</b> {d.organic[l]}</p><p><b>{l === "bn" ? "রাসায়নিক:" : "Chemical:"}</b> {d.chemical[l]}</p>
        </div>))}</div>
      <section><h2 className="mb-3 text-xl font-bold">{l === "bn" ? "কী করবেন, কীভাবে ঠেকাবেন" : "What to do now and how to prevent"}</h2>
        <div className="grid gap-4 md:grid-cols-2">{plan.map(([k, bn, en]) => (
          <div key={k} className="card"><h3 className="font-bold">{l === "bn" ? bn : en}</h3>
            <p className="mt-2 text-sm font-semibold">{l === "bn" ? "এখনই" : "Now"}</p><ul className="list-disc pl-5 text-sm">{PLAN[k].now.map((x) => <li key={x}>{x}</li>)}</ul>
            <p className="mt-2 text-sm font-semibold">{l === "bn" ? "প্রতিরোধ" : "Prevention"}</p><ul className="list-disc pl-5 text-sm">{PLAN[k].pre.map((x) => <li key={x}>{x}</li>)}</ul></div>))}</div></section>
    </div>
  );
}
