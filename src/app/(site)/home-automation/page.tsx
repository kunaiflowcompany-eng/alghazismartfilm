import { HomeAutomationContent } from "@/components/automation/HomeAutomationContent";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Home Automation in the UAE: Lights, Curtains, AC, Door Lock",
  description:
    "See inside a smart home. Automatic curtains, touch light switches, AC thermostat, digital door lock and a wall control panel, installed by the Al Ghazi team across the UAE.",
  path: "/home-automation",
  image: "/media/home/living-open.webp",
});

export default function HomeAutomationPage() {
  return <HomeAutomationContent />;
}
