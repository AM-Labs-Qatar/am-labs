import { AboutPage } from "@/domains/marketing/ui/site";
import { pageMetadata } from "@/domains/marketing/content/metadata";
export const metadata = pageMetadata(
  "en",
  "about",
  "A software studio for small businesses",
);
export default function Page() {
  return <AboutPage locale="en" />;
}
