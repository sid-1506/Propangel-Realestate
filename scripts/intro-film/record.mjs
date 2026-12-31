/*
 * Records the opening tower animation as the two films that phones play:
 * public/intro/tower-tall.mp4 (upright phones) and tower-wide.mp4 (tablets, phones held sideways).
 *
 *   node scripts/intro-film/record.mjs
 *
 * Run it again whenever TowerScene.jsx, the numbers in src/data/intro.js or the list of projects changes,
 * otherwise phones keep showing the old tower. It needs ffmpeg and Chrome (CHROME=/path/to/chrome picks another one).
 *
 * How it works: index.html in this folder draws the same scene as Preloader.jsx. Time on that page only moves
 * when this script says so, a sixtieth of a second per picture, so the film runs at exactly 60 frames a second
 * however long one frame takes to draw.
 */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { createServer } from 'vite';
import { intro } from '../../src/data/intro.js';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FPS = 60;
const QUALITY = '26'; // x264 CRF: a lower number is sharper and a bigger file
// The tall film stays within H.264 level 4.0, which the cheapest phones still play with their video chip.
const FILMS = [
  { name: 'tall', width: 720, height: 1440, level: '4.0' },
  { name: 'wide', width: 1600, height: 900, level: '4.2' },
];
const TMP = mkdtempSync(join(tmpdir(), 'intro-film-'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Runs in the page before anything else: the clock stands still until __step() is called.
const CLOCK = `(() => {
  let now = 1000, queue = [];
  const match = window.matchMedia.bind(window);
  performance.now = () => now;
  window.requestAnimationFrame = (f) => queue.push(f);
  window.cancelAnimationFrame = () => {};
  window.__step = (ms) => { now += ms; const run = queue; queue = []; run.forEach((f) => f(now)); };
  // full quality whatever the size of the window (TowerScene.jsx draws more coarsely on small screens)
  window.matchMedia = (q) => (/max-width: 899px/.test(q) ? { matches: false, addEventListener() {}, removeEventListener() {} } : match(q));
})()`;

async function openChrome(width, height) {
  const port = 9300 + Math.floor(Math.random() * 600);
  const flags = ['--headless=new', `--remote-debugging-port=${port}`, '--enable-gpu', '--hide-scrollbars', '--no-first-run'];
  if (process.platform === 'darwin') flags.push('--use-angle=metal');
  const chrome = spawn(CHROME, [...flags, `--window-size=${width},${height}`, `--user-data-dir=${join(TMP, `chrome-${port}`)}`, 'about:blank'], { stdio: 'ignore' });
  chrome.on('error', () => {});
  let target;
  for (let i = 0; i < 60 && !target; i++) {
    await sleep(150);
    target = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((list) => list.find((t) => t.type === 'page'), () => null);
  }
  if (!target) {
    chrome.kill();
    throw new Error(`Chrome did not start: ${CHROME}`);
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok, fail) => {
    ws.onopen = ok;
    ws.onerror = fail;
  });
  let id = 0;
  const waiting = new Map();
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    waiting.get(d.id)?.(d);
    waiting.delete(d.id);
  };
  const send = (method, params = {}) =>
    new Promise((done) => {
      waiting.set(++id, done);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const run = async (expression) => {
    const { result } = await send('Runtime.evaluate', { expression, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  };
  const close = () => {
    ws.close();
    chrome.kill();
  };
  return { send, run, close };
}

async function record({ name, width, height, level }, url) {
  const file = join(ROOT, 'public/intro', `tower-${name}.mp4`);
  const scale = `scale=${width}:${height}:flags=lanczos+accurate_rnd:out_color_matrix=bt709:out_range=tv,format=yuv420p`;
  const x264 = ['-c:v', 'libx264', '-preset', 'veryslow', '-profile:v', 'high', '-level', level, '-refs', '4', '-crf', QUALITY, '-aq-mode', '3', '-g', '240'];
  const colour = ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv'];
  const ffmpeg = spawn(
    'ffmpeg',
    ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', 'pipe:0', '-vf', scale, '-an', ...x264, ...colour, '-movflags', '+faststart', file],
    { stdio: ['pipe', 'inherit', 'inherit'] }
  );
  const page = await openChrome(width, height);
  try {
    await page.send('Page.enable');
    // drawn at twice the size and scaled down, which smooths every edge
    await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: false });
    await page.send('Page.addScriptToEvaluateOnNewDocument', { source: CLOCK });
    await page.send('Page.navigate', { url });
    for (let i = 0; i < 120 && !(await page.run('!!window.film?.ready')); i++) await sleep(150);
    if (!(await page.run('!!window.film?.ready'))) throw new Error('the 3D scene did not start (does this Chrome have WebGL?)');

    const pause = Math.round(intro.pause * FPS);
    const flight = Math.round(intro.fly * FPS);
    let built = -1; // the frame on which the last floor landed
    let frames = 0;
    for (let k = 0; k < 1; frames++) {
      if (frames > 20 * FPS) throw new Error('the tower never finished building');
      k = built < 0 ? 0 : Math.min(1, Math.max(0, (frames - built - pause) / flight));
      await page.run(`film.frame(${k}, ${1000 / FPS})`);
      if (built < 0 && (await page.run('film.built'))) built = frames;
      const shot = await page.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
      if (!ffmpeg.stdin.write(Buffer.from(shot.result.data, 'base64'))) await once(ffmpeg.stdin, 'drain');
    }
    ffmpeg.stdin.end();
    const [code] = await once(ffmpeg, 'close');
    if (code) throw new Error(`ffmpeg stopped with code ${code}`);
    return `tower-${name}.mp4  ${width}x${height}  ${frames} frames = ${(frames / FPS).toFixed(2)}s  ${Math.round(statSync(file).size / 1024)} KB`;
  } finally {
    page.close();
    ffmpeg.kill();
  }
}

const server = await createServer({
  root: ROOT,
  configFile: false,
  plugins: [react()],
  cacheDir: join(TMP, 'vite'), // its own, so a dev server that is running is left alone
  logLevel: 'error',
  optimizeDeps: { entries: ['scripts/intro-film/index.html'] },
  server: { port: 4380, hmr: false },
});
try {
  await server.listen();
  const url = `http://localhost:${server.httpServer.address().port}/scripts/intro-film/index.html`;
  console.log((await Promise.all(FILMS.map((film) => record(film, url)))).join('\n'));
  console.log(`The film is ${(1 / intro.speed + intro.pause + intro.fly).toFixed(2)}s by the numbers in src/data/intro.js.`);
} finally {
  await server.close();
  rmSync(TMP, { recursive: true, force: true });
}
