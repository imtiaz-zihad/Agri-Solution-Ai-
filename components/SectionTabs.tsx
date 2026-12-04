"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/lib/i18n";
import { sections } from "@/lib/nav";
export default function SectionTabs() {
  const path = usePathname() ?? "";
  const { tx } = useLang();
  const s = sections.find((x) => x.tabs && path.startsWith(x.href));
  if (!s?.tabs) return null;
  return (
    <div className="mb-6">
      <p className="mb-2 text-sm font-semibold opacity-70">{tx(s.label)}</p>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {s.tabs.map(([h, t]) => <Link key={h} href={h} className={`pill ${path.startsWith(h) ? "bg-forest text-ivory" : "bg-white hover:bg-sage"}`}>{tx(t)}</Link>)}
      </div>
    </div>
  );
}
