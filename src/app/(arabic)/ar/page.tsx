import { HomePage } from "@/components/site";
import { pageMetadata } from "@/content/metadata";
export const metadata = pageMetadata("ar");
export default function Page() {
  return <HomePage locale="ar" />;
}
