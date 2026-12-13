"use client";
import { useEffect, useRef, useState } from "react";
// A glass lens that slides to whichever child has the "on" class, or was just tapped.
export default function Glide({ children, className = "" }) {
  const box = useRef<HTMLDivElement>(null);
  const [lens, setLens] = useState<any>({ opacity: 0 });
  const move = (el: HTMLElement | null) => {
    const next = el ? { opacity: 1, width: el.offsetWidth, height: el.offsetHeight, transform: `translate(${el.offsetLeft}px,${el.offsetTop}px)` } : { opacity: 0 };
    setLens((old: any) => old.opacity === next.opacity && old.width === next.width && old.transform === next.transform ? old : next);
  };
  const active = () => box.current?.querySelector<HTMLElement>(":scope > .on") ?? null;
  const key = useRef("");
  useEffect(() => { const el = active(); const k = (el?.textContent ?? "") + box.current?.offsetWidth + el?.offsetLeft; if (k !== key.current) { key.current = k; move(el); } });
  useEffect(() => { const fix = () => move(active()); document.fonts.ready.then(fix); addEventListener("resize", fix); return () => removeEventListener("resize", fix); }, []);
  return (<div ref={box} className={`glide ${className}`} onClickCapture={e => { const el = (e.target as HTMLElement).closest<HTMLElement>("a,button"); if (el?.parentElement === box.current) move(el); }}>
    <span className="lens" style={lens} aria-hidden />{children}
  </div>);
}
