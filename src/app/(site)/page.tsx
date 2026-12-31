import { Hero } from "@/components/sections/Hero";
import { WhoWeAre } from "@/components/sections/WhoWeAre";
import { PrivacyExperience } from "@/components/sections/PrivacyExperience";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { PriceSection } from "@/components/sections/PriceSection";
import { ClientsSection } from "@/components/sections/ClientsSection";
import { CarTintSection } from "@/components/sections/CarTintSection";
import { HomeAutomationSection } from "@/components/sections/HomeAutomationSection";
import { SpacesRow } from "@/components/sections/SpacesRow";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { FinalCta } from "@/components/sections/FinalCta";
import { buildMetadata, organisationSchema } from "@/lib/seo";
import { contact } from "@/content/site";

const title = "Al Ghazi Smart Film — Smart Glass & Smart Film in Dubai, UAE";

export const metadata = {
  ...buildMetadata({
    title,
    description:
      "Smart glass and smart film that turn private at the touch of a switch, nano ceramic car tint at your home, and home automation. Supplied and installed across the UAE by Al Ghazi.",
    path: "/",
  }),
  // The company name is already in it, so the "| Al Ghazi Smart Film" ending is left out
  title: { absolute: title },
};

export default function HomePage() {
  return (
    <>
      {/* Business schema — only facts already published on the site */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organisationSchema(contact)) }}
      />
      <Hero />
      <WhoWeAre />
      <PrivacyExperience />
      <ServicesSection />
      <PriceSection />
      <CarTintSection />
      <HomeAutomationSection />
      <ClientsSection />
      <SpacesRow />
      <ProcessSection />
      <ProjectsSection />
      <FinalCta />
    </>
  );
}
