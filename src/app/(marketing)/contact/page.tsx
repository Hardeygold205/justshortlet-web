import { pageMeta } from "@/lib/seo";
import ContactUs from "@/components/contacts/ContactUs";

export const metadata = pageMeta(
  "Contact Us",
  "Questions about a stay or hosting in Abuja? Contact the JustShortlet team by message, email or phone.",
  "/contact",
  "/assets/contact-justshortlet.png",
);

export default function Page() {
  return <ContactUs />;
}
