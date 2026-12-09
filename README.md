# PropAngel website

This is the website for PropAngel, a real estate consultancy in Mira Road, Mumbai (MahaRERA A51700042696).
It is built with React 19, Vite, GSAP (ScrollTrigger and SplitText), Lenis smooth scroll and Three.js (@react-three/fiber).

## Run

```bash
npm install
npm run dev       # local dev server, http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the build, http://localhost:4173
```

## Pages

| Route | Contents |
| --- | --- |
| `/` | Pinned 3D tower hero, intro and stats, full-bleed image reveal, horizontal project rail, Palace Gold spotlight, stacking "why us" cards, services, CTA |
| `/about` | Story, MahaRERA section, vision and mission, why Mumbai, how we compare, services, founder |
| `/projects` | 3D night tower hero, featured projects, the rest of the portfolio |
| `/projects/:slug` | Detail pages: `the-palace-gold`, `jp-connect`, `kalpataru-srishti`, `jp-north-garden-city` |
| `/contact` | Office details, enquiry form, map |

## Where things live

- **Content.** All company details, projects, stats and services are in `src/data/site.js`. That data comes from `../company-data.md`.
- **Scroll effects.** Effects are set with data attributes on elements and handled in `src/lib/fx.js`:
  - `data-reveal`, `data-parallax`, `data-clip`, `data-fade`, `data-stagger`
  - `data-scrub-words`, `data-count`, `data-line`
- **3D tower.** The tower is drawn from code in `src/components/TowerScene.jsx`. It is loaded only when needed and pauses when it is off-screen.
- **Styles.** All styles are in `src/styles/global.css`. Colour and spacing tokens are at the top of the file.

## Before going live

- **Images.** The images in `public/images/` are free Unsplash photos and are for representation only. Photographer credits are in `src/image-credits.json`.
  - Replace them with official project renders where available.
  - Keep the same file names, or update the paths in `site.js`.
- **Logo.** The nav shows a text wordmark ("PROPANGEL" in Gilroy). The favicon in `public/favicon.svg` is still a placeholder "PA" mark. Swap in the real logo when you have it.
- **Font.** The PropAngel wordmark uses Gilroy Light and ExtraBold from `public/fonts/`. These are the two free weights from the designer, Radomir Tinkov (tinkov.info). His free EULA allows commercial use and use on websites through @font-face. Do not redistribute the font files separately.
- **Credit.** The footer ends with "Designed by Voyager", which links to https://voyagerstudio.vercel.app/.
- **Enquiry form.** The form has no backend. It builds a WhatsApp message to +91 84510 11999 and opens it in WhatsApp.
- **Email.** The live site's contact page shows `proopangel@gmail.com`, which looks like a typo. This site uses `propangel@gmail.com`. Confirm which address is correct.
- **Motion.** The site respects the visitor's reduced-motion setting: the parallax, pins and 3D motion are turned off for them.
