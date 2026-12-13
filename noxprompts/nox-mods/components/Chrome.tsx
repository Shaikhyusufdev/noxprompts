"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import Glide from "./Glide";
import { LOGO } from "@/lib/site";
export default function Chrome() {
  const path = usePathname(), sort = useSearchParams().get("sort") ?? "";
  useEffect(() => {
    const shine = (e: PointerEvent) => { const g = (e.target as HTMLElement).closest?.<HTMLElement>(".glass"); if (!g) return; const r = g.getBoundingClientRect(); g.style.setProperty("--x", `${e.clientX - r.left}px`); g.style.setProperty("--y", `${e.clientY - r.top}px`); };
    const ripple = (e: PointerEvent) => { const b = (e.target as HTMLElement).closest?.("button,.btn,.card,.glide>a"); if (!b) return; const s = document.createElement("span"); s.className = "ripple"; s.style.left = `${e.clientX}px`; s.style.top = `${e.clientY}px`; document.body.append(s); setTimeout(() => s.remove(), 600); };
    addEventListener("pointermove", shine); addEventListener("pointerdown", ripple);
    return () => { removeEventListener("pointermove", shine); removeEventListener("pointerdown", ripple); };
  }, []);
  const items = [["/", "Home", path === "/" && !sort], ["/?sort=top", "Rankings", sort === "top"], ["/?sort=new", "New", sort === "new"], ["/?sort=updated", "Updates", sort === "updated"]] as const;
  return (<>
    <div className="veil" key={path + sort} aria-hidden />
    <nav className="glass"><Link href="/" className="logo"><img src={LOGO} alt="" />NOX-MODS</Link>
      <Glide>{items.map(([href, label, on]) => <Link key={label} href={href} className={on ? "on" : ""}>{label}</Link>)}</Glide>
    </nav>
  </>);
}
