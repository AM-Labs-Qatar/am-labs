import { WorkPage } from "@/domains/marketing/ui/site";
import { pageMetadata } from "@/domains/marketing/content/metadata";
export const metadata = pageMetadata(
  "en",
  "work",
  "Our clients & project previews",
);
export default function Page() {
  return <WorkPage locale="en" />;
}
