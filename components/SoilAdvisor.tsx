"use client";
import { useState } from "react";
import adv from "@/lib/data/adv.json";
import { useLang, B } from "@/lib/i18n";
const A = adv as unknown as Record<string, { l: B; h: B }>;
const names: Record<string, [string, string]> = { n: ["নাইট্রোজেন (N)", "Nitrogen (N)"], p: ["ফসফরাস (P)", "Phosphorus (P)"], k: ["পটাশিয়াম (K)", "Potassium (K)"] };
export default function SoilAdvisor() {
  const { l, tx } = useLang();
  const [v, setV] = useState<Record<string, string>>({ n: "ok", p: "ok", k: "ok" });
  return (
    <section className="card mb-6 space-y-3">
      <h2 className="text-lg font-bold">{l === "bn" ? "মাটি পরীক্ষার ফল থেকে সারের পরামর্শ" : "Fertilizer advice from your soil test"}</h2>
      {Object.keys(A).map((k) => (
        <div key={k} className="grid gap-1 sm:grid-cols-[10rem_1fr] sm:items-center">
          <label className="font-medium">{tx(names[k])}
            <select value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} className="input ml-2">{[["l", "Low", "কম"], ["ok", "OK", "ঠিক আছে"], ["h", "High", "বেশি"]].map((o) => <option key={o[0]} value={o[0]}>{l === "bn" ? o[2] : o[1]}</option>)}</select></label>
          <p className="text-sm">{v[k] === "ok" ? (l === "bn" ? "পর্যাপ্ত, বাড়তি সার লাগবে না।" : "Adequate, no extra needed.") : tx(A[k][v[k] as "l" | "h"])}</p>
        </div>))}
      <p className="text-xs opacity-70">{l === "bn" ? "মাত্রা কৃষি কর্মকর্তার পরামর্শ ও প্যাকেটের লেবেল অনুযায়ী দিন।" : "Doses must follow your agriculture officer's advice and the product label."}</p>
    </section>
  );
}
