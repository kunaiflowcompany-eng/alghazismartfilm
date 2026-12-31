import Link from "next/link";
import { callReason, priceText, sinceText, sizeText, whenText, type LeadRow } from "@/lib/crm/types";
import { LeadButtons } from "./LeadActions";

export function Price({ lead }: { lead: LeadRow }) {
  const p = priceText(lead);
  return <div className={`d${p && !p.exact ? " range" : ""}`}>{p && <><span className="aed">AED</span>{p.text}</>}</div>;
}
/** One person on the Today page: who, why, how much, and the two buttons */
export function LeadLine({ lead }: { lead: LeadRow }) {
  return (
    <div className="row">
      <div><Link className="nm" href={`/admin/leads/${lead.id}`}>{lead.name}</Link><em>{callReason(lead)}</em></div>
      <div>{[sizeText(lead), lead.emirate].filter(Boolean).join(", ") || "No details yet"}<em>{lead.hot_since ? `Waiting ${sinceText(lead.hot_since)}` : `Came ${whenText(lead.created_at).replace(/^[TY]/, (c) => c.toLowerCase())}`}</em></div>
      <Price lead={lead} />
      <div className="bt"><LeadButtons lead={lead} /></div>
    </div>
  );
}
