// Chapter four: certifications and courses. The five credentials gather into a stack and fan out into the
// grid as it scrolls into view (only where the grid has more than one column); cards tilt toward a mouse.
// The additional courses are a checklist: every course is readable at once, and each one gets ticked off as it
// scrolls into view.
import { useEffect, useRef } from "react";
import { clamp, enterProgress, onFrame, useReducedMotion } from "./engine";
import { useTilt } from "./effects";
import { certs, courses, type Cert } from "./data";
import { ApmgLogo, CourseraLogo, GoogleLogo } from "./brand-logos";
import { ExternalIcon } from "./icons";

function Logo({ kind }: { kind: Cert["logo"] }) {
  if (kind === "google") return <GoogleLogo className="cert-logo-svg" />;
  if (kind === "coursera") return <CourseraLogo className="cert-logo-svg cert-coursera" />;
  return <ApmgLogo className="cert-logo-svg cert-apmg" />;
}

function CertCard({ c }: { c: Cert }) {
  const tilt = useRef<HTMLElement>(null);
  useTilt(tilt, 6);
  return (
    <article ref={tilt} className="cert sel">
      <div className="cert-head">
        <div className="cert-logo" aria-hidden="true">
          <Logo kind={c.logo} />
        </div>
        <div>
          <h3 className="cert-title">{c.title}</h3>
          <p className="cert-issuer">{c.issuer}</p>
        </div>
      </div>
      <dl className="cert-meta">
        <div>
          <dt>Issued</dt>
          <dd>{c.date}</dd>
        </div>
        {c.credentialId && (
          <div>
            <dt>Credential ID</dt>
            <dd className="cert-id">{c.credentialId}</dd>
          </div>
        )}
      </dl>
      {c.url && (
        <a className="btn btn-sm" href={c.url} target="_blank" rel="noopener noreferrer">
          Show credential <ExternalIcon />
          <span className="sr-only"> for {c.title} (opens in a new tab)</span>
        </a>
      )}
    </article>
  );
}

export function Proof() {
  const grid = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const g = grid.current;
    if (!g) return;
    const cards = Array.from(g.querySelectorAll<HTMLElement>(".deal"));
    const reset = () =>
      cards.forEach((c) => {
        c.style.transform = "";
        c.style.zIndex = "";
      });
    if (reduced) {
      reset();
      return;
    }
    const off = onFrame((f) => {
      const cols = new Set(cards.map((c) => c.offsetLeft)).size;
      if (cols < 2) {
        reset(); // single column: nothing to fan out
        return;
      }
      const q = enterProgress(g, f.vh, f.vh * 0.55, 0.96);
      const cx = g.clientWidth / 2;
      const cy = Math.min(g.clientHeight / 2, 260);
      cards.forEach((c, i) => {
        const qi = clamp(q * 1.5 - i * 0.1);
        const e = 1 - Math.pow(1 - qi, 3); // ease out
        let dx = (cx - (c.offsetLeft + c.offsetWidth / 2)) * (1 - e);
        let dy = (cy - (c.offsetTop + c.offsetHeight / 2)) * (1 - e);
        // safety: a card never travels farther than the grid is wide or tall
        dx = Math.max(-g.clientWidth, Math.min(g.clientWidth, dx));
        dy = Math.max(-g.clientHeight, Math.min(g.clientHeight, dy));
        const rot = (i - 2) * 5 * (1 - e);
        c.style.transform = e >= 0.999 ? "" : `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
        c.style.zIndex = e >= 0.999 ? "" : String(10 - i);
      });
    });
    return () => {
      off();
      reset();
    };
  }, [reduced]);

  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const items = Array.from(ul.querySelectorAll<HTMLElement>(".course"));
    const clear = () =>
      items.forEach((li) => {
        li.style.removeProperty("--box");
        li.style.removeProperty("--check");
        li.style.removeProperty("--hl");
      });
    if (reduced) {
      clear(); // everything shows as ticked
      return;
    }
    const off = onFrame((f) => {
      const lefts = [...new Set(items.map((li) => li.offsetLeft))].sort((a, b) => a - b);
      items.forEach((li) => {
        // a little delay per column, so neighbours in one row tick one after the other
        const col = lefts.indexOf(li.offsetLeft);
        const p = enterProgress(li, f.vh, 100, 0.93 - col * 0.035);
        li.style.setProperty("--box", clamp(p * 2).toFixed(3)); // the box fills first ...
        li.style.setProperty("--check", clamp(p * 2 - 1).toFixed(3)); // ... then the tick is drawn
        li.style.setProperty("--hl", Math.sin(Math.PI * clamp(p)).toFixed(3)); // selection frame flashes in between
      });
    });
    return () => {
      off();
      clear();
    };
  }, [reduced]);

  return (
    <section id="proof" className="chapter chapter-proof" aria-label="Certifications and courses">
      <div className="chapter-pad">
        <div className="proof-head">
          <h2 className="h-chapter">Certifications and courses</h2>
          <p>Each credential links to the issuer, so you can check it yourself.</p>
        </div>

        <div ref={grid} className="cert-grid">
          {certs.map((c) => (
            <div className="deal" key={c.title + c.date}>
              <CertCard c={c} />
            </div>
          ))}
        </div>

        <h3 className="h-small proof-courses-title" id="courses-title">
          Additional courses and training
        </h3>
        <ul ref={list} className="courses" aria-labelledby="courses-title">
          {courses.map((c) => (
            <li className="course" key={c.title}>
              <span className="course-tick" aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false">
                  <path d="M5.5 12.5l4.2 4.2 8.8-9.4" pathLength="1" />
                </svg>
              </span>
              <span className="course-text">
                <span className="course-title">{c.title}</span>
                <span className="course-cat">{c.category}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
