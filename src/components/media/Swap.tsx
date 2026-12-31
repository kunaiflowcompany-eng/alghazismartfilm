import Image from "next/image";
import { cn } from "@/lib/cn";

/**
 * Two photos of the same place that change into each other by themselves.
 * Plain CSS, so it costs nothing while the page scrolls. With reduced motion
 * only the first photo shows.
 */
export function Swap({
  a,
  b,
  alt,
  sizes,
  delay = 0,
  className,
  imgClassName,
  priority,
  children,
}: {
  a: string;
  b: string;
  alt: string;
  sizes: string;
  /** Seconds into the loop at which this one starts, so neighbours are not in step */
  delay?: number;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-charcoal", className)}>
      <Image src={a} alt={alt} fill sizes={sizes} priority={priority} className={cn("object-cover", imgClassName)} />
      <Image
        src={b}
        alt=""
        fill
        sizes={sizes}
        className={cn("swap-top object-cover", imgClassName)}
        style={{ animationDelay: `-${delay}s` }}
      />
      {children}
    </div>
  );
}
