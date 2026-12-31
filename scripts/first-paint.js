import { readFileSync } from 'node:fs';
import { newProjects } from '../src/data/projects.js';
import { MARK, WORD } from '../src/data/logo-paths.js';
import { intro } from '../src/data/intro.js';

/*
 * Vite plugin: puts the opening film and the landing page's first screen straight into index.html.
 *
 * The film is the tower intro that computers draw live in 3D (Preloader.jsx), recorded for phones: the video
 * hardware plays it, so it stays smooth while the page loads underneath. It is skipped for visitors who prefer
 * reduced motion, on slow connections, and when the phone will not play it by itself (low power mode). If the
 * connection cannot keep up half-way, it gives way to the site at once.
 * The two recordings are in public/intro/. They show the projects' names, so record them again with
 * scripts/intro-film/record.mjs whenever the tower, its timing (src/data/intro.js) or the list of projects changes.
 *
 * On a phone the photo, name and price of the first project then show as soon as the HTML and CSS are in,
 * without waiting for the JavaScript (seconds on a slow phone). React replaces this markup with the same
 * thing, so keep the class names in step with Nav.jsx and HeroSlider.jsx. Everything it shows is read
 * from projects.js and media.json: change the order there and this follows.
 *
 * The film plays on every page and the first screen shows on "/", both only on the screens that lib/device.js
 * calls "lite".
 */
