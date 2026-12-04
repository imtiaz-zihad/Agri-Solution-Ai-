"use client";
import { FACT, INST, VID } from "@/lib/d";
import { useLang } from "@/lib/i18n";
import { Head } from "@/components/ui";
export default function Contact() {
  const { l, tx } = useLang();
  return (
    <div className="space-y-6">
      <Head title={l === "bn" ? "যোগাযোগ" : "Contact"} />
      <section className="card"><h2 className="font-bold">{l === "bn" ? "কৃষি কল সেন্টার" : "Krishi call centre"}</h2>
        <a href={`tel:${FACT.call[1]}`} className="mt-1 block text-3xl font-bold text-leaf">{tx(FACT.call)}</a>
        <p className="text-sm">{l === "bn" ? FACT.callHours : FACT.callHoursEn}</p><p className="mt-2 text-sm opacity-80">{l === "bn" ? FACT.office : FACT.officeEn}</p></section>
      <section><h2 className="mb-2 text-lg font-bold">{l === "bn" ? "প্রতিষ্ঠান" : "Institutions"}</h2>
        <div className="grid gap-3 sm:grid-cols-2">{INST.map((x) => <div key={x[2]} className="card !p-4"><b>{tx(x[0])}</b><p className="text-sm">{tx(x[1].split("|"))}</p><a className="text-sm underline" href={`https://${x[2]}`} target="_blank" rel="noopener noreferrer">{x[2]}</a></div>)}</div></section>
      <section><h2 className="mb-2 text-lg font-bold">{l === "bn" ? "শেখার ভিডিও" : "Learning videos"}</h2>
        <div className="flex flex-wrap gap-2">{VID.map((v) => <a key={v[2]} className="pill bg-white hover:bg-sage" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(v[2])}`} target="_blank" rel="noopener noreferrer">{l === "bn" ? v[0] : v[1]}</a>)}</div></section>
    </div>
  );
}
