import { ServicesPage } from "@/components/site";
import { pageMetadata } from "@/content/metadata";
export const metadata = pageMetadata(
  "ar",
  "services",
  "مواقع وتطبيقات ويب وجوال",
);
export default function Page() {
  return <ServicesPage locale="ar" />;
}
