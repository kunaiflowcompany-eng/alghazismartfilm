import type { Metadata, Viewport } from "next";
import "./crm.css";

export const metadata: Metadata = {
  title: { absolute: "Al Ghazi CRM" },
  description: "Leads, chats, visits and quotes of Al Ghazi Smart Film.",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
  openGraph: null,
  twitter: null,
  manifest: "/crm.webmanifest",
};
export const viewport: Viewport = { themeColor: "#111315", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="crm">{children}</div>;
}
