import { createRoot } from 'react-dom/client';
import TowerScene, { SIGN_FONT } from '../../src/components/TowerScene.jsx';
import { projects } from '../../src/data/site.js';
import { intro } from '../../src/data/intro.js';

// The same scene as TowerPreloader in src/components/Preloader.jsx, moved one frame at a time by record.mjs.
const names = projects.map((p) => p.name);
const still = { current: 0 };
const fly = { current: 0 };
const flash = document.getElementById('flash');
const film = (window.film = { ready: false, built: false });

/** Draw the next frame. k is how far the camera has flown, 0 to 1; ms is how much time has passed. */
film.frame = (k, ms) => {
  fly.current = k;
  // the window's glow fills the screen over the last 0.28s
  const glow = Math.max(0, (k * intro.fly - (intro.fly - 0.28)) / 0.28);
  flash.style.opacity = glow * glow;
  window.__step(ms);
};

const scene = new Promise((up) => {
  createRoot(document.getElementById('stage')).render(
    <TowerScene
      progress={still}
      variant="night"
      floors={intro.floors}
      distance={intro.distance}
      speed={intro.speed}
      names={names}
      fly={fly}
      onReady={up}
      onBuilt={() => (film.built = true)}
    />
  );
});
Promise.all([scene, document.fonts.load(SIGN_FONT)]).then(() => setTimeout(() => (film.ready = true), 300));
