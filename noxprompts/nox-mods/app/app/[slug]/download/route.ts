import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { data } = await db.from("applications").select("download_url").eq("slug", slug).eq("is_published", true).maybeSingle();
  if (!data) return new NextResponse("App not found", { status: 404 });
  const counted = req.cookies.has(`d_${slug}`);
  if (!counted) await db.rpc("record_download", { app_slug: slug });
  const res = NextResponse.redirect(data.download_url);
  if (!counted) res.cookies.set(`d_${slug}`, "1", { maxAge: 3600, httpOnly: true });
  return res;
}
