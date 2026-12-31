"use client";

import Image from "next/image";
import { useState } from "react";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getProjects } from "@/content/localized";
import { instagramHref } from "@/content/site";
import { getDictionary } from "@/i18n";

/* Called while the tap is still being handled: iPhones only allow sound then */
function startPlaying(video: HTMLVideoElement | null) {
  video?.play().catch(() => {});
}

/**
 * Our own project reels, the same on Home and About Us. A reel is only loaded
 * once it is pressed; pressing another one stops the first.
 */
export function ProjectsSection({ variant = "home" }: { variant?: "home" | "about" }) {
  const locale = useLocale();
  const d = getDictionary(locale);
  const t = d.projects;
  const projects = getProjects(locale);
  const [playing, setPlaying] = useState<string | null>(null);

  return (
    <section className="section-y bg-near-black">
      <Container size="wide">
        <div className="grid gap-9 lg:grid-cols-[1fr_2.1fr] lg:items-center lg:gap-14">
          <div className="reveal flex flex-col items-start gap-6">
            <SectionHeading
              eyebrow={variant === "about" ? t.eyebrowAbout : t.eyebrowHome}
              tone="light"
              accent={t.headingAccent}
            >
              {t.headingBefore}
            </SectionHeading>
            <p className="max-w-[38ch] text-warm-white/70">{t.intro}</p>
            <Button href={instagramHref} external size="lg">
              {d.common.discoverProjects}
            </Button>
          </div>

          <ul className="swipe-row swipe-row-narrow grid gap-4 md:grid-cols-3 lg:gap-5">
            {projects.map((p) => (
              <li key={p.id}>
                <div className="relative aspect-[9/16] overflow-hidden rounded-md bg-charcoal">
                  {playing === p.id ? (
                    <video
                      src={p.video}
                      poster={p.cover}
                      controls
                      ref={startPlaying}
                      playsInline
                      aria-label={p.title}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPlaying(p.id)}
                      aria-label={`${d.common.playVideo}: ${p.title}`}
                      className="group absolute inset-0 text-start"
                    >
                      <Image
                        src={p.cover}
                        alt={p.alt}
                        fill
                        sizes="(max-width: 767px) 66vw, (max-width: 1023px) 31vw, 22vw"
                        className="object-cover transition-transform duration-[900ms] ease-[var(--ease-brand)] group-hover:scale-[1.03]"
                      />
                      <span aria-hidden="true" className="scrim-bottom absolute inset-0 opacity-90" />
                      <span
                        aria-hidden="true"
                        className="absolute top-1/2 left-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-orange text-white transition-transform duration-300 group-hover:scale-110"
                      >
                        <svg viewBox="0 0 24 24" className="ms-1 h-7 w-7 rtl:ms-0">
                          <path d="M7 4.5v15l12.5-7.5L7 4.5Z" fill="currentColor" />
                        </svg>
                      </span>
                      <span className="absolute inset-x-0 bottom-0 p-4">
                        <span className="display-sm block text-white">{p.title}</span>
                        <span className="mt-1 block text-[0.84rem] leading-snug text-white/80">{p.scope}</span>
                      </span>
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
