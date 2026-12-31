"use client";

import { useLocale } from "@/components/i18n/LanguageProvider";
import { QuoteButton, VisitButton } from "@/components/lead/QuoteButton";
import { SpaceMedia } from "@/components/spaces/SpaceMedia";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { getApplications } from "@/content/localized";
import { groups, spaces, type Space } from "@/content/spaces";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";
import { whatsappLink, whatsappText } from "@/lib/whatsapp";

/**
 * Where every service is used, one part per service. Our own clips come first.
 * The four sectors of Smart Glass and Smart Film keep their old #addresses.
 */
export function ApplicationsContent() {
  const locale = useLocale();
  const d = getDictionary(locale);
  const t = d.spaces;
  const sectors = getApplications(locale);

  return (
    <>
      <nav aria-label={d.services.jump} className="sticky top-[60px] z-30 border-b border-line bg-warm-white/95 backdrop-blur-md lg:top-[84px]">
        <Container size="wide" className="max-lg:px-3!">
          <ul className="no-scrollbar flex gap-2 overflow-x-auto py-2.5">
            {groups.map((g) => (
              <li key={g.id} className="shrink-0">
                <a
                  href={`#${g.id}`}
                  className="flex h-11 items-center rounded-sm border border-line-strong bg-white px-4 text-[0.9rem] font-semibold whitespace-nowrap text-ink transition-colors duration-200 hover:border-charcoal hover:bg-charcoal hover:text-white"
                >
                  {t.groups[g.id].title}
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </nav>

      {groups.map((g, gi) => {
        const list = spaces.filter((s) => s.group === g.id);
        const name = t.groups[g.id].title;
        return (
          <section key={g.id} id={g.id} aria-labelledby={`${g.id}-title`} className={cn("scroll-mt-[125px] py-10 lg:scroll-mt-[150px] lg:py-20", gi % 2 ? "bg-white" : "bg-warm-white")}>
            <Container size="wide">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
                <div>
                  <h2 id={`${g.id}-title`} className="display-lg text-ink-strong">
                    {name}
                  </h2>
                  <p className="lead mt-3 text-ink-muted">{t.groups[g.id].line}</p>
                </div>
                <div className="grid shrink-0 grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
                  <QuoteButton product={g.product} plain withArrow={false} className="px-3! lg:px-6!">
                    {d.common.getQuote}
                  </QuoteButton>
                  <Button href={whatsappLink(whatsappText[locale].product(name))} external variant="whatsapp" plain className="px-3! lg:px-6!">
                    {d.contact.whatsapp}
                  </Button>
                  <VisitButton product={g.product} plain className="px-2! lg:px-6!" />
                  <Button href={g.href} variant="outline" plain className="px-3! lg:px-6!">
                    {d.common.explore}
                  </Button>
                </div>
              </div>

              <ul className="mt-6 grid grid-cols-2 gap-3 lg:mt-10 lg:grid-cols-6 lg:gap-5">
                {list.map((s, i) => {
                  const sector = sectors.find((x) => x.slug === s.id);
                  return (
                    <li key={s.id} id={sector ? s.id : undefined} className={cn("scroll-mt-[125px] lg:scroll-mt-[150px]", place(g.id, i))}>
                      <Card space={s} delay={(i * 1.9) % 7} tall={i < 3 && (g.id === "glass" || g.id === "car")} />
                      {sector && (
                        <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                          {sector.points.map((p) => (
                            <li key={p} className="flex gap-2.5 text-[0.92rem] leading-snug text-ink">
                              <Icon name="check" className="mt-0.5 h-4 w-4 text-orange" strokeWidth={2.4} />
                              {p}
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </Container>
          </section>
        );
      })}
    </>
  );
}

/** Columns out of six on computers, out of two on phones */
function place(group: Space["group"], i: number) {
  // Glass and cars: two own clips and one picture in a row, then pairs
  if (group === "glass") return i < 2 ? "lg:col-span-2" : i === 2 ? "col-span-2" : "col-span-2 lg:col-span-3";
  if (group === "car") return i < 2 ? "lg:col-span-2" : i === 2 ? "col-span-2" : "lg:col-span-3";
  if (group === "home") return i < 2 ? "col-span-2 lg:col-span-3" : "lg:col-span-3";
  return i === 0 ? "col-span-2" : "lg:col-span-2";
}

function Card({ space: s, delay, tall }: { space: Space; delay: number; tall: boolean }) {
  const t = getDictionary(useLocale()).spaces;
  const w = t.tiles[s.id];
  return (
    <figure className="relative overflow-hidden rounded-md">
      <SpaceMedia space={s} alt={w.alt} sizes="(max-width: 1023px) 96vw, 48vw" delay={delay} className={cn("w-full", tall ? (s.kind === "clip" ? "aspect-[4/5]" : "aspect-[4/3] lg:aspect-[4/5]") : "aspect-[4/3] lg:aspect-[16/10]")} />
      <span aria-hidden="true" className="scrim-bottom absolute inset-0" />
      {s.real && (
        <span className="absolute start-3 top-3 rounded-xs bg-orange px-2.5 py-1.5 text-[0.76rem] leading-none font-semibold text-white">{t.real}</span>
      )}
      <figcaption className="absolute inset-x-0 bottom-0 p-3.5 lg:p-6">
        <span className="display-sm block text-white">{w.name}</span>
        <span className="mt-1 block text-[0.86rem] leading-snug text-white/80 lg:text-[0.95rem]">{w.line}</span>
      </figcaption>
    </figure>
  );
}
