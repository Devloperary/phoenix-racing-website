import type { MetadataRoute } from "next";
import { chapters } from "@/lib/site";
import { siteUrl } from "@/lib/url";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/ashwath", ...chapters.map((c) => c.href).filter((h) => h !== "/")];
  return paths.map((p) => ({ url: `${siteUrl}${p}` }));
}
