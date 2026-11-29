# ApkiDookan — Next.js E-commerce (Dummy)

Next.js 14 (App Router) + TypeScript + Tailwind. Sab data dummy hai, koi backend nahi chahiye.

## Run
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```
Deploy: GitHub pe push karein → Vercel pe import karein. Koi env var nahi chahiye.

## Features
- Home (hero, categories, featured, deals)
- Shop: search, category filter, price slider, in-stock filter, sorting
- Product detail (specs, qty, Buy now, related products), SSG
- Cart + Wishlist (localStorage mein save hota hai)
- Checkout: COD / Card / JazzCash-Easypaisa (dummy), free-shipping threshold
- Order success, About, Contact (WhatsApp link), 404

## Admin panel (`/admin`)
Products add/remove, price, discount (ek product ya poori category par), stock, featured, categories — sab `/admin` se.
Koi database / alag backend nahi: data `lib/products.json` mein hai.

**Kaise kaam karta hai:** Admin "Save & Publish" dabata hai → app GitHub repo mein `lib/products.json` commit karti hai
→ Vercel khud redeploy karta hai → 1–2 minute mein website par naye prices/products.
Local dev mein (`GITHUB_TOKEN` na ho) seedha file mein save hota hai.

**Vercel setup** (Project → Settings → Environment Variables), `.env.example` dekhein:
- `ADMIN_PASSWORD` — lamba, mazboot password (sirf aapko pata ho)
- `GITHUB_TOKEN` — GitHub → Settings → Developer settings → Fine-grained token →
  sirf is repo, permission **Contents: Read and write**
- `GITHUB_REPO` / `GITHUB_BRANCH` — optional (Vercel par khud detect hote hain)

Local: `.env.local` mein `ADMIN_PASSWORD=...` likhein, phir http://localhost:3000/admin

## Orders (`/admin/orders`)
- Checkout par order **asli** save hota hai (prices server par dobara hisaab hoti hain).
- Orders repo ki `data` branch mein har mahine ki alag **encrypted** file mein (`orders/2026-11.json`) — customer ka phone/address koi nahi parh sakta.
- Admin: naye orders, status (Naya → Confirmed → Dispatched → Delivered / Cancelled), courier/tracking, "paisa mil gaya", andar ka note,
  customer ko WhatsApp (har status ka message tayyar), address copy.
- **Email:** naye order par admin ko email (order ki poori detail + admin panel ka link). Vercel mein set karein:
  `SMTP_USER` (Gmail), `SMTP_PASS` (Gmail **App Password** — Google Account → Security → 2-Step Verification → App passwords),
  optional `ORDER_EMAIL_TO`. Email fail ho to bhi order save rehta hai.
- Card / JazzCash: koi online payment nahi — admin order ke baad WhatsApp par payment details bhejta hai.

## Customer reviews (`/admin/reviews`)
1. Admin product chun kar customer ke liye **private link** banata hai (WhatsApp par bhej sakta hai).
   Link sirf ek dafa chalta hai, 30 din mein expire. Bina link ke form nahi khulta.
2. Customer stars + review bhejta hai → admin panel mein "Naye reviews" mein aata hai.
3. Admin **Approve** kare to website par (product page + home) 1–2 minute mein dikhta hai.

Pending reviews repo ki `data` branch mein **encrypted** rehte hain (repo public hai, koi parh na sake).
`vercel.json` ki wajah se `data` branch par deploy nahi hota.
⚠️ `ADMIN_PASSWORD` badalne se pehle pending reviews approve/reject kar lein — warna wo khul nahi sakenge.

## Customize
- Store name, phone, WhatsApp, shipping: `lib/config.ts`
- Products & categories: `/admin` panel (ya `lib/products.json`)
- Real images: `components/ProductImage.tsx` mein `next/image` laga dein
- Real orders: `app/checkout/page.tsx` → `submit()` mein apni API / Stripe call
- Colors: `tailwind.config.ts` → `brand`

## SEO + GEO
- Har page ka apna title / description / canonical, share image (`opengraph-image`), `sitemap.xml`, `robots.txt`, `manifest`.
- Structured data (JSON-LD): OnlineStore (pata, phone), WebSite search, Product (price, stock, delivery, return policy,
  sirf **asli** reviews ki rating), BreadcrumbList, ItemList (categories), FAQPage.
- Category pages: `/category/<id>` (text `lib/seo.ts` mein). FAQ: `/faq` (sawal `lib/seo.ts` → `faqs`).
- GEO (AI search): `/llms.txt` (dukaan + products + FAQ ka khulasa), AI bots ko `robots.txt` mein ijazat.
- ⚠️ `lib/config.ts` mein **asli** phone, WhatsApp, email, pata, Google Maps lat/lng aur social links daalein.
- Google Search Console: `GOOGLE_SITE_VERIFICATION` env var (HTML tag ka code), phir sitemap submit karein.

## Security
- Security headers (CSP, clickjacking block, HSTS, nosniff, Referrer/Permissions-Policy) — `next.config.mjs`.
- Admin: password + signed httpOnly cookie, har admin action server par dobara check. Login: ek IP se 15 min mein 5 koshishein.
- Orders / reviews spam: honeypot + har IP ki hadd. Prices server par dobara hisaab.
- Private data (orders, pending reviews) public repo mein **encrypted**. Taala `APP_SECRET` se (na ho to `ADMIN_PASSWORD`).
- ⚠️ `APP_SECRET` ek dafa lagane ke baad na hatayein/badlein — warna purane orders nahi khulenge.
- Aur mazboot karne ke liye: Vercel → Firewall → rate limit rule (`/admin/login`, `/checkout`), GitHub / Vercel / Gmail par 2FA,
  GitHub token ki expiry, aur repo **private** karna (Settings → Danger Zone → Change visibility).
