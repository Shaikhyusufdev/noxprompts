"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import Glide from "./Glide";
export default function Chrome() {
  const path = usePathname(), sort = useSearchParams().get("sort") ?? "";
  useEffect(() => {
    const shine = (e: PointerEvent) => { const g = (e.target as HTMLElement).closest?.<HTMLElement>(".glass"); if (!g) return; const r = g.getBoundingClientRect(); g.style.setProperty("--x", `${e.clientX - r.left}px`); g.style.setProperty("--y", `${e.clientY - r.top}px`); };
    addEventListener("pointermove", shine); return () => removeEventListener("pointermove", shine);
  }, []);
  const items = [["/", "Home", path === "/" && !sort], ["/?sort=top", "Rankings", sort === "top"], ["/?sort=new", "New", sort === "new"], ["/?sort=updated", "Updates", sort === "updated"]] as const;
  return (<>
    <div className="veil" key={path + sort} aria-hidden />
    <nav className="glass"><Link href="/" className="logo">NOX-MODS</Link>
      <Glide>{items.map(([href, label, on]) => <Link key={label} href={href} className={on ? "on" : ""}>{label}</Link>)}</Glide>
    </nav>
  </>);
}
