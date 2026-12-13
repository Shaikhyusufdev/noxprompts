import "./globals.css";
import { Suspense } from "react";
import localFont from "next/font/local";
import Chrome from "@/components/Chrome";
const josefin = localFont({ src: [
  { path: "./fonts/JosefinSans-Light.ttf", weight: "300" }, { path: "./fonts/JosefinSans-Regular.ttf", weight: "400" },
  { path: "./fonts/JosefinSans-SemiBold.ttf", weight: "600" }, { path: "./fonts/JosefinSans-Bold.ttf", weight: "700" }], variable: "--font" });
export const metadata = { title: { default: "NOX-MODS: Discover Android apps", template: "%s | NOX-MODS" }, description: "Discover and download open-source and developer-approved Android apps." };
export const viewport = { width: "device-width", initialScale: 1 };
export default function Layout({ children }) {
  return (<html lang="en" className={josefin.variable}><body>
    <div className="bg" aria-hidden><b /><b /><b /><b /></div>
    <Suspense><Chrome /></Suspense>
    <main>{children}</main>
    <footer>© {new Date().getFullYear()} NOX-MODS</footer>
  </body></html>);
}
