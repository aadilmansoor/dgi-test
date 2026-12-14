// Server-only: sends mail through Resend's HTTP API (no SDK needed).
// RESEND_API_KEY is a secret; NOTIFY_EMAIL is where the team's alerts go.
const FROM = "Decograph Interiors <no-reply@mail.decographinteriors.com>";
const REPLY_TO = "info@decographinteriors.com";

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const isEmail = (s) => typeof s === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim()) && s.length <= 320;

// Email layout matching the website: red logo on white, burgundy headings,
// uppercase eyebrow, dark footer. Tables and inline styles only, for
// Outlook and Gmail. Images load from the live site.
const SITE = "https://www.decographinteriors.com";
const RED = "#721b24";
const FONT = "'Century Gothic','Didact Gothic',Futura,Arial,sans-serif";

// Label/value rows (e.g. the submitted form), values escaped.
export const rows = (fields) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:8px 0 0">${fields
    .filter(([, v]) => v)
    .map(
      ([k, v]) => `<tr>
<td style="padding:12px 0;border-bottom:1px solid #eeeeee;width:120px;vertical-align:top;font-family:${FONT};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#888888">${esc(k)}</td>
<td style="padding:12px 0;border-bottom:1px solid #eeeeee;vertical-align:top;font-family:${FONT};font-size:15px;line-height:1.6;color:#1a1a1a;white-space:pre-wrap">${esc(v)}</td>
</tr>`
    )
    .join("")}</table>`;

export const p = (html) =>
  `<p style="margin:0 0 16px;font-family:${FONT};font-size:15px;line-height:1.7;color:#4b4b4b">${html}</p>`;

export const button = (label, href) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 4px"><tr><td style="background:${RED};border-radius:999px">
<a href="${href}" style="display:inline-block;padding:13px 30px;font-family:${FONT};font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#ffffff;text-decoration:none">${esc(label)}</a>
</td></tr></table>`;

export const layout = ({ eyebrow, title, body, preheader = "" }) => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#f4f4f4">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff">
  <tr><td align="center" style="padding:32px 40px 24px;border-bottom:1px solid #eeeeee">
    <a href="${SITE}"><img src="${SITE}/images/logo-red.png" width="140" alt="Decograph Interiors" style="display:block;width:140px;height:auto;border:0"></a>
  </td></tr>
  <tr><td style="padding:40px 40px 36px">
    <p style="margin:0 0 12px;font-family:${FONT};font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#888888">${esc(eyebrow)}</p>
    <h1 style="margin:0 0 14px;font-family:${FONT};font-size:26px;line-height:1.25;font-weight:normal;color:${RED}">${esc(title)}</h1>
    <div style="width:48px;height:2px;background:${RED};margin:0 0 28px;line-height:2px;font-size:0">&nbsp;</div>
    ${body}
  </td></tr>
  <tr><td style="background:#030712;padding:32px 40px">
    <img src="${SITE}/images/logo.png" width="110" alt="Decograph Interiors" style="display:block;width:110px;height:auto;border:0;margin:0 0 18px">
    <p style="margin:0 0 6px;font-family:${FONT};font-size:13px;line-height:1.6;color:#9ca3af">Full-service interior design and fit-out studio, Dubai, United Arab Emirates</p>
    <p style="margin:0;font-family:${FONT};font-size:13px;line-height:1.8;color:#9ca3af">
      <a href="tel:+971563970724" style="color:#d1d5db;text-decoration:none">+971 56 397 0724</a> &nbsp;·&nbsp;
      <a href="mailto:info@decographinteriors.com" style="color:#d1d5db;text-decoration:none">info@decographinteriors.com</a> &nbsp;·&nbsp;
      <a href="${SITE}" style="color:#d1d5db;text-decoration:none">decographinteriors.com</a>
    </p>
  </td></tr>
</table>
</td></tr></table>
</body></html>`;

// Failures are logged, not thrown: the form is already saved by then.
export async function sendEmail({ to, subject, html, replyTo = REPLY_TO }) {
  if (!process.env.RESEND_API_KEY) {
    console.error("RESEND_API_KEY is not set; email not sent:", subject);
    return;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to, subject, html, reply_to: replyTo }),
    });
    if (!res.ok) console.error("Resend error", res.status, await res.text());
  } catch (e) {
    console.error("Resend request failed", e);
  }
}

export const notifyTo = () => process.env.NOTIFY_EMAIL || REPLY_TO;
