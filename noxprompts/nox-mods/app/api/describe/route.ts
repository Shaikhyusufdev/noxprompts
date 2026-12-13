import { createClient } from "@supabase/supabase-js";
import { DEFAULT_RULES } from "@/lib/rules";
export const maxDuration = 60;
export async function POST(req: Request) {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { global: { headers: { Authorization: req.headers.get("authorization") ?? "" } } });
  const { data: admin } = await sb.rpc("is_admin");
  if (!admin) return Response.json({ error: "Admin login required." }, { status: 401 });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return Response.json({ error: "Add GEMINI_API_KEY in Vercel, then redeploy." }, { status: 500 });
  const { name, short } = await req.json();
  const { data: saved } = await sb.from("site_settings").select("setting_value").eq("setting_key", "ai_rules").maybeSingle();
  const prompt = `Write an app store description in plain text, without markdown symbols.\nStyle rules from the admin:\n${saved?.setting_value || DEFAULT_RULES}\nFixed rules that override the style rules: use only facts given below or well established about this app; never invent version changes, safety claims or features. If it is a cracked, modded-to-unlock or pirated copy of a paid app, reply only REFUSE.\nApp: ${String(name).slice(0, 100)}\nShort description: ${String(short).slice(0, 300)}`;
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || "gemini-3.6-flash"}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { thinkingConfig: { thinkingLevel: "low" } } }) });
  const j = await r.json();
  const text = j.candidates?.[0]?.content?.parts?.filter(p => !p.thought).map(p => p.text ?? "").join("").trim();
  if (!r.ok || !text) return Response.json({ error: j.error?.message ?? "Gemini sent no text. Try again." }, { status: 502 });
  if (text === "REFUSE") return Response.json({ error: "Cracked copies of paid apps are not supported." }, { status: 400 });
  return Response.json({ text });
}
