// Screenshot tool (Node 22+, standard library only): serves game/ on a local port, drives a
// headless Chrome over the DevTools protocol, opens each requested page, waits for the game to
// set window.__shotReady, and saves a JPEG. Console errors and uncaught exceptions are printed,
// so the same run doubles as a smoke test.
//
//   node tools/capture.mjs --shots shots.json --out screenshots
//   node tools/capture.mjs --out ../preview a.jpg "?shot=cover" b.jpg "?shot=title"
import { spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('../game', import.meta.url)));
const CHROME_PATHS = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };

function parseArgs(argv) {
  const opts = { out: 'screenshots', shots: [], width: 1280, height: 800, quality: 90 };
  const rest = [];
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--out') opts.out = argv[++i];
    else if (argv[i] === '--shots') opts.shots.push(...JSON.parse(readFileSync(argv[++i], 'utf8')));
    else if (argv[i] === '--quality') opts.quality = Number(argv[++i]);
    else rest.push(argv[i]);
  }
  for (let i = 0; i + 1 < rest.length; i += 2) opts.shots.push({ name: rest[i], query: rest[i + 1] });
  return opts;
}

function serveGame() {
  const server = createServer((req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path.endsWith('/')) path += 'index.html';
    const file = resolve(join(ROOT, path));
    if (!file.startsWith(ROOT + sep) || !existsSync(file) || !statSync(file).isFile()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

async function waitForJson(url, tries = 60) {
  for (let i = 0; i < tries; i += 1) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch {
      // Chrome is still starting.
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`no answer from ${url}`);
}

function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let id = 0;
  const pending = new Map();
  const listeners = [];
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { ok, fail } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) fail(new Error(msg.error.message));
      else ok(msg.result);
    } else if (msg.method) for (const fn of listeners) fn(msg);
  };
  return new Promise((ready) => {
    ws.onopen = () => ready({
      send(method, params = {}) {
        id += 1;
        ws.send(JSON.stringify({ id, method, params }));
        return new Promise((ok, fail) => pending.set(id, { ok, fail }));
      },
      on(fn) {
        listeners.push(fn);
      },
      close() {
        ws.close();
      },
    });
  });
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const chrome = CHROME_PATHS.find((p) => existsSync(p));
  if (!chrome) throw new Error('no Chrome found: set CHROME_PATH');
  mkdirSync(opts.out, { recursive: true });
  const server = await serveGame();
  const port = 9300 + Math.floor(Math.random() * 500);
  const profile = join(tmpdir(), `capture-profile-${port}`);
  const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--hide-scrollbars', '--mute-audio', `--window-size=${opts.width},${opts.height}`, 'about:blank'], { stdio: 'ignore' });
  let failed = false;
  try {
    const targets = await waitForJson(`http://127.0.0.1:${port}/json/list`);
    const page = targets.find((t) => t.type === 'page');
    const cdp = await connect(page.webSocketDebuggerUrl);
    cdp.on((msg) => {
      if (msg.method === 'Runtime.exceptionThrown') {
        failed = true;
        console.error('exception:', msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text);
      } else if (msg.method === 'Runtime.consoleAPICalled' && (msg.params.type === 'error' || msg.params.type === 'warning')) {
        console.error(`console.${msg.params.type}:`, msg.params.args.map((a) => a.value ?? a.description).join(' '));
      }
    });
    await cdp.send('Runtime.enable');
    await cdp.send('Page.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: opts.width, height: opts.height, deviceScaleFactor: 1, mobile: false });
    const origin = `http://127.0.0.1:${server.address().port}/`;
    for (const shot of opts.shots) {
      await cdp.send('Page.navigate', { url: origin + shot.query });
      let ready = false;
      for (let i = 0; i < 100 && !ready; i += 1) {
        await new Promise((r) => setTimeout(r, 100));
        const res = await cdp.send('Runtime.evaluate', { expression: 'window.__shotReady === true', returnByValue: true });
        ready = res.result.value === true;
      }
      if (!ready) {
        failed = true;
        console.error(`${shot.name}: the page never set window.__shotReady`);
      }
      const png = shot.name.endsWith('.png');
      const res = await cdp.send('Page.captureScreenshot', png ? { format: 'png' } : { format: 'jpeg', quality: opts.quality });
      const bytes = Buffer.from(res.data, 'base64');
      writeFileSync(join(opts.out, shot.name), bytes);
      console.log(`${shot.name}: ${bytes.length} bytes from ${shot.query}`);
    }
    cdp.close();
  } finally {
    proc.kill();
    server.close();
  }
  if (failed) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
