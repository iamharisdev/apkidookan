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
  { q: `${store.name} kya bechta hai?`, a: `${store.name} Lahore ka online store hai: solid wood furniture, wood decor, kitchen ka saman, LED lighting, wiring & switches aur home appliances.` },
  { q: "Kya aap poore Pakistan mein delivery karte hain?", a: `Ji haan, ${store.areaServed} bhar mein delivery hoti hai. Aam taur par ${store.deliveryDays} working days lagte hain.` },
  { q: "Delivery charges kitne hain?", a: `${formatPrice(store.freeShippingOver)} se zyada ke order par delivery free hai. Is se kam par ${formatPrice(store.shippingFee)} delivery charge lagta hai.` },
  { q: "Kya Cash on Delivery (COD) available hai?", a: "Ji haan, Cash on Delivery available hai — saman milne par payment karein. JazzCash / Easypaisa aur card ke liye order ke baad hum WhatsApp par details bhejte hain." },
  { q: "Wapsi (return) ki policy kya hai?", a: `Saman milne ke ${store.returnDays} din ke andar wapsi ho sakti hai, agar saman istemal na hua ho aur asli halat mein ho. Rabta karein: ${contactLine()}.` },
  { q: "Order kaise confirm hota hai?", a: "Order place karne ke baad aap ko Order ID milta hai. Hum call ya WhatsApp par order confirm karte hain, phir dispatch kar ke courier tracking number bhejte hain." },
  { q: `${store.name} se rabta kaise karein?`, a: `${contactLine()}, pata: ${fullAddress}.` },
];

// ---------- Category pages ka text (Google + AI ke liye asal maloomat) ----------
const catText: Record<string, string> = {
  furniture: "Sheesham, kikar aur deodar lakdi ka mazboot furniture — coffee tables, bookshelves, chairs. Lahore ke karigaron ka bana hua.",
  decor: "Wood decor — carved mirror frames, floating shelves, wall clocks. Ghar ko classic aur warm look dein.",
  kitchen: "Lakdi ke kitchen items — olive wood cutting boards, wooden spoon sets, spice racks. Food-safe finish.",
  lighting: "Energy saving LED bulbs, wooden pendant lamps aur solar garden lights.",
  wiring: "Copper wire, modular switch boards, circuit breakers (MCB) aur extension boards — ghar ki wiring ke liye.",
  appliances: "DC inverter ceiling fans (UPS / solar par chalte hain), electric kettles aur ghar ke appliances.",
};
export const categoryDescription = (c: CategoryInfo) =>
  catText[c.id] ?? `${c.name} — ${store.name} par behtareen qeemat, poore Pakistan mein delivery aur Cash on Delivery.`;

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
