import { HomePage } from "@/components/site";
import { pageMetadata } from "@/content/metadata";
export const metadata = pageMetadata("en");
export default function Page() {
  return <HomePage locale="en" />;
}
