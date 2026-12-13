import { cache } from "react";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
const get = cache(async (slug: string) => (await db.from("applications").select("*").eq("slug", slug).eq("is_published", true).maybeSingle()).data);
export async function generateMetadata({ params }) {
  const a = await get((await params).slug);
  return a ? { title: a.name, description: a.short_description, openGraph: { title: a.name, images: a.icon_url ? [a.icon_url] : [] } } : {};
}
export default async function AppPage({ params }) {
  const a = await get((await params).slug);
  if (!a) notFound();
  return (<article>
    <div className="head">{a.icon_url ? <img src={a.icon_url} alt="" /> : <i />}<div><h1>{a.name}</h1><p>{a.short_description}</p></div></div>
    <a className="btn" href={`/app/${a.slug}/download`} rel="nofollow">Download APK {a.file_size}</a>
    <p className="note">This file is hosted externally and has not been verified as malware-free.</p>
    <dl>{[["Developer", a.developer], ["Category", a.category], ["Version", a.version], ["Requires", a.android_requirement || "Not listed"], ["Downloads", a.downloads_count], ["Updated", new Date(a.updated_at).toLocaleDateString("en-IN")]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    {a.screenshots?.length > 0 && <div className="shots">{a.screenshots.map(s => <a key={s} href={s} target="_blank"><img src={s} alt={`${a.name} screenshot`} loading="lazy" /></a>)}</div>}
    <p className="desc">{a.full_description}</p>
  </article>);
}
