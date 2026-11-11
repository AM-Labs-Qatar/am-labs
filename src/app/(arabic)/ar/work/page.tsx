import { WorkPage } from "@/domains/marketing/ui/site";
import { pageMetadata } from "@/domains/marketing/content/metadata";
export const metadata = pageMetadata(
  "ar",
  "work",
  "عملاؤنا ولمحات عن مشاريعنا",
);
export default function Page() {
  return <WorkPage locale="ar" />;
}
