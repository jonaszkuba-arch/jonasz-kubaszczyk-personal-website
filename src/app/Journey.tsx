// Chapter three: the career as one pinned stage. Scrolling moves through eight scenes, oldest first.
// Every scene lists all of the role's responsibilities. When a list is longer than the space the stage has
// for it, the list moves up inside the scene while the page scrolls, then the next scene takes over.
// The company list on the left (or the bar on a phone) jumps straight to a scene.
// On small or reduced-motion screens the scenes are an ordinary list.
import { useEffect, useRef, useState } from "react";
import { BAR, clamp, onFrame, usePinFit } from "./engine";
import { companies, roles } from "./data";

const N = roles.length;

const MIN_WINDOW = 150; // px of the list a pinned scene must be able to show at once (about three bullets)
const DWELL = 0.12; // pause before and after a list moves, in screen heights
const EDGE = 0.2; // extra pause at the very start and end of the chapter, in screen heights
const GAP = 0.5; // scroll distance from one scene to the next, in screen heights

/** Where each scene sits along the chapter's scroll distance (all in px). */
type Layout = {
  starts: number[]; // where scene i comes fully into focus
  listFrom: number[]; // where scene i's list starts to move
  over: number[]; // how far scene i's list has to travel to show its last bullet
  gap: number;
  range: number; // total scroll distance while the stage is pinned
};

const winOf = (el: HTMLElement | null) => el?.querySelector<HTMLElement>(".scene-read") ?? null;
const listOf = (el: HTMLElement | null) => (winOf(el)?.firstElementChild as HTMLElement | null) ?? null;

function measureLayout(els: (HTMLElement | null)[], vh: number): Layout {
  const dwell = DWELL * vh;
  const gap = GAP * vh;
  const edge = EDGE * vh;
  const starts: number[] = [];
  const listFrom: number[] = [];
  const over: number[] = [];
  let s = 0;
  for (let i = 0; i < N; i++) {
    const win = winOf(els[i]);
    const list = listOf(els[i]);
    const e = win && list ? Math.max(0, Math.ceil(list.offsetHeight - win.clientHeight)) : 0;
    const lead = i === 0 ? edge : 0;
    const tail = i === N - 1 ? edge : 0;
    starts.push(s);
    listFrom.push(s + lead + dwell);
    over.push(e);
    s += lead + dwell + e + dwell + tail + (i < N - 1 ? gap : 0);
  }
  return { starts, listFrom, over, gap, range: s };
}

/** Which scene is in focus at scroll distance s: a whole number while a scene holds, in between while it changes. */
function sceneAt(L: Layout, s: number) {
  for (let i = 0; i < N; i++) {
    const end = i < N - 1 ? L.starts[i + 1] : L.range;
    if (s < end || i === N - 1) {
      const holdEnd = i < N - 1 ? end - L.gap : end;
      return s <= holdEnd ? i : i + (s - holdEnd) / L.gap;
    }
  }
  return N - 1;
}

