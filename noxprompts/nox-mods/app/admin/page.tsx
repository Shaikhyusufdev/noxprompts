"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import { DEFAULT_RULES } from "@/lib/rules";
import Glide from "@/components/Glide";
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const androids = ["Android 5.0+", "Android 6.0+", "Android 7.0+", "Android 8.0+", "Android 9+", "Android 10+", "Android 11+", "Android 12+", "Android 13+", "Android 14+"];
const blank = { name: "", slug: "", developer: "", category: "", version: "1.0", file_size: "", android_requirement: "Android 8.0+", icon_url: "", download_url: "", short_description: "", full_description: "", screenshots: "", is_published: true, is_featured: false };

export default function Admin() {
  const [user, setUser] = useState<any>(null);
  const [apps, setApps] = useState<any[]>([]);
  const [cats, setCats] = useState<string[]>([]);
  const [tab, setTab] = useState("Apps");
  const [f, setF] = useState<any>(blank);
  const [msg, setMsg] = useState("");
  const [newCat, setNewCat] = useState("");
  const [find, setFind] = useState("");
  const set = (k: string, v: any) => setF((p: any) => ({ ...p, [k]: v }));
  async function load() {
    const [a, c] = await Promise.all([db.from("applications").select("*").order("created_at", { ascending: false }), db.from("categories").select("name").order("created_at")]);
    setApps(a.data ?? []); setCats(c.data?.map(x => x.name) ?? []);
    if (c.error) setMsg("Run supabase/categories.sql in Supabase to enable categories.");
  }
  useEffect(() => { db.auth.getSession().then(({ data }) => setUser(data.session?.user)); const s = db.auth.onAuthStateChange((_, x) => setUser(x?.user)); return () => s.data.subscription.unsubscribe(); }, []);
  useEffect(() => { if (user) load(); }, [user?.id]);
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(""), 5000); return () => clearTimeout(t); }, [msg]);

  async function login(e) {
    e.preventDefault(); const d = new FormData(e.target);
    const { error } = await db.auth.signInWithPassword({ email: String(d.get("email")), password: String(d.get("password")) });
    setMsg(error?.message ?? "");
  }
  async function addCat() {
    const name = newCat.trim(); if (!name) return;
    const { error } = await db.from("categories").insert({ name });
    if (error) return setMsg(error.code === "23505" ? "That category already exists." : error.message);
    setNewCat(""); set("category", name); setMsg("Category added"); load();
  }
  async function removeCat(name: string) {
    if (apps.some(a => a.category === name)) return setMsg("Move its apps to another category first.");
    if (!window.confirm(`Delete category ${name}?`)) return;
    const { error } = await db.from("categories").delete().eq("name", name);
    setMsg(error?.message ?? "Category deleted"); load();
  }
  async function save(e) {
    e.preventDefault();
    if (!f.category) return setMsg("Select a category.");
    const { id, created_at, downloads_count, ...rest } = f;
    const row = { ...rest, slug: slugify(f.slug || f.name), icon_url: f.icon_url || null, screenshots: f.screenshots.split(/\s+/).filter(x => x.startsWith("https://")), updated_at: new Date().toISOString() };
    const t = db.from("applications");
    const { error } = await (id ? t.update(row).eq("id", id) : t.insert(row)).select().single();
    if (error) return setMsg(error.message);
    setMsg("App saved"); setF(blank); setTab("Apps"); load();
  }
  async function change(a, patch) { const { error } = await db.from("applications").update(patch).eq("id", a.id).select().single(); setMsg(error?.message ?? "Updated"); load(); }
  async function remove(a) {
    if (!window.confirm(`Delete ${a.name}?`)) return;
    const { error } = await db.from("applications").delete().eq("id", a.id);
    setMsg(error?.message ?? "App deleted"); load();
  }
  const input = (k: string, label: string, props: any = {}) => <label>{label}<input value={f[k] ?? ""} onChange={e => set(k, e.target.value)} {...props} /></label>;
  const [busy, setBusy] = useState("");
  async function upload(files: FileList | File[], k: "icon_url" | "screenshots") {
    setBusy(k);
    const { data } = await db.auth.getSession();
    for (const file of Array.from(files)) {
      const body = new FormData(); body.append("file", file);
      const r = await fetch("/api/upload", { method: "POST", headers: { Authorization: `Bearer ${data.session?.access_token}` }, body });
      const j = await r.json().catch(() => ({ error: "Upload failed. Use an image under 3 MB." }));
      if (!j.url) { setMsg(j.error); break; }
      const url = j.url;
      setF(p => ({ ...p, [k]: k === "icon_url" ? url : `${p.screenshots}\n${url}`.trim() }));
    }
    setBusy("");
  }
  const drop = (k: "icon_url" | "screenshots", label: string) => <label className="drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); upload(e.dataTransfer.files, k); }}>
    {busy === k ? "Uploading…" : label}<input type="file" hidden accept="image/png,image/jpeg,image/webp" multiple={k === "screenshots"} onChange={e => { upload(e.target.files, k); e.target.value = ""; }} />
    <span className="prev">{(f[k] ?? "").split(/\s+/).filter(Boolean).map(u => <span key={u}><img src={u} alt="" /><button type="button" aria-label="Remove image" onClick={e => { e.preventDefault(); set(k, f[k].split(/\s+/).filter(x => x !== u).join("\n")); }}>✕</button></span>)}</span></label>;
  async function describe() {
    if (!f.name || !f.short_description) return setMsg("Write the app name and short description first.");
    setBusy("ai");
    const { data } = await db.auth.getSession();
    const r = await fetch("/api/describe", { method: "POST", headers: { Authorization: `Bearer ${data.session?.access_token}` }, body: JSON.stringify({ name: f.name, short: f.short_description }) });
    const j = await r.json().catch(() => ({ error: "Could not generate. Try again." }));
    if (j.text) set("full_description", j.text); else setMsg(j.error);
    setBusy("");
  }
  const [rules, setRules] = useState(DEFAULT_RULES);
  useEffect(() => { if (user) db.from("site_settings").select("setting_value").eq("setting_key", "ai_rules").maybeSingle().then(({ data }) => data && setRules(data.setting_value)); }, [user?.id]);
  async function saveRules() {
    const { error } = await db.from("site_settings").upsert({ setting_key: "ai_rules", setting_value: rules });
    setMsg(error?.message ?? "AI rules saved");
  }
  const open = (a?) => { setF(a ? { ...blank, ...Object.fromEntries(Object.entries(a).map(([k, v]) => [k, v ?? ""])), screenshots: a.screenshots?.join("\n") ?? "" } : blank); setTab("Editor"); };

  if (!user) return (<form className="glass panel login" onSubmit={login}><h2>Admin login</h2><input name="email" type="email" placeholder="Email" required /><input name="password" type="password" placeholder="Password" required /><button>Log in</button><p>{msg}</p></form>);
  return (<div className="admin">
    <div className="bar"><h2>Admin</h2><button className="ghost" onClick={() => db.auth.signOut()}>Log out</button></div>
    <div className="stats">{[["Apps", apps.length], ["Published", apps.filter(a => a.is_published).length], ["Drafts", apps.filter(a => !a.is_published).length], ["Downloads", apps.reduce((n, a) => n + a.downloads_count, 0)]].map(([k, v]) => <div className="glass" key={k}><b>{v}</b>{k}</div>)}</div>
    <Glide className="dock">{["Apps", "Editor", "Categories", "AI rules"].map(t => <button key={t} className={tab === t ? "on" : ""} onClick={() => t === "Editor" ? open() : setTab(t)}>{t === "Editor" ? (f.id ? "Edit app" : "Add app") : t}</button>)}</Glide>
    {msg && <p className="glass toast" role="status">{msg}</p>}

    {tab === "Apps" && <div className="enter"><input placeholder="Search your apps" value={find} onChange={e => setFind(e.target.value)} />
      {!apps.length && <p className="glass empty">No apps yet. Open “Add app” to publish your first one.</p>}
      {apps.filter(a => a.name.toLowerCase().includes(find.toLowerCase())).map(a => <div className="glass row" key={a.id}>
        <span><b>{a.name}</b><small>{a.category}, {a.downloads_count} downloads</small></span>
        <button className={a.is_published ? "" : "ghost"} onClick={() => change(a, { is_published: !a.is_published })}>{a.is_published ? "Published" : "Draft"}</button>
        <button className="ghost" onClick={() => change(a, { is_featured: !a.is_featured })}>{a.is_featured ? "★ Featured" : "☆ Feature"}</button>
        <button className="ghost" onClick={() => open(a)}>Edit</button><button className="ghost danger" onClick={() => remove(a)}>Delete</button>
      </div>)}</div>}

    {tab === "Editor" && <form className="glass panel enter" onSubmit={save}>
      {input("name", "App name", { required: true, onChange: e => setF(p => ({ ...p, name: e.target.value, slug: p.id ? p.slug : slugify(e.target.value) })) })}
      {input("slug", "Page address (/app/…)")}
      <fieldset><legend>Category</legend><Glide className="dock">{cats.map(c => <button type="button" key={c} className={f.category === c ? "on" : ""} aria-pressed={f.category === c} onClick={() => set("category", c)}>{c}</button>)}</Glide>
        <div className="search"><input placeholder="New category name" value={newCat} onChange={e => setNewCat(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addCat(); } }} /><button type="button" onClick={addCat}>Add category</button></div></fieldset>
      {input("developer", "Developer", { required: true, list: "devs" })}<datalist id="devs">{[...new Set(apps.map(a => a.developer))].map(d => <option key={d} value={d} />)}</datalist>
      <div className="two">{input("version", "Version", { required: true })}{input("file_size", "File size", { placeholder: "24 MB" })}</div>
      <label>Android requirement<select value={f.android_requirement} onChange={e => set("android_requirement", e.target.value)}>{[...new Set([f.android_requirement, ...androids])].map(v => <option key={v}>{v}</option>)}</select></label>
      {drop("icon_url", "Drop the app logo here, or tap to choose")}
      {input("download_url", "APK download link (https)", { type: "url", required: true })}
      {input("short_description", "Short description", { required: true, maxLength: 160 })}
      <button type="button" onClick={describe} disabled={busy === "ai"}>{busy === "ai" ? "Writing…" : "Write full description with AI"}</button>
      <label>Full description, features and what’s new<textarea rows={6} value={f.full_description} onChange={e => set("full_description", e.target.value)} /></label>
      {drop("screenshots", "Drop screenshots here, or tap to choose")}
      {[["is_published", "Published"], ["is_featured", "Featured"]].map(([k, l]) => <label className="switch" key={k}>{l}<input type="checkbox" role="switch" checked={!!f[k]} onChange={e => set(k, e.target.checked)} /></label>)}
      <button disabled={!!busy}>{f.id ? "Save changes" : "Add app"}</button>
    </form>}

    {tab === "AI rules" && <div className="glass panel enter">
      <label>How should AI write descriptions?<textarea rows={10} value={rules} onChange={e => setRules(e.target.value)} /></label>
      <small>Cracked or pirated apps are always refused.</small>
      <button onClick={saveRules}>Save rules</button>
    </div>}

    {tab === "Categories" && <div className="glass panel enter">
      <div className="search"><input placeholder="New category name" value={newCat} onChange={e => setNewCat(e.target.value)} /><button onClick={addCat}>Add category</button></div>
      {cats.map(c => <div className="bar" key={c}><span>{c} ({apps.filter(a => a.category === c).length})</span><button className="ghost danger" onClick={() => removeCat(c)}>Delete</button></div>)}
    </div>}
  </div>);
}
