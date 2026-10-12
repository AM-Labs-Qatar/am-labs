import { WorkPage } from "@/components/site";
import { pageMetadata } from "@/content/metadata";
export const metadata = pageMetadata(
  "ar",
  "work",
  "عملاؤنا ولمحات عن مشاريعنا",
);
export default function Page() {
  return <WorkPage locale="ar" />;
}
