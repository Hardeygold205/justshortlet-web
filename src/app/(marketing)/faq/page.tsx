import type { Metadata } from "next";
import { PageHeader } from "@/components/layouts/PageHeader";
import { Faq } from "@/components/sections";
export const metadata: Metadata = { title: "FAQ" };
export default function Page() { return <><PageHeader eyebrow="Help" title="Frequently asked questions" /><Faq /></>; }
