"use client";

import Image from "next/image";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getDictionary } from "@/i18n";

/** Icons stay in code — only the wording is translated. */
const icons = [
  // Message bubble — you get in touch
  <>
    <path d="M4 5h16v11H8l-4 3.5V5Z" />
    <path d="M8.5 9.2h7M8.5 12.4h4.5" />
  </>,
  // Clipboard with a check — we specify and quote
  <>
    <path d="M9 4.5h6v2.4H9z" />
    <path d="M15 5.7h3.2V20H5.8V5.7H9" />
    <path d="m9.2 13.2 2 2 3.6-3.9" />
  </>,
  // Squeegee/blade on glass — our team installs
  <>
    <path d="M3.5 20.5h17" />
    <path d="M6.2 17.4 15.6 8l2.6 2.6-9.4 9.4H6.2v-2.6Z" />
    <path d="m15.6 8 1.8-1.8a1.7 1.7 0 0 1 2.4 0l.2.2a1.7 1.7 0 0 1 0 2.4L18.2 10.6" />
  </>,
];

export function ProcessSection() {
  const locale = useLocale();
  const t = getDictionary(locale).process;

  return (
    <section className="section-y-sm bg-white">
      <Container size="wide">
        <div className="grid gap-9 lg:grid-cols-[0.8fr_1fr] lg:items-center lg:gap-20">
          <div className="reveal reveal-media relative aspect-[4/3] overflow-hidden rounded-md lg:aspect-[4/5]">
            <Image
              src="/media/team/pressing-film.webp"
              alt={t.imageAlt}
              fill
              sizes="(max-width: 1023px) 100vw, 42vw"
              className="object-cover object-[50%_58%]"
            />
          </div>
          <div>
        <div className="reveal">
          <SectionHeading eyebrow={t.eyebrow} accent={t.headingAccent}>
            {t.headingBefore}
          </SectionHeading>
        </div>

        <ol className="mt-7 grid lg:mt-10">
          {t.steps.map((step, i) => (
            <li
              key={step.title}
              className="reveal flex flex-col gap-3 border-t border-line py-6 lg:py-7"
              data-reveal-delay={i * 100}
            >
              <div className="flex items-center gap-4">
                <span className="display-md leading-none text-orange tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="h-8 w-8 shrink-0 text-orange"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {icons[i]}
                </svg>
                <h3 className="display-sm text-ink-strong">{step.title}</h3>
              </div>
              <p className="max-w-[56ch] text-[0.95rem] leading-relaxed text-ink-muted">{step.body}</p>
            </li>
          ))}
        </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}
