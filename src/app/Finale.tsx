// Last chapter: "Published". The same blue field as the hero lens fills the screen, and the contact details
// sit on top of it. The toolbar status flips to Published when this chapter arrives.
import { useEffect, useRef, useState } from "react";
import { onFrame, useReducedMotion } from "./engine";
import { useMagnet } from "./effects";
import { ShaderCanvas } from "./ShaderCanvas";
import {
  CLASSIC_SITE,
  CV_FILE_NAME,
  EMAIL,
  LANGUAGES,
  LINKEDIN,
  NAME,
  PHONE,
  PHONE_HREF,
} from "./data";
import cvFile from "../assets/Jonasz_Kubaszczyk_-_CV.pdf";
import { ArrowUpIcon, CheckIcon, CopyIcon, DownloadIcon, ExternalIcon, GlobeIcon, LinkedInIcon, MailIcon, PhoneIcon } from "./icons";

const TITLE = ["Let’s", "talk", "content."];

export function Finale() {
  const root = useRef<HTMLElement>(null);
  const mail = useRef<HTMLAnchorElement>(null);
  const cta = useRef<HTMLAnchorElement>(null);
  const reduced = useReducedMotion();
  const [copied, setCopied] = useState(false);
  useMagnet(mail, 0.18, 70);
  useMagnet(cta, 0.3, 70);

  // The title writes itself in once, when the chapter comes into view. It is only hidden after this effect has
  // armed it, and it is shown again as soon as the chapter is within reach, so it can never stay invisible.
  useEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    el.dataset.armed = "true";
    const off = onFrame((f) => {
      if (el.getBoundingClientRect().top < f.vh * 0.8) {
        el.dataset.live = "true";
        off();
      }
    });
    return () => {
      off();
      delete el.dataset.armed;
      delete el.dataset.live;
    };
  }, [reduced]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard blocked (for example in an embedded preview): the mail link still works */
    }
  };

  return (
    <section id="contact" ref={root} className="finale" aria-label="Contact">
      <ShaderCanvas className="finale-bg" />
      <div className="finale-inner">
        <h2 className="finale-title" aria-label={TITLE.join(" ")}>
          {TITLE.map((w, i) => (
            <span key={w} aria-hidden="true">
              <span className="reveal">
                <span style={{ transitionDelay: `${i * 110}ms` }}>{w}</span>
              </span>{" "}
            </span>
          ))}
        </h2>
        <p className="finale-lead">Email is the quickest way to reach me.</p>

        <div className="finale-mailrow">
          <a ref={mail} className="finale-mail" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          <button type="button" className="copy" onClick={copy} aria-label={copied ? "Email address copied" : "Copy email address"}>
            {copied ? <CheckIcon /> : <CopyIcon />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>

        <ul className="finale-links">
          <li>
            <a href={PHONE_HREF}>
              <PhoneIcon /> {PHONE}
            </a>
          </li>
          <li>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
              <LinkedInIcon /> LinkedIn <ExternalIcon className="ext" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
          <li>
            <a href={CLASSIC_SITE} target="_blank" rel="noopener noreferrer">
              <GlobeIcon /> Classic CV site <ExternalIcon className="ext" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        </ul>

        <a ref={cta} className="btn btn-on-blue" href={cvFile} download={CV_FILE_NAME}>
          <DownloadIcon /> Download CV (PDF)
        </a>

        <p className="finale-langs">Languages: {LANGUAGES}</p>
      </div>

      <footer className="finale-foot">
        <p>&copy; {new Date().getFullYear()} {NAME}</p>
        <button type="button" className="copy" onClick={() => window.scrollTo({ top: 0 })}>
          <ArrowUpIcon /> <span>Back to top</span>
        </button>
      </footer>
    </section>
  );
}
