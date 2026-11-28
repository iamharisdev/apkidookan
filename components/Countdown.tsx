"use client";
import { useEffect, useState } from "react";

// Aaj raat 12 baje tak ka countdown (har din naya)
export default function Countdown() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      const end = new Date();
      end.setHours(24, 0, 0, 0);
      setLeft(Math.max(0, end.getTime() - Date.now()));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const s = Math.floor((left ?? 0) / 1000);
  const parts = [["Ghante", Math.floor(s / 3600)], ["Minute", Math.floor((s % 3600) / 60)], ["Second", s % 60]] as const;
  return (
    <div className="flex gap-2" aria-label="Deal khatam hone mein waqt">
      {parts.map(([label, v]) => (
        <div key={label} className="min-w-[64px] rounded-xl bg-white/10 px-3 py-2 text-center backdrop-blur">
          <span key={v} className="block animate-fade-up text-2xl font-extrabold tabular-nums">{left === null ? "--" : String(v).padStart(2, "0")}</span>
          <span className="text-[10px] uppercase tracking-wider text-brand-200">{label}</span>
        </div>
      ))}
    </div>
  );
}
