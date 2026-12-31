"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import type { Result } from "@/lib/crm/types";
import { Ic } from "./icons";

/** A small message at the bottom. Any part of the panel can call it. */
export const toast = (text: string, bad = false) => window.dispatchEvent(new CustomEvent("crm-toast", { detail: { text, bad } }));

export function Toaster() {
  const box = useRef<HTMLDivElement>(null);
  const [msg, setMsg] = useState<{ text: string; bad: boolean } | null>(null);
  useEffect(() => {
    let timer = 0;
    const show = (e: Event) => {
      const el = box.current;
      setMsg((e as CustomEvent).detail);
      // Shown as a popover so it is also above an open window
      if (el?.matches(":popover-open")) el.hidePopover();
      el?.showPopover();
      clearTimeout(timer);
      timer = window.setTimeout(() => el?.hidePopover(), 4200);
    };
    window.addEventListener("crm-toast", show);
    return () => { window.removeEventListener("crm-toast", show); clearTimeout(timer); };
  }, []);
  return <div ref={box} popover="manual" role="status" className={`toast${msg?.bad ? " bad" : ""}`}>{msg?.text}</div>;
}

/** Runs a change, shows the answer, and says if it worked */
export function useAct() {
  const [busy, start] = useTransition();
  const run = useCallback((work: () => Promise<Result>, after?: (r: Result) => void) => {
    start(async () => {
      const r = await work().catch((): Result => ({ error: "Not saved. Check your connection and try again." }));
      if (r.error) toast(r.error, true);
      else if (r.done) toast(r.done);
      if (!r.error || r.value) after?.(r);
    });
  }, []);
  return { busy, run };
}

export function Dialog({ title, onClose, wide, children }: { title: string; onClose: () => void; wide?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
  }, []);
  return createPortal(
    <dialog
      ref={ref}
      className={`dlg${wide ? " wide" : ""}`}
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onMouseDown={(e) => { if (e.target === ref.current) onClose(); }}
    >
      <header>
        <h2>{title}</h2>
        <button type="button" className="b sq" onClick={onClose} aria-label="Close"><Ic n="x" /></button>
      </header>
      <div className="body">{children}</div>
    </dialog>,
    document.querySelector(".crm") ?? document.body,
  );
}

/** A button that asks once more before it does something that cannot be undone */
export function Sure({ label, ask, yes, work, after, className = "lnk bad" }: { label: string; ask: string; yes: string; work: () => Promise<Result>; after?: () => void; className?: string }) {
  const [open, setOpen] = useState(false);
  const { busy, run } = useAct();
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>{label}</button>
      {open && (
        <Dialog title={label} onClose={() => setOpen(false)}>
          <p>{ask}</p>
          <div className="acts">
            <button type="button" className="b line" onClick={() => setOpen(false)}>Keep it</button>
            <button type="button" className="b dark" disabled={busy} onClick={() => run(work, () => { setOpen(false); after?.(); })}>{yes}</button>
          </div>
        </Dialog>
      )}
    </>
  );
}

export function Field({ label, hint, wide, children }: { label: string; hint?: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <label className={`fld${wide ? " w" : ""}`}>
      <span>{label} {hint && <small>{hint}</small>}</span>
      {children}
    </label>
  );
}
export function Options({ from, empty }: { from: Record<string, string>; empty?: string }) {
  return (
    <>
      {empty !== undefined && <option value="">{empty}</option>}
      {Object.entries(from).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
    </>
  );
}

/** A form that saves, keeps what was typed when it fails, and closes when it worked */
export function ActForm({ action, after, children, button, className = "fgrid", extra }: { action: (f: FormData) => Promise<Result>; after?: (r: Result) => void; children: React.ReactNode; button: string; className?: string; extra?: React.ReactNode }) {
  const { busy, run } = useAct();
  return (
    <form className={className} onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); run(() => action(f), after); }}>
      {children}
      <div className="w acts">
        {extra}
        <button className="b go" disabled={busy}>{busy ? "Saving" : button}</button>
      </div>
    </form>
  );
}
