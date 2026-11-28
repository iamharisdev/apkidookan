// Sab store settings yahan se change karein.
// ⚠️ SEO: phone, WhatsApp, email aur address Google / AI search mein bhi jate hain — ASLI maloomat daalein.
export const store = {
  name: "ApkiDookan",
  url: "https://www.apkidookan.com", // live domain (www ke saath — Vercel isi par redirect karta hai)
  tagline: "Quality wood & electrical products, delivered across Pakistan",
  // Google / AI search ke liye 1–2 line ka taaruf (150 huroof ke qareeb)
  description:
    "ApkiDookan Lahore ka online store hai — solid wood furniture, wood decor, kitchen items, LED lighting, wiring, switches aur home appliances. Poore Pakistan mein delivery, Cash on Delivery aur 7 din mein wapsi.",
  currency: "Rs",
  currencyCode: "PKR",
  phone: "", // khali = site par kahin nahi dikhega. e.g. "+92 300 1234567"
  whatsapp: "", // khali = WhatsApp button chhup jayega. e.g. "923001234567" (92 se shuru, + aur 0 ke baghair)
  email: "iamharisdev@gmail.com",
  address: {
    street: "Lahore Cantt",
    city: "Lahore",
    region: "Punjab",
    postalCode: "", // pata ho to daalein
    country: "PK",
  },
  // Google Maps se apni dukaan ka lat/lng daalein (khali chhorein to schema mein nahi jayega)
  geo: { lat: "", lng: "" },
  areaServed: "Pakistan",
  returnDays: 7,
  deliveryDays: "3–5",
  freeShippingOver: 5000,
  shippingFee: 250,
  // Social pages (hon to daalein — Google inhein aap ki dukaan se jodta hai)
  social: [] as string[], // e.g. ["https://facebook.com/apkidookan", "https://instagram.com/apkidookan"]
};

export const fullAddress = `${store.address.street}, ${store.address.city}`;

export const formatPrice = (n: number) => `${store.currency} ${n.toLocaleString("en-PK")}`;
