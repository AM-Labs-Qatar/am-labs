import { PrivacyPage } from "@/domains/marketing/ui/site";
import { pageMetadata } from "@/domains/marketing/content/metadata";
export const metadata = pageMetadata("en", "privacy", "Privacy");
export default function Page() {
  return <PrivacyPage locale="en" />;
}
