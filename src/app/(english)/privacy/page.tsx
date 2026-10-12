import { PrivacyPage } from "@/components/site";
import { pageMetadata } from "@/content/metadata";
export const metadata = pageMetadata("en", "privacy", "Privacy");
export default function Page() {
  return <PrivacyPage locale="en" />;
}
