import { AboutPage } from "@/domains/marketing/ui/site";
import { pageMetadata } from "@/domains/marketing/content/metadata";
export const metadata = pageMetadata(
  "ar",
  "about",
  "استوديو برمجيات للمشاريع الصغيرة",
);
export default function Page() {
  return <AboutPage locale="ar" />;
}
