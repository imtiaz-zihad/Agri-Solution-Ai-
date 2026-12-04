"use client";
import { LOANS } from "@/lib/d";
import { useLang } from "@/lib/i18n";
import { Badge, Head, Sources } from "@/components/ui";
export default function Loans() {
  const { l, tx } = useLang();
  return (
    <div className="space-y-4">
      <Head title={l === "bn" ? "ঋণ কর্মসূচি" : "Loan programmes"} sub={l === "bn" ? "কৃষিঋণের সুদ ও শর্ত। আবেদনের আগে ব্যাংকে নিশ্চিত হোন।" : "Interest rates and conditions for farm credit. Confirm with the bank before applying."} />
      <div className="grid gap-4 md:grid-cols-2">{LOANS.map((x) => (
        <div key={x.id} className="card"><div className="flex items-start justify-between gap-3"><div><Badge>{tx(x.tag)}</Badge><h2 className="mt-1 font-bold">{tx(x.t)}</h2></div><span className="rounded-xl bg-harvest/60 px-3 py-2 text-xl font-bold">{x.rate}%</span></div>
          <dl className="mt-3 divide-y divide-forest/10 text-sm">{x.f.map((r) => <div key={r[0]} className="grid gap-1 py-1.5 sm:grid-cols-[6rem_1fr]"><dt className="font-semibold">{l === "bn" ? r[0] : r[1]}</dt><dd>{l === "bn" ? r[2] : r[3]}</dd></div>)}</dl>
          <Sources ids={x.s} /></div>))}</div>
    </div>
  );
}
