import type { MetadataRoute } from "next";
import { COURSES } from "@/data/instituto";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.institutovalentim.mus.br";

const STATIC_ROUTES = [
  "",
  "/sobre",
  "/cursos",
  "/assessoria",
  "/materiais",
  "/depoimentos",
  "/links",
  "/contato",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: now,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));

  const courseEntries: MetadataRoute.Sitemap = COURSES.map((course) => ({
    url: `${BASE_URL}/cursos/${course.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  return [...staticEntries, ...courseEntries];
}
