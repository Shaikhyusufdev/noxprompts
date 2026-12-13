import { AwsClient } from "aws4fetch";
import { createClient } from "@supabase/supabase-js";
const types = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
const fail = (error: string, status: number) => Response.json({ error }, { status });
export async function POST(req: Request) {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { global: { headers: { Authorization: req.headers.get("authorization") ?? "" } } });
  const { data: admin } = await sb.rpc("is_admin");
  if (!admin) return fail("Admin login required.", 401);
  const { S3_KEY, S3_SECRET } = process.env;
  if (!S3_KEY || !S3_SECRET) return fail("Add S3_KEY and S3_SECRET in Vercel, then redeploy.", 500);
  const file = (await req.formData()).get("file");
  if (!(file instanceof File) || !types[file.type]) return fail("Choose a PNG, JPG or WebP image.", 400);
  if (file.size > 3 * 1024 * 1024) return fail("Image must be smaller than 3 MB.", 400);
  const s3 = new AwsClient({ accessKeyId: S3_KEY, secretAccessKey: S3_SECRET, service: "s3", region: process.env.S3_REGION || "ap-south-noi-1" });
  const url = `https://s3-noi.aces3.ai/noxhub/NOXFLIXLOGO/${crypto.randomUUID()}.${types[file.type]}`;
  // Sign first, then send the bytes directly so Content-Length is set (AceCloud rejects chunked uploads).
  const body = Buffer.from(await file.arrayBuffer());
  const signed = await s3.sign(url, { method: "PUT", headers: { "Content-Type": file.type }, body });
  const r = await fetch(signed.url, { method: "PUT", headers: signed.headers, body, cache: "no-store" });
  if (!r.ok) return fail(`S3 error ${r.status}: ${(await r.text()).replace(/<[^>]+>/g, " ").slice(0, 160)}`, 502);
  return Response.json({ url });
}
