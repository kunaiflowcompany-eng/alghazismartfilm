import "server-only";
import { Document, Font, Image, Page, renderToBuffer, StyleSheet, Text, View } from "@react-pdf/renderer";
import { contact, site } from "@/content/site";
import { barlow800, inter400, inter600, logo, plex400, plex600 } from "./pdf-assets";
import type { Quote } from "./types";

Font.register({ family: "Barlow", src: barlow800 });
Font.register({ family: "Inter", fonts: [{ src: inter400, fontWeight: 400 }, { src: inter600, fontWeight: 600 }] });
Font.register({ family: "Plex", fonts: [{ src: plex400, fontWeight: 400 }, { src: plex600, fontWeight: 600 }] });
Font.registerHyphenationCallback((word) => [word]);

const text = ["Inter", "Plex"] as unknown as string;
const s = StyleSheet.create({
  page: { padding: "42 46 74", fontFamily: text, fontSize: 10.5, color: "#171A1D", lineHeight: 1.45 },
  big: { fontFamily: "Barlow", fontSize: 30, lineHeight: 1.1 },
  mut: { color: "#55595E" },
  row: { flexDirection: "row" },
  strong: { fontWeight: 600 },
});
const money = (n: number) => Number(n).toLocaleString("en-US", { minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2 });
const day = (v: string) => new Date(v.length === 10 ? `${v}T12:00:00Z` : v).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dubai" });

export type QuotePdf = Pick<Quote, "number" | "name" | "emirate" | "items" | "subtotal" | "vat_percent" | "vat" | "total" | "valid_until" | "terms" | "created_at"> & { trn?: string | null };

function QuoteDocument({ q }: { q: QuotePdf }) {
  const col = [{ flex: 1 }, { width: 80, textAlign: "right" as const }, { width: 80, textAlign: "right" as const }, { width: 90, textAlign: "right" as const }];
  const vat = Number(q.vat) > 0;
  return (
    <Document title={`Quote ${q.number}`} author={site.name}>
      <Page size="A4" style={s.page}>
        <View style={[s.row, { justifyContent: "space-between", alignItems: "flex-end", borderBottom: "3 solid #171A1D", paddingBottom: 16 }]}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image src={logo} style={{ width: 118 }} />
          <View style={{ alignItems: "flex-end" }}>
            <Text style={s.big}>Quote {q.number}</Text>
            <Text style={[s.mut, { marginTop: 6 }]}>{day(q.created_at)}{q.valid_until ? `, valid until ${day(q.valid_until)}` : ""}</Text>
          </View>
        </View>

        <View style={{ marginTop: 20, marginBottom: 22 }}>
          <Text style={s.mut}>For</Text>
          <Text style={[s.strong, { fontSize: 14, marginTop: 3, lineHeight: 1.5 }]}>{q.name}</Text>
          {q.emirate ? <Text style={{ marginTop: 5 }}>{q.emirate}, United Arab Emirates</Text> : null}
        </View>

        <View style={[s.row, s.mut, { paddingBottom: 6, borderBottom: "1 solid #171A1D" }]}>
          {["What", "Amount", "AED each", "AED"].map((h, i) => <Text key={h} style={col[i]}>{h}</Text>)}
        </View>
        {q.items.map((i, n) => (
          <View key={n} wrap={false} style={[s.row, { paddingVertical: 9, borderBottom: "0.7 solid #D5D3CD" }]}>
            <Text style={[col[0], s.strong, { paddingRight: 10 }]}>{i.label}</Text>
            <Text style={col[1]}>{money(i.qty)} {i.unit}</Text>
            <Text style={col[2]}>{money(i.price)}</Text>
            <Text style={[col[3], s.strong]}>{money(i.amount)}</Text>
          </View>
        ))}

        <View wrap={false} style={{ marginLeft: "auto", width: 250, marginTop: 14 }}>
          {vat ? (
            <>
              <View style={[s.row, { justifyContent: "space-between" }]}><Text style={s.mut}>Before VAT</Text><Text>{money(q.subtotal)}</Text></View>
              <View style={[s.row, { justifyContent: "space-between" }]}><Text style={s.mut}>VAT {Number(q.vat_percent)}%</Text><Text>{money(q.vat)}</Text></View>
            </>
          ) : null}
          <View style={[s.row, { justifyContent: "space-between", alignItems: "center", borderTop: "3 solid #F47C00", marginTop: 8, paddingTop: 8 }]}>
            <Text style={[s.strong, { fontSize: 13 }]}>Total</Text>
            <Text style={s.big}>AED {money(q.total)}</Text>
          </View>
        </View>

        {q.terms ? (
          <View style={{ marginTop: 26 }}>
            <Text style={[s.strong, { marginBottom: 4 }]}>Terms</Text>
            {q.terms.split("\n").filter((l) => l.trim()).map((l, n) => <Text key={n} style={{ marginBottom: 2 }}>{l}</Text>)}
          </View>
        ) : null}

        <View fixed style={[s.row, s.mut, { position: "absolute", left: 46, right: 46, bottom: 30, borderTop: "0.7 solid #D5D3CD", paddingTop: 9, justifyContent: "space-between", fontSize: 9.5 }]}>
          <View>
            <Text>{contact.address.line1}, {contact.address.line2}, {contact.address.city}</Text>
            {q.trn ? <Text>TRN {q.trn}</Text> : null}
          </View>
          <Text>{contact.phone.display}   {site.url.replace("https://", "")}</Text>
        </View>
      </Page>
    </Document>
  );
}

export async function quoteResponse(q: QuotePdf) {
  const pdf = await renderToBuffer(<QuoteDocument q={q} />);
  return new Response(new Uint8Array(pdf), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="Al Ghazi quote ${q.number}.pdf"`, "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" },
  });
}
