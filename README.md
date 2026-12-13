# Jonasz Kubaszczyk – interactive showcase

An interactive, scroll-driven showcase of a content manager's career. The page behaves like a CMS entry: a status
bar moves from Draft to In review to Published as you scroll, and a "source view" lens in the hero shows the
content fields behind the page.

Built with React, TypeScript, Vite and Tailwind CSS. The scroll engine, the WebGL background and all effects are
hand-written; there are no animation libraries.

## Run it on your computer

Needs Node 22 and pnpm 10.

```
pnpm install
pnpm dev          # local preview with live reload
pnpm run build    # production build, written to the dist folder
```

## Put it online (Netlify)

Create a new site from this repository and use these settings:

- Build command: `pnpm run build`
- Publish (output) directory: `dist`
- Node version: 22 (the `.nvmrc` file sets this)

Every time you push a change to GitHub, the site rebuilds and updates by itself.

## Where things are

- All text on the page (roles, responsibilities, platforms, certifications, contact details): `src/app/data.ts`
- One file per chapter: `Hero.tsx`, `Statement.tsx`, `Platforms.tsx`, `Journey.tsx`, `Proof.tsx`, `Finale.tsx`
- Scroll engine (one animation loop that every chapter uses): `src/app/engine.ts`
- WebGL background: `src/app/ShaderCanvas.tsx`
- Colours, font sizes and layout: `src/styles/showcase.css` (colours are the `--paper`, `--ink`, `--accent` values at the top)
- CV file for the Download CV buttons: `src/assets/Jonasz_Kubaszczyk_-_CV.pdf` (keep the file name when you replace it)
- Company logos and the portrait: `src/assets/logos/` and `src/assets/profile.jpg`
- Page title, description and search engine setting: `.figma/make/site.json`
- Tab icon, home-screen icon and the picture shown when the link is shared: `public/` (see "Link previews and icons")

## Search engines

This project is set to stay out of search engines (`"robots": { "index": false }` in `.figma/make/site.json`),
so it can be shared by link without competing with the main CV site. To allow indexing, delete the `robots`
block from that file.

The generated `robots.txt` still lets the link-preview robots of Messenger, Facebook, LinkedIn, X, WhatsApp, Slack,
Telegram and Discord read the page, so shared links can show the picture and title. Every other robot, including
search engines, is told to stay out. The list of preview robots is `previewBots` in `vite.figma.config.ts`.

## Link previews and icons

Files in `public/`:

- `favicon.svg`, `favicon.png`, `favicon.ico`: the icon in the browser tab (ultramarine rounded square with white "JK")
- `apple-touch-icon.png`: the icon when the page is saved to a phone home screen
- `og-image.jpg`: the 1200 x 630 card shown when the link is shared

The tags that point to these files are in `index.html`. The card's web address there
(`https://jonasz-kubaszczyk-web.netlify.app/`) has to be changed if the site gets a different address.

Messenger, LinkedIn and others remember the first preview they made for a link. After changing the card, ask them to
fetch it again: Meta's Sharing Debugger (https://developers.facebook.com/tools/debug/) has a "Scrape Again" button,
and LinkedIn has a Post Inspector (https://www.linkedin.com/post-inspector/).

## Phones and accessibility

- On short screens (under about 620 px tall), very narrow screens, or when the device asks for reduced motion,
  the pinned chapters turn into a normal scrolling list and everything stays readable.
- Every animation is a function of the scroll position, so nothing can get stuck invisible.
- The light/dark choice is remembered on the visitor's device and follows the system setting at first.

## Fonts

Archivo Black, DM Sans and Anonymous Pro, all under the SIL Open Font License. See `FONT-LICENSES.md`.
