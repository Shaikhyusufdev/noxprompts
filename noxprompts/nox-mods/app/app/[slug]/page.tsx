import { cache } from "react";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { SITE, ld } from "@/lib/site";
export const dynamic = "force-dynamic";
const get = cache(async (slug: string) => (await db.from("applications").select("*").eq("slug", slug).eq("is_published", true).maybeSingle()).data);
export async function generateMetadata({ params }) {
  const a = await get((await params).slug);
  return a ? { title: `${a.name} APK download`, description: a.short_description, alternates: { canonical: `/app/${a.slug}` }, openGraph: { title: a.name, description: a.short_description, images: a.icon_url ? [a.icon_url] : [] } } : {};
}
export default async function AppPage({ params }) {
  const a = await get((await params).slug);
  if (!a) notFound();
  const get_ = <a className="btn get" href={`/app/${a.slug}/download`} rel="nofollow">Download APK</a>;
  return (<article className="detail">
    <script type="application/ld+json" dangerouslySetInnerHTML={ld({ "@type": "SoftwareApplication", name: a.name, description: a.short_description, operatingSystem: a.android_requirement || "Android", applicationCategory: a.category, softwareVersion: a.version, url: `${SITE}/app/${a.slug}`, image: a.icon_url ?? undefined, author: { "@type": "Organization", name: a.developer } })} />
    <section className="glass hero-app">{a.icon_url ? <img src={a.icon_url} alt={`${a.name} logo`} /> : <i>{a.name[0]}</i>}<div><h1>{a.name}</h1><p>{a.short_description}</p></div></section>
    <aside className="glass side">{get_}<small>Version {a.version}{a.file_size && `, ${a.file_size}`}</small>
      <dl>{[["Developer", a.developer], ["Category", a.category], ["Requires", a.android_requirement || "Not listed"], ["Downloads", a.downloads_count], ["Updated", new Date(a.updated_at).toLocaleDateString("en-IN")]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <small>Hosted externally. Not verified as malware-free.</small></aside>
    <div className="body">
      {a.screenshots?.length > 0 && <section className="glass box"><h2>Screenshots</h2><div className="shots">{a.screenshots.map(s => <a key={s} href={s} target="_blank"><img src={s} alt={`${a.name} screenshot`} loading="lazy" /></a>)}</div></section>}
      {a.full_description && <section className="glass box"><h2>About {a.name}</h2><p className="desc">{a.full_description}</p></section>}
    </div>
    <div className="dockbar">{get_}</div>
  </article>);
}
