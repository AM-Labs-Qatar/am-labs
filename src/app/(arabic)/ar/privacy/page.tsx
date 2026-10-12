import { PrivacyPage } from "@/components/site";
import { pageMetadata } from "@/content/metadata";
export const metadata = pageMetadata("ar", "privacy", "الخصوصية");
export default function Page() {
  return <PrivacyPage locale="ar" />;
}
