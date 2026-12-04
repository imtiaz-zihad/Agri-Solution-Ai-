"use client";
import { PRICES } from "@/lib/d";
import { useLang } from "@/lib/i18n";
import { nf } from "@/lib/fmt";
import { Head } from "@/components/ui";
export default function Prices() {
  const { l, tx } = useLang();
  return (
    <div className="space-y-4">
      <Head title={l === "bn" ? "বাজারদর" : "Market prices"} sub={l === "bn" ? "আনুমানিক দামের পরিসর। স্থানীয় বাজারে যাচাই করুন।" : "Indicative price ranges. Confirm at your local market."} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{PRICES.map((r) => (
        <div key={r[0]} className="card"><p className="font-bold">{l === "bn" ? r[2] : r[3]}</p><p className="mt-1 text-xl font-bold text-leaf">৳{nf(r[5], l)} – {nf(r[6], l)}</p><p className="text-sm opacity-70">{tx(r[4])}</p></div>))}</div>
    </div>
  );
}
