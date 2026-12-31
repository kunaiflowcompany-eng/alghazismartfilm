"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { PhoneApp } from "@/components/automation/PhoneApp";
import { devices, type Device, type House } from "@/components/automation/useHouse";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";

/*
 * Places in the house picture, measured on the 1500 x 750 design: the device
 * itself (dot) and the top left corner of its label.
 */
const places: Record<Device, { dot: [number, number]; label: [number, number] }> = {
  climate: { dot: [611, 406], label: [505, 268] },
  panel: { dot: [831, 374], label: [752, 262] },
  lock: { dot: [412, 580], label: [342, 462] },
  curtains: { dot: [700, 583], label: [596, 440] },
  lights: { dot: [1054, 584], label: [912, 452] },
};
const x = (n: number) => `${(n / 1500) * 100}%`;
const y = (n: number) => `${(n / 750) * 100}%`;

/**
 * Frames of a movement in one picture. Two neighbouring frames lie on top of
 * each other and blend, so nine frames look like a smooth movement.
 */
function Frames({ src, cols, rows, open, ms, box }: { src: string; cols: number; rows: number; open: boolean; ms: number; box: React.CSSProperties }) {
  const under = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const at = useRef(0);

  useEffect(() => {
    const last = cols * rows - 1;
    const from = at.current;
    const to = open ? last : 0;
    if (from === to) return;
    const place = (el: HTMLDivElement | null, frame: number, alpha: number) => {
      if (!el) return;
      const c = frame % cols;
      const r = Math.floor(frame / cols);
      el.style.backgroundPosition = `${cols > 1 ? (c / (cols - 1)) * 100 : 0}% ${rows > 1 ? (r / (rows - 1)) * 100 : 0}%`;
      el.style.opacity = String(alpha);
    };
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const time = calm ? 0 : (ms * Math.abs(to - from)) / last;
    let raf = 0;
    let t0 = 0;
    const draw = (now: number) => {
      t0 ||= now;
      const k = time ? Math.min(1, (now - t0) / time) : 1;
      const eased = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
      const p = from + (to - from) * eased;
      at.current = p;
      const f = Math.floor(p);
      // Frame 0 is the house picture itself
      place(under.current, f, p === 0 ? 0 : 1);
      place(over.current, Math.min(last, f + 1), p - f);
      if (k < 1) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [open, cols, rows, ms]);

  const layer: React.CSSProperties = {
    backgroundImage: `url(${src})`,
    backgroundSize: `${cols * 100}% ${rows * 100}%`,
    // The outermost pixels would show a trace of the frame beside this one
    clipPath: "inset(1px)",
    opacity: 0,
  };
  return (
    <div aria-hidden="true" className="absolute" style={box}>
      <div ref={under} className="absolute inset-0" style={layer} />
      <div ref={over} className="absolute inset-0" style={layer} />
    </div>
  );
}

/** The open house with its five devices. `phone` adds the app beside it, on computers. */
export function HouseScene({ house, phone = false, priority = false, sizes, className }: { house: House; phone?: boolean; priority?: boolean; sizes: string; className?: string }) {
  const t = getDictionary(useLocale()).auto;
  const { state, active, tap } = house;
  const [dotX, dotY] = places[active].dot;

  return (
    <div className={cn("house-view", className)} dir="ltr">
      <div className="house-stage">
        <div className="house-photo absolute inset-0">
          <Image src="/media/home/house.webp" alt={t.houseAlt} fill priority={priority} sizes={sizes} className="object-fill" />
          <Image
            src="/media/home/house-dining-off.webp"
            alt=""
            width={483}
            height={322}
            loading="eager"
            unoptimized
            className="absolute max-w-none transition-opacity duration-700"
            style={{ left: "52.9583%", top: "65%", width: "20.125%", height: "26.8333%", opacity: state.lights ? 0 : 1 }}
          />
          <Frames
            src="/media/home/house-curtains.webp"
            cols={3}
            rows={3}
            open={state.curtains}
            ms={2200}
            box={{ left: "30.625%", top: "66.25%", width: "25.25%", height: "24.4167%" }}
          />
          <Frames
            src="/media/home/house-door.webp"
            cols={7}
            rows={1}
            open={!state.lock}
            ms={1300}
            box={{ left: "24.9583%", top: "71.3333%", width: "5.9167%", height: "18.0833%" }}
          />
        </div>

        {/* Cool air, lines from the labels to the devices, and the line to the app */}
        <svg viewBox="0 0 1500 750" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" fill="none" strokeLinecap="round">
          <g stroke="#fff" strokeWidth="2.4" className="transition-opacity duration-700" style={{ opacity: state.climate ? 0.9 : 0 }}>
            {[592, 608, 624].map((ax, i) => (
              <path key={ax} className="house-air" style={{ animationDelay: `${-i * 0.3}s` }} d={`M${ax} 392c-6 9 6 15 0 24s6 15 0 24`} />
            ))}
          </g>
          {devices.map((d) => {
            const { dot, label } = places[d];
            return <path key={d} d={`M${label[0] + 46} ${label[1] + 40}L${dot[0]} ${dot[1]}`} stroke="#fff" strokeWidth="2.6" />;
          })}
          {phone && (
            <path
              key={active}
              className="house-line max-lg:hidden"
              pathLength={1}
              d={`M${dotX} ${dotY}C${dotX + (1178 - dotX) * 0.35} ${dotY - 70} ${dotX + (1178 - dotX) * 0.65} 620 1178 560`}
              stroke="#F47C00"
              strokeWidth="3"
            />
          )}
        </svg>

        {devices.map((d) => {
          const { dot, label } = places[d];
          const on = d === active;
          return (
            <div key={d}>
              <button
                type="button"
                onClick={() => tap(d)}
                className={cn(
                  "absolute z-10 bg-white text-start leading-[1.12] font-bold whitespace-nowrap text-ink-strong shadow-[0_2px_10px_rgba(17,19,21,0.2)] transition-shadow duration-300",
                  on && "shadow-[0_0_0_2px_var(--color-orange),0_4px_14px_rgba(17,19,21,0.25)]",
                )}
                style={{
                  left: x(label[0]),
                  top: y(label[1]),
                  borderRadius: "max(5px, .5cqw)",
                  padding: "max(5px, .55cqw) max(8px, .87cqw)",
                  fontSize: "max(11px, 1.1cqw)",
                }}
              >
                {t.devices[d].label[0]}
                <br />
                {t.devices[d].label[1]}
                <span className="sr-only">: {state[d] ? t.devices[d].on : t.devices[d].off}</span>
              </button>
              {/* The dot reacts too; the label above is the button for keyboards */}
              <span
                aria-hidden="true"
                onClick={() => tap(d)}
                className="absolute z-10 flex h-10 w-10 -translate-1/2 cursor-pointer items-center justify-center"
                style={{ left: x(dot[0]), top: y(dot[1]) }}
              >
                {on && <span className="house-pulse absolute h-4 w-4 rounded-full bg-orange" />}
                <span className="relative rounded-full border-white bg-orange shadow-[0_1px_5px_rgba(17,19,21,0.4)]" style={{ width: "max(15px, 1.45cqw)", height: "max(15px, 1.45cqw)", borderWidth: "max(2px, .2cqw)" }} />
              </span>
            </div>
          );
        })}

        {phone && <HouseApp house={house} className="absolute top-[5.8%] left-[78.1%] z-20 w-[19.3%] max-lg:hidden" />}
      </div>
    </div>
  );
}

const tileOrder = ["lights", "climate", "curtains", "lock"] as const;

/** The app with the four devices, in step with the house */
export function HouseApp({ house, className }: { house: House; className?: string }) {
  const t = getDictionary(useLocale()).auto;
  const { state, active, tap } = house;
  const scene = active === "panel";
  return (
    <PhoneApp
      label={t.appAlt}
      className={className}
      title={scene ? (state.panel ? t.devices.panel.on : t.devices.panel.off) : t.devices[active].room}
      tiles={tileOrder.map((d) => ({
        id: d,
        icon: d,
        label: t.devices[d].tile,
        state: state[d] ? t.devices[d].on : t.devices[d].off,
        active: d === active,
        onTap: () => tap(d),
      }))}
      tabs={[
        { id: "scenes", icon: "star", label: t.scenes, active: scene, onTap: () => tap("panel") },
        { id: "home", icon: "home", label: t.home, active: false },
        { id: "rooms", icon: "grid", label: t.rooms, active: !scene },
      ]}
    />
  );
}
