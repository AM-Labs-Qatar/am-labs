import { ServicesPage } from "@/domains/marketing/ui/site";
import { pageMetadata } from "@/domains/marketing/content/metadata";
export const metadata = pageMetadata(
  "ar",
  "services",
  "مواقع وتطبيقات ويب وجوال",
);
export default function Page() {
  return <ServicesPage locale="ar" />;
}
