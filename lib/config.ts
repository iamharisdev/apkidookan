// Sab store settings yahan se change karein
export const store = {
  name: "ApkiDookan",
  tagline: "Quality wood & electrical products, delivered across Pakistan",
  currency: "Rs",
  phone: "+92 300 0000000",
  whatsapp: "923000000000",
  email: "hello@apkidookan.pk",
  address: "Main Boulevard, Gulberg, Lahore",
  freeShippingOver: 5000,
  shippingFee: 250,
};

export const formatPrice = (n: number) => `${store.currency} ${n.toLocaleString("en-PK")}`;
