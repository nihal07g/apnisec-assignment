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

export default function robots(): MetadataRoute.Robots {
  const baseUrl = new AppUrlProvider().getBaseUrl();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${baseUrl.replace(/\/$/, "")}/sitemap.xml`,
  };
}
