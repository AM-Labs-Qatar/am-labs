import { AboutPage } from "@/components/site";
import { pageMetadata } from "@/content/metadata";
export const metadata = pageMetadata(
  "ar",
  "about",
  "استوديو برمجيات للمشاريع الصغيرة",
);
export default function Page() {
  return <AboutPage locale="ar" />;
}
