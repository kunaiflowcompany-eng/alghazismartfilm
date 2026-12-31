import { getQuote, getSettings } from "@/lib/crm/data";
import { currentMember } from "@/lib/crm/db";
import { quoteResponse } from "@/lib/crm/pdf";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await currentMember();
  if (!me || me === "denied") return new Response("Sign in first", { status: 401 });
  const id = Number((await params).id);
  const quote = Number.isSafeInteger(id) && id > 0 ? await getQuote(id) : null;
  if (!quote) return new Response("This quote does not exist", { status: 404 });
  return quoteResponse({ ...quote, trn: (await getSettings()).quote.trn });
}
