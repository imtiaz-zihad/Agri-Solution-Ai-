"use client";
import { BANKS } from "@/lib/d";
import { useLang } from "@/lib/i18n";
import { Badge, Head, Sources } from "@/components/ui";
export default function Banks() {
  const { l, tx } = useLang();
  return (
    <div className="space-y-4">
      <Head title={l === "bn" ? "ব্যাংক ও কৃষিঋণ" : "Banks & farm credit"} />
      <div className="grid gap-4 md:grid-cols-2">{BANKS.map((x) => (
        <div key={x.id} className="card"><Badge>{tx(x.ty)}</Badge><h2 className="mt-1 font-bold">{tx(x.t)}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{x.p.map((p, i) => <li key={i}>{tx(p)}</li>)}</ul><Sources ids={x.s} /></div>))}</div>
    </div>
  );
}
