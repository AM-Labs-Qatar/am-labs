import { ServicesPage } from "@/components/site";
import { pageMetadata } from "@/content/metadata";
export const metadata = pageMetadata(
  "en",
  "services",
  "Websites, web apps & mobile apps",
);
export default function Page() {
  return <ServicesPage locale="en" />;
}
