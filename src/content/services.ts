/**
 * The six services in the order in which they are shown everywhere, with the
 * photos that change by themselves. The words are in the dictionaries under
 * `services.cards`, with the same keys.
 */
import { homeProduct, tintProduct } from "@/lib/tint";

export const services = [
  {
    slug: "smart-glass",
    product: "Smart Glass",
    href: "/services#smart-glass",
    a: "/media/spaces/residential-clear.webp",
    b: "/media/spaces/residential-private.webp",
  },
  {
    slug: "smart-film",
    product: "Smart Film",
    href: "/smart-film",
    a: "/media/spaces/smart-film-clear.webp",
    b: "/media/spaces/smart-film-private.webp",
  },
  {
    slug: "frosted-sticker-film",
    product: "Frosted Sticker Film",
    href: "/services#frosted-sticker-film",
    a: "/media/img/frosted-install-1200.webp",
    b: "/media/img/frosted-geometric-1200.webp",
  },
  {
    slug: "car-tint",
    product: tintProduct,
    href: "/car-tint",
    a: "/media/tint/at-home.webp",
    b: "/media/tint/at-home-close.webp",
  },
  {
    slug: "home-automation",
    product: homeProduct,
    href: "/home-automation",
    a: "/media/home/hallway-panel-ui.webp",
    b: "/media/home/bedroom-ac.webp",
  },
  {
    slug: "surface-protection-film",
    product: "Surface Protection Film (Interior PPF)",
    href: "/services#surface-protection-film",
    a: "/media/img/ppf-install-1200.webp",
    b: "/media/img/ppf-kitchen-1200.webp",
  },
] as const;

export type ServiceSlug = (typeof services)[number]["slug"];
