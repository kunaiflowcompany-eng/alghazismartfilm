export type Alert = {
  kind: "quote" | "visit" | "booking" | "order" | "contact";
  reference: string;
  /** Empty for a car tint booking, which does not ask for it */
  name: string;
  phone: string;
  email?: string;
  product: string;
  emirate?: string;
  rows: [string, string][];
  total?: string;
  /** False when the database could not be reached: then this email is the only copy */
  saved: boolean;
};

const esc = (v: string) =>
  v.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

const font = "font-family:Inter,'Segoe UI',Helvetica,Arial,sans-serif;";
const titles = {
  order: "New order",
  quote: "New quote request",
  visit: "New site visit request",
  booking: "New car tint booking",
  contact: "New message",
};

/** Table layout and inline styles, because mail apps need them. */
export function renderAlert(a: Alert, now = new Date()) {
  const title = titles[a.kind];
  const received = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dubai",
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(now);
  const reply = `https://wa.me/${a.phone.replace(/\D/g, "")}?text=${encodeURIComponent(
    `Hello${a.name ? ` ${a.name}` : ""}, this is Al Ghazi Smart Film about your ${a.product} request (${a.reference}).`,
  )}`;

  const rows: [string, string][] = [
    ...(a.name ? [["Name", a.name] as [string, string]] : []),
    ["Phone", a.phone],
    ...(a.email ? [["Email", a.email] as [string, string]] : []),
    ...(a.emirate ? [["Location", a.emirate] as [string, string]] : []),
    ["Product", a.product],
    ...a.rows,
  ];

  const button = (href: string, label: string, solid: boolean) =>
    `<a href="${esc(href)}" style="${font}display:inline-block;margin:0 8px 10px 0;padding:13px 22px;border:1px solid ${solid ? "#1a8f4a" : "#171a1d"};border-radius:3px;font-size:15px;font-weight:600;text-decoration:none;${solid ? "background:#1a8f4a;color:#ffffff;" : "background:#ffffff;color:#171a1d;"}">${label}</a>`;

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
<body style="margin:0;padding:0;background:#f7f5f0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f5f0;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;">
<tr><td style="${font}padding:20px 28px;background:#111315;border-bottom:4px solid #f47c00;font-size:18px;font-weight:700;color:#ffffff;">AL GHAZI <span style="color:#f47c00;">SMART FILM</span></td></tr>
<tr><td style="padding:28px 28px 12px;">
<h1 style="${font}margin:0 0 6px;font-size:26px;line-height:32px;color:#111315;">${title}</h1>
<p style="${font}margin:0 0 22px;font-size:14px;line-height:21px;color:#55595e;">Number ${esc(a.reference)}, received ${esc(received)} (Dubai time)</p>
${a.total ? `<p style="${font}margin:0 0 22px;padding:16px 18px;background:#f7f5f0;font-size:15px;color:#55595e;">Estimate<br><strong style="font-size:28px;line-height:36px;color:#f47c00;">${esc(a.total)}</strong></p>` : ""}
${a.saved ? "" : `<p style="${font}margin:0 0 22px;padding:14px 18px;background:#fff1e2;border-left:4px solid #f47c00;font-size:15px;line-height:22px;color:#111315;">The website database could not be reached, so this email is the only copy. Please keep it.</p>`}
${button(reply, "Reply on WhatsApp", true)}${button(`tel:${a.phone}`, "Call customer", false)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0 20px;">${rows
    .map(
      ([k, v]) =>
        `<tr><td valign="top" width="36%" style="${font}padding:10px 12px 10px 0;border-bottom:1px solid #e4e1da;font-size:14px;line-height:21px;color:#55595e;">${esc(k)}</td><td valign="top" style="${font}padding:10px 0;border-bottom:1px solid #e4e1da;font-size:15px;line-height:21px;color:#111315;word-break:break-word;">${esc(v).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("")}</table>
</td></tr></table></td></tr></table></body></html>`;

  const text = [
    `${title} ${a.reference}`,
    `Received ${received} (Dubai time)`,
    a.saved ? "" : "The website database could not be reached. This email is the only copy.",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    a.total ? `Estimate: ${a.total}` : "",
    `Reply on WhatsApp: ${reply}`,
  ]
    .filter(Boolean)
    .join("\n");

  const subject = `${title} ${a.reference}: ${a.product}${a.emirate ? `, ${a.emirate}` : ""}`;
  return { subject: subject.replace(/[\r\n]+/g, " "), html, text };
}
