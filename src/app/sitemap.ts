import type { MetadataRoute } from "next";
import { propertiesApi } from "@/lib/api/services";

const BASE = "https://www.justshortlet.com";

export const dynamic = "force-dynamic";

async function getStays() {
  try {
    const res = await propertiesApi.list({ limit: 48 });
    return res.properties;
  } catch (err) {
    console.error("sitemap: failed to load stays", err);
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/stays", "/about", "/how-it-works", "/faq", "/contact"];
  const stays = await getStays();

  return [
    ...pages.map((path) => ({ url: `${BASE}${path}` })),
    ...stays.map((stay) => ({ url: `${BASE}/stays/${stay.id}` })),
  ];
}
