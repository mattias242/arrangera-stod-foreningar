// Webbläsartest av gränssnittet. Hoppas över om Playwright inte finns installerat.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { startServer } from "../server/node.js";

let chromium = null;
try { chromium = createRequire(import.meta.url)("playwright").chromium; } catch { /* inte installerat */ }

test("Nytt arrangemang skapas trots synk i bakgrunden", { skip: !chromium && "Playwright saknas" }, async () => {
  const server = await startServer({ port: 0, dbFile: ":memory:", quiet: true });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(String(e)));
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.click("text=Skapa klubbrum");
    await page.click("text=Nytt arrangemang");
    await page.fill("input[name=name]", "Vårtävlingen");
    await page.fill("input[name=date]", "2027-04-18");
    await page.focus("input[name=place]");
    await page.keyboard.type("Skatås");
    // Bakgrundssynk medan fältet har fokus.
    await page.evaluate(() => window.dispatchEvent(new Event("online")));
    await page.waitForTimeout(800);
    // Som en människa: en stund mellan att trycka ner och släppa.
    await page.click("button:text('Skapa')", { delay: 150 });
    await page.waitForSelector("text=Roller i arrangemanget", { timeout: 3000 });
    assert.equal(await page.textContent("h1"), "Vårtävlingen");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    server.close();
  }
});

async function withApp(fn, { viewport, config } = {}) {
  const server = await startServer({ port: 0, dbFile: ":memory:", quiet: true });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: viewport || { width: 390, height: 844 } });
    const errors = [];
    page.on("pageerror", e => errors.push(String(e)));
    page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
    if (config) await page.route("**/ui/config.js", r => r.fulfill({ contentType: "text/javascript", body: config }));
    const base = `http://127.0.0.1:${server.address().port}`;
    await fn(page, base, errors);
  } finally {
    await browser.close();
    server.close();
  }
}

async function newEvent(page, base) {
  await page.goto(`${base}/`);
  await page.click("text=Nytt arrangemang");
  await page.fill("input[name=name]", "Vårtävlingen");
  await page.fill("input[name=date]", "2027-04-18");
  await page.click("button:text('Skapa')");
  await page.waitForSelector("text=Roller i arrangemanget");
  return page.url().replace(/\/roller$/, "");
}

const visibleTabs = page => page.$$eval("nav.tabs a", as => as.filter(a => a.offsetParent).map(a => a.textContent.trim()));

test("Sidhuvudet följer standardtemat", { skip: !chromium && "Playwright saknas" }, async () => {
  await withApp(async (page, base, errors) => {
    await page.goto(`${base}/`);
    await page.waitForSelector("header.top h1");
    await page.evaluate(() => document.fonts.ready);
    const look = await page.evaluate(() => ({
      bg: getComputedStyle(document.querySelector("header.top")).backgroundColor,
      color: getComputedStyle(document.querySelector("header.top")).color,
      brand: document.querySelector(".brand").textContent,
      logo: document.querySelector(".brand img").naturalWidth,
      h1: getComputedStyle(document.querySelector("h1")).fontFamily,
      archivo: document.fonts.check("800 20px Archivo"),
    }));
    assert.equal(look.bg, "rgb(18, 35, 90)");
    assert.equal(look.color, "rgb(255, 255, 255)");
    assert.equal(look.brand, "Arrangera");
    assert.ok(look.logo > 0, "loggan laddas");
    assert.match(look.h1, /^Archivo/);
    assert.ok(look.archivo, "Archivo är laddat");
    assert.deepEqual(errors, []);
  });
});

test("Menyn ligger i nederkant på mobilen och överst på datorn", { skip: !chromium && "Playwright saknas" }, async () => {
  await withApp(async (page, base, errors) => {
    const url = await newEvent(page, base);
    await page.goto(`${url}/oversikt`);
    const nav = await page.$eval("nav.tabs", n => n.getBoundingClientRect().toJSON());
    assert.equal(Math.round(nav.bottom), 844);
    assert.deepEqual(await visibleTabs(page), ["Översikt", "Checklista", "Meddelanden", "Roller", "Mer"]);
    await page.setViewportSize({ width: 1280, height: 900 });
    const top = await page.$eval("nav.tabs", n => n.getBoundingClientRect().top);
    const headerBottom = await page.$eval("header.top", n => n.getBoundingClientRect().bottom);
    assert.equal(Math.round(top), Math.round(headerBottom));
    assert.deepEqual(await visibleTabs(page), ["Översikt", "Checklista", "Meddelanden", "Roller", "Logg", "Dokument", "Efteråt (AAR)", "Funktionärer"]);
    assert.deepEqual(errors, []);
  });
});

test("Det som inte ryms i mobilmenyn finns under Mer", { skip: !chromium && "Playwright saknas" }, async () => {
  await withApp(async (page, base) => {
    const url = await newEvent(page, base);
    await page.goto(`${url}/oversikt`);
    await page.click("nav.tabs a:has-text('Mer')");
    await page.waitForSelector("main .card");
    assert.deepEqual(await page.$$eval("main .card strong", s => s.map(x => x.textContent)), ["Logg", "Dokument", "Efteråt (AAR)", "Funktionärer"]);
    await page.click("main .card:has-text('Logg')");
    await page.waitForSelector("text=Ny händelse");
    assert.equal(await page.$eval("nav.tabs a[aria-current=page]:visible", a => a.textContent.trim()), "Mer");
  });
});

test("Föreningens tema och egna delar används i appen", { skip: !chromium && "Playwright saknas" }, async () => {
  const config = `export default { api: "", theme: { name: "Stenungsunds OK", colors: { brand: "#1f6f43" } },
    components: { footer: ({ h }) => h("footer", { class: "foot" }, "Vi ses i skogen!") } };`;
  await withApp(async (page, base, errors) => {
    await page.goto(`${base}/`);
    await page.waitForSelector("header.top h1");
    assert.equal(await page.textContent(".brand"), "Stenungsunds OK");
    assert.equal(await page.$eval(".btn.primary", b => getComputedStyle(b).backgroundColor), "rgb(31, 111, 67)");
    assert.equal(await page.textContent("footer"), "Vi ses i skogen!");
    assert.deepEqual(errors, []);
  }, { config });
});
