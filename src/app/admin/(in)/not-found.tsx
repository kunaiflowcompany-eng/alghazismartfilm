import Link from "next/link";

export default function NotHere() {
  return (
    <div style={{ maxWidth: 520 }}>
      <h1>This is not here any more</h1>
      <p className="mut" style={{ margin: "8px 0 18px", fontSize: 16.5 }}>It was deleted, or the link is not complete.</p>
      <Link className="b go" href="/admin/leads">See all leads</Link>
    </div>
  );
}
