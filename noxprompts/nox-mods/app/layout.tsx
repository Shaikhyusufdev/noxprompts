import "./globals.css";
import Link from "next/link";
export const metadata = { title: { default: "NOX-MODS: Discover Android apps", template: "%s | NOX-MODS" }, description: "Discover and download open-source and developer-approved Android apps." };
export default function Layout({ children }) {
  return (<html lang="en"><body>
    <nav><Link href="/" className="logo">NOX-MODS</Link><Link href="/?sort=top">Rankings</Link><Link href="/?sort=new">Recently added</Link></nav>
    <main>{children}</main>
    <footer>© {new Date().getFullYear()} NOX-MODS</footer>
  </body></html>);
}
