import { LanguageProvider } from "@/components/i18n/LanguageProvider";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileBar } from "@/components/layout/MobileBar";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { LeadProvider } from "@/components/lead/LeadProvider";
import { Reveal } from "@/components/util/Reveal";

/** Header, footer and forms around every public page. The admin panel does not use it. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <LanguageProvider>
        <LeadProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <MobileBar />
          <WhatsAppFloat />
        </LeadProvider>
      </LanguageProvider>
      <Reveal />
    </>
  );
}
