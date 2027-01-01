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
| `/` | Slideshow of all current projects, intro and stats, full-bleed image reveal, project cards, Palace Gold spotlight, stacking "why us" cards, services, CTA |
| `/about` | Story, MahaRERA section, vision and mission, why Mumbai, how we compare, services, founder |
| `/projects` | 3D night tower hero, the current projects, the rest of the portfolio |
| `/projects/:slug` | One page per project: gallery, homes and prices, floor plans, amenities, what's nearby, address and map, brochure downloads. The earlier projects (`the-palace-gold`, `jp-connect`, `kalpataru-srishti`, `jp-north-garden-city`) keep their simpler page |
| `/projects/:slug/3d` | A project as a 3D model that can be turned, zoomed and moved. Only for the projects listed in `src/data/models.js` (Umiya Oasis so far); any other address shows the "not found" page |
| `/contact` | Office details, enquiry form, map |

## Where things live

- **Projects.** The current projects are in `src/data/projects.js`: name, price, homes, amenities, distances, address, RERA numbers. The order there is the order of the slideshow. Leave out `from` and the site says "Price on request".
- **Project files.** `src/data/media.json` lists every picture, floor plan and PDF of a project. The files are in `public/projects/<slug>/` and `public/brochures/`. Pictures are named `<key>-<width>.webp`, and the widths listed must exist on disk.
  - `hero-m-*` is the portrait crop for phones and `hero-d-*` the wide crop for computers, each as AVIF and WebP.
- **Other content.** Company details, earlier projects, stats and services are in `src/data/site.js`. That data comes from `../company-data.md`.
- **Scroll effects.** Effects are set with data attributes on elements and handled in `src/lib/fx.js`:
  - `data-reveal`, `data-parallax`, `data-clip`, `data-fade`, `data-stagger`
  - `data-scrub-words`, `data-count`, `data-line`
- **Phones.** `src/lib/device.js` decides once per visit whether a screen gets the light version: no 3D, no scroll-linked scripts, only opacity and transform animations.
  - Phones still get a little parallax, in plain CSS (scroll-driven animations, near the top of `src/styles/projects.css`): pictures marked `data-parallax` drift slightly inside their frames and a project's main picture falls back a little. No script runs while scrolling. Browsers without scroll-driven animations show the pictures still.
  - The opening tower animation is a short film on phones (`public/intro/`, about 250 KB) instead of live 3D. It is a recording of `TowerScene.jsx`, so record it again if the tower changes. `scripts/first-paint.js` puts it into `index.html` and decides when to skip it.
  - `scripts/first-paint.js` also puts the first slide straight into `index.html`, so it shows before any JavaScript has loaded. Keep its class names in step with `HeroSlider.jsx` and `Nav.jsx`.
- **Moving between pages.** `src/components/Transition.jsx`. A project's card zooms open: its picture grows into the main picture of the project's page (`src/lib/zoom.js`). The landing slideshow opens its projects the same way. The logo goes straight home and the page only fades in. Every other link plays the dark curtain.
  - A link zooms when it holds a frame marked `data-zoom-from`, or when its `frame` prop names one (the slideshow does that). The place to grow into is marked `data-zoom-to` on the project's page. A link with the `plain` prop skips the curtain.
  - `hero.m.at` in `media.json` says where the portrait crop lies inside the wide one, so the building stays in one place while the zoom goes from one to the other. Leave it out when the two crops are different pictures, and they dissolve instead.
- **Slideshow.** `src/components/HeroSlider.jsx`. It downloads and decodes the next photo before it moves.
- **3D tower.** The tower is drawn from code in `src/components/TowerScene.jsx`. It is loaded only when needed and pauses when it is off-screen.
- **A project in 3D.** `src/pages/Project3D.jsx` is the page, `src/three/Viewer.js` shows a model, and each model is one file in `src/three/` that draws the project from its developer's plans (`umiya-oasis.js`). The 3D library is downloaded only when somebody opens such a page.
  - To add a project: write its model file (what it must export is what `umiya-oasis.js` exports) and list it in `src/data/models.js`. The "View in 3D" button then appears by itself on that project's slide and at the top of its page.
  - `umiya-oasis.js` says at the top which drawing each measure comes from. The floor height is not in the developer's papers and is an assumption; nothing else is invented, and no neighbouring buildings are drawn.
  - Phones: the whole model is one mesh and the ground one picture (two draw calls a frame), shadows are worked out once, and a frame is drawn only while the camera moves. If frames get slow the moving picture is drawn with fewer pixels and sharpened when it rests.
- **Styles.** `src/styles/global.css` has the shared styles, with colour and spacing tokens at the top. `src/styles/projects.css` has the slideshow, project cards, project pages and picture viewer.

## Before going live

- **Project pictures.** They come from the developers' own files. Every one is labelled as an artist's impression or a representational image; keep those labels.
- **Prices.** Check them against the developers' latest sheets. They are as on 29 December 2026.
- **`PROJECTS/` folder.** The developers' original files stay on the local computer. The folder is listed in `.gitignore` and is not part of the build. Keep it out of the repository and off the host.
- **No stock photos.** Every photo on the site is a project's own picture. On Home, About and Contact each one carries a small tag with the project's name and place (`src/components/ProjectPhoto.jsx`).
  - The Palace Gold, JP Connect and Vihang have no pictures in `PROJECTS/`, so they show a dark panel with their key facts. Kalpataru Srishti and JP North Garden City show the developer's newer project there, named as such. See the note above `earlierProjects` in `src/data/site.js`.
- **Logo.** `src/components/Logo.jsx` draws the logo as a vector traced from the PNG in `Logo/`. It is used in the nav, footer, preloader and page transition. `public/` has `logo.svg`, `favicon.svg`, `apple-touch-icon.png` and `og-image.png`.
- **Share image.** In `index.html`, change `og:image` to the full `https://` address once the domain is final.
- **Fonts.** Inter and Inter Tight (SIL Open Font License) are served from `public/fonts/`, cut down to Latin letters plus the rupee sign. The large PropAngel lettering uses Gilroy Light and ExtraBold from `public/fonts/`. These are the two free weights from the designer, Radomir Tinkov (tinkov.info). His free EULA allows commercial use and use on websites through @font-face. Do not redistribute the font files separately.
- **Credit.** The footer ends with "Designed by Voyager", which links to https://voyagerstudio.vercel.app/.
- **Enquiry form.** The form has no backend. It builds a WhatsApp message to +91 84510 11999 and opens it in WhatsApp.
- **Email.** The live site's contact page shows `proopangel@gmail.com`, which looks like a typo. This site uses `propangel@gmail.com`. Confirm which address is correct.
- **Motion.** The site respects the visitor's reduced-motion setting: the parallax, pins and 3D motion are turned off for them.
