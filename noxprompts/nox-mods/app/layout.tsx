import "./globals.css";
import Link from "next/link";
export const metadata = { title: { default: "NOX-MODS: Discover Android apps", template: "%s | NOX-MODS" }, description: "Discover and download open-source and developer-approved Android apps." };
export const viewport = { width: "device-width", initialScale: 1 };
export default function Layout({ children }) {
  return (<html lang="en"><body>
    <div className="bg" aria-hidden><b /><b /><b /></div>
    <nav className="glass"><Link href="/" className="logo">NOX-MODS</Link><Link href="/?sort=top">Rankings</Link><Link href="/?sort=new">New</Link><Link href="/?sort=updated">Updates</Link></nav>
    <main>{children}</main>
    <footer>© {new Date().getFullYear()} NOX-MODS</footer>
  </body></html>);
}
