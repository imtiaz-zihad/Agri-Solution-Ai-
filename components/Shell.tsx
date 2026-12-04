"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Leaf, Sprout, Tractor, Store, Landmark, Users, LifeBuoy, Bell, Settings } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { sections } from "@/lib/nav";

const icons: Record<string, typeof Home> = { home: Home, leaf: Leaf, field: Sprout, tractor: Tractor, market: Store, money: Landmark, community: Users, help: LifeBuoy };
export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? "/";
  const { l, setL, tx } = useLang();
  const on = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  const link = (s: (typeof sections)[number], mobile = false) => {
    const I = icons[s.icon], a = on(s.href);
    return mobile
      ? <Link key={s.id} href={s.href} className={`pill ${a ? "bg-forest text-ivory" : "bg-white"}`}>{tx(s.label)}</Link>
      : <Link key={s.id} href={s.href} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium ${a ? "bg-forest text-ivory" : "hover:bg-sage"}`}><I size={18} />{tx(s.label)}</Link>;
  };
  return (
    <div className="min-h-screen md:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-1 border-r border-forest/10 bg-white p-4 md:flex">
        <Link href="/" className="mb-4 px-3 text-lg font-bold">Agri Solution AI</Link>
        {sections.map((s) => link(s))}
        <div className="mt-auto space-y-1 border-t border-forest/10 pt-3">
          <Link href="/alerts" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-sage"><Bell size={18} />{l === "bn" ? "বিজ্ঞপ্তি" : "Alerts"}</Link>
          <Link href="/settings" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-sage"><Settings size={18} />{l === "bn" ? "সেটিংস" : "Settings"}</Link>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-forest/10 bg-ivory/90 px-4 py-2 backdrop-blur">
          <Link href="/" className="font-bold md:hidden">Agri Solution AI</Link>
          <div className="ml-auto flex items-center gap-2">
            <div className="flex overflow-hidden rounded-xl border border-forest/20 text-sm" role="group" aria-label="Language">
              {(["bn", "en"] as const).map((x) => <button key={x} onClick={() => setL(x)} aria-pressed={l === x} className={`px-3 py-1 ${l === x ? "bg-forest text-ivory" : "bg-white"}`}>{x === "bn" ? "বাংলা" : "English"}</button>)}
            </div>
            <Link href="/alerts" aria-label="Alerts" className="rounded-xl p-2 hover:bg-sage md:hidden"><Bell size={20} /></Link>
            <Link href="/settings" aria-label="Settings" className="rounded-xl p-2 hover:bg-sage md:hidden"><Settings size={20} /></Link>
          </div>
        </header>
        <nav className="flex gap-2 overflow-x-auto px-3 py-2 md:hidden" aria-label="Sections">{sections.map((s) => link(s, true))}</nav>
        <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
      </div>
    </div>
  );
}
