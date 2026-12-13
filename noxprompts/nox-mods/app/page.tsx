import Link from "next/link";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
const sorts = { new: ["created_at", "Recently added"], top: ["downloads_count", "Most downloaded"], updated: ["updated_at", "Recently updated"] };
export default async function Home({ searchParams }) {
  const { q = "", sort = "new", cat = "" } = await searchParams;
  const [col, title] = sorts[sort] ?? sorts.new;
  let query = db.from("applications").select("*").eq("is_published", true).order("is_featured", { ascending: false }).order(col, { ascending: false }).limit(48);
  if (sort !== "new") query = db.from("applications").select("*").eq("is_published", true).order(col, { ascending: false }).limit(48);
  const term = q.replace(/[^\p{L}\p{N} -]/gu, "");
  if (term) query = query.or(`name.ilike.%${term}%,developer.ilike.%${term}%,category.ilike.%${term}%`);
  if (cat) query = query.eq("category", cat);
  const { data, error } = await query;
  return (<>
    <header><h1>Discover apps. Experience more.</h1>
      <p>Open-source and developer-approved Android apps, with new releases and updates in one place.</p>
      <form><input name="q" defaultValue={q} placeholder="Search by app, developer or category" aria-label="Search apps" /><button>Search</button></form>
      <div className="chips">{["Social", "Entertainment", "Productivity", "Photography", "Tools", "VPN & Security", "Gaming"].map(c => <Link key={c} href={`/?cat=${encodeURIComponent(c)}`} className={c === cat ? "on" : ""}>{c}</Link>)}</div>
    </header>
    <h2>{title}</h2>
    {error && <p>Apps could not be loaded. Refresh in a moment.</p>}
    {!error && !data?.length && <p>No apps found. Try another search or category.</p>}
    <ol className="list">{data?.map(a => <li key={a.id}><Link href={`/app/${a.slug}`}>
      {a.icon_url ? <img src={a.icon_url} alt="" loading="lazy" /> : <i />}
      <span><b>{a.name}</b>{a.is_featured && <em>Featured</em>}<small>{a.short_description}</small><small>{a.category}, version {a.version}, {a.downloads_count} downloads</small></span>
    </Link></li>)}</ol>
  </>);
}
