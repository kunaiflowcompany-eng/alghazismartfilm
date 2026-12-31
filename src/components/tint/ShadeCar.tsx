"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { cars, shades, type Car, type Shade } from "@/lib/tint";

/**
 * The car with the chosen shade. Every shade is its own picture and they lie on
 * top of each other: all shades up to the chosen one are visible, so a change
 * fades from one to the next and never through the empty background.
 */
export function ShadeCar({
  car,
  shade,
  alt,
  sizes,
  priority,
  className,
  both = true,
}: {
  car: Car;
  shade: Shade;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  /** The other car can be chosen too, so it is loaded once the page is quiet */
  both?: boolean;
}) {
  const [quiet, setQuiet] = useState(false);
  useEffect(() => {
    if (!both) return;
    const id = window.setTimeout(() => setQuiet(true), 2500);
    return () => window.clearTimeout(id);
  }, [both]);
  const index = shades.indexOf(shade);

  return (
    <div role="img" aria-label={alt} className={cn("relative overflow-hidden bg-near-black", className)}>
      {cars
        .filter((c) => c === car || (both && quiet))
        .map((c) => (
          <div key={c} className={cn("absolute inset-0 transition-opacity duration-500", c === car ? "opacity-100" : "opacity-0")}>
            {shades.map((s, i) => (
              <Image
                key={s}
                src={`/media/car/still/${c}-day-${s}.webp`}
                alt=""
                fill
                sizes={sizes}
                priority={priority && c === car && s === shade}
                loading={priority && c === car && s === shade ? undefined : "eager"}
                fetchPriority={priority && c === car && s === shade ? "high" : "low"}
                className={cn("object-cover transition-opacity duration-500", i <= index ? "opacity-100" : "opacity-0")}
              />
            ))}
          </div>
        ))}
    </div>
  );
}
