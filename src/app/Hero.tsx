// Hero: the finished page with a "source view" lens. The same layout is drawn twice. The top copy is the
// designed page; the second copy sits inside a circular lens and shows the content fields behind it
// (outlined type, field names) over a live WebGL background. The lens follows the pointer, wanders by itself
// when nobody is steering, and opens up as you scroll away so the hero turns into the source view.
import { useEffect, useRef } from "react";
import { clamp, useReducedMotion } from "./engine";
import { ShaderCanvas, type Glow } from "./ShaderCanvas";
import { CV_FILE_NAME, INTRO, NAME, ROLE_LINE } from "./data";
import profile from "../assets/profile.jpg";
import cvFile from "../assets/Jonasz_Kubaszczyk_-_CV.pdf";
import { DownloadIcon } from "./icons";

function FieldTag({ name, type }: { name: string; type: string }) {
  return (
    <span className="fieldtag" aria-hidden="true">
      <b>{name}</b>
      <i>{type}</i>
    </span>
  );
}

function HeroLayout({ source = false }: { source?: boolean }) {
  return (
    <div className={`hero-frame${source ? " is-source" : ""}`}>
      <div className="hero-layout">
        <div className="hero-copy">
          <div className="field-wrap">
            {source && <FieldTag name="title" type="Short text" />}
            {source ? (
              <div className="hero-name">
                <span>Jonasz</span> <span>Kubaszczyk</span>
              </div>
            ) : (
              <h1 className="hero-name">
                <span>Jonasz</span> <span>Kubaszczyk</span>
              </h1>
            )}
          </div>

          <div className="field-wrap">
            {source && <FieldTag name="role" type="Short text" />}
            <p className="hero-role">{ROLE_LINE}</p>
          </div>

          <div className="field-wrap">
            {source && <FieldTag name="intro" type="Rich text" />}
            <p className="hero-intro">{INTRO}</p>
          </div>

          <div className="field-wrap">
            {source && <FieldTag name="actions" type="Link list" />}
            <div className="hero-actions">
              {source ? (
                <>
                  <span className="btn">
                    <DownloadIcon /> Download CV
                  </span>
                  <span className="btn btn-ghost">Get in touch</span>
                </>
              ) : (
                <>
                  <a className="btn" href={cvFile} download={CV_FILE_NAME}>
                    <DownloadIcon /> Download CV
                  </a>
                  <a className="btn btn-ghost" href="#contact">
                    Get in touch
                  </a>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="hero-art">
          <div className="field-wrap">
            {source && <FieldTag name="portrait" type="Asset" />}
            <div className="portrait">
              <img src={profile} alt={source ? "" : NAME} width="640" height="640" decoding="async" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const glow = useRef<Glow>({ x: 0.6, y: 0.5, g: 1 });
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // pointer position in screen coordinates; converted to hero coordinates every frame so the lens stays
    // under the pointer even while the page scrolls
    const s = { px: 0, py: 0, x: NaN, y: NaN, r: NaN, last: -1e9, down: false };
    const onMove = (e: PointerEvent) => {
      s.px = e.clientX;
      s.py = e.clientY;
      s.last = performance.now();
    };
    const onDown = (e: PointerEvent) => {
      onMove(e);
      s.down = true;
    };
    const onUp = () => {
      s.down = false;
      s.last = performance.now();
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    let raf = 0;
    let prev = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const b = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (b.bottom < -60 || b.top > vh) return; // hero is off screen

      const view = Math.min(b.height, vh);
      let tx: number;
      let ty: number;
      if (s.down || now - s.last < 3500) {
        tx = s.px;
        ty = s.py;
      } else if (reduced) {
        tx = b.left + b.width * 0.66;
        ty = b.top + view * 0.52;
      } else {
        const t = now / 1000; // nobody is steering: drift on a slow loop
        tx = b.left + b.width * (0.56 + 0.26 * Math.sin(t * 0.5));
        ty = b.top + view * (0.52 + 0.2 * Math.sin(t * 0.41 + 1.3));
      }

      const base = clamp(Math.min(b.width, view) * 0.27, 100, 205);
      const scrolled = clamp(-b.top / (b.height * 0.7)); // opens up while the hero scrolls away
      const tr = base * (s.down ? 1.16 : 1) + scrolled * (Math.hypot(b.width, b.height) - base);

      if (Number.isNaN(s.x)) {
        s.x = tx;
        s.y = ty;
        s.r = tr;
      }
      const k = 1 - Math.exp(-dt * (reduced ? 40 : 9));
      s.x += (tx - s.x) * k;
      s.y += (ty - s.y) * k;
      s.r += (tr - s.r) * (1 - Math.exp(-dt * 14));

      el.style.setProperty("--lx", `${(s.x - b.left).toFixed(1)}px`);
      el.style.setProperty("--ly", `${(s.y - b.top).toFixed(1)}px`);
      el.style.setProperty("--lr", `${s.r.toFixed(1)}px`);
      glow.current.x = (s.x - b.left) / b.width;
      glow.current.y = 1 - (s.y - b.top) / b.height;
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [reduced]);

  return (
    <section id="top" ref={root} className="hero" aria-label="Introduction">
      <HeroLayout />

      <div className="lens" aria-hidden="true">
        <ShaderCanvas className="lens-bg" glow={glow} />
        <HeroLayout source />
      </div>
      <div className="lens-ring" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <span>Source view</span>
      </div>

      <p className="hero-hint">
        <span className="hint-hover">Move your pointer over the page to see the content fields behind it.</span>
        <span className="hint-touch">Drag across the page to see the content fields behind it.</span>
      </p>
    </section>
  );
}
