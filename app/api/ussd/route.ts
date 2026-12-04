import { ussd } from "@/lib/ussd";
export async function POST(req: Request) {
  return new Response(ussd(String((await req.formData()).get("text") ?? "")), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
