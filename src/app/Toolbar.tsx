// Fixed toolbar styled like a CMS editor's top bar. The three-step status (Draft, In review, Published)
// follows the chapter on screen and doubles as the page navigation.
import { useEffect, useState } from "react";
import { onFrame } from "./engine";
import { CV_FILE_NAME, NAME } from "./data";
import cvFile from "../assets/Jonasz_Kubaszczyk_-_CV.pdf";
import { DownloadIcon, MoonIcon, SunIcon } from "./icons";

export type Status = "draft" | "review" | "published";

const STEPS: { id: Status; label: string; href: string }[] = [
  { id: "draft", label: "Draft", href: "#top" },
  { id: "review", label: "In review", href: "#platforms" },
  { id: "published", label: "Published", href: "#contact" },
];

const CHAPTERS: [string, Status][] = [
  ["top", "draft"],
  ["craft", "draft"],
  ["platforms", "review"],
  ["journey", "review"],
  ["proof", "review"],
  ["contact", "published"],
];

function Mark() {
  return (
    <svg viewBox="0 0 100 100" width="34" height="34" aria-hidden="true" focusable="false" className="mark">
      <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="4" />
      <path
        fill="currentColor"
        d="M33.64 65.5C39.64 65.5 43.46 62.11 43.46 56.04V34.5H38.02V56.1C38.02 59.32 36.29 60.98 33.64 60.98C30.95 60.98 29.23 59.32 29.23 56.1V54.31H23.75V56.06C23.75 62.11 27.59 65.5 33.64 65.5ZM50.86 65.09H56.34V55.91L60.51 51.38L69.78 65.09H76.25L64.3 47.74L76.05 34.5H69.23L61.2 43.66C59.19 46 57.69 47.93 56.26 50.12L56.34 43.57V34.5H50.86Z"
      />
    </svg>
  );
}

export function Toolbar() {
  const [status, setStatus] = useState<Status>("draft");
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light",
  );

  useEffect(() => {
    let cur: Status = "draft";
    return onFrame((f) => {
      let next: Status = "draft";
      for (const [id, st] of CHAPTERS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= f.vh * 0.5) next = st;
      }
      if (f.y + f.vh >= document.documentElement.scrollHeight - 2) next = "published"; // very bottom of the page
      if (next !== cur) {
        cur = next;
        setStatus(next);
      }
    });
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("showcase-theme", next);
    } catch {
      /* storage blocked: the choice simply lasts for this visit */
    }
    setTheme(next);
  };

  return (
    <header className="bar" data-status={status}>
      <div className="bar-left">
        <a href="#top" className="bar-home" aria-label={`${NAME}, back to the top`}>
          <Mark />
          <span className="bar-name" aria-hidden="true">
            {NAME}
          </span>
        </a>
      </div>

      <nav aria-label="Page status and navigation">
        <ol className="stepper">
          {STEPS.map((s) => (
            <li key={s.id}>
              <a
                href={s.href}
                className="step"
                aria-label={s.label}
                aria-current={s.id === status ? "step" : undefined}
              >
                <span className="step-label">{s.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="bar-right">
        <a className="bar-btn" href={cvFile} download={CV_FILE_NAME}>
          <DownloadIcon />
          <span className="bar-btn-text">CV</span>
          <span className="sr-only"> (PDF download)</span>
        </a>
        <button
          type="button"
          className="bar-btn bar-btn-icon"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>
    </header>
  );
}
