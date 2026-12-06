import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const url = process.argv[2];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'fr-FR' });
const p = await ctx.newPage();
const errs = [];
p.on('console', m => { if (['error','warning'].includes(m.type())) errs.push(m.text()); });
p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
await p.goto(url); await p.waitForTimeout(500);
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
ok(await p.isVisible('#p0') && !(await p.isVisible('#p1')), 'écran 1 visible seul');
ok((await p.locator('.qc').count()) === 10, '10 questions');
await p.screenshot({ path: '/tmp/v2-p0.png', fullPage: true });
const yes = q => p.click(`input[name=q_${q}][value="1"] >> xpath=..`);
const no = q => p.click(`input[name=q_${q}][value="0"] >> xpath=..`);
for (const q of ['cash','sav','gold','dbt']) await yes(q);
for (const q of ['inc','silver','stk','trd','rec','oth']) await no(q);
await p.click('#go1');
ok(await p.isVisible('#cash') && await p.isVisible('#gw') && !(await p.isVisible('#stk')), 'seuls les biens « oui » sont affichés');
await p.fill('#cash','3200'); await p.fill('#sav','12500'); await p.fill('#gw','40'); await p.fill('#dbt','2400'); await p.fill('#bil','650');
await p.click('.row[data-q=cash] .dl'); ok(await p.isVisible('#cash_d'), 'le champ date apparaît');
await p.screenshot({ path: '/tmp/v2-p1.png', fullPage: true });
await p.click('#go2');
ok(await p.isVisible('#p2'), 'écran résultat');
const amt = await p.textContent('#amt'); ok(amt.includes('400,78'), 'montant attendu 400,78 € → ' + amt);
await p.screenshot({ path: '/tmp/v2-p2.png', fullPage: true });
// revenir et dire non à l'or : il ne doit plus compter
await p.click('#p2 [data-go="1"]'); await p.click('#p1 [data-go="0"]'); await no('gold'); await p.click('#go1'); await p.click('#go2');
const amt2 = await p.textContent('#amt'); ok(amt2.includes('316,25'), 'or exclu → 316,25 € → ' + amt2);
// erreur de saisie bloque
await p.click('#p2 [data-go="1"]'); await p.fill('#cash','abc'); await p.click('#go2');
ok(await p.isVisible('#p1'), 'saisie invalide : reste sur les montants');
await p.fill('#cash','3200');
// langues
await p.click('button[data-l=ar]'); ok(await p.getAttribute('html','dir') === 'rtl', 'arabe en RTL');
await p.screenshot({ path: '/tmp/v2-ar.png', fullPage: true });
await p.click('button[data-l=en]'); ok((await p.textContent('#p1 h1')) === 'Your amounts', 'anglais');
const empty = await p.evaluate(() => [...document.querySelectorAll('[data-t]')].filter(e => e.textContent.trim()==='' ).map(e=>e.dataset.t));
ok(empty.length === 0, 'aucun texte manquant ' + JSON.stringify(empty));
// recommencer
await p.click('#go2'); await p.click('#clr'); ok(await p.isVisible('#p0') && !(await p.isChecked('input[name=q_cash][value="1"]')), 'recommencer remet à zéro');
console.log('errors:', JSON.stringify(errs));
await b.close();
