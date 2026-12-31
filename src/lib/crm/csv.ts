/* Facebook exports are UTF-16 with tabs, other tables are usually UTF-8 with commas. Both work. */
export function decodeTable(buf: ArrayBuffer): string {
  const b = new Uint8Array(buf);
  const kind = b[0] === 0xff && b[1] === 0xfe ? "utf-16le" : b[0] === 0xfe && b[1] === 0xff ? "utf-16be" : "utf-8";
  return new TextDecoder(kind).decode(b).replace(/^\uFEFF/, "");
}

export function parseTable(text: string): Record<string, string>[] {
  const head = text.slice(0, text.indexOf("\n") < 0 ? undefined : text.indexOf("\n"));
  const sep = ["\t", ";", ","].reduce((a, c) => (head.split(c).length > head.split(a).length ? c : a), ",");
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && !cell) quoted = true;
    else if (c === sep) { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [names = [], ...rest] = rows;
  const keys = names.map((n) => n.trim().toLowerCase());
  return rest.filter((r) => r.some((c) => c.trim())).map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? "").trim()])));
}

/** A table that Excel opens. Text that looks like a formula stays text. */
export function makeCsv(head: string[], rows: (string | number | null | undefined)[][]): string {
  const cell = (v: string | number | null | undefined) => {
    if (v == null) return "";
    if (typeof v === "number") return String(v);
    const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
    return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  return `\uFEFF${[head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n")}\r\n`;
}
