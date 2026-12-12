// Pointer effects used by cards and buttons. They only run with a mouse or trackpad (hover + fine pointer)
// and never when the visitor asked for reduced motion.
import { useEffect, type RefObject } from "react";
import { usePointerFine, useReducedMotion } from "./engine";

/** Card tilt that follows the pointer, plus a moving highlight. Writes CSS variables on the element. */
export function useTilt(ref: RefObject<HTMLElement | null>, max = 7) {
  const fine = usePointerFine();
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || !fine || reduced) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--ry", `${((x - 0.5) * 2 * max).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${((0.5 - y) * 2 * max).toFixed(2)}deg`);
      el.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
      el.dataset.tilting = "true";
    };
    const leave = () => {
      el.style.setProperty("--ry", "0deg");
      el.style.setProperty("--rx", "0deg");
      delete el.dataset.tilting;
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [ref, fine, reduced, max]);
}

/** Pulls the element a few pixels toward the pointer when it comes close, and lets it go again. */
export function useMagnet(ref: RefObject<HTMLElement | null>, strength = 0.28, reach = 90) {
  const fine = usePointerFine();
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || !fine || reduced) return;
    let raf = 0;
    const set = (x: number, y: number) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transform = x || y ? `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)` : "";
      });
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const d = Math.hypot(dx, dy);
      if (d < Math.max(r.width, r.height) / 2 + reach) set(dx * strength, dy * strength);
      else set(0, 0);
    };
    const leave = () => set(0, 0);
    window.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.style.transform = "";
    };
  }, [ref, fine, reduced, strength, reach]);
}
