import Image from "next/image";
import { AutoVideo } from "@/components/media/AutoVideo";
import { Swap } from "@/components/media/Swap";
import type { Space } from "@/content/spaces";
import { cn } from "@/lib/cn";

/** Picture of a place that changes by itself: our clip, a pair of photos, or light over a surface. */
export function SpaceMedia({ space, alt, sizes, delay = 0, className }: { space: Space; alt: string; sizes: string; delay?: number; className?: string }) {
  if (space.kind === "clip") return <AutoVideo src={space.src} poster={space.poster} alt={alt} className={className} />;
  if (space.kind === "swap") return <Swap a={space.a} b={space.b} alt={alt} sizes={sizes} delay={delay} className={className} />;
  return (
    <div className={cn("sheen relative overflow-hidden bg-charcoal", className)}>
      <Image src={space.a} alt={alt} fill sizes={sizes} className="object-cover" />
    </div>
  );
}
