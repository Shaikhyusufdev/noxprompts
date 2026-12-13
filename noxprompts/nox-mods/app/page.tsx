import Link from "next/link";
import { db } from "@/lib/db";
import Glide from "@/components/Glide";
export const dynamic = "force-dynamic";
const sorts = { new: ["created_at", "Recently added"], top: ["downloads_count", "Most downloaded"], updated: ["updated_at", "Recently updated"] };
const faq = [["What is NOX-MODS?", "An Android app store by NOXHUB for open-source mods and developer-approved apps."], ["How do I get mods here?", "Open an app page, tap Download APK, then open the file and allow installs from your browser when Android asks."], ["Are the files verified?", "Files are hosted externally and are not verified as malware-free. Check the developer before installing."]];
export default async function Home({ searchParams }) {
  const { q = "", sort = "", cat = "" } = await searchParams;
  const [col, title] = sorts[sort] ?? sorts.new;
  let query = db.from("applications").select("*").eq("is_published", true);
  if (!sort) query = query.order("is_featured", { ascending: false });
  query = query.order(col, { ascending: false }).limit(48);
  const term = q.replace(/[^\p{L}\p{N} -]/gu, "");
  if (term) query = query.or(`name.ilike.%${term}%,developer.ilike.%${term}%,category.ilike.%${term}%`);
  if (cat) query = query.eq("category", cat);
  const [{ data, error }, { data: cats }] = await Promise.all([query, db.from("categories").select("name").order("created_at")]);
  return (<>
    <header><div className="hero"><h1><span>Discover apps.</span><span>Experience more.</span></h1>
      <p>Open-source and developer-approved Android apps, with new releases and updates in one place.</p>
      <form className="glass search"><input name="q" defaultValue={q} placeholder="Search apps or developers" aria-label="Search apps" /><button>Search</button></form>
      </div>
      <Glide className="dock glass">
        <Link href="/" scroll={false} className={!cat ? "on" : ""}>All apps</Link>
        {cats?.map(c => <Link key={c.name} scroll={false} href={`/?cat=${encodeURIComponent(c.name)}`} className={c.name === cat ? "on" : ""}>{c.name}</Link>)}
      </Glide>
    </header>
    <h2>{cat || title}</h2>
    {error && <p className="glass empty">Apps could not be loaded. Refresh in a moment.</p>}
    {!error && !data?.length && <p className="glass empty">No apps here yet. Try another category or search.</p>}
    <ul className={sort === "top" ? "list ranked" : "list"} key={`${cat}${sort}${q}`}>{data?.map((a, i) => <li key={a.id} style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}><Link className="glass card" href={`/app/${a.slug}`}>
      {a.icon_url ? <img src={a.icon_url} alt="" loading="lazy" /> : <i>{a.name[0]}</i>}
      <span><b>{a.name}</b><small>{a.short_description}</small><small>{a.category}, v{a.version}, {a.downloads_count} downloads</small>{a.is_featured && <em>Featured</em>}</span>
    </Link></li>)}</ul>
    {!sort && !cat && !q && <section className="glass box faq"><h2>Get mods here</h2>{faq.map(([a, b]) => <details key={a}><summary>{a}</summary><p>{b}</p></details>)}
      <a className="btn" href="/?sort=top">See top apps</a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([a, b]) => ({ "@type": "Question", name: a, acceptedAnswer: { "@type": "Answer", text: b } })) }) }} /></section>}
  </>);
}
