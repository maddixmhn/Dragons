import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { database, app } from "../server/index.mjs";
import { catalog } from "../src/catalog.mjs";
const require=createRequire(import.meta.url);
const {chromium}=require("playwright");
const db=database(":memory:"), server=app({db});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const base="http://127.0.0.1:"+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:process.env.CHROMIUM_NO_SANDBOX==="1"?["--no-sandbox"]:[]});
const page=await browser.newPage({viewport:{width:1366,height:900}});const errors=[];page.on("pageerror",err=>errors.push(err.message));
try {
 await page.goto(base+"/gallery/");assert.equal(await page.locator(".template-card").count(),25);assert.equal(await page.locator("html").getAttribute("data-theme"),"light");
 await page.locator("#filter").fill("Healthcare");assert.equal(await page.locator(".template-card:visible").count(),1);await page.locator("#filter").fill("");
 await page.getByRole("button",{name:"Toggle theme"}).click();assert.equal(await page.locator("html").getAttribute("data-theme"),"dark");
 await page.getByRole("button",{name:"Change language to Persian"}).click();assert.equal(await page.locator("html").getAttribute("dir"),"rtl");
 assert.equal(await page.locator("h1").innerText(),"چیزی چشمگیر بسازید.");
 if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+"/dragons-gallery-dark-fa.png",fullPage:true});
 for(const d of catalog){
  await page.setViewportSize({width:390,height:844});await page.goto(base+"/templates/"+d.slug+"/");
  assert.equal(await page.locator("html").getAttribute("dir"),"rtl");assert.equal(await page.locator("html").getAttribute("data-theme"),"dark");assert.match(await page.locator("h1").innerText(),/[\u0600-\u06ff]/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,d.slug+" RTL overflow");
  await page.getByRole("button",{name:"English",exact:true}).click();assert.equal(await page.locator("html").getAttribute("dir"),"ltr");
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,d.slug+" LTR overflow");
  await page.getByRole("button",{name:"Change language to Persian"}).click();
 }
 await page.setViewportSize({width:1366,height:900});await page.goto(base+"/templates/dreamfyre/");await page.getByRole("button",{name:"English",exact:true}).click();await page.locator("[data-theme-toggle]").click();
 if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+"/dragons-dreamfyre-light-en.png",fullPage:true});
 assert.deepEqual(errors,[]);
 console.log("Chromium UI smoke passed: theme + RTL persistence, gallery filter, 25 mobile LTR/RTL layout overflow checks, 0 page errors.");
} finally {await browser.close();await new Promise(r=>server.close(r));db.close();}
