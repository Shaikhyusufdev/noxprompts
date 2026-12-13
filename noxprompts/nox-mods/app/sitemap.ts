import { db } from "@/lib/db";
import { SITE } from "@/lib/site";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const { data } = await db.from("applications").select("slug,updated_at").eq("is_published", true);
  return [{ url: SITE }, { url: `${SITE}/?sort=top` }, ...(data ?? []).map(a => ({ url: `${SITE}/app/${a.slug}`, lastModified: a.updated_at }))];
}
