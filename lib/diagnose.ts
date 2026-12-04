import { kb, byId, retrieve, build } from "@/lib/kb";
import { ask, aiProvider } from "@/lib/llm";
const catalog = kb.map((d) => `- ${d.id}: ${d.crop.en}, ${d.name.en}; ${d.symptoms.en}`).join("\n");
const SYSTEM = `You are a crop-disease assistant for Bangladeshi farmers. Pick the single best match from this list. Use "healthy" if the plant looks fine, and "unknown" if the problem is not in the list, the input is not about a crop, or you are unsure:
${catalog}
The farmer's description may be in Bangla or English. Reply with JSON only: {"disease_id":string,"confidence":number between 0 and 1}`;
export type Dx = ReturnType<typeof build>;
export type Out = { mode: "ai" | "offline"; diagnosis: Dx | null; warnings: string[] } | { error: string; status: number };
export async function diagnose(i: { image?: { mime: string; data: string }; text: string; crop?: string }): Promise<Out> {
  const warnings: string[] = [];
  if (aiProvider()) {
    try {
      const hint = i.crop && i.crop !== "auto" ? ` The farmer says the crop is ${i.crop}.` : "";
      const raw = await ask({ system: SYSTEM, image: i.image, json: true, maxTokens: 300, messages: [{ role: "user", content: `Farmer's description: ${i.text || "(none)"}.${hint}` }] });
      const out = JSON.parse(raw.replace(/```json|```/g, "").trim());
      const d = byId[out.disease_id];
      return { mode: "ai", diagnosis: d ? build(d, Math.max(0, Math.min(1, Number(out.confidence) || 0.5))) : null, warnings };
    } catch { warnings.push("AI unavailable, used offline keyword matching."); }
  } else warnings.push("AI key not set, used offline keyword matching.");
  if (!i.text) return { error: "Photo analysis needs the AI service. Describe the problem in words instead.", status: 503 };
  const hit = retrieve(i.text)[0];
  return { mode: "offline", diagnosis: hit ? build(hit[1], Math.min(0.55 + hit[0] * 0.05, 0.8)) : null, warnings };
}
