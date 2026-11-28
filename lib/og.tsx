// Social share / Google image cards (next/og). Emoji ke bajaye shapes — build ke waqt koi bahar ka download nahi.
import { ImageResponse } from "next/og";
import { store } from "./config";

export const ogSize = { width: 1200, height: 630 };

// satori gradient mein hsl() nahi samajhta — hex mein badlo
function hex(h: number, s: number, l: number) {
  s /= 100; l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))))).toString(16).padStart(2, "0");
  return `#${f(0)}${f(8)}${f(4)}`;
}

const House = ({ size = 64 }: { size?: number }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.22, background: "linear-gradient(135deg,#d88b42,#86461a)", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 40 40">
      <path d="M4 18 20 5l16 13" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 16v18h22V16" fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
      <rect x="16" y="23" width="8" height="11" fill="#fff" />
    </svg>
  </div>
);

export function ogCard(opts: { title: string; subtitle?: string; price?: string; oldPrice?: string; badge?: string; hue?: number }) {
  const hue = opts.hue ?? 28;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64,
        background: `linear-gradient(120deg, ${hex(hue, 70, 95)}, ${hex(hue, 55, 82)})`, color: "#1c1917", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <House />
          <div style={{ fontSize: 40, fontWeight: 800, color: "#86461a" }}>{store.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {opts.badge && <div style={{ display: "flex", alignSelf: "flex-start", background: "#e11d48", color: "#fff", padding: "8px 22px", borderRadius: 999, fontSize: 30, fontWeight: 700 }}>{opts.badge}</div>}
          <div style={{ fontSize: opts.title.length > 28 ? 68 : 84, fontWeight: 800, lineHeight: 1.05, maxWidth: 1000 }}>{opts.title}</div>
          {opts.subtitle && <div style={{ fontSize: 32, color: "#57534e", maxWidth: 1000 }}>{opts.subtitle}</div>}
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          {opts.price ? (
            <div style={{ display: "flex", alignItems: "baseline", gap: 20 }}>
              <div style={{ fontSize: 64, fontWeight: 800, color: "#5f3214" }}>{opts.price}</div>
              {opts.oldPrice && <div style={{ fontSize: 36, color: "#78716c", textDecoration: "line-through" }}>{opts.oldPrice}</div>}
            </div>
          ) : <div style={{ fontSize: 30, color: "#5f3214" }}>Cash on Delivery · Poore Pakistan mein delivery</div>}
          <div style={{ fontSize: 28, color: "#78716c" }}>{store.url.replace("https://", "")}</div>
        </div>
      </div>
    ),
    ogSize
  );
}
