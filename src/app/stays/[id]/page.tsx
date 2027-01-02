import type { Metadata } from "next";
import { propertiesApi } from "@/lib/api/services";
import StayDetail from "@/components/stays/StayDetail";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;

  try {
    const p = await propertiesApi.one(id);
    const title = p.city ? `${p.title} in ${p.city}` : p.title;
    const description =
      p.description?.replace(/\s+/g, " ").slice(0, 155) ||
      `Book ${p.title}, a verified shortlet on JustShortlet.`;
    const image = p.images?.[0]?.upload?.url ?? "/assets/home-justshortlet.png";
    const url = `/stays/${id}`;

    return {
      title,
      description,
      alternates: { canonical: url },
      openGraph: {
        title,
        description,
        url,
        siteName: "JustShortlet",
        type: "website",
        images: [image],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [image],
      },
    };
  } catch {
    return { title: "Stay" };
  }
}

export default function Page({ params }: Props) {
  return <StayDetail params={params} />;
}
