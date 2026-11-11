import { HomePage } from "@/domains/marketing/ui/site";
import { pageMetadata } from "@/domains/marketing/content/metadata";
export const metadata = pageMetadata("ar");
export default function Page() {
  return <HomePage locale="ar" />;
}
