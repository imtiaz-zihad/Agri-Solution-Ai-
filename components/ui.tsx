"use client";
import src from "@/lib/data/src.json";
import { useLang, B } from "@/lib/i18n";
const S = src as unknown as Record<string, { t: B; d: B; u: string }>;
export function Sources({ ids }: { ids?: string[] }) {
  const { tx } = useLang();
  const list = (ids ?? []).map((i) => S[i]).filter(Boolean);
  if (!list.length) return null;
  return <ul className="mt-2 space-y-1 border-t border-forest/10 pt-2 text-xs">{list.map((s) => <li key={s.u}><a className="underline" href={s.u} target="_blank" rel="noopener noreferrer">{tx(s.t)}</a> <span className="opacity-70">({tx(s.d)})</span></li>)}</ul>;
}
export const Badge = ({ children, tone = "leaf" }: { children: React.ReactNode; tone?: "leaf" | "amber" | "red" }) => (
  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone === "amber" ? "bg-amber/20" : tone === "red" ? "bg-[#B4442F]/15 text-[#B4442F]" : "bg-harvest/60"}`}>{children}</span>
);
export const Head = ({ title, sub }: { title: string; sub?: string }) => <div className="mb-4"><h1 className="h1">{title}</h1>{sub && <p className="mt-1 text-sm opacity-80">{sub}</p>}</div>;
