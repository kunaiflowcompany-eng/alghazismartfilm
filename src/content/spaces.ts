/**
 * Every place our services are used, for the moving row on Home and for the
 * Applications page. Own clips come first in each group and carry the "Our
 * project" mark. Words: dictionaries, `spaces`.
 */
import { homeProduct, tintProduct } from "@/lib/tint";
import type { Dictionary } from "@/i18n/en";

export type SpaceId = keyof Dictionary["spaces"]["tiles"];
export type SpaceGroup = keyof Dictionary["spaces"]["groups"];

export type Space = {
  id: SpaceId;
  group: SpaceGroup;
  /** Own footage of Al Ghazi */
  real?: boolean;
} & (
  | { kind: "clip"; src: string; poster: string }
  | { kind: "swap"; a: string; b: string }
  /** A photo on which light runs over the surface */
  | { kind: "sheen"; a: string }
);

const pair = (name: string) => ({ kind: "swap", a: `/media/spaces/${name}-clear.webp`, b: `/media/spaces/${name}-private.webp` }) as const;

export const spaces: Space[] = [
  { id: "remote", group: "glass", real: true, kind: "clip", src: "/media/spaces/real-remote.mp4", poster: "/media/spaces/real-remote.webp" },
  { id: "office", group: "glass", real: true, kind: "clip", src: "/media/spaces/real-office.mp4", poster: "/media/spaces/real-office.webp" },
  { id: "villa", group: "glass", kind: "swap", a: "/media/img/privacy-clear.webp", b: "/media/img/privacy-frosted.webp" },
  { id: "residential", group: "glass", ...pair("residential") },
  { id: "corporate", group: "glass", ...pair("corporate") },
  { id: "healthcare", group: "glass", ...pair("healthcare") },
  { id: "commercial", group: "glass", ...pair("commercial") },
  { id: "meeting", group: "frosted", kind: "swap", a: "/media/home/frosted-before.webp", b: "/media/home/frosted-after.webp" },
  { id: "partition", group: "frosted", kind: "sheen", a: "/media/img/frosted-install-1200.webp" },
  { id: "lobby", group: "frosted", kind: "sheen", a: "/media/img/frosted-botanical-1200.webp" },
  { id: "carFit", group: "car", real: true, kind: "clip", src: "/media/tint/project-2.mp4", poster: "/media/tint/project-2.webp" },
  { id: "carTrim", group: "car", real: true, kind: "clip", src: "/media/tint/project-1.mp4", poster: "/media/tint/project-1.webp" },
  { id: "carHome", group: "car", kind: "sheen", a: "/media/tint/at-home.webp" },
  { id: "suv", group: "car", kind: "swap", a: "/media/car/still/suv-day-70.webp", b: "/media/car/still/suv-day-20.webp" },
  { id: "sedan", group: "car", kind: "swap", a: "/media/car/still/sedan-day-70.webp", b: "/media/car/still/sedan-day-20.webp" },
  { id: "living", group: "home", kind: "swap", a: "/media/home/living-closed.webp", b: "/media/home/living-open.webp" },
  { id: "dining", group: "home", kind: "swap", a: "/media/home/dining-off.webp", b: "/media/home/dining-on.webp" },
  { id: "bedroom", group: "home", kind: "sheen", a: "/media/home/bedroom-ac.webp" },
  { id: "entrance", group: "home", kind: "sheen", a: "/media/home/entrance-lock.webp" },
  { id: "kitchen", group: "surface", kind: "sheen", a: "/media/img/ppf-kitchen-1200.webp" },
  { id: "reception", group: "surface", kind: "sheen", a: "/media/img/ppf-reception-1200.webp" },
  { id: "table", group: "surface", kind: "sheen", a: "/media/img/ppf-install-1200.webp" },
];

/** Order on the Home page: own projects early, then every service in turn */
export const rowOrder: SpaceId[] = [
  "remote", "office", "living", "carFit", "residential", "meeting", "suv", "dining", "corporate", "carTrim", "kitchen",
  "villa", "carHome", "entrance", "partition", "healthcare", "sedan", "table", "commercial", "bedroom", "lobby", "reception",
];

export const groups: { id: SpaceGroup; product: string; href: string }[] = [
  { id: "glass", product: "Smart Film", href: "/smart-film" },
  { id: "frosted", product: "Frosted Sticker Film", href: "/services#frosted-sticker-film" },
  { id: "car", product: tintProduct, href: "/car-tint" },
  { id: "home", product: homeProduct, href: "/home-automation" },
  { id: "surface", product: "Surface Protection Film (Interior PPF)", href: "/services#surface-protection-film" },
];
