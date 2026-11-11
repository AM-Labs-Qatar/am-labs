import { HomePage } from "@/domains/marketing/ui/site";
import { pageMetadata } from "@/domains/marketing/content/metadata";
export const metadata = pageMetadata("en");
export default function Page() {
  return <HomePage locale="en" />;
}
