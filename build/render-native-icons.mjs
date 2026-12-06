// Renders the Nisabi logo into the Android and iOS native projects (launcher icons and splash screens).
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const splashes = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const R = 'android/app/src/main/res';
const glyph = `<circle cx="20" cy="20" r="10.5" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/><path d="M20 9.5a10.5 10.5 0 0 1 10.5 10.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="20" r="3" fill="#fff"/>`;
const grad = `<defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b6ef5"/><stop offset="1" stop-color="#1739a8"/></linearGradient></defs>`;
// shape: 'square' | 'rounded' | 'circle' | 'none' (foreground only); inner = glyph scale
const icon = (shape, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="100%" height="100%">${grad}${
  shape === 'square' ? '<rect width="40" height="40" fill="url(#lg)"/>' : shape === 'rounded' ? '<rect width="40" height="40" rx="8" fill="url(#lg)"/>' :
  shape === 'circle' ? '<circle cx="20" cy="20" r="20" fill="url(#lg)"/>' : ''}<g transform="translate(20 20) scale(${inner}) translate(-20 -20)">${glyph}</g></svg>`;
const jobs = [];
for (const [d, s] of [['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]) {
  jobs.push([`${R}/mipmap-${d}/ic_launcher.png`, s, s, icon('rounded', 1), true]);
  jobs.push([`${R}/mipmap-${d}/ic_launcher_round.png`, s, s, icon('circle', 1), true]);
  jobs.push([`${R}/mipmap-${d}/ic_launcher_foreground.png`, s * 2.25, s * 2.25, icon('none', 0.62), true]);
}
jobs.push(['ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png', 1024, 1024, icon('square', 1), false]);
for (const [p, w, h] of splashes) {
  const m = Math.min(w, h) * 0.28;
  jobs.push([p, w, h, `<div style="width:${w}px;height:${h}px;background:linear-gradient(135deg,#3b6ef5,#1739a8);display:flex;align-items:center;justify-content:center"><div style="width:${m}px;height:${m}px">${icon('none', 1)}</div></div>`, false]);
}
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
for (const [path, w, h, html, transparent] of jobs) {
  const p = await b.newPage({ viewport: { width: Math.round(w), height: Math.round(h) } });
  await p.setContent(`<html><body style="margin:0;background:${transparent ? 'transparent' : '#1739a8'}">${html}</body></html>`);
  await p.screenshot({ path, omitBackground: transparent });
  await p.close();
}
await b.close();
fs.writeFileSync(`${R}/values/ic_launcher_background.xml`, '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#1F4FD8</color>\n</resources>\n');
console.log('native icons ok', jobs.length);
