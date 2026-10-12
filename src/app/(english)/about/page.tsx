import { AboutPage } from "@/components/site";
import { pageMetadata } from "@/content/metadata";
export const metadata = pageMetadata(
  "en",
  "about",
  "A software studio for small businesses",
);
export default function Page() {
  return <AboutPage locale="en" />;
}
