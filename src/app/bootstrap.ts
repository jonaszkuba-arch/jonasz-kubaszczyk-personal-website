// Runs once, before the first render: loads the fonts and sets the light/dark theme so the page never
// flashes the wrong colours. Imported by App so every entry point (dev server, build, preview) gets it.
import { installFonts } from "./fonts";

if (typeof document !== "undefined") {
  installFonts();
  let dark = false;
  try {
    const saved = localStorage.getItem("showcase-theme");
    dark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch {
    /* storage blocked: fall back to the system setting */
    dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}
