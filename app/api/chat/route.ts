import { ask, aiProvider, Msg } from "@/lib/llm";
import { CHAT_SYSTEM } from "@/lib/agent";
export const maxDuration = 60;

const SYSTEM = CHAT_SYSTEM;

const hits = new Map<string, { n: number; t: number }>();
const limited = (ip: string) => {
  const now = Date.now(), h = hits.get(ip);
  if (!h || now - h.t > 60_000) { hits.set(ip, { n: 1, t: now }); return false; }
  return ++h.n > 15;
};

export async function POST(req: Request) {
  if (!aiProvider()) return Response.json({ error: "Server is missing GEMINI_API_KEY." }, { status: 500 });
  if (limited(req.headers.get("x-forwarded-for") ?? "local")) return Response.json({ error: "Too many messages. Please wait a minute." }, { status: 429 });
  let body: { messages?: Msg[]; farm?: unknown };
  try { body = await req.json(); } catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
  const msgs = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) })).slice(-12);
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return Response.json({ error: "Please type a question." }, { status: 400 });
  const farm = body.farm ? `\n\nFarm details (from the farmer's profile): ${JSON.stringify(body.farm).slice(0, 1500)}` : "";
  try {
    const reply = await ask({ system: SYSTEM + farm, messages: msgs, maxTokens: 700 });
    return Response.json({ reply: reply || "দুঃখিত, উত্তর তৈরি করা যায়নি। আবার চেষ্টা করুন।" });
  } catch {
    return Response.json({ error: "Could not reach the AI service. Check the API key and try again." }, { status: 502 });
  }
}
