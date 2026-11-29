// Sirf server par. Naye order par admin ko email — aap ke apne Gmail (ya kisi bhi SMTP) se.
// Env: SMTP_USER, SMTP_PASS (Gmail "App Password"), ORDER_EMAIL_TO (optional, default SMTP_USER)
import nodemailer from "nodemailer";
import { formatPrice, store } from "./config";
import { payLabel, type Order } from "./orders";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function mailConfigured() {
  return !!(process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function sendNewOrderEmail(o: Order, adminUrl: string) {
  if (!mailConfigured()) return { sent: false, reason: "SMTP not configured" };
  const port = Number(process.env.SMTP_PORT || 465);
  const t = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });

  const rows = o.items
    .map((i) => `<tr><td style="padding:6px 0">${esc(i.icon)} ${esc(i.name)} × ${i.qty}</td><td style="padding:6px 0;text-align:right">${formatPrice(i.price * i.qty)}</td></tr>`)
    .join("");
  const c = o.customer;
  const html = `
  <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#1c1917">
    <h2 style="color:#86461a;margin-bottom:4px">🛒 New order received! ${esc(o.id)}</h2>
    <p style="margin-top:0;color:#78716c">${new Date(o.createdAt).toLocaleString("en-PK", { timeZone: "Asia/Karachi" })}</p>
    <table style="width:100%;border-collapse:collapse;border-top:1px solid #eee;border-bottom:1px solid #eee">${rows}</table>
    <p style="text-align:right;margin:8px 0">Shipping: ${o.shipping ? formatPrice(o.shipping) : "FREE"}<br><b style="font-size:18px">Total: ${formatPrice(o.total)}</b></p>
    <p><b>Payment:</b> ${esc(payLabel[o.payment])}</p>
    <h3 style="margin-bottom:4px">Customer</h3>
    <p style="margin-top:0;line-height:1.6">
      <b>${esc(c.name)}</b><br>📞 ${esc(c.phone)}${c.email ? `<br>✉️ ${esc(c.email)}` : ""}<br>
      📍 ${esc(c.address)}, ${esc(c.city)}${c.postal ? ` ${esc(c.postal)}` : ""}
      ${c.notes ? `<br>📝 <i>${esc(c.notes)}</i>` : ""}
    </p>
    <p><a href="${esc(adminUrl)}" style="display:inline-block;background:#a85a20;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold">View order in admin panel →</a></p>
  </div>`;

  const text = `New order ${o.id}\nTotal: ${formatPrice(o.total)} (${payLabel[o.payment]})\n${c.name}, ${c.phone}\n${c.address}, ${c.city}\n\n` +
    o.items.map((i) => `- ${i.name} × ${i.qty}`).join("\n") + `\n\n${adminUrl}`;

  await t.sendMail({
    from: `"${store.name} Orders" <${process.env.SMTP_USER}>`,
    to: process.env.ORDER_EMAIL_TO || process.env.SMTP_USER,
    replyTo: c.email || undefined,
    subject: `🛒 New order ${o.id} — ${formatPrice(o.total)} — ${c.name} (${c.city})`,
    text,
    html,
  });
  return { sent: true };
}
