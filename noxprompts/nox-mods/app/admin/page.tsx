"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
const fields = ["name", "slug", "developer", "category", "version", "file_size", "android_requirement", "icon_url", "download_url", "short_description", "full_description", "screenshots"];
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export default function Admin() {
  const [user, setUser] = useState<any>(null);
  const [apps, setApps] = useState<any[]>([]);
  const [edit, setEdit] = useState<any>({});
  const [msg, setMsg] = useState("");
  const load = async () => setApps((await db.from("applications").select("*").order("created_at", { ascending: false })).data ?? []);
  useEffect(() => { db.auth.getSession().then(({ data }) => setUser(data.session?.user)); const s = db.auth.onAuthStateChange((_, x) => setUser(x?.user)); return () => s.data.subscription.unsubscribe(); }, []);
  useEffect(() => { if (user) load(); }, [user]);
  async function login(e) {
    e.preventDefault(); const f = new FormData(e.target);
    const { error } = await db.auth.signInWithPassword({ email: String(f.get("email")), password: String(f.get("password")) });
    setMsg(error?.message ?? "");
  }
  async function save(e) {
    e.preventDefault(); const f: any = Object.fromEntries(new FormData(e.target));
    const row = { ...f, slug: slugify(f.slug || f.name), icon_url: f.icon_url || null, screenshots: f.screenshots.split(/\s+/).filter(x => x.startsWith("https://")), is_published: !!f.is_published, is_featured: !!f.is_featured, updated_at: new Date().toISOString() };
    const { error } = edit.id ? await db.from("applications").update(row).eq("id", edit.id).select().single() : await db.from("applications").insert(row).select().single();
    setMsg(error ? error.message : "App saved");
    if (!error) { setEdit({}); e.target.reset(); load(); }
  }
  async function remove(a) {
    if (!window.confirm(`Delete ${a.name}?`)) return;
    const { error } = await db.from("applications").delete().eq("id", a.id);
    setMsg(error?.message ?? "App deleted"); setEdit({}); load();
  }
  if (!user) return (<form className="panel" onSubmit={login}><h1>Admin login</h1><input name="email" type="email" placeholder="Email" required /><input name="password" type="password" placeholder="Password" required /><button>Log in</button><p>{msg}</p></form>);
  return (<>
    <h1>Admin</h1><p>{apps.length} apps, {apps.filter(a => a.is_published).length} published, {apps.reduce((n, a) => n + a.downloads_count, 0)} downloads. <button onClick={() => db.auth.signOut()}>Log out</button></p>
    <form className="panel" key={edit.id ?? "new"} onSubmit={save}>
      {fields.map(k => { const label = k.replace(/_/g, " ") + (k === "screenshots" ? " (https links, one per line)" : ""); const value = k === "screenshots" ? edit[k]?.join("\n") : edit[k];
        return <label key={k}>{label}{k === "full_description" || k === "screenshots" ? <textarea name={k} defaultValue={value ?? ""} rows={4} /> : <input name={k} defaultValue={value ?? ""} required={["name", "developer", "category", "version", "download_url", "short_description"].includes(k)} />}</label>; })}
      <label><input type="checkbox" name="is_published" defaultChecked={edit.is_published} /> Published</label>
      <label><input type="checkbox" name="is_featured" defaultChecked={edit.is_featured} /> Featured</label>
      <button>{edit.id ? "Save changes" : "Add app"}</button>{edit.id && <button type="button" onClick={() => setEdit({})}>Cancel</button>}<p role="status">{msg}</p>
    </form>
    <ul>{apps.map(a => <li key={a.id}>{a.name} ({a.is_published ? "published" : "draft"}) <button onClick={() => { setEdit(a); scrollTo(0, 0); }}>Edit</button> <button onClick={() => remove(a)}>Delete</button></li>)}</ul>
  </>);
}
