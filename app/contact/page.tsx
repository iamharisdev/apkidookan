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
    const text = `Hello, this is ${name}.\n\n${msg}`;
    if (viaWa) window.open(`https://wa.me/${store.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    else window.location.href = `mailto:${store.email}?subject=${encodeURIComponent(`${store.name} — question from ${name}`)}&body=${encodeURIComponent(text)}`;
  };

  return (
    <div className="container-x grid max-w-4xl gap-8 py-12 md:grid-cols-2">
      <div>
        <h1 className="text-3xl font-extrabold">Contact us</h1>
        <p className="mt-3 text-stone-600">Have a question? Get in touch.</p>
        <address className="mt-6 space-y-2 text-sm not-italic">
          <p>📍 {fullAddress}, {store.address.region}, Pakistan</p>
          {store.phone && <p>📞 <a href={`tel:${store.phone.replace(/\s/g, "")}`} className="hover:text-brand-700">{store.phone}</a></p>}
          <p>✉️ <a href={`mailto:${store.email}`} className="hover:text-brand-700">{store.email}</a></p>
        </address>
      </div>
      <form onSubmit={send} className="space-y-3 rounded-2xl bg-white p-5 shadow-soft">
        <p className="font-semibold">{viaWa ? "Message us on WhatsApp" : "Send us an email"}</p>
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="input" />
        <textarea required rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Your question / message" className="input" />
        {viaWa ? (
          <button className="btn w-full bg-[#25D366] text-white hover:brightness-95">💬 Send on WhatsApp</button>
        ) : (
          <button className="btn-primary w-full">✉️ Send email</button>
        )}
        <p className="text-xs text-stone-500">
          This opens {viaWa ? "WhatsApp" : "your email app"} with your message filled in — just press Send.
        </p>
      </form>
    </div>
  );
}
