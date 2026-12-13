// Small scroll/motion toolkit shared by all chapters. No libraries.
//
// One requestAnimationFrame loop serves every scroll-driven effect. Each effect reads where its element is
// on screen *right now* and sets styles directly, so nothing depends on a "has this entered the screen"
// event that could be missed. That is why content here can never get stuck invisible: every visual state
// is a pure function of the current scroll position.
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

export const BAR = 56; // height of the fixed toolbar in px (keep in sync with --bar-h in showcase.css)

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type Frame = { y: number; vw: number; vh: number; vel: number };
type Sub = (f: Frame) => void;

const subs = new Set<Sub>();
let raf = 0;
let prevY = 0;
let prevT = 0;
let vel = 0;

function tick(now: number) {
  raf = 0;
  const y = window.scrollY;
  const dt = Math.max(0.001, Math.min(0.1, (now - (prevT || now - 16)) / 1000));
  vel += ((y - prevY) / dt - vel) * 0.25; // smoothed scroll speed in px/s
  if (y === prevY && Math.abs(vel) < 4) vel = 0;
  prevY = y;
  prevT = now;
  const f: Frame = { y, vw: window.innerWidth, vh: window.innerHeight, vel };
  subs.forEach((fn) => fn(f));
  if (vel !== 0) request(); // keep running while the speed decays to zero
}

function request() {
  if (!raf && typeof window !== "undefined") raf = requestAnimationFrame(tick);
}

/** Run `fn` on every scroll/resize frame (and once right away). Returns an unsubscribe function. */
export function onFrame(fn: Sub) {
  subs.add(fn);
  request();
  return () => {
    subs.delete(fn);
  };
}

if (typeof window !== "undefined") {
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  window.addEventListener("orientationchange", request);
  window.addEventListener("load", request);
  // Fonts changing the layout after first paint must re-run the scroll maths.
  (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts?.ready.then(request);
}

/** How far a pinned (sticky) stage has travelled through its tall wrapper: 0 at the start, 1 at the end. */
export function pinProgress(wrap: HTMLElement, stage: HTMLElement, top = BAR) {
  const r = wrap.getBoundingClientRect();
  const range = r.height - stage.offsetHeight;
  return range > 0 ? clamp((top - r.top) / range) : 0;
}

/** 0 when the element's top is at the bottom of the screen, 1 once it has travelled `span` px up. */
export function enterProgress(el: Element, vh: number, span: number, start = 0.95) {
  const r = el.getBoundingClientRect();
  return clamp((vh * start - r.top) / span);
}

// ---------------------------------------------------------------------------------------------------------
// Media queries as React hooks

function useMedia(query: string, server = false) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => server,
  );
}

export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)");
export const usePointerFine = () => useMedia("(hover: hover) and (pointer: fine)");
/** Phones, and touch tablets held upright: narrow screens, or touch-only screens up to a small tablet's width. */
export const useMobile = () => useMedia("(max-width: 800px), (hover: none) and (pointer: coarse) and (max-width: 1100px)");

/**
 * "Stacked" layout = no pinned scenes, everything flows as ordinary content. Used for people who asked for
 * reduced motion and for screens too short to hold a full-height scene (phones held sideways, tiny phones).
 * A little hysteresis stops it flipping back and forth when a phone's address bar slides in and out.
 */
export function useStacked() {
  const reduced = useReducedMotion();
  const [small, setSmall] = useState(
    () => typeof window !== "undefined" && (window.innerHeight < 620 || window.innerWidth < 340),
  );
  useEffect(() => {
    const check = () =>
      setSmall((prev) =>
        prev ? !(window.innerHeight > 660 && window.innerWidth >= 340) : window.innerHeight < 620 || window.innerWidth < 340,
      );
    window.addEventListener("resize", check);
    check();
    return () => window.removeEventListener("resize", check);
  }, []);
  return reduced || small;
}

/**
 * Pinned layout only when it really fits. Starts pinned, measures after layout, and falls back to the stacked
 * layout if the content is taller than its stage (a short phone, a big system font, a long line wrapping).
 * It tries again when the window changes size or fonts finish loading. `fits` is called after layout.
 */
export function usePinFit(fits: () => boolean) {
  const base = useStacked();
  const [noFit, setNoFit] = useState(false);
  const [token, setToken] = useState(0);
  const key = useRef("");
  const fitsRef = useRef(fits);
  fitsRef.current = fits;

  useEffect(() => {
    const retest = () => {
      // Ignore the small height changes caused by a phone's address bar sliding in and out.
      const k = `${window.innerWidth}x${Math.round(window.innerHeight / 150)}`;
      if (k !== key.current) {
        key.current = k;
        setNoFit(false);
        setToken((t) => t + 1);
      }
    };
    retest();
    window.addEventListener("resize", retest);
    (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts?.ready.then(() => {
      setNoFit(false);
      setToken((t) => t + 1);
    });
    return () => window.removeEventListener("resize", retest);
  }, []);

  useLayoutEffect(() => {
    if (base || noFit) return;
    if (!fitsRef.current()) setNoFit(true);
  }, [base, noFit, token]);

  return base || noFit;
}
