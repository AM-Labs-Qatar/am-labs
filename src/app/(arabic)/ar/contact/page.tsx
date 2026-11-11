import { ContactPage } from "@/domains/marketing/ui/site";
import { pageMetadata } from "@/domains/marketing/content/metadata";
export const metadata = pageMetadata("ar", "contact", "لنتحدث عن مشروعك");
export default function Page() {
  return <ContactPage locale="ar" />;
}
