// Fonts ship with the site (no request to any font service). All three are SIL Open Font License:
//  - Archivo Black (Omnibus-Type), display
//  - DM Sans (Colophon Foundry / Google), text
//  - Anonymous Pro (Mark Simonson), the "source view" layer
// Reduced to Latin + Polish letters, converted to WOFF. Declared from script so the same code works in the
// dev server, the production build and the single-file preview.
import archivo from "../assets/fonts/ArchivoBlack.woff";
import dmSans from "../assets/fonts/DMSans.woff";
import mono from "../assets/fonts/AnonymousPro.woff";
import monoBold from "../assets/fonts/AnonymousPro-Bold.woff";

const css = `
@font-face{font-family:"Archivo Black Web";src:url(${archivo}) format("woff");font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:"DM Sans Web";src:url(${dmSans}) format("woff");font-weight:400 700;font-style:normal;font-display:swap}
@font-face{font-family:"Anonymous Pro Web";src:url(${mono}) format("woff");font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:"Anonymous Pro Web";src:url(${monoBold}) format("woff");font-weight:700;font-style:normal;font-display:swap}
`;

export function installFonts() {
  const style = document.createElement("style");
  style.setAttribute("data-fonts", "");
  style.textContent = css;
  document.head.appendChild(style);
}
