import type { MetadataRoute } from "next";
import { abs } from "@/lib/seo";

const privatePaths = ["/admin", "/review/", "/checkout", "/cart", "/order-success"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: privatePaths },
      // GEO: AI search engines ko khud bulao (ChatGPT, Perplexity, Claude, Google AI, Bing Copilot)
      {
        userAgent: ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "Google-Extended", "Bingbot", "Applebot-Extended"],
        allow: "/",
        disallow: privatePaths,
      },
    ],
    sitemap: abs("/sitemap.xml"),
    host: abs("/"),
  };
}
