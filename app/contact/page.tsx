"use client";
import { useState } from "react";
import { fullAddress, store } from "@/lib/config";

// Koi backend nahi: WhatsApp number ho to WhatsApp, warna customer ki email app khulti hai — message kho nahi jata
export default function Contact() {
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const viaWa = !!store.whatsapp;

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = `Assalam o Alaikum, main ${name} hoon.\n\n${msg}`;
    if (viaWa) window.open(`https://wa.me/${store.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    else window.location.href = `mailto:${store.email}?subject=${encodeURIComponent(`${store.name} — ${name} ka sawal`)}&body=${encodeURIComponent(text)}`;
  };

  return (
    <div className="container-x grid max-w-4xl gap-8 py-12 md:grid-cols-2">
      <div>
        <h1 className="text-3xl font-extrabold">Contact us</h1>
        <p className="mt-3 text-stone-600">Koi sawal? Hum se rabta karein.</p>
        <address className="mt-6 space-y-2 text-sm not-italic">
          <p>📍 {fullAddress}, {store.address.region}, Pakistan</p>
          {store.phone && <p>📞 <a href={`tel:${store.phone.replace(/\s/g, "")}`} className="hover:text-brand-700">{store.phone}</a></p>}
          <p>✉️ <a href={`mailto:${store.email}`} className="hover:text-brand-700">{store.email}</a></p>
        </address>
      </div>
      <form onSubmit={send} className="space-y-3 rounded-2xl bg-white p-5 shadow-soft">
        <p className="font-semibold">{viaWa ? "WhatsApp par message bhejein" : "Hamein email karein"}</p>
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Aap ka naam" className="input" />
        <textarea required rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Aap ka sawal / message" className="input" />
        {viaWa ? (
          <button className="btn w-full bg-[#25D366] text-white hover:brightness-95">💬 WhatsApp par bhejein</button>
        ) : (
          <button className="btn-primary w-full">✉️ Email bhejein</button>
        )}
        <p className="text-xs text-stone-500">
          Button dabane par {viaWa ? "WhatsApp" : "aap ki email app"} khulegi aur message likha hua hoga — bas Send dabayen.
        </p>
      </form>
    </div>
  );
}
