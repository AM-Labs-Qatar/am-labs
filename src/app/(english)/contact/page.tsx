import { ContactPage } from "@/domains/marketing/ui/site";
import { pageMetadata } from "@/domains/marketing/content/metadata";
export const metadata = pageMetadata(
  "en",
  "contact",
  "Let’s talk about your project",
);
export default function Page() {
  return <ContactPage locale="en" />;
}
