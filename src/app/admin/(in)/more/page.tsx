import Link from "next/link";
import { signOut } from "@/app/admin/actions";
import { Ic, type IconName } from "@/components/crm/icons";
import { getBadges } from "@/lib/crm/data";
import { requireMember } from "@/lib/crm/db";

const items: [string, string, IconName, string][] = [
  ["/admin/quotes", "Quotes", "doc", "Every quote and its PDF"],
  ["/admin/questions", "AI questions", "ask", "Answer what the AI did not know"],
  ["/admin/bulk", "Bulk messages", "send", "Write to many old leads"],
  ["/admin/reports", "Reports", "bars", "What the ads bring"],
  ["/admin/settings", "Settings", "set", "Connections, quotes, people"],
];

export default async function MorePage() {
  const [me, badges] = [await requireMember(), await getBadges()];
  return (
    <>
      <div className="head"><div><h1>More</h1><p>Signed in as {me.name}</p></div></div>
      <div className="more">
        {items.map(([href, name, icon, text]) => (
          <Link key={href} href={href}><Ic n={icon} s={23} /><span><b>{name}</b><span className="mut">{text}</span></span>{href.endsWith("questions") && badges.questions > 0 && <span className="c-badge">{badges.questions}</span>}</Link>
        ))}
        <a href="/" target="_blank"><Ic n="globe" s={23} /><span><b>Open website</b><span className="mut">alghazismartfilm.com</span></span></a>
        <form action={signOut}><button className="b line big" style={{ width: "100%", marginTop: 18 }}><Ic n="out" />Sign out</button></form>
      </div>
    </>
  );
}
