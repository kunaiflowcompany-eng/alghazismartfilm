"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Ic } from "./icons";

/** Search box. On any page it opens the leads list with the result. */
export function Search({ live }: { live?: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const timer = useRef(0);
  const go = (v: string) => {
    const next = new URLSearchParams(live ? params : undefined);
    if (v.trim()) next.set("q", v.trim()); else next.delete("q");
    next.delete("page");
    const url = `/admin/leads?${next}`;
    if (live) router.replace(url, { scroll: false }); else router.push(url);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <form className="find" role="search" onSubmit={(e) => { e.preventDefault(); clearTimeout(timer.current); go(q); }}>
      <Ic n="search" s={18} />
      <input type="search" value={q} aria-label="Name or phone number" placeholder="Name or phone number" onChange={(e) => { setQ(e.target.value); if (live) { clearTimeout(timer.current); const v = e.target.value; timer.current = window.setTimeout(() => go(v), 350); } }} />
    </form>
  );
}

/** One choice in the filter bar, kept in the address of the page */
export function Pick({ name, label, options }: { name: string; label: string; options: Record<string, string> }) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const [wait, start] = useTransition();
  const value = params.get(name) ?? "";
  return (
    <select
      aria-label={label}
      value={value}
      data-on={!!value}
      aria-busy={wait}
      onChange={(e) => {
        const next = new URLSearchParams(params);
        if (e.target.value) next.set(name, e.target.value); else next.delete(name);
        next.delete("page");
        start(() => router.replace(`${path}?${next}`, { scroll: false }));
      }}
    >
      <option value="">{label}</option>
      {Object.entries(options).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
    </select>
  );
}
