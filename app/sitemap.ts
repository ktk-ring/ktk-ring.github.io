import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://www.ktkring.com/", changeFrequency: "monthly", priority: 1 },
    { url: "https://www.ktkring.com/portfolio/", changeFrequency: "monthly", priority: 0.9 },
    { url: "https://www.ktkring.com/apps/", changeFrequency: "monthly", priority: 0.8 },
    { url: "https://www.ktkring.com/editables/", changeFrequency: "monthly", priority: 0.8 },
    { url: "https://www.ktkring.com/wordsalad/", changeFrequency: "yearly", priority: 0.5 },
    { url: "https://www.ktkring.com/jiji-stop/", changeFrequency: "yearly", priority: 0.5 },
  ];
}
