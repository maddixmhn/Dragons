// Optional local Chromium QA. Install Playwright separately if needed:
// CHROMIUM_PATH=/usr/bin/chromium node scripts/registry-browser-smoke.mjs
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
import assert from 'node:assert/strict';
import {database,app} from '../server/index.mjs';
import {registry} from '../src/registry.mjs';
const db=database(':memory:'),server=app({db});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:1366,height:900},permissions:['clipboard-read','clipboard-write']});
 const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
 const open=async slug=>{await page.goto(base+'/registry/'+slug+'/');await page.locator('.registry-frame .r-demo').waitFor();};
 await page.goto(base+'/registry/');assert.equal(await page.locator('.registry-card:visible').count(),24);
 await page.locator('[data-registry-filter=component]').click();assert.equal(await page.locator('.registry-card:visible').count(),12);
 await page.locator('[data-registry-search]').fill('accordion');assert.equal(await page.locator('.registry-card:visible').count(),1);
 await page.locator('[data-registry-search]').fill('nonexistent');assert.ok(await page.locator('[data-registry-empty]').isVisible());
 await page.locator('[data-registry-search]').clear();await page.locator('[data-registry-filter=all]').click();
 await page.locator('[data-lang-toggle]').click();assert.equal(await page.locator('html').getAttribute('dir'),'rtl');
 await page.locator('[data-theme-toggle]').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 await page.locator('[data-registry-search]').fill('نمودار');assert.ok(await page.locator('.registry-card:visible').count()>=1);
 await page.locator('[data-registry-search]').clear();await page.locator('[data-lang-toggle]').click();await page.locator('[data-theme-toggle]').click();
 // All 24 routes, mobile viewport and zero horizontal overflow.
 for(const a of registry){
  await open(a.slug);assert.equal(await page.locator('h1').count(),1);
  await page.setViewportSize({width:375,height:812});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),a.slug+' horizontal overflow');
  await page.setViewportSize({width:1366,height:900});
 }
 await open('action-button');await page.locator('[data-r-action=toggle]').click();assert.equal(await page.locator('[data-r-action=toggle]').getAttribute('aria-pressed'),'true');
 await open('metric-card');await page.locator('[data-r-action=metric]').selectOption('30');assert.equal(await page.locator('[data-r-metric-value]').textContent(),'5.13%');
 await open('navigation');await page.locator('[data-r-action=segment]').nth(1).click();assert.ok(await page.locator('[data-r-panel="1"]').isVisible());
 await open('contact-form');await page.locator('.r-form input').nth(0).fill('Fixture');await page.locator('.r-form input').nth(1).fill('fixture@example.test');await page.locator('.r-form button').click();assert.match(await page.locator('[data-r-status]').textContent(),/nothing sent/);
 await open('accordion');await page.locator('.r-accordion summary').first().focus();await page.keyboard.press('Enter');assert.ok(await page.locator('.r-accordion details').first().getAttribute('open')!==null);
 await open('dashboard');await page.locator('[data-r-action=dashboard]').selectOption('paused');assert.equal(await page.locator('[data-r-state]:visible').count(),1);
 await open('command-palette');await page.locator('[data-r-command-search]').fill('settings');assert.equal(await page.locator('[data-r-action=command]:visible').count(),1);await page.locator('[data-r-action=command]:visible').click();assert.match(await page.locator('[data-r-status]').textContent(),/settings/);
 await open('dialog');await page.locator('[data-r-action=open-dialog]').click();assert.ok(await page.locator('dialog').isVisible());await page.keyboard.press('Escape');assert.ok(!(await page.locator('dialog').isVisible()));assert.equal(await page.evaluate(()=>document.activeElement.dataset.rAction),'open-dialog');
 await open('bar-chart');await page.locator('[data-r-action=bar]').first().click();assert.match(await page.locator('[data-r-status]').textContent(),/34/);
 await open('pricing-card');await page.locator('[data-r-action=pricing]').check();assert.equal(await page.locator('[data-r-price]').textContent(),'$120');
 await open('toast');await page.locator('[data-r-action=toast]').click();assert.ok(await page.locator('.r-toast-box').isVisible());await page.locator('[data-r-action=dismiss]').click();assert.ok(!(await page.locator('.r-toast-box').isVisible()));
 await open('theme-switch');await page.locator('[data-r-action=density]').check();assert.ok(await page.locator('.r-compact').count());
 await open('text-transition');await page.locator('[data-r-action=word]').click();assert.match(await page.locator('[data-r-words]').textContent(),/Design/);
 await open('stagger');await page.locator('[data-r-action=replay]').click();assert.ok(await page.locator('.r-playing').count());
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('[data-r-action=replay]').click();assert.equal(await page.locator('.r-playing').count(),0);
 await open('magnetic');await page.locator('[data-r-action=magnet]').focus();await page.keyboard.press('Enter');assert.match(await page.locator('[data-r-status]').textContent(),/selected/);
 await open('border-trace');await page.locator('[data-registry-width=phone]').click();assert.ok(await page.locator('.registry-phone').count());
 await page.locator('[data-registry-copy]').click();assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),await page.locator('[data-registry-code]').textContent());
 assert.deepEqual(errors,[]);
 const noJs=await browser.newContext({javaScriptEnabled:false});const fallback=await noJs.newPage();await fallback.goto(base+'/registry/');assert.equal(await fallback.locator('.registry-card:visible').count(),24);await fallback.goto(base+'/registry/accordion/');assert.ok(await fallback.locator('a[download]').isVisible());await fallback.locator('.r-accordion summary').first().click();assert.ok(await fallback.locator('.r-accordion details').first().getAttribute('open')!==null);
 console.log('Chromium registry smoke: all 24 routes, 375px layouts, 12 component interactions, motion fallback, search, RTL, theme, clipboard, no-JS disclosures and downloads passed.');
}finally{await browser?.close();await new Promise(r=>server.close(r));db.close();}
