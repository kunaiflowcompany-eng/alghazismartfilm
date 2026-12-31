"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { Icon } from "@/components/ui/Icon";
import boxes from "@/content/car-frames.json";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";
import { shades, type Car, type Shade } from "@/lib/tint";

/*
 * The car that can be turned. Every ten degrees is one picture of the 3D model
 * with the 50% film and the light inside off. For any other shade, or with the
 * light on, only the windows change, so a small picture of the window area is
 * laid on top: `boxes` says where, on a frame of 1280 x 720.
 *
 * Files: /media/car/{car}-{day|night}/{size}/{angle}[-{shade}-{light}].webp
 * Sizes: s = 960, l = 1280, h = 1920 wide (h only for the first angle).
 */
export type Scene = "day" | "night";
type Look = { car: Car; scene: Scene; shade: Shade; light: boolean };
type Box = [number, number, number, number];

const STEP = 10;
const START = 150;
const VIEWS = { front: 90, side: 180, back: 270 } as const;
const FRAME = 1280;
/** The car turns this far and back once, to show that it can be turned */
const NUDGE = 40;

const norm = (deg: number) => ((Math.round(deg / STEP) * STEP) % 360 + 360) % 360;
const away = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
const plain = (l: Look) => l.shade === 50 && !l.light;

