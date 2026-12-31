/*
 * The opening tower animation. One set of numbers for the live 3D version on computers (Preloader.jsx),
 * the recorded film that phones play (scripts/intro-film) and the page that waits for it (scripts/first-paint.js).
 * After changing any of them, record the film again: node scripts/intro-film/record.mjs
 */
export const intro = {
  floors: 20,
  distance: 26, // how far the camera stands from the tower
  speed: 0.69, // the tower takes 1 / speed seconds to build
  pause: 0.5, // seconds between the last floor landing and the camera setting off
  fly: 1.3, // seconds the camera takes to dive into a lit window
};
