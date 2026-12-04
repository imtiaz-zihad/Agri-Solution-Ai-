"use client";
import { PROGRAMS } from "@/lib/d";
import { useLang } from "@/lib/i18n";
import { Head } from "@/components/ui";
export default function Programs() {
  const { l, tx } = useLang();
  return (
    <div className="space-y-4">
      <Head title={l === "bn" ? "সেবা ও প্রশিক্ষণ" : "Programs & training"} sub={l === "bn" ? "প্রশিক্ষণ, বীজ, পরামর্শ ও বাজার সংযোগ কোথায় পাবেন।" : "Where to find training, seed, advice and market links."} />
      <div className="grid gap-4 sm:grid-cols-2">{PROGRAMS.map((p) => <div key={p.k} className="card"><h2 className="font-bold">{tx(p.t)}</h2><p className="mt-1 text-sm">{tx(p.d)}</p></div>)}</div>
    </div>
  );
}