export function CarViewer({
  car,
  shade,
  scene,
  light,
  onScene,
  onLight,
  alt,
  sizes,
  className,
}: {
  car: Car;
  shade: Shade;
  scene: Scene;
  /** The light inside the car */
  light: boolean;
  onScene: (scene: Scene) => void;
  onLight: (on: boolean) => void;
  alt: string;
  sizes: string;
  className?: string;
}) {
  const t = getDictionary(useLocale()).tint;
  const [live, setLive] = useState(false);
  const [turned, setTurned] = useState(false);
  const [view, setView] = useState<number>(START);

  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const deg = useRef<number>(START);
  const look = useRef<Look>({ car, scene, shade, light });
  const shown = useRef("");
  const motion = useRef(0);
  const fade = useRef(0);
  const cache = useRef(new Map<string, HTMLImageElement>());
  const waiting = useRef<string[]>([]);
  const busy = useRef(0);
  const touched = useRef(false);
  const whole = useRef(false);

  /** The picture files for one angle: the whole frame, then the windows if they differ */
  const files = useCallback((l: Look, angle: number) => {
    const need = (box.current?.clientWidth ?? 800) * Math.min(window.devicePixelRatio || 1, 2.5);
    const size = angle === START ? (need > 1400 ? "h" : "l") : need > 1100 ? "l" : "s";
    const dir = `/media/car/${l.car}-${l.scene}/${size}/${angle}`;
    return plain(l) ? [`${dir}.webp`] : [`${dir}.webp`, `${dir}-${l.shade}-${l.light ? 1 : 0}.webp`];
  }, []);

  const load = useCallback((src: string) => {
    const known = cache.current.get(src);
    if (known) return known.complete ? Promise.resolve() : known.decode().catch(() => {});
    const img = new window.Image();
    img.src = src;
    cache.current.set(src, img);
    return img.decode().catch(() => {});
  }, []);

  const ready = useCallback((l: Look, angle: number) => files(l, angle).every((f) => (cache.current.get(f)?.naturalWidth ?? 0) > 0), [files]);

  /** Loads quietly, a few at a time; a new list replaces what was still waiting */
  const pump = useCallback(() => {
    const work = async () => {
      busy.current++;
      while (waiting.current.length) {
        const src = waiting.current.shift()!;
        if (!cache.current.has(src)) await load(src);
      }
      busy.current--;
    };
    for (let n = busy.current; n < 6; n++) void work();
  }, [load]);

  const paint = useCallback(
    (l: Look, angle: number, alpha = 1) => {
      const el = canvas.current;
      const g = el?.getContext("2d");
      if (!el || !g) return;
      const [frame, glass] = files(l, angle).map((f) => cache.current.get(f)!);
      g.globalAlpha = alpha;
      g.drawImage(frame, 0, 0, el.width, el.height);
      if (glass) {
        const b = (boxes as unknown as Record<Car, Record<string, Box>>)[l.car][angle];
        const k = el.width / FRAME;
        g.drawImage(glass, b[0] * k, b[1] * k, (b[2] - b[0]) * k, (b[3] - b[1]) * k);
      }
      g.globalAlpha = 1;
    },
    [files],
  );

  /** Shows the wanted angle, or the nearest one that has arrived */
  const show = useCallback(() => {
    const l = look.current;
    const want = norm(deg.current);
    for (let off = 0; off <= 180; off += STEP) {
      const angle = [norm(want + off), norm(want - off)].find((a) => ready(l, a));
      if (angle === undefined) continue;
      const key = `${files(l, angle).join()}`;
      if (key === shown.current) return;
      cancelAnimationFrame(fade.current);
      shown.current = key;
      paint(l, angle);
      setLive(true);
      return;
    }
  }, [files, paint, ready]);

  /** All angles of the present look, nearest first. `few`: the first small turn, front, side and back */
  const fetchRound = useCallback(
    (few: boolean) => {
      const l = look.current;
      const here = norm(deg.current);
      const angles = Array.from({ length: 360 / STEP }, (_, i) => i * STEP).filter((a) => !few || (a >= START && a <= START + NUDGE) || (Object.values(VIEWS) as number[]).includes(a));
      angles.sort((a, b) => ((a - START) % 30 === 0 ? 0 : 1) - ((b - START) % 30 === 0 ? 0 : 1) || away(a, here) - away(b, here));
      waiting.current = angles.flatMap((a) => files(l, a));
      pump();
    },
    [files, pump],
  );

  /** Every shade and both lights where the car stands now, so the next press answers at once */
  const fetchHere = useCallback(() => {
    const l = look.current;
    const a = norm(deg.current);
    const list = [false, true].flatMap((on) => shades.flatMap((s) => files({ ...l, shade: s, light: on }, a)));
    waiting.current = [...new Set([...list, ...waiting.current])];
    pump();
  }, [files, pump]);

  // Another car, shade, light or time of day: fade to it
  const first = useRef(true);
  useEffect(() => {
    look.current = { car, scene, shade, light };
    if (first.current) {
      first.current = false;
      return;
    }
    let gone = false;
    const l = look.current;
    const angle = norm(deg.current);
    void Promise.all(files(l, angle).map(load)).then(() => {
      const el = canvas.current;
      if (gone || !el || !ready(l, angle)) return;
      // Turned on while the pictures came in
      if (norm(deg.current) !== angle) {
        show();
        fetchRound(!whole.current);
        return;
      }
      const was = document.createElement("canvas");
      was.width = el.width;
      was.height = el.height;
      const had = shown.current !== "";
      if (had) was.getContext("2d")!.drawImage(el, 0, 0);
      shown.current = files(l, angle).join();
      const from = performance.now();
      const still = !had || document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const tick = (now: number) => {
        const p = still ? 1 : Math.min(1, (now - from) / 380);
        if (had && p < 1) el.getContext("2d")!.drawImage(was, 0, 0);
        paint(l, angle, p);
        if (p < 1) fade.current = requestAnimationFrame(tick);
      };
      cancelAnimationFrame(fade.current);
      tick(from);
      setLive(true);
      if (whole.current) fetchRound(false);
      fetchHere();
    });
    return () => {
      gone = true;
    };
  }, [car, scene, shade, light, files, load, ready, paint, show, fetchRound, fetchHere]);

  /** Once, when the car is in view and nobody has touched it yet */
  const nudge = useCallback(async () => {
    const l = look.current;
    const way = Array.from({ length: NUDGE / STEP + 1 }, (_, i) => START + i * STEP);
    await Promise.all(way.flatMap((a) => files(l, a)).map(load));
    if (touched.current || document.hidden || look.current !== l || !way.every((a) => ready(l, a)) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 2600);
      deg.current = START + (NUDGE * (1 - Math.cos(p * 2 * Math.PI))) / 2;
      show();
      if (p < 1) motion.current = requestAnimationFrame(tick);
    };
    motion.current = requestAnimationFrame(tick);
  }, [files, load, ready, show]);

  // Sharp on every screen, and the first pictures once the page is quiet and the car is in view
  useEffect(() => {
    const el = box.current;
    const c = canvas.current;
    if (!el || !c) return;
    const w = el.clientWidth * Math.min(window.devicePixelRatio || 1, 2.5);
    c.width = w > 1400 ? 1920 : 1280;
    c.height = (c.width * 9) / 16;
    const thrifty = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (thrifty) return;
    let id = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      id = window.setTimeout(() => {
        fetchRound(window.innerWidth < 1024);
        fetchHere();
        void nudge();
      }, 1800);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(id);
    };
  }, [fetchRound, fetchHere, nudge]);

  const begin = useCallback(() => {
    touched.current = true;
    cancelAnimationFrame(motion.current);
    if (whole.current) return;
    whole.current = true;
    setTurned(true);
    fetchRound(false);
  }, [fetchRound]);

  const rest = useCallback(() => {
    setView(norm(deg.current));
    show();
    // The exact angle may still be on its way
    void Promise.all(files(look.current, norm(deg.current)).map(load)).then(show);
    fetchHere();
  }, [show, files, load, fetchHere]);

  const turnTo = useCallback(
    (target: number) => {
      begin();
      const from = deg.current;
      const by = ((target - from + 540) % 360 + 360) % 360 - 180;
      const t0 = performance.now();
      const long = Math.max(320, Math.abs(by) * 7);
      if (document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        deg.current = target;
        rest();
        return;
      }
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / long);
        deg.current = from + by * (1 - (1 - p) ** 3);
        show();
        if (p < 1) motion.current = requestAnimationFrame(tick);
        else rest();
      };
      motion.current = requestAnimationFrame(tick);
    },
    [begin, rest, show],
  );

  useEffect(
    () => () => {
      cancelAnimationFrame(motion.current);
      cancelAnimationFrame(fade.current);
    },
    [],
  );

  const drag = useRef<{ x: number; deg: number; lastX: number; lastT: number; speed: number } | null>(null);
  const drop = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    // Rolls on a little, like a real turntable
    let speed = performance.now() - d.lastT < 80 ? Math.max(-0.28, Math.min(0.28, d.speed)) : 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(40, now - last);
      last = now;
      deg.current += speed * dt;
      speed *= Math.exp(-dt / 180);
      show();
      if (Math.abs(speed) > 0.02) motion.current = requestAnimationFrame(tick);
      else rest();
    };
    motion.current = requestAnimationFrame(tick);
  };

  const pill = "flex items-center rounded-full bg-near-black/72 text-warm-white backdrop-blur-sm";
  const seg = "flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[0.78rem] font-semibold transition-colors duration-200 sm:px-3.5 lg:h-11 lg:px-5 lg:text-[0.92rem]";

  return (
    <div className={cn("relative overflow-hidden bg-near-black select-none", className)}>
      <div
        ref={box}
        role="slider"
        tabIndex={0}
        aria-label={t.turn}
        aria-valuemin={0}
        aria-valuemax={350}
        aria-valuenow={view}
        aria-valuetext={`${alt}, ${view}°`}
        className="absolute inset-0 cursor-grab touch-pan-y focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-orange active:cursor-grabbing"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          touched.current = true;
          cancelAnimationFrame(motion.current);
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, deg: deg.current, lastX: e.clientX, lastT: performance.now(), speed: 0 };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          // A finger that only scrolls the page must not load the whole turn
          if (Math.abs(e.clientX - d.x) > 5) begin();
          const perPx = 200 / e.currentTarget.clientWidth;
          const now = performance.now();
          if (now > d.lastT) d.speed = 0.6 * d.speed + (0.4 * (e.clientX - d.lastX) * perPx) / (now - d.lastT);
          d.lastX = e.clientX;
          d.lastT = now;
          deg.current = d.deg + (e.clientX - d.x) * perPx;
          show();
        }}
        onPointerUp={drop}
        onPointerCancel={drop}
        onKeyDown={(e) => {
          const by = e.key === "ArrowRight" || e.key === "ArrowUp" ? STEP : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -STEP : 0;
          if (!by) return;
          e.preventDefault();
          begin();
          deg.current = norm(deg.current + by);
          rest();
        }}
      >
        <Image src="/media/car/still/suv-day-50.webp" alt="" fill sizes={sizes} priority draggable={false} className="pointer-events-none object-cover" />
        <canvas ref={canvas} aria-hidden="true" className={cn("pointer-events-none absolute inset-0 h-full w-full object-cover", live ? "opacity-100" : "opacity-0")} />
      </div>

      {/* Light inside the car */}
      <button
        type="button"
        aria-pressed={light}
        aria-label={t.lightInside}
        onClick={() => onLight(!light)}
        className={cn(pill, seg, "absolute start-2.5 top-2.5 lg:start-4 lg:top-4", light && "bg-orange text-near-black")}
      >
        <Icon name="lights" className="h-4.5 w-4.5 lg:h-5 lg:w-5" />
        {light ? t.lightOn : t.lightOff}
      </button>

      <div role="group" aria-label={t.timeOfDay} className={cn(pill, "absolute end-2.5 top-2.5 p-0.5 lg:end-4 lg:top-4")}>
        {(["day", "night"] as const).map((s) => (
          <button key={s} type="button" aria-pressed={scene === s} onClick={() => onScene(s)} className={cn(seg, "h-8! lg:h-10!", scene === s && "bg-orange text-near-black")}>
            <Icon name={s === "day" ? "sun" : "moon"} className="h-4 w-4 lg:h-5 lg:w-5" />
            {t[s]}
          </button>
        ))}
      </div>

      {/* Front, side, back; dragging does the same */}
      <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center lg:bottom-4">
        <div role="group" aria-label={t.turn} className={cn(pill, "pointer-events-auto p-0.5")}>
          <Icon name="turn" className={cn("ms-2 me-0.5 h-4.5 w-4.5 text-orange lg:ms-3 lg:h-5 lg:w-5", !turned && "motion-safe:animate-pulse")} />
          {(Object.keys(VIEWS) as (keyof typeof VIEWS)[]).map((v) => (
            <button key={v} type="button" aria-pressed={view === VIEWS[v]} onClick={() => turnTo(VIEWS[v])} className={cn(seg, "h-8! lg:h-10!", view === VIEWS[v] ? "bg-warm-white text-near-black" : "hover:bg-white/12")}>
              {t[v]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
