import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const out = process.argv[2];
const svg = (rx, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="100%" height="100%"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b6ef5"/><stop offset="1" stop-color="#1739a8"/></linearGradient></defs><rect width="40" height="40" rx="${rx}" fill="url(#lg)"/><g transform="translate(20 20) scale(${inner}) translate(-20 -20)"><circle cx="20" cy="20" r="10.5" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/><path d="M20 9.5a10.5 10.5 0 0 1 10.5 10.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="20" r="3" fill="#fff"/></g></svg>`;
const jobs = [
  ['icon-192.png', 192, 11, 1, true], ['icon-512.png', 512, 11, 1, true],
  ['icon-maskable-512.png', 512, 0, 0.8, false], ['apple-touch-icon.png', 180, 0, 1, false],
  ['store-icon-1024.png', 1024, 0, 1, false], ['play-icon-512.png', 512, 0, 1, false]];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
for (const [name, size, rx, inner, transparent] of jobs) {
  const p = await b.newPage({ viewport: { width: size, height: size } });
  await p.setContent(`<html><body style="margin:0;background:${transparent ? 'transparent' : '#1739a8'}">${svg(rx, inner)}</body></html>`);
  await p.screenshot({ path: `${out}/icons/${name}`, omitBackground: transparent });
  await p.close();
}
await b.close(); console.log('icons ok');
