import type { MetadataRoute } from "next";

class AppUrlProvider {
  public getBaseUrl(): string {
    const explicit = process.env.NEXT_PUBLIC_APP_URL;
    if (explicit && explicit.trim().length > 0) return explicit.trim();

    const vercel = process.env.VERCEL_URL;
    if (vercel && vercel.trim().length > 0) return `https://${vercel.trim()}`;

    return "http://localhost:3000";
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = new AppUrlProvider().getBaseUrl().replace(/\/$/, "");
  const now = new Date();

  return [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/login`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/register`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/dashboard`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/profile`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];
}
