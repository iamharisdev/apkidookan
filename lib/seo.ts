// SEO + GEO (Google, ChatGPT, Perplexity, AI Overviews) ke liye structured data aur content.
import { formatPrice, fullAddress, store } from "./config";
import { categories, type CategoryInfo, type Product } from "./products";
import { reviewsFor } from "./reviews";

export const abs = (path = "/") => new URL(path, store.url).toString();

// "WhatsApp: ..., email: ..." — jo maloomat config mein ho wohi
export const contactLine = () =>
  [store.phone && `phone / WhatsApp: ${store.phone}`, `email: ${store.email}`].filter(Boolean).join(", ");

// ---------- FAQ (FAQ page, schema aur llms.txt teeno yehi use karte hain) ----------
export const faqs: { q: string; a: string }[] = [
  { q: `What does ${store.name} sell?`, a: `${store.name} is an online store in Lahore selling solid wood furniture, wood decor, kitchen items, LED lighting, wiring & switches and home appliances.` },
  { q: "Do you deliver all over Pakistan?", a: `Yes, we deliver all over ${store.areaServed}. Delivery usually takes ${store.deliveryDays} working days.` },
  { q: "How much is delivery?", a: `Delivery is free on orders over ${formatPrice(store.freeShippingOver)}. Below that, the delivery charge is ${formatPrice(store.shippingFee)}.` },
  { q: "Is Cash on Delivery (COD) available?", a: "Yes, Cash on Delivery is available — pay when you receive your order. For JazzCash / Easypaisa or card, we send payment details on WhatsApp after you order." },
  { q: "What is your return policy?", a: `You can return items within ${store.returnDays} days of delivery, as long as they are unused and in original condition. Contact us: ${contactLine()}.` },
  { q: "How is my order confirmed?", a: "After you place an order you get an Order ID. We confirm the order by call or WhatsApp, then ship it and send you the courier tracking number." },
  { q: `How can I contact ${store.name}?`, a: `${contactLine()}, address: ${fullAddress}.` },
];

// ---------- Category pages ka text (Google + AI ke liye asal maloomat) ----------
const catText: Record<string, string> = {
  furniture: "Sturdy furniture in sheesham, kikar and deodar wood — coffee tables, bookshelves and chairs, made by craftsmen in Lahore.",
  decor: "Wood decor — carved mirror frames, floating shelves and wall clocks for a classic, warm look at home.",
  kitchen: "Wooden kitchen items — olive wood cutting boards, wooden spoon sets and spice racks with a food-safe finish.",
  lighting: "Energy-saving LED bulbs, wooden pendant lamps and solar garden lights.",
  wiring: "Copper wire, modular switch boards, circuit breakers (MCB) and extension boards for home wiring.",
  appliances: "DC inverter ceiling fans (run on UPS / solar), electric kettles and home appliances.",
};
export const categoryDescription = (c: CategoryInfo) =>
  catText[c.id] ?? `${c.name} at great prices from ${store.name}, with delivery all over Pakistan and Cash on Delivery.`;

// ---------- JSON-LD ----------
const postalAddress = {
  "@type": "PostalAddress",
  streetAddress: store.address.street,
  addressLocality: store.address.city,
  addressRegion: store.address.region,
  ...(store.address.postalCode ? { postalCode: store.address.postalCode } : {}),
  addressCountry: store.address.country,
};

export function storeJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": ["OnlineStore", "Store"],
      "@id": abs("/#store"),
      name: store.name,
      url: abs("/"),
      logo: abs("/icon.svg"),
      image: abs("/opengraph-image"),
      description: store.description,
      ...(store.phone ? { telephone: store.phone } : {}),
      email: store.email,
      address: postalAddress,
      ...(store.geo.lat && store.geo.lng ? { geo: { "@type": "GeoCoordinates", latitude: store.geo.lat, longitude: store.geo.lng } } : {}),
      areaServed: { "@type": "Country", name: store.areaServed },
      currenciesAccepted: store.currencyCode,
      paymentAccepted: "Cash on Delivery, JazzCash, Easypaisa",
      priceRange: "Rs",
      ...(store.social.length ? { sameAs: store.social } : {}),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Products",
        itemListElement: categories.map((c) => ({ "@type": "OfferCatalog", name: c.name, url: abs(`/category/${c.id}`) })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": abs("/#website"),
      name: store.name,
      url: abs("/"),
      inLanguage: "en-PK",
      publisher: { "@id": abs("/#store") },
      potentialAction: { "@type": "SearchAction", target: `${abs("/shop")}?q={search_term_string}`, "query-input": "required name=search_term_string" },
    },
  ];
}

const shippingDetails = {
  "@type": "OfferShippingDetails",
  shippingRate: { "@type": "MonetaryAmount", value: store.shippingFee, currency: store.currencyCode },
  shippingDestination: { "@type": "DefinedRegion", addressCountry: store.address.country },
  deliveryTime: {
    "@type": "ShippingDeliveryTime",
    handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
    transitTime: { "@type": "QuantitativeValue", minValue: 3, maxValue: 5, unitCode: "DAY" },
  },
};

const returnPolicy = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: store.address.country,
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: store.returnDays,
  returnMethod: "https://schema.org/ReturnByMail",
};

export function productJsonLd(p: Product, categoryName?: string) {
  // ⚠️ Sirf ASLI (approved) reviews schema mein — nakli rating par Google penalty deta hai
  const real = reviewsFor(p.id);
  const avg = real.length ? real.reduce((s, r) => s + r.rating, 0) / real.length : 0;
  const nextYear = new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": abs(`/product/${p.slug}#product`),
    name: p.name,
    description: p.description,
    sku: `AD-${p.id}`,
    image: [abs(`/product/${p.slug}/opengraph-image`)],
    url: abs(`/product/${p.slug}`),
    brand: { "@type": "Brand", name: store.name },
    ...(categoryName ? { category: categoryName } : {}),
    additionalProperty: Object.entries(p.specs).map(([name, value]) => ({ "@type": "PropertyValue", name, value })),
    offers: {
      "@type": "Offer",
      url: abs(`/product/${p.slug}`),
      priceCurrency: store.currencyCode,
      price: p.price,
      priceValidUntil: nextYear,
      availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": abs("/#store") },
      shippingDetails: p.price >= store.freeShippingOver ? { ...shippingDetails, shippingRate: { ...shippingDetails.shippingRate, value: 0 } } : shippingDetails,
      hasMerchantReturnPolicy: returnPolicy,
    },
    ...(real.length
      ? {
          aggregateRating: { "@type": "AggregateRating", ratingValue: avg.toFixed(1), reviewCount: real.length, bestRating: 5, worstRating: 1 },
          review: real.slice(0, 5).map((r) => ({
            "@type": "Review",
            author: { "@type": "Person", name: r.name },
            datePublished: r.date.slice(0, 10),
            reviewBody: r.text,
            reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 },
          })),
        }
      : {}),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

export function itemListJsonLd(list: Product[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/product/${p.slug}`), name: p.name })),
  };
}

export function faqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}
