"use client";
import { useState } from "react";
import { store } from "@/lib/config";
export default function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <div className="container-x grid max-w-4xl gap-8 py-12 md:grid-cols-2">
      <div>
        <h1 className="text-3xl font-bold">Contact us</h1>
        <p className="mt-3 text-stone-600">Koi sawal? Hum se rabta karein.</p>
        <div className="mt-6 space-y-2 text-sm">
          <p>📍 {store.address}</p><p>📞 {store.phone}</p><p>✉️ {store.email}</p>
        </div>
        <a href={`https://wa.me/${store.whatsapp}?text=${encodeURIComponent("Assalam o Alaikum, mujhe order ke baare mein poochna hai")}`} target="_blank" className="btn mt-6 bg-green-600 text-white hover:bg-green-700">WhatsApp us</a>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
        {sent ? <p className="py-10 text-center font-medium text-green-700">✓ Message mil gaya, hum jaldi reply karenge.</p> : (<>
          <input required placeholder="Name" className="input" />
          <input required type="email" placeholder="Email" className="input" />
          <textarea required rows={4} placeholder="Message" className="input" />
          <button className="btn-primary w-full">Send message</button>
        </>)}
      </form>
    </div>
  );
}
