import { after, NextResponse } from "next/server";
import { products } from "@/content/products";
import { sendAlert } from "@/lib/alert";
import type { Alert } from "@/lib/alert-email";
import { normalisePhone } from "@/lib/leads";
import { estimateFilm, filmPrices, formatAed, isFilmColour } from "@/lib/smart-film";
import { insertRow } from "@/lib/supabase";
import { carNames, homeProduct, isCar, isShade, tintProduct, UAE_LIMIT } from "@/lib/tint";

export const runtime = "nodejs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PRODUCTS = [...products.map((p) => p.name), tintProduct, homeProduct, "Not sure yet"];
/** The car tint booking asks for no name, and the table needs one */
const NO_NAME = "Not given";

/* A small brake on repeated sends from one address. Per server process only. */
const recent = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  hits.push(now);
  if (recent.size > 5000) recent.clear();
  recent.set(ip, hits);
  return hits.length > 12;
}

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const bad = (error: string) => NextResponse.json({ error }, { status: 400 });

/**
 * Every order, quote request and contact message arrives here.
 *
 * It is saved in Supabase and emailed to the owner. If one of the two is down
 * the other still carries the lead; only when both fail does the visitor see an
 * error, with WhatsApp offered as the way through.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return bad("Invalid request");
  }
  if (!body || typeof body !== "object") return bad("Invalid request");

  const requestId = text(body.requestId, 40).toLowerCase();
  if (!UUID.test(requestId)) return bad("Invalid request");
  const reference = `AG-${requestId.replace(/-/g, "").slice(0, 6).toUpperCase()}`;

  // Hidden field that only bots fill in
  if (text(body.website, 200)) return NextResponse.json({ reference });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tooMany(ip)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const locale = body.locale === "ar" ? "ar" : "en";
  const page = text(body.page, 120);
  const name = body.kind === "booking" ? NO_NAME : text(body.name, 120);
  const phone = normalisePhone(text(body.phone, 40));
  if (!name) return bad("Name is missing");
  if (!phone) return bad("Phone number is not valid");

  let alert: Omit<Alert, "saved">;
  let table: "leads" | "enquiries" = "leads";
  let row: Record<string, unknown>;

  if (body.kind === "contact") {
    const email = text(body.email, 200);
    const product = text(body.product, 120);
    const message = text(body.message, 4000);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad("Email is not valid");
    if (!product) return bad("Product is missing");
    table = "enquiries";
    row = { id: requestId, name, phone, email, product, message: message || null, locale };
    alert = {
      kind: "contact",
      reference,
      name,
      phone,
      email,
      product,
      rows: message ? [["Message", message]] : [],
    };
  } else {
    const emirate = text(body.emirate, 60);
    if (!emirate) return bad("Location is missing");
    const base = { request_id: requestId, reference, name, phone, emirate, page, locale };

    if (body.kind === "order") {
      if (!isFilmColour(body.colour)) return bad("Colour is not valid");
      const installation = body.installation !== false;
      const e = estimateFilm(Number(body.sqm), installation);
      if (e.area <= 0) return bad("Size is not valid");
      const colour = body.colour[0].toUpperCase() + body.colour.slice(1);
      row = {
        ...base,
        kind: "order",
        product: "Smart Film",
        colour,
        installation,
        area_sqm: e.area,
        transformers: e.transformers,
        estimate_aed: e.total,
      };
      alert = {
        kind: "order",
        reference,
        name,
        phone,
        emirate,
        product: "Smart Film",
        rows: [
          ["Colour", colour],
          ["Size", `${e.area} sq.m`],
          ["Installation", installation ? "Yes, by our team" : "No, film only"],
          ["Film", `${e.area} sq.m × AED ${e.rate} = ${formatAed(e.film)}`],
          ["Transformers", `${e.transformers} × AED ${filmPrices.transformer} = ${formatAed(e.power)}`],
          ["Payment", "Cash on delivery"],
        ],
        total: formatAed(e.total),
      };
    } else if (body.kind === "quote") {
      const product = text(body.product, 120);
      if (!PRODUCTS.includes(product)) return bad("Product is not valid");
      const visit = body.visit === true;
      // The table has no column for these details, so they are part of the product text
      row = { ...base, kind: "quote", product: visit ? `${product}, site visit` : product };
      alert = {
        kind: visit ? "visit" : "quote",
        reference,
        name,
        phone,
        emirate,
        product,
        rows: visit ? [["Wants", "A site visit"]] : [],
      };
    } else if (body.kind === "booking") {
      if (!isCar(body.car)) return bad("Car is not valid");
      if (!isShade(body.shade)) return bad("Shade is not valid");
      const car = carNames[body.car];
      const shade = Number(body.shade);
      row = { ...base, kind: "quote", product: `${tintProduct} (${car}, ${shade}%)` };
      alert = {
        kind: "booking",
        reference,
        name: "",
        phone,
        emirate,
        product: tintProduct,
        rows: [
          ["Car", car],
          ["Shade", `${shade}% light${shade < UAE_LIMIT ? ` (darker than the reported UAE limit of ${UAE_LIMIT}%)` : ""}`],
        ],
      };
    } else return bad("Invalid request");
  }

  const saved = await insertRow(table, row);

  if (saved) {
    // A contact message is already emailed by the Make automation that watches
    // `enquiries`; sending it here too would reach the owner twice.
    if (alert.kind !== "contact") after(() => sendAlert({ ...alert, saved: true }));
    return NextResponse.json({ reference });
  }
  if (await sendAlert({ ...alert, saved: false })) return NextResponse.json({ reference });
  return NextResponse.json({ error: "Could not be saved" }, { status: 503 });
}
