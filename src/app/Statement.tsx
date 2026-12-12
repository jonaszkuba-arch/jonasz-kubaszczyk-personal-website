// Chapter one: the About statement. It is pinned to the screen and each word lights up as you scroll.
// On small or reduced-motion screens it is simply a paragraph.
import { useEffect, useMemo, useRef } from "react";
import { clamp, onFrame, pinProgress, usePinFit } from "./engine";
import { MY_APPROACH, STATEMENT, WHAT_I_DO } from "./data";

export function Statement() {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const wordEls = useRef<(HTMLSpanElement | null)[]>([]);
  const words = useMemo(() => STATEMENT.split(" "), []);
  const text = useRef<HTMLParagraphElement>(null);
  const stacked = usePinFit(() => !stage.current || !text.current || text.current.offsetHeight <= stage.current.clientHeight);

  useEffect(() => {
    const els = wordEls.current;
    if (stacked) {
      els.forEach((w) => w && (w.style.opacity = ""));
      return;
    }
    const n = words.length;
    return onFrame(() => {
      if (!wrap.current || !stage.current) return;
      const p = pinProgress(wrap.current, stage.current);
      const pos = clamp((p - 0.04) / 0.82) * (n + 5); // the last words finish a little before the pin lets go
      els.forEach((w, i) => {
        if (w) w.style.opacity = (0.15 + 0.85 * clamp((pos - i) / 5)).toFixed(3);
      });
    });
  }, [stacked, words]);

  return (
    <section id="craft" className="chapter-craft" aria-label="About">
      <div ref={wrap} className="pin-wrap craft-wrap" data-stacked={stacked}>
        <div ref={stage} className="pin-stage craft-stage">
          <div className="wrap">
            <p ref={text} className="statement">
              {words.map((w, i) => (
                <span key={i}>
                  <span
                    className="word"
                    ref={(el) => {
                      wordEls.current[i] = el;
                    }}
                  >
                    {w}
                  </span>{" "}
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>

      <div className="craft-cols">
        <div>
          <h2 className="h-small">{WHAT_I_DO.title}</h2>
          <p>{WHAT_I_DO.text}</p>
        </div>
        <div>
          <h2 className="h-small">{MY_APPROACH.title}</h2>
          <p>{MY_APPROACH.text}</p>
        </div>
      </div>
    </section>
  );
}
