import { publicDb } from "@/lib/crm/db";
import { quoteResponse, type QuotePdf } from "@/lib/crm/pdf";

/** The link a customer gets in WhatsApp. It opens the quote as a PDF. */
export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const missing = () => new Response("This quote link does not work any more. Please ask us for a new one.", { status: 404, headers: { "X-Robots-Tag": "noindex" } });
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(token)) return missing();
  const { data, error } = await publicDb().rpc("crm_public_quote", { p_token: token });
  if (error) {
    console.error("Quote link:", error.message);
    return new Response("Please try again in a minute.", { status: 503 });
  }
  return data ? quoteResponse(data as QuotePdf) : missing();
}
