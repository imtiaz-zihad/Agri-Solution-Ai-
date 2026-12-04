import raw from "./kb.json";
type T = { bn: string; en: string };
export interface Disease { id: string; crop: T; name: T; keywords: string[]; symptoms: T; organic: T; chemical: T; severity: string; spread: string }
export const kb = raw as Disease[];
export const byId = Object.fromEntries(kb.map((d) => [d.id, d])) as Record<string, Disease>;
const tok = (s: string) => new Set(s.toLowerCase().match(/[\p{L}\p{M}\p{N}_]+/gu) ?? []);
export function retrieve(q: string): [number, Disease][] {
  const ql = q.toLowerCase(), qt = tok(ql), out: [number, Disease][] = [];
  for (const d of kb) {
    if (d.id === "healthy") continue;
    let s = 0;
    for (const kw of d.keywords) {
      const k = kw.toLowerCase();
      if (ql.includes(k)) s += k.includes(" ") || k.length > 4 ? 2 : 1;
      else if ([...tok(k)].some((t) => qt.has(t))) s += 0.5;
    }
    if (s) out.push([s, d]);
  }
  return out.sort((a, b) => b[0] - a[0]).slice(0, 3);
}
export const build = (d: Disease, confidence: number) => ({ disease_id: d.id, crop: d.crop, name: d.name, severity: d.severity, confidence, symptoms: d.symptoms, organic: d.organic, chemical: d.chemical });
