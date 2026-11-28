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

## Customize
- Store name, phone, WhatsApp, shipping: `lib/config.ts`
- Products & categories: `/admin` panel (ya `lib/products.json`)
- Real images: `components/ProductImage.tsx` mein `next/image` laga dein
- Real orders: `app/checkout/page.tsx` → `submit()` mein apni API / Stripe call
- Colors: `tailwind.config.ts` → `brand`
