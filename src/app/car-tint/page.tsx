import { CarTintContent } from "@/components/tint/CarTintContent";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Nano Ceramic Car Tinting at Your Home, All Over the UAE",
  description:
    "Nano ceramic car tint fitted at your home, all over the UAE. Choose the shade on the car, see the view from inside and book in one minute. Computer cut, fitted by the Al Ghazi team.",
  path: "/car-tint",
  image: "/media/tint/hero-poster.jpg",
});

export default function CarTintPage() {
  return <CarTintContent />;
}
