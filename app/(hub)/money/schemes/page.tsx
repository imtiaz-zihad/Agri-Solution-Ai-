"use client";
import { GOV } from "@/lib/d";
import { useLang } from "@/lib/i18n";
import { Badge, Head, Sources } from "@/components/ui";
export default function Schemes() {
  const { l, tx } = useLang();
  return (
    <div className="space-y-4">
      <Head title={l === "bn" ? "সরকারি সুবিধা" : "Government support"} sub={l === "bn" ? "কার্ড, ভর্তুকি ও সহায়তা। সূত্রসহ।" : "Cards, subsidies and assistance, with sources."} />
      <div className="grid gap-4 md:grid-cols-2">{GOV.map((x) => (
        <div key={x.id} className="card space-y-2"><div className="flex flex-wrap items-center gap-2"><Badge>{tx(x.st)}</Badge><Badge tone="amber">{tx(x.amt)}</Badge></div><h2 className="font-bold">{tx(x.ti)}</h2>
          {x.d.map((p, i) => <p key={i} className="text-sm">{tx(p)}</p>)}
          <p className="text-sm"><b>{l === "bn" ? "কীভাবে পাবেন:" : "How to get it:"}</b> {tx(x.how)}</p><Sources ids={x.s} /></div>))}</div>
    </div>
  );
}
