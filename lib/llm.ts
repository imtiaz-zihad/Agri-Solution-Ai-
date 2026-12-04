export type Msg = { role: "user" | "assistant"; content: string };
export const aiProvider = () => (process.env.GEMINI_API_KEY ? "gemini" : process.env.ANTHROPIC_API_KEY ? "claude" : null);

// One call for both providers. Gemini is used when GEMINI_API_KEY is set, otherwise Claude.
export async function ask(o: { system: string; messages: Msg[]; image?: { mime: string; data: string }; json?: boolean; maxTokens: number }): Promise<string> {
  const last = o.messages.length - 1;
  if (process.env.GEMINI_API_KEY) {
    const model = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
    const contents = o.messages.map((m, i) => {
      const parts: unknown[] = [{ text: m.content }];
      if (o.image && i === last) parts.push({ inline_data: { mime_type: o.image.mime, data: o.image.data } });
      return { role: m.role === "assistant" ? "model" : "user", parts };
    });
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: o.system }] }, contents,
        generationConfig: { temperature: 0.3, maxOutputTokens: Math.max(1024, o.maxTokens * 2), ...(o.json ? { responseMimeType: "application/json" } : {}) },
      }),
    });
    if (!r.ok) throw new Error(`Gemini ${r.status}`);
    const j = await r.json();
    return (j.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("").trim();
  }
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("No AI key");
  const messages = o.messages.map((m, i) => ({
    role: m.role,
    content: o.image && i === last ? [{ type: "image", source: { type: "base64", media_type: o.image.mime, data: o.image.data } }, { type: "text", text: m.content }] : m.content,
  }));
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5-5", max_tokens: o.maxTokens, system: o.system, messages }),
  });
  if (!r.ok) throw new Error(`Claude ${r.status}`);
  const j = await r.json();
  return (j.content ?? []).map((c: { text?: string }) => c.text ?? "").join("").trim();
}
