// GEO: /llms.txt — AI assistants (ChatGPT, Claude, Perplexity) ke liye dukaan ka saaf khulasa (Markdown)
import { formatPrice, fullAddress, store } from "@/lib/config";
import { categories, products } from "@/lib/products";
import { abs, categoryDescription, faqs } from "@/lib/seo";

export const dynamic = "force-static";

export function GET() {
  const lines: string[] = [
    `# ${store.name}`,
    "",
    `> ${store.description}`,
    "",
    "## Store info",
    `- Website: ${abs("/")}`,
    `- Location: ${fullAddress}, ${store.address.region}, Pakistan`,
    ...(store.phone ? [`- Phone / WhatsApp: ${store.phone}`] : []),
    `- Email: ${store.email}`,
    `- Delivery: all over ${store.areaServed}, usually ${store.deliveryDays} working days`,
    `- Shipping: free above ${formatPrice(store.freeShippingOver)}, otherwise ${formatPrice(store.shippingFee)}`,
    `- Payment: Cash on Delivery, JazzCash, Easypaisa`,
    `- Returns: within ${store.returnDays} days of delivery`,
    "",
    "## Categories",
    ...categories.map((c) => `- [${c.name}](${abs(`/category/${c.id}`)}): ${categoryDescription(c)}`),
    "",
    "## Products",
  ];
  for (const c of categories) {
    const list = products.filter((p) => p.category === c.id);
    if (!list.length) continue;
    lines.push("", `### ${c.name}`);
    for (const p of list) {
      const price = p.oldPrice ? `${formatPrice(p.price)} (was ${formatPrice(p.oldPrice)})` : formatPrice(p.price);
      lines.push(`- [${p.name}](${abs(`/product/${p.slug}`)}): ${price}, ${p.stock > 0 ? "in stock" : "out of stock"}. ${p.description}`);
    }
  }
  lines.push("", "## FAQ", ...faqs.flatMap((f) => [`### ${f.q}`, f.a, ""]));
  lines.push("## Pages", `- [Shop](${abs("/shop")})`, `- [FAQ](${abs("/faq")})`, `- [About](${abs("/about")})`, `- [Contact](${abs("/contact")})`, "");
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
