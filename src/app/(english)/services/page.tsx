import { ServicesPage } from "@/domains/marketing/ui/site";
import { pageMetadata } from "@/domains/marketing/content/metadata";
export const metadata = pageMetadata(
  "en",
  "services",
  "Websites, web apps & mobile apps",
);
export default function Page() {
  return <ServicesPage locale="en" />;
}
