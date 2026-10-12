import { ContactPage } from "@/components/site";
import { pageMetadata } from "@/content/metadata";
export const metadata = pageMetadata("ar", "contact", "لنتحدث عن مشروعك");
export default function Page() {
  return <ContactPage locale="ar" />;
}
