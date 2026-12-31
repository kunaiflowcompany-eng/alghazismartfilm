import Link from "next/link";
import { CrmProvider } from "@/components/crm/Context";
import { Ic } from "@/components/crm/icons";
import { ExampleOff } from "@/components/crm/SettingsParts";
import { PhoneBars, SideNav } from "@/components/crm/Shell";
import { Toaster } from "@/components/crm/ui";
import { connected } from "@/lib/crm/connections";
import { getBadges, getSettings, listTemplates } from "@/lib/crm/data";
import { isBoss, isExample, requireMember } from "@/lib/crm/db";

export default async function InsideLayout({ children }: { children: React.ReactNode }) {
  const me = await requireMember();
  const [badges, templates, settings, example] = await Promise.all([getBadges(), listTemplates(), getSettings(), isExample()]);
  return (
    <CrmProvider value={{ example, boss: isBoss(me), templates, vat: settings.quote.vat_percent, ai: connected.ai(), whatsapp: connected.whatsapp() }}>
      <div className="c-app">
        <SideNav badges={badges} name={me.name} />
        <div className="c-side">
          <div className="c-top">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <Link href="/admin" aria-label="Today"><img src="/crm/mark.webp" alt="Al Ghazi" width={74} height={30} /></Link>
            <Link href="/admin/leads" aria-label="Search leads"><Ic n="search" s={23} /></Link>
          </div>
          {example && <div className="c-ex" role="status">Example data. Names, numbers and prices are not real. <ExampleOff /></div>}
          <main className="c-main">{children}</main>
        </div>
      </div>
      <PhoneBars badges={badges} />
      <Toaster />
    </CrmProvider>
  );
}
