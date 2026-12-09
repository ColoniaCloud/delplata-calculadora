import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/features/tools/lib/site";

// Solo la portada se indexa: las calculadoras requieren sesión y el middleware
// les pone X-Robots-Tag noindex.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: absoluteUrl("/"), changeFrequency: "monthly", priority: 1 }];
}
