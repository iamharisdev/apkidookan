"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { store } from "@/lib/config";

// WhatsApp chat + "upar jayen" button
export default function FloatingButtons() {
  const [top, setTop] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    const on = () => setTop(window.scrollY > 600);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  if (pathname.startsWith("/admin") || pathname.startsWith("/review")) return null;
  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-center gap-3">
      <button onClick={() => window.scrollTo({ top: 0 })} aria-label="Upar jayen"
        className={`flex h-11 w-11 items-center justify-center rounded-full bg-white text-lg shadow-lift transition duration-300 hover:-translate-y-1 ${top ? "opacity-100" : "pointer-events-none translate-y-4 opacity-0"}`}>↑</button>
      {store.whatsapp && <a href={`https://wa.me/${store.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp par baat karein"
        className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lift transition hover:scale-110">
        <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-30" />
        <svg viewBox="0 0 24 24" className="relative h-7 w-7 fill-current" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3M12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8M20.5 3.5A11.8 11.8 0 0 0 1.9 17.7L.2 24l6.4-1.7A11.8 11.8 0 0 0 24 12c0-3.2-1.2-6.1-3.5-8.5"/></svg>
      </a>}
    </div>
  );
}
