import { WorkPage } from "@/components/site";
import { pageMetadata } from "@/content/metadata";
export const metadata = pageMetadata(
  "en",
  "work",
  "Our clients & project previews",
);
export default function Page() {
  return <WorkPage locale="en" />;
}