const PHONE = '(max-width: 899px)';
const LITE = '(max-width: 899px), (pointer: coarse)';
const START_MS = 2500; // film not running by then (slow line): open the site without it
const BUILD_S = 1 / intro.speed; // the tower builds, then the pause, then the camera flies in
const MARK_S = BUILD_S + intro.pause; // the logo leaves as the camera sets off
const STUCK_MS = Math.round((MARK_S + intro.fly) * 1000) + 2200; // if the film stalls half-way, open the site anyway
const STALL_MS = 150; // the film runs dry for longer than this (weak signal): open the site instead of stuttering
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function firstPaint() {
  return {
    name: 'propangel-first-paint',
    transformIndexHtml(html) {
      const p = newProjects[0];
      const { hero } = JSON.parse(readFileSync(new URL('../src/data/media.json', import.meta.url), 'utf8'))[p.slug];
      const set = (k, ext) => hero[k].s.map((w) => `/projects/${p.slug}/hero-${k}-${w}.${ext} ${w}w`).join(', ');
      const desk = '(min-width: 1440px) 1400px, 96vw';

      const head = `<script>
      (function (d) {
        var lite = matchMedia('${LITE}').matches;
        var net = navigator.connection || {};
        if (lite && !matchMedia('(prefers-reduced-motion: reduce)').matches && !net.saveData && !/[23]g/.test(net.effectiveType))
          d.documentElement.classList.add('has-film');
        if (location.pathname !== '/') return;
        if (lite) d.documentElement.classList.add('boot-home');
        [['${PHONE}', '64vw', '${set('m', 'avif')}'], ['(min-width: 899.02px)', '${desk}', '${set('d', 'avif')}']].forEach(function (v) {
          var l = d.createElement('link');
          l.rel = 'preload';
          l.as = 'image';
          l.type = 'image/avif';
          l.media = v[0];
          l.imageSizes = v[1];
          l.imageSrcset = v[2];
          l.fetchPriority = 'high';
          d.head.appendChild(l);
        });
      })(document);
    </script>
    <style>.film{display:none}.has-film .film{display:block}.boot{display:none}.boot-home .boot{display:block}.boot .hs__slide{visibility:visible}</style>`;

      const source = (k, ext, media, sizes) =>
        `<source ${media ? `media="${media}" ` : ''}type="image/${ext}" sizes="${sizes}" srcset="${set(k, ext)}">`;
      const logo = `<svg class="brand" viewBox="302 436 3524 700"><g fill="currentColor" transform="translate(0 1504) scale(1 -1)"><path d="${MARK}"/><path d="${WORD}"/></g></svg>`;
      const shell = `<div class="boot" aria-hidden="true">
      <div class="nav nav--brand"><div class="nav__bar"><a href="/" class="logo logo--light" tabindex="-1">${logo}</a></div></div>
      <div class="nav nav--links"><div class="nav__bar"><span class="nav__links"></span><span class="nav__burger"><span></span><span></span></span></div></div>
      <div class="hs">
        <div class="container hs__top"><p class="hs__title">Handpicked new homes in Mira Road</p></div>
        <div class="container hs__body">
          <div class="hs__stage"><div class="hs__slide" style="background-color:${hero.color}"><a class="hs__photo" href="/projects/${p.slug}" tabindex="-1"><picture>${source('m', 'avif', PHONE, '64vw')}${source('m', 'webp', PHONE, '64vw')}${source('d', 'avif', '', desk)}<img src="/projects/${p.slug}/hero-d-${hero.d.s[0]}.webp" width="${hero.d.w}" height="${hero.d.h}" alt="" fetchpriority="high" decoding="sync"></picture></a></div><span class="hs__tag">Artist’s impression</span></div>
          <div class="hs__card">
            <div class="hs__segs">${newProjects.map(() => '<span class="hs__seg"><i></i></span>').join('')}</div>
            <div class="hs__info">
              <p class="hs__by">${esc(p.developer)}</p><p class="hs__name">${esc(p.name)}</p><p class="hs__loc">${esc(p.location)}</p>
              <dl class="hs__facts"><div><dt>Homes</dt><dd>${esc(p.config)}</dd></div><div><dt>${p.from ? 'Starting' : 'Price'}</dt><dd>${esc(p.from || 'On request')}</dd></div></dl>
              <p class="hs__rera">MahaRERA ${esc(p.rera[0])}${p.rera.length > 1 ? ` +${p.rera.length - 1}` : ''}</p>
            </div>
            <div class="hs__actions"><a class="pill pill--dark" href="/projects/${p.slug}" tabindex="-1"><span class="pill__text">View project</span><span class="pill__icon"></span></a></div>
          </div>
        </div>
      </div>
    </div>`;

      // window.introFilm resolves as the film gives way to the page; Preloader.jsx waits for it
      const film = `<div class="preloader film" id="film" style="--mark-at:${MARK_S.toFixed(2)}s" aria-hidden="true">
      <video class="film__video" muted playsinline preload="auto" disablepictureinpicture disableremoteplayback tabindex="-1"></video>
      <span class="preloader__mark">${logo}</span>
    </div>
    <script>
      (function (d) {
        var html = d.documentElement, film = d.getElementById('film'), video = film.firstElementChild;
        if (!html.classList.contains('has-film')) return film.remove();
        var bar = d.querySelector('meta[name="theme-color"]'), page = bar.content, timer, stall, done;
        window.introFilm = new Promise(function (r) { done = r; });
        function end() {
          if (!done) return;
          clearTimeout(timer);
          clearTimeout(stall);
          bar.content = page;
          film.classList.add('is-over');
          done();
          done = null;
          setTimeout(function () { film.remove(); html.classList.remove('has-film'); }, 500);
        }
        bar.content = '#111111';
        timer = setTimeout(end, ${START_MS});
        video.addEventListener('playing', function () {
          clearTimeout(stall);
          if (!done || film.classList.contains('is-playing')) return;
          clearTimeout(timer);
          timer = setTimeout(end, ${STUCK_MS});
          film.classList.add('is-playing');
        });
        video.addEventListener('waiting', function () {
          clearTimeout(stall);
          if (done && film.classList.contains('is-playing')) stall = setTimeout(end, ${STALL_MS});
        });
        video.addEventListener('ended', end);
        video.addEventListener('error', end);
        video.src = '/intro/tower-' + (matchMedia('(max-aspect-ratio: 5/8)').matches ? 'tall' : 'wide') + '.mp4';
        var started = video.play();
        if (started) started.catch(end);
      })(document);
    </script>`;

      return html
        .replace('</head>', () => `  ${head}\n  </head>`)
        .replace('<div id="root"></div>', () => `<div id="root">${shell}</div>\n    ${film}`);
    },
  };
}
