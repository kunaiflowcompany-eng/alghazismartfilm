import { FinalCta } from "@/components/sections/FinalCta";
import { PageHero } from "@/components/sections/PageHero";
import { ServicesContent } from "@/components/services/ServicesContent";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Our Services: Smart Glass, Smart Film, Car Tint, Home Automation",
  description:
    "Six services from one team in the UAE: smart glass, smart film, frosted stickers, nano ceramic car tint, home automation and interior surface protection.",
  path: "/services",
  image: "/media/img/hero-products.webp",
});

export default function ServicesPage() {
  return (
    <>
      <PageHero page="services" image="/media/img/hero-products.webp" />
      <ServicesContent />
      <FinalCta variant="products" />
    </>
  );
}
