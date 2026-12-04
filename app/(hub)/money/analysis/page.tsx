"use client";
import Link from "next/link";
import { useFarm, plotStats } from "@/lib/farm";
import { useLang } from "@/lib/i18n";
import { tk } from "@/lib/fmt";
import { Head } from "@/components/ui";
export default function Analysis() {
  const { l } = useLang();
  const { farm, ready } = useFarm();
  if (!ready) return <p>Loading…</p>;
  const rows = farm.plots.map((p) => ({ p, ...plotStats(farm, p.id) }));
  const E = rows.reduce((a, r) => a + r.expense, 0), I = rows.reduce((a, r) => a + r.income, 0), acres = farm.plots.reduce((a, p) => a + p.area, 0);
  const worst = [...rows].sort((a, b) => a.profit - b.profit)[0];
  return (
    <div className="space-y-6">
      <Head title={l === "bn" ? "খামার বিশ্লেষণ" : "Farm analysis"} sub={l === "bn" ? "আপনার খামারের হিসাব থেকে।" : "Built from the numbers you record in My farm."} />
      <div className="grid gap-3 sm:grid-cols-4">{[[l === "bn" ? "মোট খরচ" : "Total cost", tk(E, l)], [l === "bn" ? "মোট আয়" : "Total income", tk(I, l)], [l === "bn" ? "লাভ" : "Profit", tk(I - E, l)], [l === "bn" ? "প্রতি একরে লাভ" : "Profit per acre", acres ? tk((I - E) / acres, l) : "-"]].map(([k, v]) => <div key={k} className="card"><p className="text-sm opacity-70">{k}</p><p className="text-lg font-bold">{v}</p></div>)}</div>
      <div className="overflow-x-auto"><table className="w-full text-left"><thead><tr className="border-b border-forest/20"><th className="p-2">Plot</th><th>Crop</th><th>{l === "bn" ? "খরচ" : "Cost"}</th><th>{l === "bn" ? "আয়" : "Income"}</th><th>{l === "bn" ? "লাভ" : "Profit"}</th><th>৳/kg</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.p.id} className="border-b border-forest/10"><td className="p-2 font-semibold">{r.p.name}</td><td>{r.p.crop}</td><td>{tk(r.expense, l)}</td><td>{tk(r.income, l)}</td><td className={r.profit < 0 ? "text-amber" : "text-leaf"}>{tk(r.profit, l)}</td><td>{r.kg ? Math.round(r.expense / r.kg) : "-"}</td></tr>)}</tbody></table></div>
      {worst && worst.income > 0 && worst.profit < 0 && <p className="card font-semibold text-amber">{worst.p.name}: {l === "bn" ? "খরচ আয়ের চেয়ে বেশি। বিক্রির দাম ও খরচ খাত যাচাই করুন।" : "cost exceeds income. Review selling price and cost items."}</p>}
      <div className="flex flex-wrap gap-3"><Link href="/field/farm" className="btn2">{l === "bn" ? "খামারের হিসাব যোগ করুন" : "Add farm records"}</Link><Link href="/field/profit" className="btn2">{l === "bn" ? "ফসলের লাভ তুলনা" : "Compare crop profit"}</Link><Link href="/money/loans" className="btn2">{l === "bn" ? "ঋণ দেখুন" : "See loans"}</Link></div>
    </div>
  );
}