export function Journey() {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scenes = useRef<(HTMLElement | null)[]>([]);
  const sceneArea = useRef<HTMLDivElement>(null);
  const layout = useRef<Layout | null>(null);
  // Pinned only if every scene can show at least a few bullets at once (the rest scrolls inside it) and the
  // stage itself has no overflow.
  const stacked = usePinFit(() => {
    const st = stage.current;
    if (!st) return true;
    for (const el of scenes.current) {
      const win = winOf(el);
      const list = listOf(el);
      if (!win || !list) continue;
      if (list.offsetHeight > win.clientHeight + 1 && win.clientHeight < MIN_WINDOW) return false;
    }
    return st.scrollHeight <= st.clientHeight + 1;
  });
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const els = scenes.current;
    const w = wrap.current;
    const st = stage.current;
    if (!w || !st) return;

    if (stacked) {
      w.style.height = "";
      layout.current = null;
      els.forEach((el) => {
        if (!el) return;
        el.style.opacity = "";
        el.style.transform = "";
        el.style.visibility = "";
        el.inert = false;
        const list = listOf(el);
        if (list) list.style.transform = "";
      });
      return;
    }

    // The chapter's height follows from how much the long lists have to travel.
    const measure = () => {
      const L = measureLayout(els, window.innerHeight);
      layout.current = L;
      w.style.height = `${Math.round(st.offsetHeight + L.range)}px`;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(st);
    if (sceneArea.current) ro.observe(sceneArea.current);
    (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts?.ready.then(measure);
    window.addEventListener("resize", measure);

    let cur = -1;
    const off = onFrame(() => {
      const L = layout.current;
      if (!L) return;
      const s = clamp(BAR - w.getBoundingClientRect().top, 0, L.range);
      const pos = sceneAt(L, s);
      els.forEach((el, i) => {
        if (!el) return;
        const d = pos - i;
        const a = clamp(1.6 - Math.abs(d) * 2.6);
        el.style.opacity = a.toFixed(3);
        el.style.transform = `translate3d(0, ${(-d * 46).toFixed(1)}px, 0)`;
        el.style.visibility = a < 0.01 ? "hidden" : "visible";
        if (a < 0.01) return;
        const list = listOf(el);
        const win = winOf(el);
        if (!list || !win) return;
        const y = clamp(s - L.listFrom[i], 0, L.over[i]);
        list.style.transform = `translate3d(0, ${(-y).toFixed(1)}px, 0)`;
        // soft edges show that there is more above or below
        win.style.setProperty("--ft", `${(clamp(y / 40) * 28).toFixed(1)}px`);
        win.style.setProperty("--fb", `${(clamp((L.over[i] - y) / 40) * 34).toFixed(1)}px`);
      });
      const active = Math.round(pos);
      if (active !== cur) {
        cur = active;
        setIdx(active);
        els.forEach((el, i) => {
          if (el) el.inert = i !== active;
        });
      }
    });

    return () => {
      off();
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [stacked]);

  const jump = (i: number) => {
    const w = wrap.current;
    const L = layout.current;
    if (!w || !L) return;
    // scroll position where the stage is pinned and scene i is in focus with its list at the top
    window.scrollTo({ top: w.getBoundingClientRect().top + window.scrollY - BAR + L.starts[i] + 1 });
  };

  return (
    <section id="journey" className="chapter-journey" aria-label="Career">
      <div ref={wrap} className="pin-wrap journey-wrap" data-stacked={stacked}>
        <div ref={stage} className="pin-stage journey-stage">
          <div className="j-grid">
            <div className="j-head">
              <h2 className="h-chapter">Eight roles, 2016 to now</h2>
            </div>

            <div className="j-left">
              {!stacked && (
                <div className="year" key={idx} aria-hidden="true">
                  {roles[idx].start}
                </div>
              )}
              {!stacked && (
                <ol className="rail" aria-label="Roles, oldest first">
                  {roles.map((r, i) => (
                    <li key={r.id}>
                      <button type="button" onClick={() => jump(i)} aria-current={i === idx ? "true" : undefined}>
                        <span className="rail-year">{r.start}</span>
                        <span className="rail-name">{companies[r.company].name}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <div ref={sceneArea} className="j-right">
              <div className="scenes">
                {roles.map((r, i) => {
                  const co: { name: string; url?: string; logo?: string } = companies[r.company];
                  return (
                    <article
                      key={r.id}
                      className="scene"
                      ref={(el) => {
                        scenes.current[i] = el;
                      }}
                      aria-label={`${r.title} at ${co.name}`}
                    >
                      <div className="scene-year" aria-hidden="true">
                        {r.start}
                      </div>
                      <div className="scene-top">
                        {co.logo && (
                          <a
                            className="logo-tile"
                            href={co.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            tabIndex={-1}
                            aria-hidden="true"
                          >
                            <img src={co.logo} alt="" loading="lazy" decoding="async" />
                          </a>
                        )}
                        <p className="scene-period">{r.period}</p>
                      </div>
                      <h3 className="scene-title">{r.title}</h3>
                      <p className="scene-company">
                        {co.url ? (
                          <a href={co.url} target="_blank" rel="noopener noreferrer" aria-label={`${co.name} website (opens in a new tab)`}>
                            {co.name}
                          </a>
                        ) : (
                          co.name
                        )}
                        , {r.location}
                      </p>
                      {r.platforms.length > 0 && (
                        <ul className="chips" aria-label="Platforms and tools in this role">
                          {r.platforms.map((p) => (
                            <li key={p}>{p}</li>
                          ))}
                        </ul>
                      )}
                      <div className="scene-read">
                        <ul className="scene-list" aria-label="Responsibilities">
                          {r.duties.map((h) => (
                            <li key={h}>{h}</li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {!stacked && (
              <div className="segs" aria-hidden="true">
                {roles.map((r, i) => (
                  <i key={r.id} data-on={i <= idx ? "true" : undefined} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
