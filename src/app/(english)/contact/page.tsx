import { ContactPage } from "@/components/site";
import { pageMetadata } from "@/content/metadata";
export const metadata = pageMetadata(
  "en",
  "contact",
  "Let’s talk about your project",
);
export default function Page() {
  return <ContactPage locale="en" />;
}
