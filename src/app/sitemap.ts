import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Faqat ochiq (login talab qilmaydigan) sahifalar — kabinet, admin va
// imtihon sahifalari robots.ts orqali indekslashdan yopilgan.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: SITE_URL, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/tests`, lastModified, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/about`, lastModified, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/contact`, lastModified, changeFrequency: "monthly", priority: 0.5 },
  ];
}
