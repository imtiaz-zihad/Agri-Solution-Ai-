import { diagnose } from "@/lib/diagnose";
export const maxDuration = 60;
export async function POST(req: Request) {
  let b: { image?: string; text?: string; crop?: string };
  try { b = await req.json(); } catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
  const text = (b.text ?? "").trim().slice(0, 500);
  const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(b.image ?? "");
  if (!m && !text) return Response.json({ error: "Add a photo or describe the problem." }, { status: 400 });
  if (m && m[2].length > 4_000_000) return Response.json({ error: "Image too large." }, { status: 413 });
  const o = await diagnose({ image: m ? { mime: m[1], data: m[2] } : undefined, text, crop: b.crop });
  return "error" in o ? Response.json({ error: o.error }, { status: o.status }) : Response.json(o);
}
