"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { IconName } from "@/components/ui/Icon";

export const devices = ["curtains", "lights", "climate", "panel", "lock"] as const;
export type Device = (typeof devices)[number];
export const deviceIcons: Record<Device, IconName> = {
  curtains: "curtains",
  lights: "lights",
  climate: "climate",
  panel: "panel",
  lock: "lock",
};

/** true = curtains open, lights on, AC on, door locked, scene "Morning" */
type State = Record<Device, boolean>;

const start: State = { curtains: false, lights: true, climate: false, panel: true, lock: true };
const scenes: Record<"morning" | "night", Partial<State>> = {
  morning: { panel: true, curtains: true, lights: true, lock: true },
  night: { panel: false, curtains: false, lights: false, lock: true },
};

/** What the house does by itself, over and over */
const loop: { device: Device; set: Partial<State>; ms: number }[] = [
  { device: "curtains", set: { curtains: true, climate: false, panel: true }, ms: 4400 },
  { device: "lights", set: { lights: false }, ms: 1900 },
  { device: "lights", set: { lights: true }, ms: 2700 },
  { device: "climate", set: { climate: true }, ms: 4400 },
  { device: "panel", set: scenes.night, ms: 4600 },
  { device: "lock", set: { lock: false, lights: true }, ms: 4200 },
  { device: "lock", set: { lock: true }, ms: 1600 },
];

/** After a tap the house waits this long before it goes on by itself */
const REST = 14000;

/**
 * State of the open house. It plays by itself while `view` is on screen, and
 * every device can be tapped at any time. With reduced motion it only reacts.
 */
export function useHouse(view: RefObject<HTMLElement | null>) {
  const [state, setState] = useState<State>(start);
  const [active, setActive] = useState<Device>("curtains");
  const [visible, setVisible] = useState(false);
  const restUntil = useRef(0);
  const step = useRef(0);
  const later = useRef(0);

  useEffect(() => {
    const el = view.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [view]);

  useEffect(() => {
    if (!visible) return;
    let id = 0;
    const next = () => {
      const rest = restUntil.current - Date.now();
      if (rest > 0) {
        id = window.setTimeout(next, rest);
        return;
      }
      const s = loop[step.current];
      step.current = (step.current + 1) % loop.length;
      setActive(s.device);
      setState((v) => ({ ...v, ...s.set }));
      id = window.setTimeout(next, s.ms);
    };
    id = window.setTimeout(next, 1100);
    return () => window.clearTimeout(id);
  }, [visible]);

  useEffect(() => () => window.clearTimeout(later.current), []);

  const touch = useCallback((device: Device) => {
    restUntil.current = Date.now() + REST;
    window.clearTimeout(later.current);
    // Afterwards the loop goes on with the device that comes next
    step.current = (loop.findLastIndex((s) => s.device === device) + 1) % loop.length;
    setActive(device);
  }, []);

  /** A tap on a device: it does the opposite of what it does now */
  const tap = useCallback(
    (device: Device) => {
      touch(device);
      setState((v) => (device === "panel" ? { ...v, ...(v.panel ? scenes.night : scenes.morning) } : { ...v, [device]: !v[device] }));
    },
    [touch],
  );

  /** Choosing a room: its device shows what it can do */
  const show = useCallback(
    (device: Device) => {
      touch(device);
      if (device === "panel") return;
      const end = device !== "lock";
      setState((v) => ({ ...v, [device]: !end }));
      later.current = window.setTimeout(() => setState((v) => ({ ...v, [device]: end })), 900);
    },
    [touch],
  );

  return { state, active, tap, show };
}

export type House = ReturnType<typeof useHouse>;
