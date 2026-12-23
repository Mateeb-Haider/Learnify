import type { MetadataRoute } from "next";
import { fetchCourses, site } from "./lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: `${site.url}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${site.url}/courses`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${site.url}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${site.url}/faq`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${site.url}/policy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];
  const courses = await fetchCourses();
  return [
    ...pages,
    ...courses.map((c: any) => ({
      url: `${site.url}/course/${c._id}`,
      lastModified: c.updatedAt ? new Date(c.updatedAt) : now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
