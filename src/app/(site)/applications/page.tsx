import { PageHero } from "@/components/sections/PageHero";
import { ApplicationsContent } from "@/components/spaces/ApplicationsContent";
import { FinalCta } from "@/components/sections/FinalCta";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Applications: Homes, Offices, Clinics, Shops and Cars",
  description:
    "Where our work is used: smart glass and smart film in villas, offices, clinics and shops, frosted stickers, car tint, home automation and surface protection across the UAE.",
  path: "/applications",
  image: "/media/img/hero-applications.webp",
});

export default function ApplicationsPage() {
  return (
    <>
      <PageHero page="applications" image="/media/img/hero-applications.webp" />
      <ApplicationsContent />
      <FinalCta variant="applications" />
    </>
  );
}
