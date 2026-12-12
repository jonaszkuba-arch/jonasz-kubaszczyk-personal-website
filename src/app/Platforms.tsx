// Chapter two: the platforms. Vertical scrolling drives a horizontal track of cards (the scroll speed adds a
// slight lean). On small or reduced-motion screens the track is an ordinary swipeable row.
import { useEffect, useRef, type CSSProperties } from "react";
import { clamp, onFrame, pinProgress, usePinFit } from "./engine";
import { companies, platforms, type Platform } from "./data";

function Intro() {
  return (
    <div className="plat-intro">
      <h2 className="h-chapter">Platforms I&rsquo;ve worked in</h2>
      <p>
        The systems behind the sites. Each card names the employers where my duties in the CV include that platform.
      </p>
    </div>
  );
}

function Card({ p }: { p: Platform }) {
  const style = { "--brand": p.color, "--brand-dark": p.darkColor ?? p.color } as CSSProperties;
  return (
    <article className="pcard sel" style={style}>
      <div className="pcard-icon">
        <p.icon className="pcard-glyph" />
      </div>
      <h3 className="pcard-name">{p.name}</h3>
      <p className="pcard-kind">{p.kind}</p>
      {p.usedAt.length > 0 ? (
        <div className="pcard-used">
          <p className="pcard-used-title">Where I used it</p>
          <ul>
            {p.usedAt.map((id) => {
              const c: { name: string; logo?: string } = companies[id];
              return (
                <li key={id}>
                  {c.logo ? (
                    <span className="logo-tile logo-tile-sm">
                      <img src={c.logo} alt="" loading="lazy" decoding="async" />
                    </span>
                  ) : (
                    <span className="logo-tile logo-tile-sm logo-tile-empty" aria-hidden="true">
                      {c.name
                        .split(" ")
                        .map((x) => x[0])
                        .join("")}
                    </span>
                  )}
                  <span>{c.name}</span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </article>
  );
}

export function Platforms() {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const stacked = usePinFit(() => !stage.current || !track.current || track.current.offsetHeight <= stage.current.clientHeight);

  useEffect(() => {
    const w = wrap.current;
    const s = stage.current;
    const t = track.current;
    if (!w || !s || !t) return;
    if (stacked) {
      w.style.height = "";
      t.style.transform = "";
      t.style.removeProperty("--skew");
      return;
    }
    let overflow = 0;
    const measure = () => {
      overflow = Math.max(0, t.scrollWidth - window.innerWidth);
      w.style.height = `${s.offsetHeight + overflow * 0.85}px`; // a little faster than 1:1, so it never drags
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(t);
    window.addEventListener("resize", measure);
    const off = onFrame((f) => {
      const p = pinProgress(w, s);
      t.style.transform = `translate3d(${(-p * overflow).toFixed(1)}px,0,0)`;
      t.style.setProperty("--skew", `${clamp(-f.vel * 0.0035, -5, 5).toFixed(2)}deg`);
    });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      off();
    };
  }, [stacked]);

  return (
    <section id="platforms" className="chapter-plat" aria-label="Platforms">
      {stacked && (
        <div className="chapter-pad">
          <Intro />
          <p className="swipe-hint">Swipe sideways to see every platform.</p>
        </div>
      )}
      <div ref={wrap} className="pin-wrap plat-wrap" data-stacked={stacked}>
        <div ref={stage} className="pin-stage plat-stage">
          <div ref={track} className="plat-track" tabIndex={stacked ? 0 : undefined} role={stacked ? "region" : undefined} aria-label={stacked ? "Platforms, scroll sideways" : undefined}>
            {!stacked && <Intro />}
            {platforms.map((p) => (
              <Card key={p.name} p={p} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
