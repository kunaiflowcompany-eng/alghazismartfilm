"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/admin/actions";
import { Ic, type IconName } from "./icons";

export const menu: { href: string; name: string; icon: IconName; badge?: "chats" | "questions" }[] = [
  { href: "/admin", name: "Today", icon: "home" },
  { href: "/admin/leads", name: "Leads", icon: "users" },
  { href: "/admin/chats", name: "Chats", icon: "chat", badge: "chats" },
  { href: "/admin/calendar", name: "Calendar", icon: "cal" },
  { href: "/admin/quotes", name: "Quotes", icon: "doc" },
  { href: "/admin/questions", name: "AI questions", icon: "ask", badge: "questions" },
  { href: "/admin/bulk", name: "Bulk messages", icon: "send" },
  { href: "/admin/reports", name: "Reports", icon: "bars" },
  { href: "/admin/settings", name: "Settings", icon: "set" },
];
type Badges = { chats: number; questions: number };
const isOn = (path: string, href: string) => (href === "/admin" ? path === href : path.startsWith(href));

export function SideNav({ badges, name }: { badges: Badges; name: string }) {
  const path = usePathname();
  return (
    <nav className="c-nav" aria-label="Menu">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/crm/logo.webp" alt="Al Ghazi Smart Film" width={112} height={77} />
      {menu.map((m) => (
        <Link key={m.href} href={m.href} aria-current={isOn(path, m.href) ? "page" : undefined}>
          <Ic n={m.icon} />
          {m.name}
          {m.badge && badges[m.badge] > 0 && <span className="c-badge">{badges[m.badge]}</span>}
        </Link>
      ))}
      <div className="foot">
        <a href="/" target="_blank"><Ic n="globe" />Open website</a>
        <button type="button" onClick={() => signOut()}><Ic n="out" />Sign out</button>
        <p className="c-who">Signed in as {name}</p>
      </div>
    </nav>
  );
}

export function PhoneBars({ badges }: { badges: Badges }) {
  const path = usePathname();
  const first = menu.slice(0, 4);
  const inMore = !first.some((m) => isOn(path, m.href));
  return (
    <nav className="c-tabs" aria-label="Menu">
      {first.map((m) => (
        <Link key={m.href} href={m.href} aria-current={isOn(path, m.href) ? "page" : undefined}>
          <Ic n={m.icon} s={23} />
          {m.name}
          {m.badge && badges[m.badge] > 0 && <span className="c-badge">{badges[m.badge]}</span>}
        </Link>
      ))}
      <Link href="/admin/more" aria-current={inMore ? "page" : undefined}>
        <Ic n="more" s={23} />
        More
        {badges.questions > 0 && <span className="c-badge">{badges.questions}</span>}
      </Link>
    </nav>
  );
}
