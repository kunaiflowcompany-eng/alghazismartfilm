import { SmartFilmContent } from "@/components/smart-film/SmartFilmContent";
import { FinalCta } from "@/components/sections/FinalCta";
import { buildMetadata } from "@/lib/seo";
import { filmPrices } from "@/lib/smart-film";

export const metadata = buildMetadata({
  title: "Smart Film Price in the UAE: Calculator and Order",
  description: `PDLC Smart Film from AED ${filmPrices.filmOnly} per sq.m, or AED ${filmPrices.installed} with installation. Five colours, instant price calculator, cash on delivery across the UAE.`,
  path: "/smart-film",
  image: "/media/video/smart-film-poster.jpg",
});

export default function SmartFilmPage() {
  return (
    <>
      <SmartFilmContent />
      <FinalCta />
    </>
  );
}
